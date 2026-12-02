// @vitest-environment node
/**
 * The home page's pictures (founder, 2026-11-15: the books themselves and photos of New York).
 *
 * - Each photo is a JPEG of exactly the size its <img> declares, light enough for a first visit,
 *   and credited in public/shots/photos/CREDITS.md with where it came from and why it may be used.
 * - The screen of the books (the rent roll, since 2026-12-02 the only one: the page is the code
 *   and a sign-up link) is a 1600 x 1000 JPEG, with words a screen reader can read.
 */

import { readFileSync, statSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

import { describe, expect, it } from 'vitest'

import { GALLERY, HERO_SHOT, PHOTOS, SHOT } from './Landing'

function publicFile(sitePath: string): string {
  return fileURLToPath(new URL(`../public${sitePath}`, import.meta.url))
}

/** A baseline or progressive JPEG's width and height, from its frame header. */
function jpegSize(bytes: Buffer): { width: number; height: number } {
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8) throw new Error('not a JPEG')
  let i = 2
  while (i + 9 < bytes.length) {
    const marker = bytes[i + 1]
    const length = bytes.readUInt16BE(i + 2)
    if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
      return { height: bytes.readUInt16BE(i + 5), width: bytes.readUInt16BE(i + 7) }
    }
    i += 2 + length
  }
  throw new Error('no frame header')
}

describe("the home page's photos", () => {
  const credits = readFileSync(publicFile('/shots/photos/CREDITS.md'), 'utf8')

  for (const [key, photo] of Object.entries(PHOTOS)) {
    it(`${key} is a JPEG of the size the page reserves, under 400 KB`, () => {
      expect(jpegSize(readFileSync(publicFile(photo.src)))).toEqual({ width: photo.width, height: photo.height })
      expect(statSync(publicFile(photo.src)).size).toBeLessThan(400_000)
    })

    it(`${key} is credited, with where it came from and why it may be used`, () => {
      const name = photo.src.split('/').pop() ?? ''
      const entry = credits.split(/^## /m).find((section) => section.startsWith(name))
      expect(entry, `${name} has no section in public/shots/photos/CREDITS.md`).toBeDefined()
      expect(entry).toMatch(/Public domain/)
      expect(entry).toMatch(/https:\/\/commons\.wikimedia\.org\/wiki\/File:/)
      expect(entry).toMatch(/https:\/\/www\.loc\.gov\/item\//)
      expect(entry).toContain('src/Landing.tsx')
      expect(photo.credit).toMatch(/Carol M\. Highsmith, Library of Congress/)
    })
  }
})

describe("the home page's screen of the books", () => {
  it(`${HERO_SHOT.src} is a 1600 x 1000 JPEG under 200 KB`, () => {
    expect(jpegSize(readFileSync(publicFile(HERO_SHOT.src)))).toEqual(SHOT)
    expect(statSync(publicFile(HERO_SHOT.src)).size).toBeLessThan(200_000)
  })

  it('describes it in words, and the page shows it', async () => {
    expect(HERO_SHOT.alt.length).toBeGreaterThan(60)
    const { render } = await import('./entry-server')
    const html = render('/')
    expect(html).toContain(`src="${HERO_SHOT.src}"`)
    expect(html).toContain(`alt="${HERO_SHOT.alt.replace(/'/g, '&#x27;')}"`)
  })
})

describe("the home page's gallery of the books (founder, 2026-12-02: more of the product)", () => {
  for (const g of GALLERY) {
    it(`${g.src} is a 1600 x 1000 JPEG under 200 KB, described in words`, () => {
      expect(jpegSize(readFileSync(publicFile(g.src)))).toEqual(SHOT)
      expect(statSync(publicFile(g.src)).size).toBeLessThan(200_000)
      expect(g.alt.length).toBeGreaterThan(60)
    })
  }

  it('shows every screen once, each with its caption, below the hero', async () => {
    expect(new Set(GALLERY.map((g) => g.src)).size).toBe(GALLERY.length)
    const { render } = await import('./entry-server')
    const html = render('/')
    const gallery = html.slice(html.indexOf('id="inside"'), html.indexOf('id="in-the-code"'))
    expect(html.indexOf('id="inside"')).toBeGreaterThan(html.indexOf('class="lp-hero'))
    for (const g of GALLERY) {
      expect(gallery).toContain(`src="${g.src}"`)
      expect(gallery).toContain(g.title.replace(/'/g, '&#x27;'))
    }
  })
})

describe('the home page leads to the open-source repository (founder, 2026-11-15)', () => {
  it("makes GitHub the first button, beside Sign up", async () => {
    const { render } = await import('./entry-server')
    const { GITHUB_URL } = await import('./lib/urls')
    const html = render('/')
    const hero = html.slice(html.indexOf('class="lp-hero-ctas'), html.indexOf('class="lp-stage"'))
    const first = hero.match(/href="([^"]+)"/)
    expect(first?.[1]).toBe(GITHUB_URL)
    expect(hero).toContain('href="/signup"')
    expect(hero).not.toContain('href="/start"')
    expect(html).toContain('Read the code on GitHub')
  })
})
