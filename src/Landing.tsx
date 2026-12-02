import { CTA, Checks, SectionHead, SiteFooter, SiteNav, siteCss } from "./Site";
import { BOOKS_LIVE } from "./lib/releaseState";
import { GITHUB_URL, INSTALL_GUIDE_URL } from "./lib/urls";

// ─────────────────────────────────────────────────────────────────────
// LANDING — the front door.
//
// ⚠ ONE SHORT PAGE: THE CODE, AND "SIGN UP" TO A PAGE OF ITS OWN (founder,
// 2026-12-02: "I want the landing page to be the GitHub and a waiting list",
// then the same day: "it shouldn't be like a landing page, you should click
// sign up and it take you to a new page"). app.occupella.com is not open to
// new companies (its books answer 503), so the page says what the software is,
// sends people to the code on GitHub, offers "Sign up" to /signup (src/Signup.tsx,
// which says it isn't open yet and takes an email), and lists a few true facts
// drawn from the copy the founder approved on 2026-11-22. NO FORM HERE
// (claims.test.ts). The tour of the books, the steps from sign-up and the Not
// available yet list went with the hosted sign-up; /features keeps the whole
// story, and its Not available yet list.
//
// Built to a measured spec rather than a vibe (research pass 2026-08-19,
// against Linear / Vercel / Ramp / Cursor / Warp production frontends):
//
//   · Type — weight ceiling 600, negative tracking scaled to size
//     (-0.036em display → 0 at body), display line-height 1.05 against
//     body 1.5, POSITIVE tracking on the small caps eyebrow.
//   · Depth — surface ladder + 1px hairlines. No glassmorphism, no gradient
//     fills, one chromatic accent (--iris) and nothing else.
//   · Motion — ONE choreographed entrance (4 elements, 200ms stagger,
//     translateY(-10px): content settles DOWN into place, it doesn't
//     fly up); below the fold, 12px reveals on headers and cards only —
//     never on paragraphs, never re-triggered. Hover changes background or
//     hairline, never scale.
//   · Copy — sentence case, terminal period, ≤8-word headline, concrete
//     nouns, no adjectives.
//
// ⚠ WHAT OCCUPELLA IS (founder, 2026-11-13; AgenticHelixis
// docs/decisions/ADR-one-product.md): property management software, the
// "books", built on the free PMS (Occupella-PMS, its CLAUDE.md is the list of
// what is built). It is free and open source (Apache-2.0), and the AI
// assistant is a paid add-on. Everything in the code is available to anyone
// who runs it (founder, 2026-12-02: "its an open source project they set it up
// so dont limit the project"); only the hosted version waits for sign-up. The
// hero's note reads BOOKS_LIVE (src/lib/releaseState.ts), about the hosted
// books.
//
// ⚠ NEVER IMPLIED, because none is offered: a tenant-screening partner,
// texting, listing syndication, HOA management, bank feeds, 1099 e-filing,
// mailing, renters-insurance sales, credit reporting, SOC 2. claims.test.ts
// reads every page for the worst of these.
//
// ⚠ PICTURES (founder, 2026-11-15): the books themselves, captured from the
// PMS's own demo company (python -m pms.demo, its made-up names given
// realistic made-up ones), in public/shots/books/, and public-domain New York
// photographs, each credited on the page and in public/shots/photos/CREDITS.md.
// No picture shows anything the books don't do today.
// ─────────────────────────────────────────────────────────────────────

const css = `
  /* ── type scale ── */
  .lp-h1 {
    font-family: var(--font-display);
    font-optical-sizing: auto;
    font-size: clamp(40px, 4.8vw, 62px);
    font-weight: 560;
    line-height: 1.04;
    letter-spacing: -0.02em;
    text-wrap: balance;
    max-width: 13ch;
    /* Solid ink. It used to paint a grey fade through background-clip:
       text, which the redesign removed. */
    color: var(--ink);
  }

  /* ── hero: the words on the left; on the right a New York stoop with the
     rent roll laid over it ── */
  .lp-hero { padding: clamp(48px, 7vw, 88px) 0 0; }
  .lp-hero-grid { display: grid; gap: 48px; align-items: center; }
  @media (min-width: 1024px) { .lp-hero-grid { grid-template-columns: 5fr 7fr; gap: 56px; } }
  .lp-stage { position: relative; min-width: 0; padding-bottom: 28px; }
  .lp-stage-photo {
    display: block; width: 72%; height: auto; margin-left: auto; aspect-ratio: 4 / 5; max-height: 540px;
    object-fit: cover; object-position: 50% 35%; border-radius: 14px;
    filter: saturate(0.85) contrast(0.95);
  }
  .lp-stage .lp-shot { position: absolute; left: 0; bottom: 0; width: 92%; }
  .lp-credit { margin-top: 10px; font-size: 12px; line-height: 1.4; color: var(--ink-muted); }
  .lp-stage .lp-credit { position: absolute; right: 0; bottom: -26px; margin: 0; }
  @media (max-width: 1023px) {
    .lp-stage { padding-bottom: 0; }
    .lp-stage-photo { width: 100%; aspect-ratio: 3 / 2; max-height: 360px; }
    .lp-stage .lp-shot { position: relative; width: 94%; margin: -96px auto 0; }
    .lp-stage .lp-credit { position: static; margin-top: 10px; }
  }

  /* ── a screen of the books: the capture itself, a hairline and a soft
     shadow. No pretend browser chrome. ── */
  .lp-shot {
    margin: 0; border: 1px solid var(--line-strong); border-radius: 10px; overflow: hidden;
    background: #fff; box-shadow: 0 1px 2px rgba(14, 22, 32, 0.06), 0 18px 40px -18px rgba(14, 22, 32, 0.28);
  }
  .lp-shot img { display: block; width: 100%; height: auto; }

  /* ── inside Occupella: more screens of the demo company, two a row ── */
  .lp-gallery { margin-top: 36px; display: grid; gap: 40px 32px; }
  @media (min-width: 820px) { .lp-gallery { grid-template-columns: repeat(2, 1fr); } }
  .lp-gallery-item { margin: 0; min-width: 0; }
  .lp-gallery-item figcaption { margin-top: 14px; }
  .lp-gallery-t { display: block; font-size: 17px; font-weight: 600; color: var(--ink); }
  .lp-gallery-b { display: block; margin-top: 4px; font-size: 15px; line-height: 1.55; color: var(--ink-muted); }

  /* ── what's in the code, beside Soho's fire escapes ── */
  .lp-trust-photo {
    display: block; width: 100%; height: auto; aspect-ratio: 4 / 3; object-fit: cover; border-radius: 14px;
    filter: saturate(0.85);
  }
  .lp-trust-photo-wrap { margin-top: 32px; }
  .lp-hero-ctas { display: flex; align-items: center; gap: 18px; flex-wrap: wrap; }

  /* ── the page's one pale-blue band: what's in the code ── */
  .lp-band-bg { margin-top: clamp(80px, 10vw, 128px); padding: clamp(64px, 8vw, 104px) 0; background: var(--band); }
  .lp-band-bg .lp-list-item { border-top-color: rgba(14, 22, 32, 0.12); }
  .lp-split { display: grid; gap: 40px; align-items: start; }
  @media (min-width: 1024px) { .lp-split { grid-template-columns: 5fr 6fr; gap: 72px; } }
  .lp-split .lp-list { margin-top: 0; }
  .lp-links { display: flex; gap: 12px 24px; flex-wrap: wrap; margin-top: 28px; }
  .lp-last { padding-bottom: clamp(80px, 10vw, 128px); }

  /* Free tools: plain links in a row of three, one line each. They are the
     site's most linkable pages, and a link from the home page is what tells a
     crawler they matter. */
  .lp-tools { margin-top: 32px; display: grid; gap: 0 32px; border-top: 1px solid var(--line); }
  @media (min-width: 820px) { .lp-tools { grid-template-columns: repeat(3, 1fr); border-top: 0; } }
  .lp .lp-tool { display: block; padding: 18px 0; border-bottom: 1px solid var(--line); text-decoration: none; }
  @media (min-width: 820px) { .lp .lp-tool { border-bottom: 0; border-top: 1px solid var(--line); } }
  .lp-tool-t { display: block; font-size: 17px; font-weight: 600; color: var(--iris); }
  .lp-tool-b { display: block; margin-top: 6px; font-size: 15px; line-height: 1.55; color: var(--ink-muted); }

`;

/**
 * True today in the code on GitHub, each in the words the founder approved on
 * 2026-11-22 (the online payments line, 2026-12-02: Occupella-PMS ADR 0009).
 * The first three are kept by the PMS's own database on every posting, not by
 * a page.
 */
export const FACTS = [
  "On every posting, a trust bank account's book cash must equal what it holds for owners, tenants, vendors and you, or the posting is refused.",
  "Security deposits sit in their own trust bank account, apart from operating money.",
  "Each month, you import the bank statement and match it. One person prepares the reconciliation and another approves it.",
  "Tenants pay rent online by bank through your company's own Stripe account, and can set up autopay.",
  "Run your own copy with Docker and a daily backup.",
  "Switching from Buildium works from CSV files you export. Occupella is not affiliated with Buildium.",
];

// The photographs, each public domain, credited where it shows and in
// public/shots/photos/CREDITS.md (sidePhoto.test.ts checks both).
export const PHOTOS = {
  stoop: {
    src: "/shots/photos/upper-east-side-brownstone.jpg",
    width: 960,
    height: 1259,
    credit: "Photo: Carol M. Highsmith, Library of Congress",
  },
  soho: {
    src: "/shots/photos/soho-fire-escapes.jpg",
    width: 1400,
    height: 1104,
    credit: "Fire escapes in Soho. Photo: Carol M. Highsmith, Library of Congress",
  },
} as const;

// Screens of the books, 1600 x 1000, from the PMS's demo company. Every name
// in them is made up.
export const SHOT = { width: 1600, height: 1000 } as const;

/** The one screen of the books on the page, laid over the stoop. */
export const HERO_SHOT = {
  src: "/shots/books/rent-roll.jpg",
  alt: "Occupella's rent roll: each lease with its property, unit, tenants, start and end, rent, market rent, deposit and balance.",
} as const;

/**
 * More screens of the same demo company (2026-12-02, the founder: more of the
 * product on the page), each with its caption and words a screen reader reads.
 * Captured from Occupella-PMS main (29952d0); public/shots/books/README.md.
 */
export const GALLERY = [
  {
    src: "/shots/books/dashboard.jpg",
    title: "What needs attention",
    caption: "Late rent, a deposit due back, expired vendor insurance, month-ends to approve, draws ready.",
    alt: "The staff Dashboard's Needs attention list: a deposit due back, a vendor's expired insurance, an overdue bill, three late rents with Send reminder, two month-ends waiting for approval, owner draws ready and an application to review.",
  },
  {
    src: "/shots/books/property.jpg",
    title: "A 48-unit property",
    caption: "Each unit's size, tenant, rent, market rent and what they owe.",
    alt: "A property's units table: each unit with its bedrooms, baths and square feet, an Occupied badge, the tenant, the rent, the market rent and what they owe, with a link to the lease.",
  },
  {
    src: "/shots/books/lease-ledger.jpg",
    title: "A lease's ledger",
    caption: "Charges, payments and the running balance, with each payment's receipt.",
    alt: "A lease page on its Ledger tab: $675.00 balance due, the rent charge, a partial payment, the running balance, the payment's receipt, and PDF, CSV and Excel exports.",
  },
  {
    src: "/shots/books/receive-payment.jpg",
    title: "Receive a payment",
    caption: "Rent first, oldest first. Anything extra is held as prepaid rent, and the tenant is emailed a receipt.",
    alt: "The Receive payment side panel over a lease: $675.00 by check number 2104, paying what is owed, rent first, oldest first.",
  },
  {
    src: "/shots/books/bills.jpg",
    title: "Bills",
    caption: "Entered, waiting for the owner, ready to pay, short, partly paid.",
    alt: "The Bills page's Unpaid tab: six vendor bills, each with its due day, property, memo, reference, amount and status: partly paid and overdue, ready to pay, waiting for owner, and short.",
  },
  {
    src: "/shots/books/bill.jpg",
    title: "A bill the owner can't cover yet",
    caption: "What is held from the owner, and one button to ask them for the rest.",
    alt: "A $24,000.00 roof replacement bill marked Short: $3,040.00 held from the owner's balance, the $20,960.00 she needs to send, and a button to ask her for it.",
  },
  {
    src: "/shots/books/month-end.jpg",
    title: "Month-end",
    caption: "Bank against books, outstanding items, a difference of $0.00. One person prepares, another approves.",
    alt: "A trust bank account's reconciliation: bank balance, outstanding withdrawal, adjusted bank balance against book cash, a $0.00 difference and a Ties out badge, prepared by one staff member and waiting for another's approval.",
  },
  {
    src: "/shots/books/work-orders.jpg",
    title: "Work orders",
    caption: "Vendors, priority and status, on-call staff and recurring jobs.",
    alt: "The open work orders: four jobs, each with its property and unit, vendor, priority badge and status, with buttons for On call, Recurring and New work order.",
  },
  {
    src: "/shots/books/draft-lease.jpg",
    title: "Leases signed in Occupella",
    caption: "Each signer's progress, the signed PDF and its signing certificate.",
    alt: "A lease renewal partly signed: one of two signers has signed, with links to the lease PDF and its signing certificate.",
  },
  {
    src: "/shots/books/reports.jpg",
    title: "Reports",
    caption: "Balance sheet, income statements, cash flow, rent roll, delinquency, 1099s and more, as PDF, Excel or CSV.",
    alt: "The Reports page: financial, rentals, owners and vendors reports, from the balance sheet and income statements to the rent roll, delinquency, owner statements and the 1099 summary.",
  },
  {
    src: "/shots/books/owner-bills.jpg",
    title: "The owner's portal",
    caption: "Owners approve or decline bills over their limit, and send money when a bill is short.",
    alt: "An owner's Bills page: one bill paid, one waiting for their approval with Approve and Decline buttons, and one short on funds asking them to send $20,960.00.",
  },
  {
    src: "/shots/books/tenant-payments.jpg",
    title: "The tenant's portal",
    caption: "Every charge and payment from the opening balance, with a receipt for each.",
    alt: "A tenant's Payments page: rent charges and payments from the opening balance to the totals, each payment with its receipt, and PDF, CSV and Excel downloads.",
  },
] as const;

const TOOLS = [
  {
    href: "/tools/deposit-deadline",
    t: "Deposit return deadline calculator",
    b: "Pick a state and a move-out date to get the day the deposit is due back, with the statute.",
  },
  {
    href: "/tools/notice-period",
    t: "Notice period calculator",
    b: "The last day of a pay-or-quit notice, and the earliest a month-to-month tenancy can end.",
  },
  {
    href: "/state-laws",
    t: "Landlord rules by state",
    b: "Deposit caps, late fees, notice periods and source-of-income protection for all 50 states and DC.",
  },
];

export default function Landing() {
  return (
    <div className="lp">
      <style>{siteCss}</style>
      <style>{css}</style>

      <SiteNav active="home" />

      <header className="lp-hero" data-cta="hero">
        <div className="lp-wrap lp-hero-grid">
          <div>
            <h1 className="lp-h1 rise" style={{ "--d": "0ms" } as React.CSSProperties}>
              Free, open-source property management software.
            </h1>
            <p className="lp-lede rise" style={{ "--d": "200ms", marginTop: 20 } as React.CSSProperties}>
              With trust accounting built in: the rent roll, leases and e-signing, bills, owner
              draws, month-end and owner statements. Every trust bank account balances on every
              posting, or the posting doesn&rsquo;t go through.
            </p>
            <div className="lp-hero-ctas rise" style={{ "--d": "400ms", marginTop: 30 } as React.CSSProperties}>
              {/* The founder, 2026-11-15: the first button leads to the open-source repository,
                  where people read the code, run it and star it. Beside it, since 2026-12-02,
                  "Sign up" to /signup, in place of the hosted sign-up. */}
              <a className="btn btn-primary" href={GITHUB_URL} style={{ padding: "12px 24px", fontSize: 15 }}>
                Read the code on GitHub →
              </a>
              <a className="btn btn-secondary" href={CTA.href} style={{ padding: "12px 24px", fontSize: 15 }}>
                {CTA.label}
              </a>
            </div>
            <div className="lp-note rise" style={{ "--d": "400ms", marginTop: 16 } as React.CSSProperties}>
              {BOOKS_LIVE
                ? "Apache-2.0. Run it on your own server with one Docker command, or use ours at no cost."
                : "Apache-2.0. Run it on your own server with one Docker command."}
            </div>
          </div>
          <div className="lp-stage">
            <img
              className="lp-stage-photo"
              src={PHOTOS.stoop.src}
              width={PHOTOS.stoop.width}
              height={PHOTOS.stoop.height}
              alt=""
              fetchPriority="high"
              decoding="async"
            />
            <figure className="lp-shot">
              <img
                src={HERO_SHOT.src}
                alt={HERO_SHOT.alt}
                width={SHOT.width}
                height={SHOT.height}
                loading="eager"
                decoding="async"
              />
            </figure>
            <p className="lp-credit">{PHOTOS.stoop.credit}</p>
          </div>
        </div>
      </header>

      <section className="lp-section" id="inside">
        <div className="lp-wrap">
          <SectionHead title="Inside Occupella.">
            Screens from the demo company that ships with the code. Every name in them is made up.
          </SectionHead>
          <div className="lp-gallery">
            {GALLERY.map((g) => (
              <figure className="lp-gallery-item" key={g.src}>
                <div className="lp-shot">
                  <img src={g.src} alt={g.alt} width={SHOT.width} height={SHOT.height} loading="lazy" decoding="async" />
                </div>
                <figcaption>
                  <span className="lp-gallery-t">{g.title}</span>
                  <span className="lp-gallery-b">{g.caption}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <section className="lp-band-bg" id="in-the-code">
        <div className="lp-wrap">
          <div className="lp-split">
            <div>
              <SectionHead title="What’s in the code." />
              <div className="lp-trust-photo-wrap">
                <img
                  className="lp-trust-photo"
                  src={PHOTOS.soho.src}
                  width={PHOTOS.soho.width}
                  height={PHOTOS.soho.height}
                  alt=""
                  loading="lazy"
                  decoding="async"
                />
                <p className="lp-credit">{PHOTOS.soho.credit}</p>
              </div>
            </div>
            <div>
              <Checks items={FACTS} />
              <div className="lp-links">
                <a className="lp-textlink" href="/features">
                  Everything Occupella does →
                </a>
                <a className="lp-textlink" href="/integrations/buildium">
                  How switching from Buildium works →
                </a>
                <a className="lp-textlink" href={INSTALL_GUIDE_URL}>
                  Install guide →
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="lp-section lp-last" id="free-tools">
        <div className="lp-wrap">
          <SectionHead title="Free tools for property managers">
            Built from Occupella&rsquo;s state-by-state rules data. No sign-up.
          </SectionHead>
          <div className="lp-tools">
            {TOOLS.map((t) => (
              <a className="lp-tool" href={t.href} key={t.href}>
                <span className="lp-tool-t">{t.t}</span>
                <span className="lp-tool-b">{t.b}</span>
              </a>
            ))}
          </div>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
