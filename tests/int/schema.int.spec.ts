import type { Payload } from 'payload'
import { beforeAll, describe, expect, it } from 'vitest'

import { execute } from '@/services/sql'

import { getTestPayload } from './helpers'

let payload: Payload
beforeAll(async () => {
  payload = await getTestPayload()
})

/** Guards the raw atomic SQL in src/services against schema drift. */
const REQUIRED: Record<string, string[]> = {
  workshop_sessions: ['id', 'status', 'starts_at', 'capacity', 'booked_seats'],
  vouchers: [
    'id',
    'code',
    'status',
    'usage_limit',
    'redemption_count',
    'expires_at',
    'discount_amount',
    'customer_id',
    'bottle_exchange_id',
    'accepted_bottles',
    'updated_at',
  ],
  bookings: ['id', 'seats_released', 'session_id', 'participants', 'idempotency_key'],
  bottle_exchanges: [
    'id',
    'status',
    'accepted_quantity',
    'verified_at',
    'customer_id',
    'voucher_id',
    'updated_at',
  ],
}

describe('database schema (migrations)', () => {
  it.each(Object.entries(REQUIRED))(
    'table %s has the columns used by atomic SQL',
    async (table, cols) => {
      const r = await execute(payload, `PRAGMA table_info(${table})`)
      const names = r.rows.map((x) => String(x.name))
      for (const c of cols) expect(names).toContain(c)
    },
  )

  it('unique constraints that protect integrity exist', async () => {
    const r = await execute(
      payload,
      "SELECT name FROM sqlite_master WHERE type='index' AND sql LIKE 'CREATE UNIQUE%'",
    )
    const names = r.rows.map((x) => String(x.name))
    for (const idx of [
      'bookings_reference_idx',
      'bookings_idempotency_key_idx',
      'vouchers_code_idx',
      'vouchers_bottle_exchange_idx',
      'voucher_redemptions_booking_idx',
      'customers_phone_idx',
      'workshops_tier_idx',
    ]) {
      expect(names).toContain(idx)
    }
  })

  it('migrations are recorded and no schema push happened', async () => {
    const r = await execute(
      payload,
      "SELECT name, batch FROM payload_migrations WHERE name != 'dev'",
    )
    expect(r.rows.length).toBeGreaterThan(0)
    const dev = await execute(
      payload,
      "SELECT COUNT(*) AS n FROM payload_migrations WHERE name = 'dev'",
    )
    expect(Number(dev.rows[0]?.n)).toBe(0)
  })

  it('seed data matches the business documents', async () => {
    const w = await payload.find({ collection: 'workshops', sort: 'sortOrder' })
    expect(w.docs.map((d) => [d.tier, d.price])).toEqual([
      ['basic', 79_000],
      ['flower', 119_000],
      ['premium', 159_000],
    ])
    const rules = await payload.find({
      collection: 'discount-rules',
      sort: 'minBottles',
      where: { version: { equals: 1 } },
    })
    expect(rules.docs.map((r) => [r.minBottles, r.maxBottles ?? null, r.discountAmount])).toEqual([
      [0, 0, 0],
      [1, 1, 5_000],
      [2, 2, 10_000],
      [3, 3, 15_000],
      [4, 4, 20_000],
      [5, null, 25_000],
    ])
  })
})
