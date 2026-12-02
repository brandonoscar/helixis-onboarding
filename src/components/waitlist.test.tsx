// @vitest-environment jsdom
/**
 * The sign-up form (Waitlist.tsx, on /signup), with the Supabase client mocked.
 *
 * What has to hold: one row into public.waitlist_signups with exactly the
 * columns the public may write, and no .select() (the public may insert and
 * not read, so asking for the row back would fail the sign-up); a repeat email
 * (Postgres 23505) reads as already on the list; anything else sends people to
 * team@occupella.com; a filled honeypot or a malformed email sends nothing.
 */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const db = vi.hoisted(() => {
  const select = vi.fn()
  const insert = vi.fn()
  const from = vi.fn(() => ({ insert }))
  return { from, insert, select }
})
vi.mock('../lib/supabase', () => ({ supabase: { from: db.from } }))

import Waitlist, { SAY, SIGNUP_LABEL, WAITLIST_TABLE, readSignup } from './Waitlist'

/** What the client's insert hands back: a thenable that also offers .select(). */
function answer(result: { error: null | { code: string; message: string } }) {
  return Object.assign(Promise.resolve(result), { select: db.select })
}

let host: HTMLDivElement
let root: Root | null = null

beforeEach(() => {
  ;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true
  db.from.mockClear()
  db.select.mockReset()
  db.insert.mockReset().mockImplementation(() => answer({ error: null }))
  // The form lives on /signup, and sends that path as the row's source.
  window.history.replaceState(null, '', '/signup')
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
    root.render(<Waitlist />)
  })
}

const field = (name: string) => host.querySelector(`input[name="${name}"]`) as HTMLInputElement
const status = () => host.querySelector('[role="status"]') as HTMLElement

async function type(name: string, value: string) {
  const input = field(name)
  await act(async () => {
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!
    setter.call(input, value)
    input.dispatchEvent(new Event('input', { bubbles: true }))
  })
}

/** Submit, and let the loaded client and its answer land. */
async function submit() {
  await act(async () => {
    ;(host.querySelector('form') as HTMLFormElement).requestSubmit()
  })
  for (let i = 0; i < 20 && !status().textContent; i++) {
    await act(() => new Promise((r) => setTimeout(r, 5)))
  }
}

describe('the form', () => {
  it('has a label for every field, a live status line, and the button', async () => {
    await show()
    for (const name of ['email', 'company', 'doors_managed']) {
      const input = field(name)
      expect(host.querySelector(`label[for="${input.id}"]`), name).not.toBeNull()
    }
    expect(field('email').required).toBe(true)
    expect(status().getAttribute('aria-live')).toBe('polite')
    const button = host.querySelector('button[type="submit"]') as HTMLButtonElement
    expect(button.textContent).toBe(SIGNUP_LABEL)
    expect(SIGNUP_LABEL).toBe('Sign up')
    expect(button.disabled).toBe(false)
  })
})

describe('joining', () => {
  it('inserts one row of exactly the four columns, with no .select(), and says so', async () => {
    await show()
    await type('email', '  pat@example.com ')
    await type('company', ' Example Property Co ')
    await type('doors_managed', '1,200')
    await submit()

    expect(db.from).toHaveBeenCalledTimes(1)
    expect(db.from).toHaveBeenCalledWith(WAITLIST_TABLE)
    expect(WAITLIST_TABLE).toBe('waitlist_signups')
    expect(db.insert).toHaveBeenCalledTimes(1)
    expect(db.insert.mock.calls[0]).toEqual([
      { email: 'pat@example.com', company: 'Example Property Co', doors_managed: 1200, source: '/signup' },
    ])
    expect(Object.keys(db.insert.mock.calls[0][0]).sort()).toEqual(['company', 'doors_managed', 'email', 'source'])
    expect(db.select).not.toHaveBeenCalled()
    expect(status().textContent).toBe(SAY.joined)
    expect(SAY.joined).toBe("You're on the list. We'll email you when Occupella opens.")
    expect(host.querySelector('form')).toBeNull()
  })

  it('sends nulls for the optional fields left empty, and trims only', async () => {
    await show()
    await type('email', 'Pat.Smith@Example.COM')
    await submit()
    expect(db.insert.mock.calls[0]).toEqual([
      { email: 'Pat.Smith@Example.COM', company: null, doors_managed: null, source: '/signup' },
    ])
  })

  it('reads a repeat email (23505) as already on the list', async () => {
    db.insert.mockImplementation(() =>
      answer({ error: { code: '23505', message: 'duplicate key value violates unique constraint' } }),
    )
    await show()
    await type('email', 'pat@example.com')
    await submit()
    expect(status().textContent).toBe(SAY.already)
    expect(SAY.already).toBe("You're already on the list.")
    expect(host.querySelector('form')).toBeNull()
  })

  it('sends people to team@occupella.com on any other error, and lets them try again', async () => {
    db.insert.mockImplementation(() => answer({ error: { code: '42501', message: 'permission denied' } }))
    await show()
    await type('email', 'pat@example.com')
    await submit()
    expect(status().textContent).toBe(SAY.failed)
    expect(SAY.failed).toContain('team@occupella.com')
    const button = host.querySelector('button[type="submit"]') as HTMLButtonElement
    expect(button.disabled).toBe(false)
  })

  it('says the same when the request itself fails', async () => {
    db.insert.mockImplementation(() => Promise.reject(new Error('network')))
    await show()
    await type('email', 'pat@example.com')
    await submit()
    expect(status().textContent).toBe(SAY.failed)
  })

  it('disables the button while it sends', async () => {
    let land: (v: { error: null }) => void = () => undefined
    db.insert.mockImplementation(() => new Promise((r) => (land = r)))
    await show()
    await type('email', 'pat@example.com')
    await act(async () => {
      ;(host.querySelector('form') as HTMLFormElement).requestSubmit()
    })
    for (let i = 0; i < 20 && db.insert.mock.calls.length === 0; i++) {
      await act(() => new Promise((r) => setTimeout(r, 5)))
    }
    const button = host.querySelector('button[type="submit"]') as HTMLButtonElement
    expect(button.disabled).toBe(true)
    await act(async () => land({ error: null }))
    expect(status().textContent).toBe(SAY.joined)
  })
})

describe('sending nothing', () => {
  it('pretends a filled honeypot worked, and inserts nothing', async () => {
    await show()
    await type('email', 'bot@example.com')
    await type('website', 'https://spam.example')
    await submit()
    expect(db.from).not.toHaveBeenCalled()
    expect(db.insert).not.toHaveBeenCalled()
    expect(status().textContent).toBe(SAY.joined)
  })

  it.each([['', 'empty'], ['pat', 'no @'], ['pat@example', 'no dot'], ['pat @example.com', 'a space'], ['a@b.c'.padStart(255, 'x'), 'too long']])(
    'refuses %j (%s) with a sentence, marks the field and inserts nothing',
    async (email) => {
      await show()
      await type('email', email)
      await submit()
      expect(db.insert).not.toHaveBeenCalled()
      expect(status().textContent).toBe(SAY.email)
      expect(field('email').getAttribute('aria-invalid')).toBe('true')
      expect(field('email').getAttribute('aria-describedby')).toBe(status().id)
      expect(document.activeElement).toBe(field('email'))
    },
  )

  it('refuses doors that are not a whole number from 0 to 1,000,000', async () => {
    await show()
    await type('email', 'pat@example.com')
    for (const doors of ['12.5', '-3', 'many', '1000001']) {
      await type('doors_managed', doors)
      await submit()
      expect(db.insert, doors).not.toHaveBeenCalled()
      expect(status().textContent).toBe(SAY.doors)
      expect(field('doors_managed').getAttribute('aria-invalid')).toBe('true')
    }
  })
})

describe('readSignup, as the table checks it', () => {
  const base = { email: 'pat@example.com', company: '', doors: '', source: '/' }

  it('keeps the bounds: email 3 to 254, company 200, doors 0 to 1,000,000, source 100', () => {
    expect(readSignup({ ...base, email: `${'x'.repeat(242)}@example.com` }).ok).toBe(true) // 254
    expect(readSignup({ ...base, email: `${'x'.repeat(243)}@example.com` }).ok).toBe(false) // 255
    expect(readSignup({ ...base, company: 'c'.repeat(200) }).ok).toBe(true)
    expect(readSignup({ ...base, company: 'c'.repeat(201) })).toEqual({ ok: false, field: 'company', say: SAY.company })
    expect(readSignup({ ...base, doors: '0' })).toMatchObject({ ok: true, row: { doors_managed: 0 } })
    expect(readSignup({ ...base, doors: '1,000,000' })).toMatchObject({ ok: true, row: { doors_managed: 1_000_000 } })
    const long = readSignup({ ...base, source: `/${'p'.repeat(200)}` })
    expect(long.ok && long.row.source.length).toBe(100)
  })
})
