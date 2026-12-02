// ─────────────────────────────────────────────────────────────────────
// WHAT A PERSON AGREED TO WHEN THEY SIGNED UP, word for word.
//
// The founder, 2026-12-02 ("before any email blast or launch post"): the
// /signup form says under its button what we will email, and offers, unticked,
// product updates on top. Each row in public.waitlist_signups records the
// version it was given (`consent_version`) and the box (`wants_updates`), so
// the day someone asks "what did I agree to?" the answer is the words below
// for that version, not whatever the form says by then.
//
// ⚠ A VERSION'S WORDS NEVER CHANGE. To change what the form says, add a new
// version (today's date) with the new words and point CONSENT_VERSION at it;
// leave the old one here. consent.test.ts holds a copy of every version's
// words, so editing one in place fails the build, and waitlist.test.tsx checks
// the form shows exactly the current version's words.
//
// ⚠ The line ends with the words of its link (PRIVACY_WORDS), which the form
// renders as a link to PRIVACY_PATH; the rest of the line is plain text.
// ─────────────────────────────────────────────────────────────────────

export type ConsentWords = {
  /** The line under the button, exactly as shown, its link's words last. */
  readonly line: string;
  /** The label of the optional, unticked box above the button. */
  readonly updates: string;
};

/** The link at the end of the line. */
export const PRIVACY_PATH = "/privacy";
export const PRIVACY_WORDS = "Privacy Policy";

/** Every version ever shown, oldest first. Never edit one; add one. */
export const CONSENT_TEXTS = {
  "2026-12-02": {
    line: "We'll email you when Occupella opens and about early access. Unsubscribe anytime. Privacy Policy",
    updates: "Also send me occasional product updates",
  },
} as const satisfies Record<string, ConsentWords>;

export type ConsentVersion = keyof typeof CONSENT_TEXTS;

/** The version the form shows today, sent with every sign-up (at most 40 characters). */
export const CONSENT_VERSION: ConsentVersion = "2026-12-02";

/** The words of the version shown today. */
export const CONSENT: ConsentWords = CONSENT_TEXTS[CONSENT_VERSION];

/** The line without its link's words: the plain text before the link. */
export function lineBeforeLink(words: ConsentWords = CONSENT): string {
  if (!words.line.endsWith(PRIVACY_WORDS)) throw new Error("A consent line must end with its link's words.");
  return words.line.slice(0, -PRIVACY_WORDS.length);
}
