import { useEffect, useId, useState, type FormEvent } from "react";
import { captureSite } from "../lib/analytics";
import { CONSENT, CONSENT_VERSION, PRIVACY_PATH, PRIVACY_WORDS, lineBeforeLink } from "../lib/consent";
import { firstTouch, type FirstTouch } from "../lib/firstTouch";

// ─────────────────────────────────────────────────────────────────────
// THE SIGN-UP FORM, on its own page, /signup (src/Signup.tsx).
//
// The founder, 2026-12-02: "I want the landing page to be the GitHub and a
// waiting list", then the same day: "it shouldn't be like a landing page, you
// should click sign up and it take you to a new page". app.occupella.com is not
// open to new companies today, so every call to action on the site is "Sign
// up" (SIGNUP_LABEL), a plain link to /signup (SIGNUP_PATH), and the page says
// first that no account is made yet: this form only puts an email on the list.
//
// ⚠ IT WRITES ONE ROW AND READS NOTHING. The public may only INSERT into
// public.waitlist_signups (no SELECT), so the insert carries no .select():
// asking for the row back would be refused and read as a failure. A second
// sign-up with the same email breaks the table's unique index (Postgres
// 23505), which is the person already being on the list, so it is a success.
//
// ⚠ THE SUPABASE CLIENT IS LOADED ON SUBMIT, NOT WITH THE PAGE. A static
// import here would put it on every marketing page (bundle.test.ts).
//
// ⚠ The table checks what this file checks first, so a person sees a plain
// sentence rather than a refused insert: email 3 to 254 characters and
// email-shaped, company at most 200, doors a whole number from 0 to
// 1,000,000, source (the page's path, so "/signup") at most 100.
//
// ⚠ WHAT THEY AGREED TO GOES WITH THE ROW (the founder, 2026-12-02, "before
// any email blast or launch post"). Under the button, the line of the consent
// version shown (lib/consent.ts); above it, a box for product updates,
// UNTICKED until the person ticks it. The row carries `consent_version` and
// `wants_updates`, and where the visit came from (lib/firstTouch.ts: the
// utm_* tags, another site's referrer, the first path; null when absent).
//
// ⚠ `signup_submitted` (lib/analytics.ts) is sent only once the row went in,
// or the email was on the list already (`already: true`): never on the click,
// a refusal, a field this form refused or the honeypot. It carries whether
// each field was given, never what.
// ─────────────────────────────────────────────────────────────────────

/** The page that holds the form, where every "Sign up" on the site goes. */
export const SIGNUP_PATH = "/signup";
/** Every call to action on the site, and the form's button. */
export const SIGNUP_LABEL = "Sign up";
export const WAITLIST_TABLE = "waitlist_signups";

export const SAY = {
  joined: "You're on the list. We'll email you when Occupella opens.",
  already: "You're already on the list.",
  failed: "That didn't go through. Email team@occupella.com and we'll add you.",
  email: "Enter your email address, like name@company.com.",
  company: "Keep the company name to 200 characters.",
  doors: "Enter doors managed as a whole number from 0 to 1,000,000.",
} as const;

/** The row, exactly the table's columns the public may write. */
export type Signup = {
  email: string;
  company: string | null;
  doors_managed: number | null;
  source: string;
  /** The consent words shown (lib/consent.ts), at most 40 characters. */
  consent_version: string;
  /** The product-updates box, unticked unless the person ticked it. */
  wants_updates: boolean;
} & FirstTouch;

/** Where nothing says where the visit came from. */
const NO_TOUCH: FirstTouch = {
  utm_source: null,
  utm_medium: null,
  utm_campaign: null,
  utm_term: null,
  utm_content: null,
  referrer: null,
  landing_path: null,
};

type Field = "email" | "company" | "doors_managed";
type Read = { ok: true; row: Signup } | { ok: false; field: Field; say: string };

const EMAIL_SHAPE = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/;
const MAX_DOORS = 1_000_000;

/** What the form says, checked as the table checks it. Only trimmed. */
export function readSignup(input: {
  email: string;
  company: string;
  doors: string;
  source: string;
  wantsUpdates?: boolean;
  touch?: FirstTouch;
}): Read {
  const email = input.email.trim();
  if (email.length < 3 || email.length > 254 || !EMAIL_SHAPE.test(email)) {
    return { ok: false, field: "email", say: SAY.email };
  }
  const company = input.company.trim();
  if (company.length > 200) return { ok: false, field: "company", say: SAY.company };
  // "1,200" is a whole number too; a comma is only a thousands separator here.
  const doors = input.doors.trim().replace(/,/g, "");
  if (doors && (!/^\d+$/.test(doors) || Number(doors) > MAX_DOORS)) {
    return { ok: false, field: "doors_managed", say: SAY.doors };
  }
  return {
    ok: true,
    row: {
      email,
      company: company || null,
      doors_managed: doors ? Number(doors) : null,
      source: input.source.slice(0, 100),
      consent_version: CONSENT_VERSION,
      wants_updates: input.wantsUpdates === true,
      ...NO_TOUCH,
      ...input.touch,
    },
  };
}

export const waitlistCss = `
  .wl { position: relative; max-width: 560px; }
  .wl-form { display: grid; gap: 18px; }
  .wl-row { display: grid; gap: 18px; }
  @media (min-width: 560px) { .wl-row { grid-template-columns: 3fr 2fr; } }
  .wl-field { display: flex; flex-direction: column; gap: 6px; min-width: 0; }
  .lp .wl-field label { font-size: 15px; font-weight: 600; color: var(--ink); letter-spacing: 0; }
  .wl-opt { font-weight: 400; color: var(--ink-muted); }
  /* 16px, so a phone doesn't zoom the page when a field takes focus. */
  .lp .wl input { font-size: 16px; padding: 11px 14px; border-color: var(--line-strong); }
  .lp .wl input[aria-invalid="true"] { border-color: var(--danger); }
  .lp .wl-submit { justify-self: start; height: 48px; padding: 0 24px; font-size: 16px; }
  .wl-check { display: flex; align-items: flex-start; gap: 10px; }
  .lp .wl-check label { font-size: 15px; line-height: 1.45; color: var(--ink); cursor: pointer; }
  /* The site's inputs drop the native look (theme.ts); a box needs it back. */
  .lp .wl input[type="checkbox"] {
    -webkit-appearance: auto; appearance: auto;
    flex: none; width: 18px; height: 18px; margin: 2px 0 0; padding: 0;
    accent-color: var(--iris); box-shadow: none; cursor: pointer;
  }
  .lp .wl input[type="checkbox"]:focus-visible { outline: 2px solid var(--iris); outline-offset: 2px; }
  .wl-consent { margin: -4px 0 0; font-size: 14px; line-height: 1.5; color: var(--ink-muted); }
  .wl-status { font-size: 16px; line-height: 1.5; }
  .wl-status[data-tone="done"] { font-size: 18px; font-weight: 600; color: var(--ink); }
  .wl-status[data-tone="error"] { color: var(--danger); }
  /* Never display:none: a live region has to be in the page before it
     speaks, or a screen reader may not announce what appears in it. */
  .wl-form + .wl-status:not(:empty) { margin-top: 14px; }
  /* The honeypot: out of sight and out of the tab order, but not
     display:none, which some form-filling bots skip. */
  .wl-trap { position: absolute; left: -10000px; top: 0; width: 1px; height: 1px; overflow: hidden; }
`;

/**
 * Email (required), company and doors managed (optional), and a hidden field
 * a person never fills. Accessible: every field has a label, the status line
 * is a polite live region, and a field the status line is about says so
 * (aria-invalid, aria-describedby).
 */
export default function Waitlist() {
  const id = useId();
  const statusId = `${id}-status`;
  // The prerendered form waits for the page's script: before it runs, the
  // button is disabled, so nothing is submitted as a plain form (which would
  // put an email address in a URL).
  const [ready, setReady] = useState(false);
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const [say, setSay] = useState("");
  const [tone, setTone] = useState<"done" | "error" | undefined>(undefined);
  const [invalid, setInvalid] = useState<Field | null>(null);

  useEffect(() => setReady(true), []);

  const finish = (words: string) => {
    setDone(true);
    setTone("done");
    setSay(words);
  };
  const fail = (words: string) => {
    setTone("error");
    setSay(words);
  };

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (sending || done) return;
    const form = e.currentTarget;
    const data = new FormData(form);
    const value = (name: string) => String(data.get(name) ?? "");
    setInvalid(null);

    // A filled honeypot is a bot: it is told it worked, and nothing is sent.
    if (value("website").trim()) return finish(SAY.joined);

    const read = readSignup({
      email: value("email"),
      company: value("company"),
      doors: value("doors_managed"),
      source: window.location.pathname || "/",
      wantsUpdates: data.get("wants_updates") !== null,
      touch: firstTouch(),
    });
    if (!read.ok) {
      setInvalid(read.field);
      fail(read.say);
      (form.elements.namedItem(read.field) as HTMLInputElement | null)?.focus();
      return;
    }

    setSending(true);
    setSay("");
    setTone(undefined);
    try {
      const { supabase } = await import("../lib/supabase");
      const { error } = await supabase.from(WAITLIST_TABLE).insert(read.row);
      const already = error?.code === "23505";
      if (error && !already) return fail(SAY.failed);
      finish(already ? SAY.already : SAY.joined);
      const row = read.row;
      captureSite("signup_submitted", {
        already,
        wants_updates: row.wants_updates,
        has_company: row.company !== null,
        has_doors: row.doors_managed !== null,
        utm_source: row.utm_source,
        utm_medium: row.utm_medium,
        utm_campaign: row.utm_campaign,
      });
    } catch {
      fail(SAY.failed);
    } finally {
      setSending(false);
    }
  }

  const described = (field: Field) =>
    invalid === field ? { "aria-invalid": true as const, "aria-describedby": statusId } : {};

  return (
    <div className="wl">
      <style>{waitlistCss}</style>
      {done ? null : (
        <form className="wl-form" method="post" noValidate onSubmit={onSubmit} aria-label="Sign up for Occupella">
          <div className="wl-field">
            <label htmlFor={`${id}-email`}>Email</label>
            <input
              id={`${id}-email`}
              name="email"
              type="email"
              autoComplete="email"
              inputMode="email"
              maxLength={254}
              required
              aria-required="true"
              {...described("email")}
            />
          </div>
          <div className="wl-row">
            <div className="wl-field">
              <label htmlFor={`${id}-company`}>
                Company <span className="wl-opt">(optional)</span>
              </label>
              <input
                id={`${id}-company`}
                name="company"
                type="text"
                autoComplete="organization"
                maxLength={200}
                {...described("company")}
              />
            </div>
            <div className="wl-field">
              <label htmlFor={`${id}-doors`}>
                Doors managed <span className="wl-opt">(optional)</span>
              </label>
              <input
                id={`${id}-doors`}
                name="doors_managed"
                type="text"
                inputMode="numeric"
                autoComplete="off"
                maxLength={9}
                {...described("doors_managed")}
              />
            </div>
          </div>
          <div className="wl-trap" aria-hidden="true">
            <label htmlFor={`${id}-website`}>Leave this field empty</label>
            <input id={`${id}-website`} name="website" type="text" tabIndex={-1} autoComplete="off" />
          </div>
          <div className="wl-check">
            <input id={`${id}-updates`} name="wants_updates" type="checkbox" />
            <label htmlFor={`${id}-updates`}>{CONSENT.updates}</label>
          </div>
          <button
            className="btn btn-primary wl-submit"
            type="submit"
            disabled={!ready || sending}
            aria-describedby={`${id}-consent`}
          >
            {sending ? "Sending…" : SIGNUP_LABEL}
          </button>
          <p className="wl-consent" id={`${id}-consent`} data-consent-version={CONSENT_VERSION}>
            {lineBeforeLink()}
            <a href={PRIVACY_PATH}>{PRIVACY_WORDS}</a>
          </p>
        </form>
      )}
      <p className="wl-status" id={statusId} role="status" aria-live="polite" data-tone={tone}>
        {say}
      </p>
    </div>
  );
}
