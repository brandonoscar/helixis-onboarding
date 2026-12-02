// @vitest-environment jsdom
/**
 * Every "Sign up" and every GitHub link on the real pages, clicked.
 *
 * lib/analytics.test.ts proves the listener on hand-written links. This reads
 * the pages a visitor gets (the prerender's own render()), clicks each link to
 * /signup or to the repository, and checks what PostHog would be told: the
 * event, the `location` (the nearest data-cta: header, drawer, hero, band,
 * footer, pricing, not_found, signup_page) and the path.
 *
 * ⚠ A "Sign up" with no data-cta around it is counted as `body`, which tells
 * nobody which button worked. So every one on every page must sit in a named
 * place: a new call to action fails here until it says where it is.
 */
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'

import { render, NOT_FOUND_PATH } from './entry-server'
import { MARKETING_ROUTES } from './seo/routes'

const posthog = vi.hoisted(() => ({ init: vi.fn(), capture: vi.fn() }))
vi.mock('posthog-js', () => ({ default: posthog }))

type Click = { page: string; event: string; location: string; path: string; href: string }

let stop: () => void = () => undefined
let linkKind: (href: string) => 'signup' | 'github' | null = () => null

beforeAll(async () => {
  vi.stubEnv('VITE_PUBLIC_POSTHOG_KEY', 'phc_test')
  vi.resetModules()
  const analytics = await import('./lib/analytics')
  await analytics.initAnalytics()
  stop = analytics.watchLinkClicks()
  linkKind = (href) => analytics.linkKind(href)
  // jsdom cannot follow a link: the page under test stays put.
  document.addEventListener('click', (e) => e.preventDefault())
})

afterAll(() => {
  stop()
  vi.unstubAllEnvs()
  window.history.replaceState(null, '', '/')
})

/** Show `path` as a visitor gets it and click every call to action on it. */
function clickAll(path: string, shownAt: string = path): Click[] {
  window.history.replaceState(null, '', shownAt)
  document.body.innerHTML = render(path)
  const out: Click[] = []
  for (const a of document.querySelectorAll('a[href]')) {
    const href = a.getAttribute('href')!
    if (!linkKind(href)) continue
    posthog.capture.mockClear()
    a.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }))
    expect(posthog.capture, `${path}: ${href}`).toHaveBeenCalledTimes(1)
    const [event, props] = posthog.capture.mock.calls[0] as [string, { location: string; path: string }]
    out.push({ page: path, event, location: props.location, path: props.path, href })
  }
  return out
}

const where = (clicks: Click[], event: string) => [...new Set(clicks.filter((c) => c.event === event).map((c) => c.location))].sort()

describe('the calls to action on the real pages', () => {
  const all = new Map<string, Click[]>()
  beforeAll(() => {
    for (const r of MARKETING_ROUTES) all.set(r.path, clickAll(r.path))
    all.set(NOT_FOUND_PATH, clickAll(NOT_FOUND_PATH, '/no-such-page'))
  })

  it('found them to click', () => {
    // A scan that finds nothing is a claim to check, not a result.
    expect(all.size).toBeGreaterThan(10)
    for (const [page, clicks] of all) expect(clicks.length, page).toBeGreaterThan(2)
  })

  it('every "Sign up" on every page says where it is, and the path it was on', () => {
    for (const [page, clicks] of all) {
      for (const c of clicks) {
        expect(c.path, page).toBe(page === NOT_FOUND_PATH ? '/no-such-page' : page)
        if (c.event === 'signup_cta_clicked') expect(c.location, `${page}: ${c.href}`).not.toBe('body')
      }
    }
  })

  it('home: Sign up and GitHub in the header, the drawer, the hero and the footer', () => {
    const home = all.get('/')!
    expect(where(home, 'signup_cta_clicked')).toEqual(['drawer', 'footer', 'header', 'hero'])
    // The install guide, in the page's own text, is the repository too.
    expect(where(home, 'github_clicked')).toEqual(['body', 'drawer', 'footer', 'header', 'hero'])
  })

  it('a page with the closing band, the pricing cards, the 404 page and /signup', () => {
    expect(where(all.get('/features')!, 'signup_cta_clicked')).toContain('band')
    expect(where(all.get('/pricing')!, 'signup_cta_clicked')).toEqual(expect.arrayContaining(['band', 'pricing']))
    expect(where(all.get(NOT_FOUND_PATH)!, 'signup_cta_clicked')).toContain('not_found')
    // /signup has no band (its button would be this page) and links GitHub under the form.
    expect(where(all.get('/signup')!, 'signup_cta_clicked')).not.toContain('band')
    expect(where(all.get('/signup')!, 'github_clicked')).toContain('signup_page')
  })
})
