import { describe, expect, it } from 'vitest'

import { diffForAudit } from '@/hooks/audit'
import { CSV_BOM, sanitizeCsvCell, toCsv } from '@/lib/csv'
import { newBookingReference, newVoucherCode, normalizeVietnamesePhone } from '@/lib/references'
import { BOOKING_TRANSITIONS, canTransition, EXCHANGE_TRANSITIONS } from '@/lib/status'
import { normalizeVoucherCode } from '@/services/vouchers'

describe('CSV formula injection protection', () => {
  it.each(['=1+1', '+SUM(A1)', '-2+3', '@cmd', '\t=1', '\r=1', '=HYPERLINK("http://evil","x")'])(
    'neutralizes %j',
    (payload) => {
      const out = sanitizeCsvCell(payload)
      expect(out.replace(/^"/, '').startsWith("'")).toBe(true)
    },
  )

  it('keeps legitimate numbers (including negatives) as numbers', () => {
    expect(sanitizeCsvCell(-15000)).toBe('-15000')
    expect(sanitizeCsvCell(119000)).toBe('119000')
  })

  it('quotes commas, quotes and newlines', () => {
    expect(sanitizeCsvCell('a,b')).toBe('"a,b"')
    expect(sanitizeCsvCell('say "hi"')).toBe('"say ""hi"""')
    expect(sanitizeCsvCell('line1\nline2')).toBe('"line1\nline2"')
  })

  it('emits UTF-8 BOM and preserves Vietnamese text', () => {
    const csv = toCsv(['Tên'], [['Nguyễn Thị Ánh']])
    expect(csv.startsWith(CSV_BOM)).toBe(true)
    expect(csv).toContain('Nguyễn Thị Ánh')
  })
})

describe('phone normalization', () => {
  it.each([
    ['0912345678', '0912345678'],
    ['+84912345678', '0912345678'],
    ['84912345678', '0912345678'],
    ['091 234 5678', '0912345678'],
  ])('%s → %s', (input, out) => expect(normalizeVietnamesePhone(input)).toBe(out))
  it.each(['12345', 'abc', '09123456789', ''])('rejects %j', (input) =>
    expect(normalizeVietnamesePhone(input)).toBeNull(),
  )
})

describe('references & voucher codes', () => {
  it('voucher codes match the server-side format and are unique', () => {
    const codes = new Set(Array.from({ length: 2000 }, newVoucherCode))
    expect(codes.size).toBe(2000)
    for (const c of codes) expect(c).toMatch(/^RG-[A-Z2-9]{5}-[A-Z2-9]{5}$/)
  })
  it('normalizes user-entered codes', () => {
    expect(normalizeVoucherCode('  rg-abcde-fghjk ')).toBe('RG-ABCDE-FGHJK')
  })
  it('booking reference format', () => {
    expect(newBookingReference()).toMatch(/^RGB-\d{6}-[A-Z2-9]{6}$/)
  })
})

describe('status transitions', () => {
  it('booking: allowed and forbidden transitions', () => {
    expect(canTransition(BOOKING_TRANSITIONS, 'pending', 'confirmed')).toBe(true)
    expect(canTransition(BOOKING_TRANSITIONS, 'confirmed', 'completed')).toBe(true)
    expect(canTransition(BOOKING_TRANSITIONS, 'cancelled', 'confirmed')).toBe(false)
    expect(canTransition(BOOKING_TRANSITIONS, 'completed', 'pending')).toBe(false)
  })
  it('exchange: voucher-issued is terminal', () => {
    expect(canTransition(EXCHANGE_TRANSITIONS, 'voucher-issued', 'verified')).toBe(false)
    expect(canTransition(EXCHANGE_TRANSITIONS, 'requested', 'voucher-issued')).toBe(false)
  })
})

describe('audit log sanitization', () => {
  it('redacts secrets and personal data, keeps business changes', () => {
    const diff = diffForAudit(
      { status: 'pending', phone: '0912345678', password: 'x' },
      {
        status: 'confirmed',
        phone: '0999999999',
        password: 'y',
        hash: 'abc',
        code: 'RG-AAAAA-BBBBB',
      },
    )
    expect(diff.status).toEqual({ from: 'pending', to: 'confirmed' })
    expect(diff.phone).toBe('[redacted]')
    expect(diff.password).toBe('[redacted]')
    expect(diff.hash).toBe('[redacted]')
    expect(diff.code).toBe('[redacted]')
    expect(JSON.stringify(diff)).not.toContain('0999999999')
    expect(JSON.stringify(diff)).not.toContain('RG-AAAAA')
  })
})
