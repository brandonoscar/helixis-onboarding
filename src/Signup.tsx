import Waitlist from "./components/Waitlist";
import { PhotoFigure, SitePageShell } from "./Site";
import { GITHUB_URL } from "./lib/urls";
import { PAGE_PHOTOS } from "./photos";

// ─────────────────────────────────────────────────────────────────────
// /signup — where every "Sign up" on the site goes.
//
// The founder, 2026-12-02: "it shouldn't be like a landing page, you should
// click sign up and it take you to a new page". So the form left the home page
// for this one.
//
// ⚠ NO ACCOUNT IS MADE HERE. The hosted version, app.occupella.com, is not open
// to new companies, so the page says that first, and the form
// (components/Waitlist.tsx) only puts an email in public.waitlist_signups,
// with "/signup" as its source. The wizard at /start is not linked from any
// marketing page (claims.test.ts).
//
// ⚠ EVERYTHING IN THE CODE IS AVAILABLE (founder, 2026-12-02: "its an open
// source project they set it up so dont limit the project"). The waitlist is
// for the hosted version only; the line under the form says the code, with
// everything in it, is on GitHub today.
//
// ⚠ NO CLOSING BAND: its button would be "Sign up" to this same page.
// ─────────────────────────────────────────────────────────────────────

export const SIGNUP_LEDE =
  "Occupella's hosted version isn't open to new companies yet. Leave your email and we'll write to you when it opens.";

const css = `
  .su-main { padding: 48px 0 clamp(80px, 10vw, 128px); }
  .su-grid { display: grid; gap: 48px; align-items: start; }
  @media (min-width: 1024px) { .su-grid { grid-template-columns: 6fr 5fr; gap: 72px; } }
  .su-code { margin-top: 32px; max-width: 560px; font-size: 16px; line-height: 1.6; color: var(--ink-muted); }
  .su-photo { margin: 0; }
  .su-photo img {
    display: block; width: 100%; height: auto; aspect-ratio: 4 / 5; max-height: 560px;
    object-fit: cover; border-radius: 14px; filter: saturate(0.85);
  }
  @media (max-width: 1023px) { .su-photo img { aspect-ratio: 3 / 2; max-height: 360px; } }
`;

export default function Signup() {
  return (
    <SitePageShell title="Sign up for Occupella" lede={SIGNUP_LEDE} css={css} close={null}>
      <section className="su-main" data-cta="signup_page">
        <div className="lp-wrap su-grid">
          <div>
            <Waitlist />
            <p className="su-code">
              The code is on <a href={GITHUB_URL}>GitHub</a> today, free to run on your own server.
              Everything in it is yours to use there, online rent payments and the owner and tenant
              portals included.
            </p>
          </div>
          <PhotoFigure photo={PAGE_PHOTOS["/signup"]} className="lp-photo su-photo" />
        </div>
      </section>
    </SitePageShell>
  );
}
