import { Blocks, SectionHead, SitePageShell, type Block } from "../Site";
import { PORTALS_LIVE } from "../lib/releaseState";
import { PAGE_PHOTOS } from "../photos";

// ─────────────────────────────────────────────────────────────────────
// /solutions/owner-reporting: one job, an owner's money, from the rent that
// comes in to the statement and the draw.
//
// ⚠ EVERY LINE IS CHECKED AGAINST THE BOOKS (Occupella-PMS CLAUDE.md: the
// owner money loop, owners' fees, owner draws and payout files, ownership
// shares, bill markups, owner year-end, the income statements, budgets;
// trust_report_owner_statement takes any period). It was the Buildium
// assistant's page until 2026-11-13.
//
// ⚠ NOT CLAIMED: mailing anything. Statements emailed to owners each month
// need the server's email, and the page says so. The owner portal is in the
// open-source PMS: owners sign in to the company's own copy (PORTALS_LIVE,
// src/lib/releaseState.ts, on since 2026-12-02), and add money to their
// account online there (Occupella-PMS src/pms/api/owner_payments.py).
// ─────────────────────────────────────────────────────────────────────

const STATEMENTS: Block[] = [
  {
    t: "Owner statements",
    b: "An owner's statement for any period: opening balance, rent collected, fees, bills, draws and contributions, closing balance.",
  },
  {
    t: "Income statements",
    b: "Income statements for one owner, on cash or accrual basis, and on cash basis across all owners. Each counts by what each charge was, with each line on its Schedule E line.",
  },
  {
    t: "The year-end",
    b: "Each property account's year, added up across the owner's properties, with the year's 1099-MISC rents. Occupella files nothing.",
  },
  {
    t: "Budgets",
    b: "Set a property's budget month by month, and read it beside what happened.",
  },
];

const DRAWS: Block[] = [
  {
    t: "What is available",
    b: "An owner is paid what is above their reserve and the bills not yet paid, so a draw never pays out money a bill is holding.",
  },
  {
    t: "Your draw day",
    b: "On the day of the month you pick, the nightly run prepares each owner's draw. Nothing is paid until you approve it.",
  },
  {
    t: "ACH file or check",
    b: "Each owner is paid their way. Occupella writes the NACHA file for your bank and checks for your pre-printed stock, and your bank moves the money.",
  },
  {
    t: "Owners who share a property",
    b: "Payments, bills and fees split by each owner's share, to the cent, with the cents left over placed the same way every time.",
  },
];

const FEES: Block[] = [
  {
    t: "Management fees",
    b: "A percent of rent collected, a minimum and a flat fee, from each owner's agreement. Collect them by hand for a period, or have the nightly run take last month's by itself.",
  },
  {
    t: "Other fees and markups",
    b: "Take an inspection or lease-up fee from an owner with what it is for, and add the agreement's markup to a bill.",
  },
  {
    t: "Contributions",
    b: "Record money an owner sends in to cover a bill or rebuild their reserve.",
  },
];

export default function OwnerReporting() {
  return (
    <SitePageShell
      active="solutions"
      title="Owner reporting, from the rent to the draw"
      lede={
        <>
          Each owner&rsquo;s money is tracked in trust from the first rent payment to the draw.
          Statements, the year-end and the income statement come from the same books, so they
          agree with each other.
        </>
      }
      photo={PAGE_PHOTOS["/solutions/owner-reporting"]}
    >
      <section className="lp-section" style={{ paddingTop: 72 }}>
        <div className="lp-wrap">
          <SectionHead title="Statements and the year-end" />
          <Blocks items={STATEMENTS} />
        </div>
      </section>

      <section className="lp-section">
        <div className="lp-wrap">
          <SectionHead title="Paying owners" />
          <Blocks items={DRAWS} />
        </div>
      </section>

      <section className="lp-section">
        <div className="lp-wrap">
          <SectionHead title="Fees" />
          <Blocks items={FEES} cols={3} />
        </div>
      </section>

      <section className="lp-section">
        <div className="lp-wrap">
          <SectionHead title="The owner portal" coming={!PORTALS_LIVE}>
            Owners read their statements and the year-end, approve bills over their limit, see
            repairs at their properties and add money to their account online.
            {PORTALS_LIVE
              ? " They sign in to your copy with the email you invite them at. Once your server's email is set up, each owner can get last month's statement by email, with the PDF."
              : " They sign in on app.occupella.com once owner sign-in arrives. Until then, staff record an approval an owner gives by phone, email or in person."}
          </SectionHead>
        </div>
      </section>
    </SitePageShell>
  );
}
