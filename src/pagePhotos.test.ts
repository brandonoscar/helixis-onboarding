// @vitest-environment node
/**
 * The New York photographs on the secondary pages (founder, 2026-12-02: "we
 * also need to add more images of NYC"), from src/photos.ts.
 *
 * - Each is a JPEG of exactly the size its <img> declares, so its frame keeps
 *   its shape while it loads, and light enough for a first visit.
 * - Each is written up in public/shots/photos/CREDITS.md with its Wikimedia
 *   Commons page, its Library of Congress record, its licence and the page that
 *   shows it, so nobody has to work out the licence again.
 * - Its page shows it, with words a screen reader reads and its place and
 *   credit under it.
 * - And no photo sits in the folder without a section in CREDITS.md.
 */

import { readdirSync, readFileSync, statSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

import { describe, expect, it } from 'vitest'

import { render } from './entry-server'
import { HIGHSMITH, PAGE_PHOTOS, creditFor } from './photos'

const folder = fileURLToPath(new URL('../public/shots/photos/', import.meta.url))
const publicFile = (sitePath: string) => fileURLToPath(new URL(`../public${sitePath}`, import.meta.url))
const credits = readFileSync(`${folder}CREDITS.md`, 'utf8')
const section = (name: string) => credits.split(/^## /m).find((s) => s.startsWith(name))

/** A baseline or progressive JPEG's width and height, from its frame header. */
function jpegSize(bytes: Buffer): { width: number; height: number } {
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8) throw new Error('not a JPEG')
  let i = 2
  while (i + 9 < bytes.length) {
    if (bytes[i] !== 0xff) throw new Error(`no marker at byte ${i}`)
    const marker = bytes[i + 1]
    const length = bytes.readUInt16BE(i + 2)
    // SOF0 to SOF15, except DHT (C4), JPG (C8) and DAC (CC).
    if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
      return { height: bytes.readUInt16BE(i + 5), width: bytes.readUInt16BE(i + 7) }
    }
    i += 2 + length
  }
  throw new Error('no frame header')
}

/** React's escaping of an attribute or text, for the characters the words use. */
const escaped = (s: string) => s.replace(/&/g, '&amp;').replace(/'/g, '&#x27;').replace(/"/g, '&quot;')

const entries = Object.entries(PAGE_PHOTOS)

describe('the pages that show a New York photo', () => {
  it('are at least four, each with a photo of its own', () => {
    expect(entries.length).toBeGreaterThanOrEqual(4)
    expect(new Set(entries.map(([, p]) => p.src)).size).toBe(entries.length)
  })

  for (const [page, photo] of entries) {
    describe(page, () => {
      it('is a JPEG of the size the page reserves, under 400 KB', () => {
        expect(photo.src).toMatch(/^\/shots\/photos\/[a-z0-9-]+\.jpg$/)
        expect(jpegSize(readFileSync(publicFile(photo.src)))).toEqual({ width: photo.width, height: photo.height })
        expect(statSync(publicFile(photo.src)).size).toBeLessThan(400_000)
        expect(photo.width).toBeGreaterThanOrEqual(960)
      })

      it('is credited, with its Commons page, its Library of Congress record and where it is used', () => {
        const name = photo.src.split('/').pop() ?? ''
        const entry = section(name)
        expect(entry, `${name} has no section in public/shots/photos/CREDITS.md`).toBeDefined()
        expect(entry).toMatch(/Carol M\. Highsmith/)
        expect(entry).toMatch(/Public domain/)
        expect(entry).toMatch(/https:\/\/commons\.wikimedia\.org\/wiki\/File:\S+LCCN\d+\.tif/)
        expect(entry).toMatch(/https:\/\/www\.loc\.gov\/item\/\d+\//)
        // The Library of Congress number agrees between the two links.
        const lccn = entry!.match(/loc\.gov\/item\/(\d+)\//)![1]
        expect(entry).toContain(`LCCN${lccn}.tif`)
        expect(entry).toContain(`**Copy used:** ${photo.width} x ${photo.height}.`)
        expect(entry).toContain(`**Used on:** ${page},`)
      })

      it('shows on its page with its words and its credit', () => {
        expect(photo.alt.length).toBeGreaterThan(40)
        expect(photo.place).toMatch(/\.$/)
        expect(creditFor(photo)).toBe(`${photo.place} ${HIGHSMITH}`)
        const html = render(page)
        expect(html).toContain(`src="${photo.src}"`)
        expect(html).toContain(`alt="${escaped(photo.alt)}"`)
        expect(html).toContain(`width="${photo.width}" height="${photo.height}"`)
        expect(html).toContain(escaped(creditFor(photo)))
      })
    })
  }
})

describe('the photos folder', () => {
  it('has a section in CREDITS.md for every photo in it', () => {
    const photos = readdirSync(folder).filter((f) => f.endsWith('.jpg'))
    expect(photos.length).toBeGreaterThanOrEqual(entries.length + 2)
    for (const f of photos) expect(section(f), `${f} has no section in CREDITS.md`).toBeDefined()
  })
})
