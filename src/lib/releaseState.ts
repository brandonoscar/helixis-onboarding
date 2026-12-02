/**
 * What the site may say is available, in one place.
 *
 * The site copy the founder approved on 2026-11-22 has lines that are only
 * true once a piece of work is finished. Each such line reads one of the
 * constants below, and while the constant is false the page shows a fallback
 * that is true today. Flipping a constant is the whole change:
 * src/releaseState.test.tsx renders the pages with each one on and off and
 * checks what a visitor reads either way.
 *
 * ⚠ SINCE 2026-12-02 THE SITE SPEAKS FOR THE OPEN-SOURCE PMS (founder: "we
 * also need to say everything is avaible because techically it is the online
 * payments is avaible its an open source project they set it up so dont limit
 * the project"). Anything built in Occupella-PMS is available to anyone who
 * runs it, so a flag about something in the code is on, and its line speaks of
 * "your copy", never of sign-in on app.occupella.com. Only BOOKS_LIVE is about
 * the hosted version, and it stays off until the hosted books open.
 *
 * ⚠ Flip BOOKS_LIVE only once its "true when" holds, checked on the hosted
 * app, not from a doc or a merged PR.
 */

/**
 * [after A] The hosted books are running: app.occupella.com/books/health
 * answers 200 (on 2026-11-22 it answers 503).
 *
 * On: the home hero's note adds "or use ours at no cost". Since 2026-12-02 the
 * home page is the code and a "Sign up" link, with no Open source or Connect
 * the AI section of its own, and /features' "Connect your own AI" shows either
 * way, as part of the open-source PMS.
 *
 * ⚠ It does not open sign-up: every page's "Sign up" goes to /signup, which
 * takes an email for later (components/Waitlist.tsx), until the founder says
 * sign-up is open.
 */
export const BOOKS_LIVE: boolean = false;

/**
 * The emails the books write by themselves, in the open-source PMS
 * (Occupella-PMS src/pms/notices.py): sent once the server's email is set up
 * (PMS_EMAIL_SENDER), each turned on in Company setup. On since 2026-12-02,
 * as the code has them; the copy says they need the server's email.
 *
 * On: /features shows "Emails the books send by themselves".
 */
export const BOOKS_EMAIL_LIVE: boolean = true;

/**
 * Owner and tenant portals, in the open-source PMS (Occupella-PMS ADR 0012:
 * owners and tenants sign in to the company's own copy with the email they
 * were invited at). On since 2026-12-02.
 *
 * On: no Coming chip on the owner and tenant portals (/features,
 * /solutions/owner-reporting) or tenant requests (/features,
 * /solutions/maintenance), and no "once sign-in arrives". (The home page's
 * tour of the portals went on 2026-12-02.)
 */
export const PORTALS_LIVE: boolean = true;

/**
 * [after G] The chat can't change records: the Buildium and Rentvine write
 * tools are gone from the hosted chat. True since app.occupella.com's build
 * cae52a9bd (founder's brief, 2026-12-02), which runs the chat with no
 * property-management write tools.
 *
 * On: /security's "The assistant can't move money" loses its Coming chip and
 * takes the new wording, and /features' AI section says the assistant has no
 * tool that records a payment, with Occupella's hosted assistant reading the
 * books still listed under Not available yet.
 */
export const CHAT_READS_ONLY: boolean = true;
