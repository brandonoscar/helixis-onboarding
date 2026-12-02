// @vitest-environment jsdom
/**
 * "Opt out of analytics" (ConsentBar.tsx `AnalyticsOptOut`), from the
 * privacy-policy review of 2026-12-02: the site had no way to say no to
 * PostHog. It is in every page's footer whatever is configured, it is a
 * button, and one click stops PostHog for this browser (stored) and, where
 * Apollo is configured, records Apollo as declined too; then it reads
 * "Analytics off", on that page and on the next.
 */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const apollo = vi.hoisted(() => ({ configured: false, recordChoice: vi.fn() }))
vi.mock('./lib/visitorTracking', async (original) => ({
  ...(await original<typeof import('./lib/visitorTracking')>()),
  get visitorTrackingConfigured() {
    return apollo.configured
  },
  recordChoice: apollo.recordChoice,
}))
const analytics = vi.hoisted(() => ({ out: false, optOutOfAnalytics: vi.fn() }))
vi.mock('./lib/analytics', async (original) => ({
  ...(await original<typeof import('./lib/analytics')>()),
  analyticsOptedOut: () => analytics.out,
  optOutOfAnalytics: analytics.optOutOfAnalytics,
}))

import { AnalyticsOptOut } from './ConsentBar'
import { render } from './entry-server'
import { MARKETING_ROUTES } from './seo/routes'

let host: HTMLDivElement
let root: Root | null = null

beforeEach(() => {
  ;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true
  apollo.configured = false
  apollo.recordChoice.mockReset()
  analytics.out = false
  analytics.optOutOfAnalytics.mockReset().mockImplementation(() => {
    analytics.out = true
  })
  host = document.createElement('div')
  document.body.appendChild(host)
})

afterEach(() => {
  act(() => root?.unmount())
  root = null
  host.remove()
})

async function show() {
  await act(async () => {
    root = createRoot(host)
    root.render(<AnalyticsOptOut />)
  })
}

const button = () => host.querySelector('button') as HTMLButtonElement | null

describe('on every page', () => {
  it('is a button in the footer of each one, before any script runs and with nothing configured', () => {
    expect(MARKETING_ROUTES.length).toBeGreaterThan(10)
    for (const r of MARKETING_ROUTES) {
      const footer = render(r.path).split('<footer')[1]
      expect(footer, r.path).toBeDefined()
      expect(footer, r.path).toMatch(/<button type="button" class="lp-optout">Opt out of analytics<\/button>/)
    }
  })
})

describe('clicking it', () => {
  it('opts out of PostHog, and reads "Analytics off"', async () => {
    await show()
    expect(button()!.textContent).toBe('Opt out of analytics')
    expect(button()!.type).toBe('button')
    await act(async () => button()!.click())
    expect(analytics.optOutOfAnalytics).toHaveBeenCalledTimes(1)
    expect(apollo.recordChoice).not.toHaveBeenCalled()
    expect(button()).toBeNull()
    expect(host.textContent).toBe('Analytics off')
  })

  it('declines Apollo too where Apollo is configured', async () => {
    apollo.configured = true
    await show()
    await act(async () => button()!.click())
    expect(analytics.optOutOfAnalytics).toHaveBeenCalledTimes(1)
    expect(apollo.recordChoice).toHaveBeenCalledWith('declined')
  })

  it('stays off on the next page: a browser opted out sees "Analytics off"', async () => {
    analytics.out = true
    await show()
    expect(button()).toBeNull()
    expect(host.textContent).toBe('Analytics off')
  })

  it('is reached with the keyboard: a real button, never taken out of the tab order', async () => {
    await show()
    const b = button()!
    expect(b.tabIndex).toBe(0)
    b.focus()
    expect(document.activeElement).toBe(b)
  })
})

describe('what it stores (lib/analytics.test.ts has the rest)', () => {
  it('uses the real opt-out, which persists in this browser', async () => {
    const real = await vi.importActual<typeof import('./lib/analytics')>('./lib/analytics')
    localStorage.removeItem('occupella_analytics_opt_out')
    real.optOutOfAnalytics()
    expect(localStorage.getItem('occupella_analytics_opt_out')).toBe('1')
    expect(real.analyticsOptedOut()).toBe(true)
    localStorage.removeItem('occupella_analytics_opt_out')
  })
})
