import type { Payload } from 'payload'
import { beforeAll, describe, expect, it } from 'vitest'

import { cancelBooking, confirmBooking, createBooking } from '@/services/bookings'
import { ServiceError } from '@/services/errors'

import { bookingInput, createSession, createStaff, getTestPayload, reqAs } from './helpers'

let payload: Payload

beforeAll(async () => {
  payload = await getTestPayload()
})

describe('booking creation — server is the price authority', () => {
  it('computes price from the CMS (Flower 119.000đ × 2)', async () => {
    const s = await createSession(payload, { tier: 'flower' })
    const r = await createBooking(payload, bookingInput(s.id, { participants: 2 }))
    expect(r.unitPrice).toBe(119_000)
    expect(r.subtotal).toBe(238_000)
    expect(r.discountAmount).toBe(0)
    expect(r.total).toBe(238_000)
    expect(r.status).toBe('pending')
    expect(r.reference).toMatch(/^RGB-/)
  })

  it('ignores injected price fields even if they bypass schema validation', async () => {
    const s = await createSession(payload, { tier: 'basic' })
    const input = { ...bookingInput(s.id), total: 1, unitPrice: 1, discountAmount: 79_000 } as never
    const r = await createBooking(payload, input)
    expect(r.total).toBe(79_000)
  })

  it('rejects sessions that are not open', async () => {
    const s = await createSession(payload, { status: 'draft' })
    await expect(createBooking(payload, bookingInput(s.id))).rejects.toMatchObject({
      code: 'SESSION_UNAVAILABLE',
    })
  })

  it('rejects unknown sessions', async () => {
    await expect(createBooking(payload, bookingInput(999_999))).rejects.toMatchObject({
      code: 'NOT_FOUND',
    })
  })

  it('is retry-safe: same idempotency key → same booking, seats counted once', async () => {
    const s = await createSession(payload, { capacity: 5 })
    const input = bookingInput(s.id, { participants: 2 })
    const a = await createBooking(payload, input)
    const b = await createBooking(payload, input)
    expect(b.reference).toBe(a.reference)
    expect(b.replayed).toBe(true)
    const after = await payload.findByID({ collection: 'workshop-sessions', id: s.id })
    expect(after.bookedSeats).toBe(2)
  })

  it('concurrent retries with the same key create exactly one booking', async () => {
    const s = await createSession(payload, { capacity: 10 })
    const input = bookingInput(s.id)
    const results = await Promise.allSettled(
      Array.from({ length: 5 }, () => createBooking(payload, input)),
    )
    const refs = new Set(
      results
        .filter((r) => r.status === 'fulfilled')
        .map((r) => (r as PromiseFulfilledResult<{ reference: string }>).value.reference),
    )
    expect(refs.size).toBe(1)
    const after = await payload.findByID({ collection: 'workshop-sessions', id: s.id })
    expect(after.bookedSeats).toBe(1)
  })
})

describe('session capacity', () => {
  it('rejects a booking larger than the remaining seats', async () => {
    const s = await createSession(payload, { capacity: 3 })
    await createBooking(payload, bookingInput(s.id, { participants: 2 }))
    await expect(
      createBooking(payload, bookingInput(s.id, { participants: 2 })),
    ).rejects.toMatchObject({
      code: 'SESSION_FULL',
    })
  })

  it('never overbooks under 12 concurrent requests for 4 seats', async () => {
    const s = await createSession(payload, { capacity: 4 })
    const results = await Promise.allSettled(
      Array.from({ length: 12 }, () => createBooking(payload, bookingInput(s.id))),
    )
    const ok = results.filter((r) => r.status === 'fulfilled').length
    const full = results.filter(
      (r) => r.status === 'rejected' && (r.reason as ServiceError).code === 'SESSION_FULL',
    ).length
    expect(ok).toBe(4)
    expect(full).toBe(8)
    const after = await payload.findByID({ collection: 'workshop-sessions', id: s.id })
    expect(after.bookedSeats).toBe(4)
    const count = await payload.count({
      collection: 'bookings',
      where: { session: { equals: s.id } },
    })
    expect(count.totalDocs).toBe(4)
  })

  it('staff cannot change bookedSeats or capacity below booked seats', async () => {
    const { user: manager } = await createStaff(payload, ['manager'])
    const s = await createSession(payload, { capacity: 5 })
    await createBooking(payload, bookingInput(s.id, { participants: 3 }))
    const upd = await payload.update({
      collection: 'workshop-sessions',
      id: s.id,
      data: { bookedSeats: 0 } as never,
      overrideAccess: false,
      user: manager,
    })
    expect(upd.bookedSeats).toBe(3)
    await expect(
      payload.update({
        collection: 'workshop-sessions',
        id: s.id,
        data: { capacity: 2 },
        overrideAccess: false,
        user: manager,
      }),
    ).rejects.toThrow()
  })
})

describe('booking status transitions', () => {
  it('confirm → cancel releases seats exactly once', async () => {
    const { user: staff } = await createStaff(payload, ['staff'])
    const req = await reqAs(payload, staff)
    const s = await createSession(payload, { capacity: 5 })
    const r = await createBooking(payload, bookingInput(s.id, { participants: 2 }))
    const booking = (
      await payload.find({ collection: 'bookings', where: { reference: { equals: r.reference } } })
    ).docs[0]!

    const confirmed = await confirmBooking(req, booking.id)
    expect(confirmed.status).toBe('confirmed')
    expect(confirmed.confirmedAt).toBeTruthy()

    const cancelled = await cancelBooking(req, booking.id, 'Khách báo bận')
    expect(cancelled.status).toBe('cancelled')
    let after = await payload.findByID({ collection: 'workshop-sessions', id: s.id })
    expect(after.bookedSeats).toBe(0)

    // Cancelled is terminal; a second cancel/confirm is rejected and seats don't go negative.
    await expect(confirmBooking(req, booking.id)).rejects.toMatchObject({
      code: 'INVALID_TRANSITION',
    })
    after = await payload.findByID({ collection: 'workshop-sessions', id: s.id })
    expect(after.bookedSeats).toBe(0)
  })

  it('content editors and anonymous users cannot confirm bookings', async () => {
    const { user: editor } = await createStaff(payload, ['content-editor'])
    const s = await createSession(payload)
    const r = await createBooking(payload, bookingInput(s.id))
    const b = (
      await payload.find({ collection: 'bookings', where: { reference: { equals: r.reference } } })
    ).docs[0]!
    await expect(confirmBooking(await reqAs(payload, editor), b.id)).rejects.toMatchObject({
      code: 'FORBIDDEN',
    })
    await expect(confirmBooking(await reqAs(payload), b.id)).rejects.toMatchObject({
      code: 'UNAUTHORIZED',
    })
  })

  it('staff cannot alter financial snapshot fields', async () => {
    const { user: manager } = await createStaff(payload, ['manager'])
    const s = await createSession(payload)
    const r = await createBooking(payload, bookingInput(s.id))
    const b = (
      await payload.find({ collection: 'bookings', where: { reference: { equals: r.reference } } })
    ).docs[0]!
    const upd = await payload.update({
      collection: 'bookings',
      id: b.id,
      data: { total: 1, discountAmount: 118_999, unitPrice: 1 },
      overrideAccess: false,
      user: manager,
    })
    expect(upd.total).toBe(119_000)
    expect(upd.discountAmount).toBe(0)
  })

  it('nobody can create bookings through the collection API', async () => {
    const { user: admin } = await createStaff(payload, ['super-admin'])
    const s = await createSession(payload)
    await expect(
      payload.create({
        collection: 'bookings',
        data: {
          reference: 'X',
          customer: 1,
          session: s.id,
          workshop: 1,
          participants: 1,
          unitPrice: 1,
          subtotal: 1,
          total: 1,
          discountAmount: 0,
          status: 'pending',
          paymentStatus: 'unpaid',
        },
        overrideAccess: false,
        user: admin,
      }),
    ).rejects.toThrow()
  })
})
