// @vitest-environment node
/**
 * What the site claims, read from the prerendered pages.
 *
 * ⚠ SINCE 2026-11-13 OCCUPELLA IS THE BOOKS (founder; AgenticHelixis
 * docs/decisions/ADR-one-product.md): property management software, free to
 * use, with the AI assistant as a paid add-on. The Buildium connector left
 * the product, and some things are coming while others are not offered at
 * all. Each rule below is one of the founder's, checked on the rendered HTML,
 * the same bytes a visitor and a crawler get, so a comment explaining a rule
 * can neither satisfy it nor trip it.
 *
 * Re-pointed from textingStatus.test.ts, which pinned "Texting: not available
 * yet" on three pages. Texting is no longer offered or implied at all, so the
 * label went and this checks that no page offers it.
 *
 * Re-pointed again for the founder's copy of 2026-11-22: what isn't ready sits
 * in one labelled part of a page, "Not available yet" (marked data-not-yet),
 * instead of a Coming chip beside it. The portals keep their Coming chips
 * until PORTALS_LIVE (src/lib/releaseState.ts); releaseState.test.tsx renders
 * the pages with each flag on and off.
 *
 * And for the founder's calls of 2026-12-02 ("I want the landing page to be the
 * GitHub and a waiting list", then "it shouldn't be like a landing page, you
 * should click sign up and it take you to a new page"): app.occupella.com is
 * not open to new companies, so no page makes an account. Every call to action
 * is "Sign up", a link to /signup, which says it isn't open yet and holds the
 * one form; the home page is the code on GitHub, that link and a few facts.
 *
 * And for the founder's call later on 2026-12-02 ("say everything is avaible
 * ... its an open source project they set it up so dont limit the project"):
 * what is in Occupella-PMS (online payments, autopay, the portals, tenant
 * requests, the emails the books send, connecting your own AI) is described as
 * available to anyone who runs it, and only the hosted version waits on
 * /signup. What the code doesn't have stays said plainly.
 */
import { describe, expect, it } from 'vitest'

import { SIGNUP_PATH } from './components/Waitlist'
import { render } from './entry-server'
import { PORTALS_LIVE } from './lib/releaseState'
import { APP_URL, DEMO_URL, GITHUB_URL } from './lib/urls'
import { OFFER, PAYMENTS_NOTE, PLANS } from './Pricing'
import { MARKETING_ROUTES, routeFor } from './seo/routes'

/** Visible text only: tags dropped, entities and whitespace collapsed. */
function text(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&[a-z#0-9]+;/gi, ' ')
    .replace(/\s+/g, ' ')
}

/**
 * The pages that speak for the product. Left out: the legal pages, which
 * another change publishes (src/legal/publish.ts) and which carriers read as
 * written, and blog posts, which are dated engineering notes about
 * Buildium's API, not claims about Occupella.
 */
const LEGAL = new Set(['/terms', '/privacy', '/sms', '/dpa'])
const PAGES = MARKETING_ROUTES.filter((r) => !LEGAL.has(r.path) && r.name !== 'blog_post').map((r) => r.path)
const html = new Map(PAGES.map((p) => [p, render(p)]))
const shown = new Map(PAGES.map((p) => [p, text(html.get(p)!)]))

/** The HTML of each part of a page marked data-not-yet ("Not available yet"). */
function notYetParts(page: string): string[] {
  const parts: string[] = []
  const open = /<(\w+)\b[^>]*\bdata-not-yet\b[^>]*>/g
  for (let m = open.exec(page); m; m = open.exec(page)) {
    const end = page.indexOf(`</${m[1]}>`, m.index)
    parts.push(page.slice(m.index, end === -1 ? undefined : end))
  }
  return parts
}
/** What a page says in its Not available yet parts. */
const notYet = (p: string) => notYetParts(html.get(p)!).map(text).join(' ')
/** What a page says everywhere else. */
const outsideNotYet = (p: string) => {
  let page = html.get(p)!
  for (const part of notYetParts(page)) page = page.replace(part, ' ')
  return text(page)
}
/** What a page says above its footer. */
const body = (p: string) => text(html.get(p)!.split('<footer')[0])
/** The HTML from `start` to the first `end` after it; fails if either is missing. */
function between(page: string, start: string, end: string): string {
  const i = page.indexOf(start)
  const j = page.indexOf(end, i)
  expect(i, `no ${start}`).toBeGreaterThan(-1)
  expect(j, `no ${end} after ${start}`).toBeGreaterThan(i)
  return page.slice(i, j)
}
/** What the footer says (the same on every page). */
const footer = (p: string) => text(html.get(p)!.split('<footer')[1] ?? '')

describe('reading the pages at all', () => {
  it('found the pages to judge, each with real copy', () => {
    expect(PAGES.length).toBeGreaterThan(60)
    for (const p of ['/', '/features', '/pricing', '/integrations', '/integrations/buildium']) {
      expect(PAGES).toContain(p)
      expect(shown.get(p)!.length, `${p} rendered nothing`).toBeGreaterThan(500)
    }
  })
})

describe('the Buildium connector is gone', () => {
  for (const p of PAGES) {
    it(`${p} sends nobody to connect Buildium`, () => {
      const t = shown.get(p)!
      expect(t).not.toMatch(/connect (your )?buildium/i)
      expect(t).not.toMatch(/buildium (api )?key|client secret/i)
      expect(t).not.toMatch(/for buildium (users|property managers)|works with buildium/i)
      // No trial is offered on the free product; only the AI add-on has one.
      expect(t).not.toMatch(/start (your )?free trial/i)
    })
  }

  it('talks to Buildium users as people switching', () => {
    expect(shown.get('/integrations/buildium')).toMatch(/Switching from Buildium/)
    expect(shown.get('/')).toMatch(/Switching from Buildium/)
  })
})

describe('nothing that is not offered is implied', () => {
  // The founder's list (2026-11-13): a real tenant-screening partner,
  // texting, listing syndication, HOA management, bank feeds, 1099 e-filing,
  // mailing, renters-insurance sales, credit reporting, SOC 2.
  const NEVER: [string, RegExp][] = [
    ['texting', /\btexting\b|\btexts? (a |your |the )?(leads?|tenants?|residents?|owners?)\b|texts and calls|carrier (review|approval)/i],
    ['a screening partner', /screening partner|transunion|experian|equifax|smartmove/i],
    ['listing syndication', /syndicat|zillow|apartments\.com/i],
    ['HOA management', /\bHOAs?\b|homeowners'? association/i],
    ['bank feeds', /bank feeds?\b|bank connection|connect your bank/i],
    ['1099 e-filing', /e-?fil(e|es|ing)\b/i],
    ['mailing', /mailing service|we mail|print and mail/i],
    ['renters insurance sales', /(sell|sells|selling|buy) renters insurance|renters insurance (quote|plan)s?\b/i],
    ['credit reporting', /report(s|ing)? (rent )?to (the )?credit bureaus?|credit reporting/i],
    ['a SOC 2 certification', /SOC 2 (type|certified|compliant|report|audited)/i],
  ]
  // A state's own page is left out of this one check: it quotes that
  // state's law, which may name HOAs or court e-filing. Its closing band is
  // the state laws index's, which is checked.
  const PRODUCT = PAGES.filter((p) => MARKETING_ROUTES.find((r) => r.path === p)!.name !== 'state_law')
  it('judges the product pages', () => {
    expect(PRODUCT.length).toBeGreaterThan(15)
  })
  // Outside a page's "Not available yet" part. In that part a thing may be
  // named only to say it isn't done (the next test).
  for (const p of PRODUCT) {
    it(`${p} offers none of them`, () => {
      const t = outsideNotYet(p)
      for (const [what, re] of NEVER) expect(t, `${p} implies ${what}`).not.toMatch(re)
    })
  }

  it('names one under Not available yet only to say it is not done', () => {
    for (const p of PRODUCT) {
      const t = notYet(p)
      if (/syndicat/i.test(t)) expect(t, p).toMatch(/Listing syndication: listings are on your own public page, not sent to other sites\./)
      if (/screen/i.test(t)) expect(t, p).toMatch(/Tenant screening: Occupella doesn.t screen applicants\./)
      for (const [what, re] of NEVER.filter(([w]) => !['listing syndication', 'a screening partner'].includes(w))) {
        expect(t, `${p} lists ${what} as coming`).not.toMatch(re)
      }
    }
  })
})

describe('what is in the open-source PMS is described as available (founder, 2026-12-02)', () => {
  // "we also need to say everything is avaible because techically it is the
  // online payments is avaible its an open source project they set it up so
  // dont limit the project". Re-pointed from "what is not available yet is
  // listed under Not available yet", which held online rent payments under
  // that heading or a Coming chip. Everything below is in Occupella-PMS
  // (online payments ADR 0009 and 0014, portals ADR 0012, the emails
  // src/pms/notices.py), so no page may file it as not available or coming.
  const BUILT: [string, RegExp][] = [
    ['online rent payments', /online rent payments?|pay rent online|rent paid online|pay (rent )?online/i],
    ['autopay', /autopay/i],
    ['the owner and tenant portals', /owner portal|tenant portal|their portal|owner and tenant portals/i],
    ['tenant requests', /repair requests?|tenant requests/i],
    ['the emails the books send', /emails the books send|rent reminders|late notices?/i],
  ]
  const mentions = (what: RegExp) => PAGES.filter((p) => what.test(shown.get(p)!))
  /** Each sentence a page shows. */
  const sentences = (p: string) => shown.get(p)!.split(/(?<=[.!?])\s+/)

  it('found the pages that describe them', () => {
    expect(mentions(BUILT[0][1])).toEqual(expect.arrayContaining(['/features', '/pricing', '/solutions/delinquency', '/integrations']))
    expect(mentions(BUILT[2][1])).toEqual(expect.arrayContaining(['/features', '/solutions/owner-reporting', '/solutions/maintenance']))
  })

  for (const [what, re] of BUILT) {
    it(`no page lists ${what} under Not available yet or marks it Coming`, () => {
      for (const p of mentions(re)) {
        expect(notYet(p), `${p} lists ${what} as not available`).not.toMatch(re)
        expect(html.get(p)!, `${p} names ${what} and carries a Coming chip`).not.toContain('class="lp-coming"')
      }
    })
  }

  it('/features describes online rent payments, autopay and owners paying in outside Not available yet', () => {
    const t = outsideNotYet('/features')
    expect(t).toMatch(/Rent paid online/)
    expect(t).toMatch(/Autopay/)
    expect(t).toMatch(/Owners add money/)
    expect(html.get('/features')!).toContain('id="payments"')
  })

  it('says online payments go through the company\'s own Stripe account', () => {
    for (const p of ['/features', '/pricing', '/solutions/delinquency', '/integrations']) {
      expect(shown.get(p)!, p).toMatch(/your company.s own Stripe account/)
    }
  })

  it('claims card payments only with Stripe Connect', () => {
    // With a company's own Stripe keys the PMS takes bank (ACH) payments only
    // (src/pms/payments.py); card is Stripe Connect's (src/pms/connect.py).
    for (const p of PAGES) {
      for (const line of sentences(p).filter((l) => /\b(by|or) card\b|\bcard payments?\b|\bpay by card\b/i.test(l))) {
        expect(line, p).toMatch(/Stripe Connect/)
      }
    }
  })

  it("puts Occupella's own fee on online payments on the hosted version only", () => {
    for (const p of PAGES) {
      for (const line of sentences(p).filter((l) => /small fee on each/i.test(l))) expect(line, p).toMatch(/hosted/)
    }
    expect(shown.get('/pricing')).toMatch(/In a copy you run yourself, tenants pay through your company.s own Stripe account and the only cost is Stripe.s own fee\./)
  })

  it('says the emails need the server\'s email set up', () => {
    expect(shown.get('/features')).toMatch(/Once your server.s email is set up, turn each on in Company setup/)
  })

  it('never says owners or tenants sign in on app.occupella.com', () => {
    for (const p of PAGES) {
      for (const line of sentences(p)) expect(line, p).not.toMatch(/(owners?|tenants?)\b[^.]*\bsign[^.]*app\.occupella\.com/i)
    }
  })
})

describe('what the code does not have stays said plainly', () => {
  // Not in Occupella-PMS: listing syndication ("Nothing is syndicated"), a real
  // screening partner (only a fake one for CI), texting ("sends no text"), and
  // Occupella's hosted assistant reading the books (any AI connected by API key
  // can). The NEVER list above keeps the first three from being implied.
  it('/features lists them under Not available yet', () => {
    const t = notYet('/features')
    expect(t).toMatch(/^\s*Not available yet/)
    expect(t).toMatch(/Occupella.s hosted assistant reading your books/)
    expect(t).toMatch(/Any AI you connect with an API key can do this today/)
    expect(t).toMatch(/Listing syndication: listings are on your own public page, not sent to other sites\./)
    expect(t).toMatch(/Tenant screening: Occupella doesn.t screen applicants\./)
  })

  it('no page says the assistant reads your books', () => {
    for (const p of PAGES) {
      expect(outsideNotYet(p), p).not.toMatch(/assistant (reads|answers from) your books|assistant reading your books|answers from your books/i)
    }
  })

  it('/features says "Connect your own AI", as part of the open-source PMS', () => {
    expect(html.get('/features')!).toContain('id="connect-ai"')
    expect(shown.get('/features')).toMatch(/Connect your own AI It.s in the open-source PMS, for any AI\./)
  })

  it('says card payments come with bank payments, not after them', () => {
    for (const p of PAGES) expect(shown.get(p)!, p).not.toMatch(/bank first/i)
  })
})

describe('the owner and tenant portals', () => {
  // In the open-source PMS: owners and tenants sign in to the company's own
  // copy (PORTALS_LIVE, on since 2026-12-02).
  const SIGN_IN_ARRIVES = /once (owner |tenant |that )?sign-in arrives/i

  if (PORTALS_LIVE) {
    it('carry no Coming chip and no "once sign-in arrives" anywhere', () => {
      for (const p of PAGES) expect(shown.get(p)!, p).not.toMatch(SIGN_IN_ARRIVES)
      expect(html.get('/')!).not.toContain('class="lp-coming"')
      const portals = html.get('/features')!.split('id="portals"')[1].split('</section>')[0]
      expect(portals).not.toContain('class="lp-coming"')
    })
  } else {
    it('are not shown on the home page, which is the code and a sign-up link', () => {
      expect(shown.get('/')!).not.toMatch(/owner portal|tenant portal/i)
    })

    it('carry the Coming chip on /features, tenant requests too', () => {
      const portals = html.get('/features')!.split('id="portals"')[1].split('</section>')[0]
      expect(portals).toContain('class="lp-coming"')
      expect(html.get('/features')!).toMatch(/Tenant requests<span class="lp-coming">Coming<\/span>/)
    })

    it('carry the Coming chip on the solutions pages that describe them', () => {
      for (const p of ['/solutions/owner-reporting', '/solutions/maintenance']) {
        expect(html.get(p)!, p).toContain('class="lp-coming"')
        expect(shown.get(p)!, p).toMatch(SIGN_IN_ARRIVES)
      }
    })
  }
})

describe('the fixes in the founder\'s copy of 2026-11-22', () => {
  it('prices the add-on in questions, never as a multiple of Starter', () => {
    for (const p of PAGES) expect(shown.get(p)!, p).not.toMatch(/\d\s?[×x] (Starter|usage)/i)
    expect(PLANS.map((p) => p.allowance)).toEqual([
      '150 questions a month, shared',
      '400 questions a month per person',
      '1,200 questions a month, shared',
    ])
  })

  it('promises no reply time', () => {
    for (const p of PAGES) expect(shown.get(p)!, p).not.toMatch(/within one business day/i)
    expect(shown.get('/contact')).toMatch(/A person reads every email\./)
  })

  it('never says the books can\'t drift from the bank or tie out to it', () => {
    for (const p of PAGES) expect(shown.get(p)!, p).not.toMatch(/can.t drift from the bank|tie out to the bank/i)
  })

  it('says Occupella is not affiliated with Buildium on the home page, the switching page and the footer', () => {
    for (const p of ['/', '/integrations/buildium']) expect(body(p), p).toMatch(/Occupella is not affiliated with Buildium\./)
    for (const p of PAGES) expect(footer(p), p).toMatch(/Occupella is not affiliated with Buildium\./)
  })

  it('says switching works from CSV files on the home page, the switching page and the footer', () => {
    for (const p of ['/', '/integrations/buildium']) expect(body(p), p).toMatch(/CSV files/)
    for (const p of PAGES) expect(footer(p), p).toMatch(/Switching from it works from CSV files you export\./)
  })

  it('puts Apache-2.0 in the home page hero', () => {
    const page = html.get('/')!
    const hero = text(between(page, 'class="lp-hero"', '</header>'))
    expect(hero).toMatch(/open-source property management software/)
    expect(hero).toMatch(/Apache-2\.0\./)
  })

  it('keeps the billing note on /pricing (the founder\'s decision)', () => {
    expect(shown.get('/pricing')).toMatch(/Billing isn.t switched on yet\. Until it is, the assistant is free to use within these limits\./)
  })

  it('offers no data processing agreement that isn\'t written', () => {
    expect(shown.get('/security')).not.toMatch(/available on request/i)
    expect(shown.get('/security')).toMatch(/We don.t have a published data processing agreement yet\./)
  })

  it('says how the books are tested only with what the PMS\'s CI runs', () => {
    const t = shown.get('/features')!
    expect(t).toMatch(/How the books are tested/)
    // Neither repository's main branch requires checks before a merge
    // (measured 2026-11-22), so no page may say one can't merge.
    for (const p of PAGES) expect(shown.get(p)!, p).not.toMatch(/can.t merge|before it can merge/i)
  })
})

describe('the online payment fee', () => {
  it('is written in words, with no figure, until one is set', () => {
    // A note under the cards, not a card: payments are part of the free books.
    expect(OFFER.map((o) => o.key)).toEqual(['books', 'ai'])
    for (const words of [PAYMENTS_NOTE.t, PAYMENTS_NOTE.b]) expect(words).not.toMatch(/\d/)
  })

  it('is never given a number on any page', () => {
    for (const p of PAGES) {
      expect(shown.get(p)!, p).not.toMatch(/fee on (each|every|online)[^.]*\d|\d+(\.\d+)?\s?% (fee|per payment)/i)
    }
  })

  it('is shown before anyone pays, on the pricing page', () => {
    expect(shown.get('/pricing')).toMatch(/shown before anyone pays/)
  })
})

describe('"Book a demo"', () => {
  it('ships no button while there is no calendar link', () => {
    // demoLink.test.tsx checks the button appears once DEMO_URL is set.
    if (DEMO_URL) return
    for (const p of PAGES) expect(shown.get(p)!, p).not.toMatch(/book a demo/i)
  })
})

describe('sign-up (founder, 2026-12-02)', () => {
  // Every marketing page here, the legal pages and blog posts too: each has
  // the site header and footer, so each carries a call to action.
  const ALL = MARKETING_ROUTES.map((r) => r.path)
  const all = new Map(ALL.map((p) => [p, render(p)]))
  /** Each `<a ...>words</a>` of a page, as its href and its visible words. */
  const links = (page: string) =>
    [...page.matchAll(/<a\b[^>]*\bhref="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g)].map((m) => ({ href: m[1], words: text(m[2]).trim() }))
  const signup = all.get(SIGNUP_PATH)!

  it('judges every page, /signup among them', () => {
    expect(ALL.length).toBeGreaterThan(PAGES.length)
    expect(SIGNUP_PATH).toBe('/signup')
    expect(ALL).toContain(SIGNUP_PATH)
    expect(routeFor(SIGNUP_PATH)).toMatchObject({ title: 'Sign up | Occupella', inSitemap: true })
  })

  it('no page says "Start free" or "Join the waitlist", or offers to make an account', () => {
    for (const p of ALL) {
      const t = text(all.get(p)!)
      expect(t, p).not.toMatch(/start free/i)
      expect(t, p).not.toMatch(/join the waitlist/i)
      expect(t, p).not.toMatch(/make your (company.s )?account|no card to start/i)
    }
  })

  it('no page links to the sign-up wizard, or to a form on the home page', () => {
    for (const p of ALL) {
      expect(all.get(p)!, p).not.toMatch(/href="\/start/)
      expect(all.get(p)!, p).not.toMatch(/href="[^"]*#waitlist"/)
    }
  })

  it('every page has a "Sign up" link, and every one goes to /signup', () => {
    for (const p of ALL) {
      const cta = links(all.get(p)!).filter((l) => /^sign up$/i.test(l.words))
      expect(cta.length, `${p} has no "Sign up" link`).toBeGreaterThan(0)
      for (const l of cta) expect(l, p).toEqual({ href: SIGNUP_PATH, words: 'Sign up' })
      // In the header, not only further down.
      const nav = between(all.get(p)!, '<nav class="lp-nav"', '</nav>')
      expect(links(nav), p).toContainEqual({ href: SIGNUP_PATH, words: 'Sign up' })
    }
  })

  it('/signup says it is not open yet, then holds the form, then the code on GitHub', () => {
    // Apostrophes kept as apostrophes (text() drops every entity).
    const said = (h: string) => text(h.replace(/&#x27;|&rsquo;/g, "'")).trim()
    const page = signup.split('<footer')[0]
    expect(said(between(page, '<h1', '</h1>') + '</h1>')).toBe('Sign up for Occupella')
    // The waitlist is for the hosted version; the code is open today.
    const first = "Occupella's hosted version isn't open to new companies yet. Leave your email and we'll write to you when it opens."
    const lede = between(page, '</h1>', '<form')
    expect(said(lede)).toBe(first)
    const after = between(page, '</form>', '</section>')
    expect(said(after)).toContain('The code is on GitHub today, free to run on your own server.')
    expect(said(after)).toContain('online rent payments and the owner and tenant portals included')
    expect(links(after)).toEqual([{ href: GITHUB_URL, words: 'GitHub' }])
    // No closing band: its button would be "Sign up" to this same page.
    expect(signup).not.toContain('class="lp-close"')
  })

  it('/signup has the labelled form, with its honeypot', () => {
    const form = between(signup, '<form', '</form>')
    // Each field once, with its label (React puts `name` last, so the
    // attributes are read in any order).
    const inputs = [...form.matchAll(/<input\b[^>]*>/g)].map((m) => m[0])
    const input = (name: string) => inputs.filter((i) => i.includes(` name="${name}"`))
    for (const name of ['email', 'company', 'doors_managed', 'website']) {
      expect(input(name), name).toHaveLength(1)
      const id = input(name)[0].match(/ id="([^"]+)"/)![1]
      expect(form, name).toContain(`<label for="${id}">`)
    }
    expect(input('email')[0]).toContain('type="email"')
    // The honeypot is out of sight and out of the tab order.
    expect(between(form, 'class="wl-trap"', '</div>')).toContain('aria-hidden="true"')
    expect(input('website')[0]).toContain('tabindex="-1"')
    expect(form).toMatch(/<button[^>]*type="submit"[^>]*>Sign up<\/button>/)
    expect(signup).toContain('role="status"')
    // The only page with it (the calculators have forms of their own).
    for (const p of ALL) if (p !== SIGNUP_PATH) expect(all.get(p)!, p).not.toContain('class="wl-form"')
  })

  it('/signup says under its button what we will email, with the privacy link, and offers updates unticked', () => {
    // The founder, 2026-12-02, "before any email blast or launch post".
    const said = (h: string) => text(h.replace(/&#x27;|&rsquo;/g, "'")).trim()
    const form = between(signup, '<form', '</form>')
    const afterButton = form.slice(form.indexOf('</button>'))
    expect(said(afterButton)).toBe(
      "We'll email you when Occupella opens and about early access. Unsubscribe anytime. Privacy Policy",
    )
    expect(links(afterButton)).toEqual([{ href: '/privacy', words: 'Privacy Policy' }])
    // One box, above the button, unticked, with its label.
    const beforeButton = form.slice(0, form.indexOf('<button'))
    const boxes = [...form.matchAll(/<input\b[^>]*type="checkbox"[^>]*>/g)].map((m) => m[0])
    expect(boxes).toHaveLength(1)
    expect(beforeButton).toContain(boxes[0])
    expect(boxes[0]).toContain(' name="wants_updates"')
    expect(boxes[0]).not.toMatch(/\bchecked\b/)
    const id = boxes[0].match(/ id="([^"]+)"/)![1]
    expect(said(between(form, `<label for="${id}">`, '</label>'))).toBe('Also send me occasional product updates')
  })

  it('the home page is no landing page with a form: the code on GitHub, then Sign up', () => {
    expect(html.get('/')!).not.toMatch(/<form\b/)
    expect(html.get('/')!).not.toContain('id="waitlist"')
    const hero = between(html.get('/')!, 'class="lp-hero"', '</header>')
    expect(links(hero).slice(0, 2)).toEqual([
      { href: GITHUB_URL, words: 'Read the code on GitHub →' },
      { href: SIGNUP_PATH, words: 'Sign up' },
    ])
  })

  it('signs in only from one small footer link, never from the header', () => {
    for (const p of ALL) {
      const [above, below] = all.get(p)!.split('<footer')
      expect(below, p).toBeDefined()
      expect(links(above).filter((l) => l.words === 'Sign in'), p).toEqual([])
      expect(between(above, '<nav class="lp-nav"', '</nav>'), p).not.toContain(APP_URL)
      expect(links(below).filter((l) => l.words === 'Sign in'), p).toEqual([{ href: APP_URL, words: 'Sign in' }])
    }
  })
})
