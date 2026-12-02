import { Blocks, Checks, SectionHead, SitePageShell, type Block } from "./Site";
import { BOOKS_EMAIL_LIVE, CHAT_READS_ONLY, PORTALS_LIVE } from "./lib/releaseState";
import { PAGE_PHOTOS } from "./photos";

// ─────────────────────────────────────────────────────────────────────
// /features — what Occupella does, in detail.
//
// ⚠ EVERY LINE ON THIS PAGE IS A CLAIM SOMEBODY WILL TEST WITHIN TEN MINUTES
// OF READING IT. The source is the free PMS the hosted product is built on:
// Occupella-PMS, whose CLAUDE.md lists what is built and the rule behind each
// line (founder, 2026-11-13: "read what is really built"). The copy is the
// founder's of 2026-11-22.
//
// ⚠ EVERYTHING IN THE CODE IS AVAILABLE (founder, 2026-12-02: "its an open
// source project they set it up so dont limit the project"). Online rent
// payments, autopay, owners paying in, the portals, tenant requests and
// messages, the emails the books send and connecting your own AI are all in
// Occupella-PMS, so they are described as available to anyone who runs it,
// with no Coming chip. Only the hosted version at app.occupella.com waits for
// sign-up. The last section, "Not available yet", lists what the code does
// NOT have: Occupella's hosted assistant reading the books (any AI connected
// by API key can), sending listings to other sites, tenant screening.
//
// The flags in src/lib/releaseState.ts still choose some lines:
//   · PORTALS_LIVE (on): the portals and tenant requests carry no chip;
//   · BOOKS_EMAIL_LIVE (on): "Emails the books send by themselves" appears;
//   · CHAT_READS_ONLY (on): the AI section's new wording.
// "Connect your own AI" shows whatever BOOKS_LIVE says: it is the PMS's, not
// the hosted app's.
//
// ⚠ THE SPECIFICS ARE THE POINT (founder direction, 2026-09-04: "get nitty
// gritty"). Replace a specific with a better specific, never with an
// adjective.
//
// ⚠ PAYMENTS (Occupella-PMS ADR 0009 and 0014, src/pms/payments.py,
// src/pms/connect.py): with the company's own Stripe keys, tenants pay by
// bank (ACH) only; card and bank both only through a server that runs a
// Stripe Connect platform. The page says exactly that.
//
// ⚠ NOT CLAIMED, each deliberately:
//   · That the hosted books send email. The emails section says each needs the
//     server's email set up (PMS_EMAIL_SENDER).
//   · "Can't merge" for any check: neither repository's main branch requires
//     checks to pass (measured 2026-11-22), so the testing section says what
//     runs, and when.
//   · Screening. The PMS has a hook for a screening partner and none is
//     connected; the leasing section says Occupella doesn't screen.
//   · Texting, listing syndication, HOA management, bank feeds, 1099 e-filing,
//     mailing, renters insurance sales, credit reporting. None is offered,
//     and the wording near each neighbour (listings, statements, 1099s,
//     reconciliation, insurance) says so rather than leave it implied.
//   · Per-state rules beyond the two the books apply: the rent increase
//     notice for five states (src/pms/rent_notice.py) and the deposit due
//     date on the strictest deadline found.
//
// ⚠ The section ids (trust-accounting, rent, bills-and-owners, month-end,
// ai-assistant) are link targets for the site menu. nav.test.tsx fails if one
// is renamed without the menu.
// ─────────────────────────────────────────────────────────────────────

const css = `
  .ft-band { margin-top: clamp(80px, 10vw, 128px); padding: clamp(64px, 8vw, 104px) 0; background: var(--band); }
  .ft-band .lp-block { border-top-color: rgba(14, 22, 32, 0.12); }
`;

const TRUST: Block[] = [
  {
    t: "Each kind of money in its own account",
    b: "Tenants' security deposits sit in a security deposit trust account and everything else you hold in an operating one. A posting into the wrong kind is refused.",
  },
  {
    t: "Every account balances on every posting",
    b: "A trust bank account's cash must equal what it holds for owners, prepaid rent, deposits, vendors and your company's fees, or the posting doesn't go through. Month-end matches it to the bank statement.",
  },
  {
    t: "A ledger that's never rewritten",
    b: "Nothing is edited or deleted. A mistake is fixed with a reversing entry. Every change goes in an audit log, naming the staff member who made it.",
  },
  {
    t: "Closed months stay closed",
    b: "An approved month-end closes its account through that day, so a late correction goes in the next open month. A closed year takes nothing dated in it.",
  },
  {
    t: "Your fees out of trust on time",
    b: "Fees you've earned are listed with the last day to take them out of trust: 25 days after the oldest, the strictest state deadline we found.",
  },
  {
    t: "Reserves and shares",
    b: "Each owner's reserve stays in the account when bills and draws are paid. A property owned in shares splits payments and bills by them, to the cent.",
  },
];

const RENT: Block[] = [
  {
    t: "The rent roll",
    b: "Every lease, current, upcoming, ended or owing, with days left, rent, market rent, deposits and balance, a page at a time.",
  },
  {
    t: "Rent posts by itself",
    b: "Each night, rent and monthly charges such as pet rent or parking post on their due day, prorated by the day when a lease starts or ends mid-month. A due day can be any day from the 1st to the 28th.",
  },
  {
    t: "Late fees and NSF fees",
    b: "Each property's late fee terms: grace days, a flat fee, a percent of what's unpaid and a cap. A rent still open when its grace ends gets one late fee. A returned payment is charged the NSF fee once.",
  },
  {
    t: "Payments and receipts",
    b: "Record a check, money order, EFT or cash, or a bank's file of many, or let tenants pay online. A payment pays rent before other charges, anything over is prepaid rent, and each one has a PDF receipt.",
  },
  {
    t: "Leases and e-signing",
    b: "Draft a lease on your own PDF or on a template filled in from its terms. Each signer agrees to sign electronically and signs on Occupella's own page. Once everyone has signed, you activate it and it becomes the lease, with a signing certificate kept beside it.",
  },
  {
    t: "Renewals and holds",
    b: "A lease whose term runs out goes month to month at the same rent. When you file an eviction, a payment hold keeps payments from being applied until someone accepts them.",
  },
];

const BILLS: Block[] = [
  {
    t: "Bills",
    b: "Enter a bill once per vendor reference, split across expense accounts or shared across properties. It holds its amount in the owner's account until it is paid, and reads Short when the owner can't cover it.",
  },
  {
    t: "Owner approvals",
    b: "A bill over the owner's approval limit waits for their approval. Staff record an approval given by phone, email or in person, naming who took it.",
  },
  {
    t: "Paying bills",
    b: "Pay several bills at once, by check with its number or by ACH, all or none. Pay part of a bill when that is what was agreed.",
  },
  {
    t: "Owner draws",
    b: "Pay owners what is above their reserve and unpaid bills, several at once. On your draw day the nightly run prepares each owner's draw, and nothing is paid until you approve it.",
  },
  {
    t: "ACH files and checks",
    b: "Occupella writes the NACHA file to upload to your bank, and checks to print on pre-printed stock, numbered on. Your bank moves the money; Occupella records it.",
  },
  {
    t: "Management fees",
    b: "Each owner's agreement sets a percent of rent collected, a minimum and a flat fee. Collect fees by hand, or have the nightly run take last month's by itself.",
  },
];

const MONTH_END: Block[] = [
  {
    t: "Bank reconciliation",
    b: "Import the statement file you download from your bank, CSV or OFX, match its lines to the books, and approve. One person prepares it and another approves it.",
  },
  {
    t: "Three-way reconciliation",
    b: "The bank's balance, the book balance and what each owner, tenant and vendor holds, side by side, with what hadn't cleared listed.",
  },
  {
    t: "Owner statements",
    b: "Each owner's statement for any period; an income statement by Schedule E line, on cash or accrual basis, and a cash-basis statement across all owners; and the year-end summary with the year's 1099-MISC rents.",
  },
  {
    t: "1099 summary",
    b: "What each vendor was paid in a year, against the IRS threshold, for your 1099s. Occupella files nothing with the IRS.",
  },
  {
    t: "Reports",
    b: "Rent roll, delinquency, balance sheet, cash flow, general ledger, trial balance, budget against actual, vacancy and more, each on screen and as CSV, Excel or PDF.",
  },
  {
    t: "Your data, whole",
    b: "Download the ledger as CSV files, or every record, document and signed lease in one zip. The trust ledger's transfers over any dates export as journal entries for QuickBooks Desktop (IIF) and QuickBooks Online (CSV).",
  },
];

/** Paying online (Occupella-PMS ADR 0009, and 0014 for Stripe Connect). */
const PAYMENTS: Block[] = [
  {
    t: "Rent paid online",
    b: "Tenants pay from their portal, by bank (ACH), through your company's own Stripe account: an admin enters its keys in Company setup. Nothing reaches the books until Stripe reports the bank paid, and a payment the bank returns is a bounce.",
  },
  {
    t: "Card and bank through Stripe Connect",
    b: "On a server that runs a Stripe Connect platform, each company connects its own Stripe account, and tenants pay by bank or card. The money lands in the company's Stripe balance and pays out to its trust account.",
  },
  {
    t: "Autopay",
    b: "A tenant sets up autopay from the portal, a fixed amount each month or the balance due up to a limit they set. The nightly run starts each payment on its due day, and autopay stops by itself after two payments in a row don't go through.",
  },
  {
    t: "Owners add money",
    b: "An owner adds money to a property account from their portal, starting at what brings it back up to its reserve. It goes in as their contribution once the bank pays. An owner never pays a processing fee.",
  },
  {
    t: "Who pays the fee",
    b: "You choose whether the company or the tenant pays Stripe's fee on a bank payment, and a tenant sees it before paying. Occupella never sees an account number.",
  },
  {
    t: "What isn't online",
    b: "Rent you record by hand, by check, money order or cash, carries no fee. While a lease is on a payment hold, it takes no online payment.",
  },
];

// Owners and tenants sign in to the company's own copy (PORTALS_LIVE).
const PORTALS: Block[] = [
  {
    t: "For owners",
    b: "Their properties, units and who rents each, statements and the year-end, bills waiting for their approval, repairs and documents, and adding money to their account online.",
  },
  {
    t: "For tenants",
    b: "Their balance and ledger, paying rent online and autopay, the lease and its documents, repair requests with photos, renters insurance and a notice to move out.",
  },
  {
    t: "Messages and announcements",
    b: "Owners and tenants write to your company from the portal, and you post announcements to one property's tenants or all of them.",
  },
];

const MAINTENANCE: Block[] = [
  {
    t: "Work orders",
    b: "Open one for a property or a unit with its priority, what's wrong and the day it's due. Assign a vendor, schedule a visit window and close it, each step kept in order.",
  },
  {
    t: "Vendors without a login",
    b: "Send a vendor a link to the work orders assigned to them. They schedule the visit or say the work is done, and the timeline marks it as theirs.",
  },
  {
    t: "Insurance and W-9s",
    b: "Keep each vendor's W-9 and insurance policies. A vendor whose insurance ran out can't be assigned new work.",
  },
  {
    t: "Recurring jobs",
    b: "A job that comes back every 1 to 12 months opens by itself on its day, with its vendor and priority.",
  },
  {
    t: "From the job to the bill",
    b: "Create the vendor's bill from the work order, or charge the tenant a fee for damage they caused.",
  },
  {
    t: "Tenant requests",
    coming: !PORTALS_LIVE,
    b: "Tenants file repair requests from their portal, with the kind of repair, where in the unit and photos.",
  },
];

const LEASING: Block[] = [
  {
    t: "Listings",
    b: "List units that are vacant or coming free, with rent, the day they're available and photos, on a public listings page of your own. Listings aren't sent to other sites.",
  },
  {
    t: "Leads and showings",
    b: "Keep prospects and the unit they asked about, schedule showings and record how each went.",
  },
  {
    t: "Applications",
    b: "Each unit gets an application link. The form asks for the household, a previous landlord, an employer and proof of income, never a Social Security number or a birth date. Occupella doesn't screen applicants.",
  },
  {
    t: "From approval to lease",
    b: "Turn an approved application into a draft lease with its deposit and monthly charges and send it to sign. Once everyone has signed, you activate it and it becomes the lease.",
  },
  {
    t: "Renewals",
    b: "Leases ending in the next 90 days, with where each renewal stands. Before a rent increase, Occupella warns when the property's state asks for longer written notice (five states so far).",
  },
  {
    t: "Move-out and deposits",
    b: "Return deposits once a lease ends, keeping what is owed, with an itemized statement letter for each tenant. Each ended lease shows the day its deposit is due back: 14 days after the lease ends, or 10 when nothing is owed. That is the strictest deadline we found in any state, so it is on or before your state's. Your state's own deadline is on the deposit calculator.",
  },
];

const MORE = [
  "Section 8 and other housing assistance: the housing authority's share of rent charged to the authority and the tenant charged the rest, authority late fees, returned authority payments, and a compliance report of income certifications and inspections due",
  "LIHTC (tax credit) units: area income limits, income certifications, and the income and rent tests by unit",
  "Utility billing (RUBS): utility bills billed back to tenants by unit, square feet, occupants or submeter, never more than the bill",
  "Deposits: security, pet and key deposits held apart, deposit interest paid as a rent credit or added to the deposit, and deposits the owner holds outside trust",
  "Unapplied cash: money that came in and can't be matched yet, held in its own account until applied or refunded",
  "Chart of accounts with codes, your own kinds of fee, and expense accounts on Schedule E lines",
  "Budgets by property and month, beside what happened",
  "Property groups, to narrow every list to part of your portfolio",
  "Notice templates in your own words, filled in from a lease",
  "Staff roles for paying and approving, custom roles by area of work, and named signers on each trust account",
  "Calendar feeds of move-ins, lease ends, visits and bills due",
  "Year close: a finished year locked so nothing is dated in it",
];

/** The AI section once the chat can't change records (CHAT_READS_ONLY). */
const AI_READS_ONLY: Block[] = [
  {
    t: "What it does today",
    b: "A chat that works with your Gmail, Google Calendar and Google Drive, the documents you give it and the web.",
  },
  {
    t: "Fair housing guardrails",
    b: "It declines questions that would steer by a protected class, and doesn't offer a workaround after it declines. These cases are in the test suite, and a change that breaks one fails it.",
  },
  {
    t: "It can't move money",
    b: "The assistant has no tool that records a payment, a charge, a bill or a draw. It doesn't read your books yet. When it does, it will do so under a database role that can only read and propose.",
  },
];

/** Today's AI section, kept until CHAT_READS_ONLY. */
const AI_TODAY: Block[] = [
  {
    t: "Today",
    b: "A chat that works with your Gmail, Google Calendar and Google Drive, the documents you give it and the web.",
  },
  {
    t: "Fair housing guardrails",
    b: "It declines questions that would steer by a protected class, and doesn't offer a workaround after it declines.",
  },
  {
    t: "It can't move money",
    b: "When it works with your books, it can only read them and propose. It can't record a payment, a charge, a bill or a draw.",
  },
  {
    t: "Reading your books",
    coming: true,
    b: "Ask about rent, balances, bills and work orders in plain English, and it answers from your books.",
  },
  {
    t: "Drafts your staff approve",
    coming: true,
    b: "It proposes an email, a notice, a work order or a note. Nothing happens until someone on your staff approves it.",
  },
];

/** What the books email by themselves (Occupella-PMS src/pms/notices.py):
 *  each a setting in Company setup, but receipts and admin alerts, which have
 *  none. All of it only once the server's email is set up. */
const EMAILS =
  "Once your server's email is set up, turn each on in Company setup: rent reminders before the due day, late notices, monthly owner statements with the PDF, work orders to vendors, and a low-balance alert to an owner whose account falls below its reserve. Each payment's receipt goes to its tenants, and your admins are emailed if a nightly run fails.";

/** The test suite, as the PMS's CI runs it (checked 2026-11-22 against Occupella-PMS main). */
const TESTED_EACH_CHANGE = [
  "Property tests that throw thousands of random sequences of postings at the ledger rules",
  "Fixed expected outputs for every report",
  "Accessibility checks against WCAG 2.2 AA on every page the browser tests reach",
];
const TESTED_EACH_NIGHT = [
  "A mutation run that breaks the ledger's money rules on purpose, one small change at a time, to prove a test catches each one",
  "Five years of a company's nightly runs replayed, with the books checked after each night",
  "A timed run of ten staff at once against a 1,000-unit company",
];

/** Not available yet: the page's last section. Only what the code doesn't
 *  have (founder, 2026-12-02): everything else is in the open-source PMS. */
const NOT_YET = [
  "Occupella's hosted assistant reading your books and proposing drafts your staff approve. Any AI you connect with an API key can do this today (see Connect your own AI).",
  "Listing syndication: listings are on your own public page, not sent to other sites.",
  "Tenant screening: Occupella doesn't screen applicants.",
];

/** Any AI, through the books' own API (Occupella-PMS ADR 0011: API keys,
 *  drafts, events and webhooks, the MCP server). Part of the open-source PMS,
 *  so shown whatever BOOKS_LIVE says (founder, 2026-12-02). It lived on the
 *  home page until the home page became the code and a sign-up link. */
export const CONNECT_AI =
  "It's in the open-source PMS, for any AI. An admin makes an API key in Settings. Software with that key can read your books and propose an email, a notice, a work order or a note. Nothing happens until someone on your staff approves it. The key's database role can't record a payment, a charge, a bill or a draw. There is an MCP server for AI tools that speak it, and a feed of events with signed webhooks.";

export default function Features() {
  return (
    <SitePageShell
      active="features"
      title="Everything Occupella does"
      lede={
        <>
          The books for a property management company, with trust accounting under every page.
          Free and open source (Apache-2.0): everything on this page is in the code, for anyone
          who runs it. What the code doesn&rsquo;t do is listed at the bottom.
        </>
      }
      css={css}
      photo={PAGE_PHOTOS["/features"]}
      close={{
        title: "Run your books in Occupella",
        body: "The code is on GitHub today, free to run on your own server. Occupella's hosted version isn't open to new companies yet: sign up and we'll email you when it opens.",
      }}
    >
      <section className="lp-section lp-anchor" id="trust-accounting" style={{ paddingTop: 72 }}>
        <div className="lp-wrap">
          <SectionHead title="Trust accounting">
            The rules below are kept by the database itself, on every posting, whoever makes it.
          </SectionHead>
          <Blocks items={TRUST} cols={3} />
        </div>
      </section>

      <section className="lp-section lp-anchor" id="rent">
        <div className="lp-wrap">
          <SectionHead title="Rent, leases and the rent roll">
            Rent and late fees post by themselves every night. You record what comes in.
          </SectionHead>
          <a className="lp-textlink" href="/solutions/delinquency" style={{ display: "inline-block", marginTop: 16 }}>
            Late rent, in detail
          </a>
          <Blocks items={RENT} cols={3} />
        </div>
      </section>

      <section className="ft-band lp-anchor" id="bills-and-owners">
        <div className="lp-wrap">
          <SectionHead title="Bills, owners and draws">
            Each owner&rsquo;s money is tracked from the rent that comes in to the draw that goes
            out.
          </SectionHead>
          <a className="lp-textlink" href="/solutions/owner-reporting" style={{ display: "inline-block", marginTop: 16 }}>
            Owner reporting, in detail
          </a>
          <Blocks items={BILLS} cols={3} />
        </div>
      </section>

      <section className="lp-section lp-anchor" id="month-end">
        <div className="lp-wrap">
          <SectionHead title="Month-end and reports">
            Reconcile each trust bank account against the bank, then read every report from the
            same books.
          </SectionHead>
          <Blocks items={MONTH_END} cols={3} />
        </div>
      </section>

      <section className="ft-band lp-anchor" id="payments">
        <div className="lp-wrap">
          <SectionHead title="Rent and owner money paid online">
            Through your company&rsquo;s own Stripe account. In a copy you run with your own
            Stripe keys, the only cost is Stripe&rsquo;s own fee.
          </SectionHead>
          <Blocks items={PAYMENTS} cols={3} />
        </div>
      </section>

      <section className="lp-section lp-anchor" id="portals">
        <div className="lp-wrap">
          <SectionHead title="Owner and tenant portals" coming={!PORTALS_LIVE}>
            {PORTALS_LIVE
              ? "Owners and tenants sign in to your copy with the email you invite them at."
              : "The portals are built. Owners and tenants sign in to them on app.occupella.com once that sign-in arrives."}
          </SectionHead>
          <Blocks items={PORTALS} cols={3} />
        </div>
      </section>

      <section className="lp-section lp-anchor" id="maintenance">
        <div className="lp-wrap">
          <SectionHead title="Maintenance, work orders and vendors" />
          <a className="lp-textlink" href="/solutions/maintenance" style={{ display: "inline-block", marginTop: 16 }}>
            Maintenance, in detail
          </a>
          <Blocks items={MAINTENANCE} cols={3} />
        </div>
      </section>

      <section className="lp-section lp-anchor" id="leasing">
        <div className="lp-wrap">
          <SectionHead title="Leasing, renewals and move-out" />
          <a className="lp-textlink" href="/solutions/leasing" style={{ display: "inline-block", marginTop: 16 }}>
            Leasing, in detail
          </a>
          <Blocks items={LEASING} cols={3} />
        </div>
      </section>

      <section className="lp-section lp-anchor" id="more">
        <div className="lp-wrap">
          <SectionHead title="Also in the books" />
          <Checks items={MORE} />
        </div>
      </section>

      {BOOKS_EMAIL_LIVE ? (
        <section className="lp-section lp-anchor" id="emails">
          <div className="lp-wrap">
            <SectionHead title="Emails the books send by themselves">{EMAILS}</SectionHead>
          </div>
        </section>
      ) : null}

      <section className="lp-section lp-anchor" id="switching">
        <div className="lp-wrap">
          <SectionHead title="Switching from another system">
            The switching tool brings your roster, open charges, unpaid bills and opening
            balances over from CSV files, and keeps your old system&rsquo;s history beside the
            books.
          </SectionHead>
          <a className="lp-textlink" href="/integrations" style={{ display: "inline-block", marginTop: 24 }}>
            How switching works →
          </a>
        </div>
      </section>

      <section className="lp-section lp-anchor" id="connect-ai">
        <div className="lp-wrap">
          <SectionHead title="Connect your own AI">{CONNECT_AI}</SectionHead>
        </div>
      </section>

      <section className="lp-section lp-anchor" id="testing">
        <div className="lp-wrap">
          <SectionHead title="How the books are tested">
            Every change to the books runs these on GitHub:
          </SectionHead>
          <Checks items={TESTED_EACH_CHANGE} />
          <p className="lp-body" style={{ marginTop: 32 }}>
            And each night:
          </p>
          <Checks items={TESTED_EACH_NIGHT} />
          <p className="lp-body" style={{ marginTop: 32 }}>
            It&rsquo;s all public in the repo.
          </p>
        </div>
      </section>

      <section className="ft-band lp-anchor" id="ai-assistant">
        <div className="lp-wrap">
          <SectionHead title="The AI assistant">
            A paid add-on. Everything above works without it.
          </SectionHead>
          <a className="lp-textlink" href="/pricing#ai-assistant" style={{ display: "inline-block", marginTop: 16 }}>
            What it costs
          </a>
          <Blocks items={CHAT_READS_ONLY ? AI_READS_ONLY : AI_TODAY} cols={3} />
        </div>
      </section>

      <section className="lp-section lp-anchor" id="not-yet" data-not-yet>
        <div className="lp-wrap">
          <SectionHead title="Not available yet" />
          <Checks items={NOT_YET} />
        </div>
      </section>
    </SitePageShell>
  );
}
