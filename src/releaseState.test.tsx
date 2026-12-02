// @vitest-environment node
/**
 * Every line of the founder's copy of 2026-11-22 that turns true later reads
 * one flag in src/lib/releaseState.ts. Here each flag is rendered off and on,
 * and the pages are read as a visitor reads them: off, the true fallback;
 * on, the approved wording. So flipping a flag is a one-line change these
 * tests already cover, and a flag that stops reaching its page fails here.
 *
 * Since 2026-12-02 the home page is the code and a "Sign up" link: of these flags
 * only BOOKS_LIVE reaches it (the hero's note). The tour of the portals and
 * the "Connect the AI you already use" section went from it, so those flags
 * are read on /features and the solutions pages, and the home page is held
 * to showing neither.
 *
 * Later on 2026-12-02 the founder had the site speak for the open-source PMS
 * ("its an open source project they set it up so dont limit the project"):
 * PORTALS_LIVE, BOOKS_EMAIL_LIVE and CHAT_READS_ONLY ship on, their lines speak
 * of "your copy" rather than sign-in on app.occupella.com, and "Connect your
 * own AI" shows on /features whatever BOOKS_LIVE says.
 */
import { afterEach, describe, expect, it, vi } from 'vitest'

import * as live from './lib/releaseState'

type Flags = { [K in keyof typeof live]: boolean }

const OFF: Flags = { BOOKS_LIVE: false, BOOKS_EMAIL_LIVE: false, PORTALS_LIVE: false, CHAT_READS_ONLY: false }

/** Visible text only: tags dropped, entities and whitespace collapsed. */
function text(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&#x27;|&rsquo;/g, "'")
    .replace(/&[a-z#0-9]+;/gi, ' ')
    .replace(/\s+/g, ' ')
}

/** The site rendered with these flags (the rest off). */
async function site(flags: Partial<Flags>) {
  vi.resetModules()
  vi.doMock('./lib/releaseState', () => ({ ...OFF, ...flags }))
  const { render } = await import('./entry-server')
  return {
    html: (p: string) => render(p),
    shown: (p: string) => text(render(p)),
  }
}

/** The HTML of the part of a page from `marker` to the end of its section. */
const part = (page: string, marker: string) => page.split(marker)[1]?.split('</section>')[0] ?? ''

afterEach(() => {
  vi.doUnmock('./lib/releaseState')
  vi.resetModules()
})

describe('the flags as shipped', () => {
  it('are on for what the open-source PMS has, and off for the hosted books (2026-12-02)', () => {
    expect({ ...live }).toEqual({ BOOKS_LIVE: false, BOOKS_EMAIL_LIVE: true, PORTALS_LIVE: true, CHAT_READS_ONLY: true })
  })
})

describe('BOOKS_LIVE: the hosted books are running [after A]', () => {
  it('off: the hero says self-hosting only, and there is no "use ours"', async () => {
    const s = await site({ BOOKS_LIVE: false })
    expect(s.shown('/')).toContain('Apache-2.0. Run it on your own server with one Docker command.')
    expect(s.shown('/')).not.toMatch(/use ours/i)
  })

  it('on: the hero adds the hosted copy', async () => {
    const s = await site({ BOOKS_LIVE: true })
    expect(s.shown('/')).toContain(
      'Apache-2.0. Run it on your own server with one Docker command, or use ours at no cost.',
    )
  })

  for (const BOOKS_LIVE of [false, true]) {
    it(`${BOOKS_LIVE ? 'on' : 'off'}: "Connect your own AI" on /features, as the open-source PMS's; the home page stays short`, async () => {
      const s = await site({ BOOKS_LIVE })
      expect(s.html('/features')).toContain('id="connect-ai"')
      expect(s.shown('/features')).toContain("Connect your own AI It's in the open-source PMS, for any AI.")
      expect(s.shown('/features')).toContain('An admin makes an API key in Settings.')
      expect(s.shown('/features')).toContain('Nothing happens until someone on your staff approves it.')
      expect(s.shown('/features')).toContain("The key's database role can't record a payment, a charge, a bill or a draw.")
      expect(s.shown('/features')).toContain(
        "Occupella's hosted assistant reading your books and proposing drafts your staff approve. Any AI you connect with an API key can do this today (see Connect your own AI).",
      )
      expect(s.shown('/')).not.toContain('Connect the AI you already use.')
      expect(s.shown('/')).not.toContain('An admin makes an API key in Settings.')
      expect(s.html('/')).not.toContain('id="connect-ai"')
    })
  }
})

describe('BOOKS_EMAIL_LIVE: the emails the books send by themselves, in the open-source PMS', () => {
  it('off: /features claims no email the books send by themselves', async () => {
    const s = await site({ BOOKS_LIVE: true, BOOKS_EMAIL_LIVE: false })
    expect(s.shown('/features')).not.toContain('Emails the books send by themselves')
    expect(s.shown('/features')).not.toMatch(/rent reminders before the due day/)
  })

  it('on: /features lists them, each needing the server\'s email, without the hosted books', async () => {
    const s = await site({ BOOKS_LIVE: false, BOOKS_EMAIL_LIVE: true })
    expect(s.shown('/features')).toContain('Emails the books send by themselves')
    expect(s.shown('/features')).toContain("Once your server's email is set up, turn each on in Company setup")
    expect(s.shown('/features')).toContain('your admins are emailed if a nightly run fails.')
    expect(part(s.html('/features'), 'id="emails"')).not.toContain('class="lp-coming"')
  })
})

describe('PORTALS_LIVE: owners and tenants sign in to the company\'s own copy', () => {
  it('off: the portals and tenant requests carry the Coming chip', async () => {
    const s = await site({ PORTALS_LIVE: false })
    expect(part(s.html('/features'), 'id="portals"')).toContain('class="lp-coming"')
    expect(s.html('/features')).toContain('Tenant requests<span class="lp-coming">Coming</span>')
    expect(s.shown('/features')).toContain('Owners and tenants sign in to them on app.occupella.com once that sign-in arrives.')
    expect(s.shown('/solutions/maintenance')).toContain('once tenant sign-in arrives')
    expect(s.shown('/solutions/owner-reporting')).toContain('once owner sign-in arrives')
  })

  it('on: no chip and no "once sign-in arrives" on any of them', async () => {
    const s = await site({ PORTALS_LIVE: true })
    expect(s.html('/')).not.toContain('class="lp-coming"')
    expect(part(s.html('/features'), 'id="portals"')).not.toContain('class="lp-coming"')
    expect(s.html('/features')).not.toContain('Tenant requests<span class="lp-coming">')
    expect(s.shown('/features')).toContain('Owners and tenants sign in to your copy with the email you invite them at.')
    for (const p of ['/solutions/maintenance', '/solutions/owner-reporting']) {
      expect(s.shown(p), p).toContain('sign in to your copy with the email you invite them at.')
    }
    for (const p of ['/', '/features', '/solutions/maintenance', '/solutions/owner-reporting']) {
      expect(s.shown(p), p).not.toMatch(/sign-in arrives/)
      expect(s.shown(p), p).not.toMatch(/(owners?|tenants?)\b[^.]*\bsign[^.]*app\.occupella\.com/i)
    }
    for (const p of ['/solutions/maintenance', '/solutions/owner-reporting']) {
      expect(s.html(p), p).not.toContain('class="lp-coming"')
    }
  })

  it('either way: the home page shows no portal', async () => {
    for (const PORTALS_LIVE of [false, true]) {
      const s = await site({ PORTALS_LIVE })
      expect(s.shown('/'), String(PORTALS_LIVE)).not.toMatch(/owner portal|tenant portal/i)
    }
  })
})

describe("CHAT_READS_ONLY: the chat can't move money [after G]", () => {
  it("off: /security keeps today's wording with the Coming chip, /features today's AI section", async () => {
    const s = await site({ CHAT_READS_ONLY: false })
    expect(s.html('/security')).toContain("The assistant can&#x27;t move money<span class=\"lp-coming\">Coming</span>")
    expect(s.shown('/security')).toContain('it does so under a database role that can only read and propose drafts')
    const ai = text(part(s.html('/features'), 'id="ai-assistant"'))
    expect(ai).toContain("It can't move money")
    expect(ai).toContain('Reading your books')
    expect(ai).not.toContain('The assistant has no tool that records a payment')
  })

  it('on: /security loses the chip and takes the new wording, /features its new AI section', async () => {
    const s = await site({ CHAT_READS_ONLY: true })
    expect(s.html('/security')).not.toContain('class="lp-coming"')
    expect(s.shown('/security')).toContain(
      'Software you connect to the books with an API key runs under a database role whose only write is a draft for your staff to approve.',
    )
    const ai = text(part(s.html('/features'), 'id="ai-assistant"'))
    expect(ai).toContain('What it does today')
    expect(ai).toContain('The assistant has no tool that records a payment, a charge, a bill or a draw.')
    expect(ai).toContain('These cases are in the test suite, and a change that breaks one fails it.')
    expect(ai).toContain("It doesn't read your books yet.")
    expect(ai).not.toContain('Reading your books')
    expect(part(s.html('/features'), 'id="ai-assistant"')).not.toContain('class="lp-coming"')
    // Occupella's hosted assistant reading the books stays listed as not available.
    expect(text(part(s.html('/features'), 'data-not-yet'))).toContain("Occupella's hosted assistant reading your books")
  })
})

describe('every flag on at once', () => {
  it('leaves no Coming chip on the pages the copy rewrote, but /pricing never had one', async () => {
    const s = await site({ BOOKS_LIVE: true, BOOKS_EMAIL_LIVE: true, PORTALS_LIVE: true, CHAT_READS_ONLY: true })
    for (const p of ['/', '/features', '/security', '/pricing']) expect(s.html(p), p).not.toContain('class="lp-coming"')
    // What still isn't available stays listed as such.
    expect(s.shown('/features')).toContain('Not available yet')
    // And the home page stays the code and a "Sign up" link, with no form.
    expect(s.html('/')).toContain('href="/signup"')
    expect(s.html('/')).not.toMatch(/<form\b/)
  })
})
