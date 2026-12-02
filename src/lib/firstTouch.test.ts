// @vitest-environment jsdom
/**
 * Where a visit came from (lib/firstTouch.ts): the first page's utm_* tags,
 * another site's referrer and the landing path, kept for the tab's session,
 * clipped to the table's limits, and still read when storage is blocked.
 * waitlist.test.tsx checks the form sends them.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import {
  LIMITS,
  STORAGE_KEY,
  firstTouch,
  forgetThisPage,
  outsideReferrer,
  readTouch,
  rememberFirstTouch,
} from './firstTouch'

beforeEach(() => {
  sessionStorage.clear()
  forgetThisPage()
})
afterEach(() => vi.restoreAllMocks())

describe('reading a page', () => {
  it('takes the five utm tags, the path and another site\'s referrer', () => {
    expect(
      readTouch(
        'https://occupella.com/pricing?utm_source=newsletter&utm_medium=email&utm_campaign=launch&utm_term=trust%20accounting&utm_content=hero&other=1#x',
        'https://www.example.org/post?id=7#c',
      ),
    ).toEqual({
      utm_source: 'newsletter',
      utm_medium: 'email',
      utm_campaign: 'launch',
      utm_term: 'trust accounting',
      utm_content: 'hero',
      // No query or fragment leaves with it: either can hold a token.
      referrer: 'https://www.example.org/post',
      landing_path: '/pricing',
    })
  })

  it('says null for what is absent or blank', () => {
    expect(readTouch('https://occupella.com/', '')).toEqual({
      utm_source: null,
      utm_medium: null,
      utm_campaign: null,
      utm_term: null,
      utm_content: null,
      referrer: null,
      landing_path: '/',
    })
    expect(readTouch('https://occupella.com/?utm_source=%20%20', '').utm_source).toBeNull()
  })

  it('drops a referrer from this site, its subdomains or the same host', () => {
    const here = 'https://occupella.com/signup'
    expect(outsideReferrer('https://occupella.com/pricing', here)).toBeNull()
    expect(outsideReferrer('https://www.occupella.com/', here)).toBeNull()
    expect(outsideReferrer('https://app.occupella.com/settings', here)).toBeNull()
    expect(outsideReferrer('http://localhost:5173/', 'http://localhost:5173/signup')).toBeNull()
    expect(outsideReferrer('https://notoccupella.com/', here)).toBe('https://notoccupella.com/')
    expect(outsideReferrer('https://occupella.com.example.net/x', here)).toBe('https://occupella.com.example.net/x')
    expect(outsideReferrer('android-app://com.example', here)).toBeNull()
    expect(outsideReferrer('not a url', here)).toBeNull()
  })

  it('clips each to the table\'s limit', () => {
    const long = 'x'.repeat(5000)
    const t = readTouch(`https://occupella.com/${long}?utm_source=${long}&utm_content=${long}`, `https://example.org/${long}`)
    expect(t.utm_source).toHaveLength(LIMITS.utm)
    expect(t.utm_content).toHaveLength(LIMITS.utm)
    expect(t.landing_path).toHaveLength(LIMITS.landing_path)
    expect(t.referrer).toHaveLength(LIMITS.referrer)
    expect(LIMITS).toEqual({ utm: 200, referrer: 2000, landing_path: 500 })
  })
})

describe('keeping the first page for the visit', () => {
  it('keeps what the first page found, whatever later pages say', () => {
    rememberFirstTouch('https://occupella.com/?utm_source=launch-post', 'https://news.example.com/')
    forgetThisPage() // the next page is a new page load
    rememberFirstTouch('https://occupella.com/pricing?utm_source=other', 'https://occupella.com/')
    expect(firstTouch()).toMatchObject({
      utm_source: 'launch-post',
      referrer: 'https://news.example.com/',
      landing_path: '/',
    })
    expect(JSON.parse(sessionStorage.getItem(STORAGE_KEY)!).utm_source).toBe('launch-post')
  })

  it('reads the page it is on when nothing was kept', () => {
    window.history.replaceState(null, '', '/signup?utm_campaign=december')
    expect(firstTouch()).toMatchObject({ utm_campaign: 'december', landing_path: '/signup', referrer: null })
    window.history.replaceState(null, '', '/')
  })

  it('ignores something in storage that is not a visit, and clips what is', () => {
    sessionStorage.setItem(STORAGE_KEY, '{"utm_source": 7}')
    expect(rememberFirstTouch('https://occupella.com/?utm_source=real', '').utm_source).toBe('real')
    sessionStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ ...readTouch('https://occupella.com/', ''), utm_source: 'y'.repeat(900) }),
    )
    expect(firstTouch().utm_source).toHaveLength(LIMITS.utm)
  })

  it('still works when storage is blocked: the page keeps its own reading', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new DOMException('blocked', 'SecurityError')
    })
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('blocked', 'SecurityError')
    })
    const t = rememberFirstTouch('https://occupella.com/?utm_medium=social', 'https://example.org/')
    expect(t.utm_medium).toBe('social')
    expect(firstTouch()).toEqual(t)
  })
})
