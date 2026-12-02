// @vitest-environment node
/**
 * The consent words, version by version (lib/consent.ts).
 *
 * ⚠ THIS FILE HOLDS ITS OWN COPY OF EVERY VERSION'S WORDS. A sign-up row keeps
 * only the version it was shown, so the words of a version are what that
 * person agreed to, for good. Editing them in consent.ts without a new version
 * fails here; adding a version means adding its words here too, on purpose.
 * waitlist.test.tsx checks the form shows the current version's words exactly.
 */
import { describe, expect, it } from 'vitest'

import { CONSENT, CONSENT_TEXTS, CONSENT_VERSION, PRIVACY_PATH, PRIVACY_WORDS, lineBeforeLink } from './consent'

const EVERY_VERSION = {
  '2026-12-02': {
    line: "We'll email you when Occupella opens and about early access. Unsubscribe anytime. Privacy Policy",
    updates: 'Also send me occasional product updates',
  },
}

describe('consent versions', () => {
  it('never change their words', () => {
    expect(CONSENT_TEXTS).toEqual(EVERY_VERSION)
  })

  it('send the newest version, a date the table can hold', () => {
    const versions = Object.keys(CONSENT_TEXTS)
    expect(versions).toContain(CONSENT_VERSION)
    expect([...versions].sort().reverse()[0]).toBe(CONSENT_VERSION)
    for (const v of versions) expect(v).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    expect(CONSENT_VERSION.length).toBeLessThanOrEqual(40)
    expect(CONSENT).toBe(CONSENT_TEXTS[CONSENT_VERSION])
  })

  it('end each line with the privacy link, which goes to /privacy', () => {
    expect(PRIVACY_PATH).toBe('/privacy')
    for (const words of Object.values(CONSENT_TEXTS)) {
      expect(words.line.endsWith(PRIVACY_WORDS)).toBe(true)
      expect(lineBeforeLink(words) + PRIVACY_WORDS).toBe(words.line)
    }
    expect(() => lineBeforeLink({ line: 'No link here', updates: '' })).toThrow()
  })
})
