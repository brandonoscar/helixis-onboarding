import Waitlist from "./components/Waitlist";
import { SitePageShell } from "./Site";
import { GITHUB_URL } from "./lib/urls";

// ─────────────────────────────────────────────────────────────────────
// /signup — where every "Sign up" on the site goes.
//
// The founder, 2026-12-02: "it shouldn't be like a landing page, you should
// click sign up and it take you to a new page". So the form left the home page
// for this one.
//
// ⚠ NO ACCOUNT IS MADE HERE. app.occupella.com is not open to new companies,
// so the page says that first, and the form (components/Waitlist.tsx) only
// puts an email in public.waitlist_signups, with "/signup" as its source.
// The wizard at /start is not linked from any marketing page
// (claims.test.ts).
//
// ⚠ NO CLOSING BAND: its button would be "Sign up" to this same page.
// ─────────────────────────────────────────────────────────────────────

export const SIGNUP_LEDE =
  "Occupella isn't open to new companies yet. Leave your email and we'll write to you when it opens.";

const css = `
  .su-main { padding: 48px 0 clamp(80px, 10vw, 128px); }
  .su-code { margin-top: 32px; max-width: 560px; font-size: 16px; line-height: 1.6; color: var(--ink-muted); }
`;

export default function Signup() {
  return (
    <SitePageShell title="Sign up for Occupella" lede={SIGNUP_LEDE} css={css} close={null}>
      <section className="su-main" data-cta="signup_page">
        <div className="lp-wrap">
          <Waitlist />
          <p className="su-code">
            The code is on <a href={GITHUB_URL}>GitHub</a> today, free to run on your own server.
          </p>
        </div>
      </section>
    </SitePageShell>
  );
}
