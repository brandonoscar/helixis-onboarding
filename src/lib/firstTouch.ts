// ─────────────────────────────────────────────────────────────────────
// WHERE A VISIT CAME FROM, kept for the visit and sent with a sign-up.
//
// The founder, 2026-12-02: before any email blast or launch post, a sign-up
// should say which one brought it. So the first page of a visit (a browser
// tab's session) reads the utm_* tags in its address, the site it came from
// and its own path, and keeps them in sessionStorage; every page after keeps
// what the first one found, so someone who lands on /?utm_source=x, reads
// /pricing and signs up on /signup is counted to x. The form
// (components/Waitlist.tsx) sends them with its one insert into
// public.waitlist_signups, null where there is nothing.
//
// ⚠ NOTHING HERE TALKS TO ANY SERVICE. It reads the address and
// document.referrer and writes sessionStorage; the only place it goes is the
// sign-up row the person sends themselves (and the three utm_* tags on the
// signup_submitted event, lib/analytics.ts).
//
// ⚠ NO QUERY STRING OR FRAGMENT IS KEPT but the five utm_* tags. The landing
// path is the path alone, and the referrer loses its ?... and #...: a link
// from a sign-in or invite page can carry a token there (lib/analytics.ts,
// "NO URL QUERY AND NO URL FRAGMENT LEAVES THE BROWSER").
//
// ⚠ A REFERRER FROM THIS SITE IS NO SOURCE. occupella.com, any of its
// subdomains (app., www.) and the host the page is on are dropped, so going
// from page to page never reads as a visit from ourselves.
//
// ⚠ BLOCKED STORAGE STILL WORKS. Every read and write is in a try/catch; with
// sessionStorage refused the page's own reading is used, so a sign-up on the
// landing page still carries its tags, and only a later page loses them.
// ─────────────────────────────────────────────────────────────────────

/** The table's limits (migration 0116): each utm_* 200, referrer 2,000, landing path 500. */
export const LIMITS = {
  utm: 200,
  referrer: 2000,
  landing_path: 500,
} as const;

export const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"] as const;
type UtmKey = (typeof UTM_KEYS)[number];

export type FirstTouch = { [K in UtmKey]: string | null } & {
  referrer: string | null;
  landing_path: string | null;
};

/** Where the visit is kept. */
export const STORAGE_KEY = "occupella_first_touch";

/** The site's own domain: a referrer at it or under it is no source. */
const OWN_DOMAIN = "occupella.com";

function clip(value: string | null | undefined, max: number): string | null {
  const v = (value ?? "").trim();
  return v ? v.slice(0, max) : null;
}

/** The referrer, when it is another site, without its query or fragment. */
export function outsideReferrer(referrer: string, here: string): string | null {
  if (!referrer) return null;
  let from: URL;
  try {
    from = new URL(referrer);
  } catch {
    return null;
  }
  if (from.protocol !== "http:" && from.protocol !== "https:") return null;
  const host = from.hostname.toLowerCase();
  let ownHost = "";
  try {
    ownHost = new URL(here).hostname.toLowerCase();
  } catch {
    // No address to compare with: only the site's own domain is dropped.
  }
  if (host === ownHost || host === OWN_DOMAIN || host.endsWith(`.${OWN_DOMAIN}`)) return null;
  return clip(`${from.origin}${from.pathname}`, LIMITS.referrer);
}

/** What this page says of where the visit came from. */
export function readTouch(href: string, referrer: string): FirstTouch {
  let url: URL | null = null;
  try {
    url = new URL(href);
  } catch {
    url = null;
  }
  const params = url?.searchParams;
  const touch = {} as FirstTouch;
  for (const key of UTM_KEYS) touch[key] = clip(params?.get(key), LIMITS.utm);
  touch.referrer = outsideReferrer(referrer, href);
  touch.landing_path = clip(url?.pathname, LIMITS.landing_path);
  return touch;
}

function isTouch(value: unknown): value is FirstTouch {
  if (!value || typeof value !== "object") return false;
  const v = value as Record<string, unknown>;
  return [...UTM_KEYS, "referrer", "landing_path"].every((k) => v[k] === null || typeof v[k] === "string");
}

function stored(): FirstTouch | null {
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!isTouch(parsed)) return null;
    // Clipped again: whatever is in storage, nothing longer than the table takes leaves here.
    const touch = {} as FirstTouch;
    for (const key of UTM_KEYS) touch[key] = clip(parsed[key], LIMITS.utm);
    touch.referrer = clip(parsed.referrer, LIMITS.referrer);
    touch.landing_path = clip(parsed.landing_path, LIMITS.landing_path);
    return touch;
  } catch {
    return null;
  }
}

/** This page's reading, for when storage is blocked. */
let thisPage: FirstTouch | null = null;

/**
 * Called once as each page loads (main.tsx): the first page of a visit keeps
 * what it reads; every later page leaves that alone. Returns the visit's.
 */
export function rememberFirstTouch(
  href: string = window.location.href,
  referrer: string = typeof document === "undefined" ? "" : document.referrer,
): FirstTouch {
  const kept = stored();
  if (kept) return kept;
  const touch = readTouch(href, referrer);
  thisPage = touch;
  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(touch));
  } catch {
    // Storage refused (a private window, blocked site data): this page keeps its own reading.
  }
  return touch;
}

/** Where the visit came from, as the sign-up sends it. */
export function firstTouch(): FirstTouch {
  return stored() ?? thisPage ?? rememberFirstTouch();
}

/** For tests: forget this page's reading (storage is the test's to clear). */
export function forgetThisPage(): void {
  thisPage = null;
}
