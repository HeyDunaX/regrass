import type { Payload } from 'payload'
import { beforeAll, describe, expect, it } from 'vitest'

import { createBooking } from '@/services/bookings'
import { ServiceError } from '@/services/errors'
import { checkVoucher, issueVoucherForExchange } from '@/services/vouchers'

import {
  bookingInput,
  createSession,
  createStaff,
  createVerifiedExchange,
  getTestPayload,
  reqAs,
  uniquePhone,
} from './helpers'

let payload: Payload
let staff: Awaited<ReturnType<typeof createStaff>>['user']

beforeAll(async () => {
  payload = await getTestPayload()
  staff = (await createStaff(payload, ['staff'])).user
})

describe('bottle verification & voucher issuance', () => {
  it('voucher amount comes from VERIFIED accepted bottles, not the customer-declared quantity', async () => {
    const { exchange } = await createVerifiedExchange(payload, staff, 3, { requested: 10 })
    expect(exchange.status).toBe('verified')
    expect(exchange.verifiedBy).toBeTruthy()
    expect(exchange.verifiedAt).toBeTruthy()
    const v = await issueVoucherForExchange(await reqAs(payload, staff), exchange.id)
    expect(v.discountAmount).toBe(15_000)
    expect(v.code).toMatch(/^RG-/)
  })

  it.each([
    [1, 5_000],
    [4, 20_000],
    [5, 25_000],
    [12, 25_000],
  ])('%i accepted bottles → voucher of %i VND (max enforced)', async (accepted, amount) => {
    const { exchange } = await createVerifiedExchange(payload, staff, accepted)
    const v = await issueVoucherForExchange(await reqAs(payload, staff), exchange.id)
    expect(v.discountAmount).toBe(amount)
  })

  it('refuses to issue for an unverified exchange', async () => {
    const c = await payload.create({
      collection: 'customers',
      data: { fullName: 'Chưa kiểm', phone: uniquePhone() },
    })
    const ex = await payload.create({
      collection: 'bottle-exchanges',
      data: {
        customer: c.id,
        method: 'exchange-for-discount',
        requestedQuantity: 5,
        status: 'requested',
      },
      overrideAccess: false,
      user: staff,
    })
    await expect(issueVoucherForExchange(await reqAs(payload, staff), ex.id)).rejects.toMatchObject(
      {
        code: 'EXCHANGE_NOT_VERIFIED',
      },
    )
  })

  it('a customer-declared quantity alone cannot be pushed to "verified" without staff quantities', async () => {
    const c = await payload.create({
      collection: 'customers',
      data: { fullName: 'Tự khai', phone: uniquePhone() },
    })
    const ex = await payload.create({
      collection: 'bottle-exchanges',
      data: {
        customer: c.id,
        method: 'exchange-for-discount',
        requestedQuantity: 5,
        status: 'requested',
      },
      overrideAccess: false,
      user: staff,
    })
    await expect(
      payload.update({
        collection: 'bottle-exchanges',
        id: ex.id,
        data: { status: 'verified' },
        overrideAccess: false,
        user: staff,
      }),
    ).rejects.toThrow()
  })

  it('status "voucher-issued" cannot be set manually', async () => {
    const { exchange } = await createVerifiedExchange(payload, staff, 2)
    await expect(
      payload.update({
        collection: 'bottle-exchanges',
        id: exchange.id,
        data: { status: 'voucher-issued' },
        overrideAccess: false,
        user: staff,
      }),
    ).rejects.toThrow()
  })

  it('verified quantities are frozen', async () => {
    const { exchange } = await createVerifiedExchange(payload, staff, 2)
    await expect(
      payload.update({
        collection: 'bottle-exchanges',
        id: exchange.id,
        data: { acceptedQuantity: 9 },
        overrideAccess: false,
        user: staff,
      }),
    ).rejects.toThrow()
  })

  it('only operations staff may issue vouchers', async () => {
    const { exchange } = await createVerifiedExchange(payload, staff, 3)
    const { user: editor } = await createStaff(payload, ['content-editor'])
    await expect(
      issueVoucherForExchange(await reqAs(payload, editor), exchange.id),
    ).rejects.toMatchObject({ code: 'FORBIDDEN' })
    await expect(issueVoucherForExchange(await reqAs(payload), exchange.id)).rejects.toMatchObject({
      code: 'UNAUTHORIZED',
    })
    const { user: disabled } = await createStaff(payload, ['manager'], 'disabled')
    await expect(
      issueVoucherForExchange(await reqAs(payload, disabled), exchange.id),
    ).rejects.toMatchObject({ code: 'FORBIDDEN' })
  })

  it('issues exactly one voucher under concurrent requests', async () => {
    const { exchange } = await createVerifiedExchange(payload, staff, 4)
    const req = await reqAs(payload, staff)
    const results = await Promise.allSettled(
      Array.from({ length: 6 }, () => issueVoucherForExchange(req, exchange.id)),
    )
    expect(results.filter((r) => r.status === 'fulfilled')).toHaveLength(1)
    const count = await payload.count({
      collection: 'vouchers',
      where: { bottleExchange: { equals: exchange.id } },
    })
    expect(count.totalDocs).toBe(1)
    await expect(issueVoucherForExchange(req, exchange.id)).rejects.toMatchObject({
      code: 'EXCHANGE_ALREADY_ISSUED',
    })
  })

  it('nobody can create vouchers through the collection API', async () => {
    const { user: admin } = await createStaff(payload, ['super-admin'])
    await expect(
      payload.create({
        collection: 'vouchers',
        data: {
          code: 'RG-FAKE1-FAKE1',
          discountAmount: 25_000,
          status: 'active',
          usageLimit: 1,
          redemptionCount: 0,
        },
        overrideAccess: false,
        user: admin,
      }),
    ).rejects.toThrow()
  })
})

describe('voucher redemption', () => {
  async function issuedVoucher(accepted = 3) {
    const phone = uniquePhone()
    const { exchange } = await createVerifiedExchange(payload, staff, accepted, { phone })
    const v = await issueVoucherForExchange(await reqAs(payload, staff), exchange.id)
    return { code: v.code, id: v.id, phone, exchangeId: exchange.id }
  }

  it('applies the voucher once per booking (Flower 2 người, 3 chai → 223.000đ)', async () => {
    const { code, phone, exchangeId } = await issuedVoucher(3)
    const s = await createSession(payload, { tier: 'flower' })
    const r = await createBooking(
      payload,
      bookingInput(s.id, { participants: 2, phone, voucherCode: code.toLowerCase() }),
    )
    expect(r.discountAmount).toBe(15_000)
    expect(r.total).toBe(223_000)
    const b = (
      await payload.find({
        collection: 'bookings',
        where: { reference: { equals: r.reference } },
        depth: 0,
      })
    ).docs[0]!
    expect(b.bottleExchange).toBe(exchangeId)
    expect(b.acceptedBottles).toBe(3)
    const red = await payload.find({
      collection: 'voucher-redemptions',
      where: { booking: { equals: b.id } },
    })
    expect(red.totalDocs).toBe(1)
  })

  it('rejects duplicate redemption', async () => {
    const { code, phone } = await issuedVoucher()
    const s = await createSession(payload)
    await createBooking(payload, bookingInput(s.id, { phone, voucherCode: code }))
    await expect(
      createBooking(payload, bookingInput(s.id, { phone, voucherCode: code })),
    ).rejects.toMatchObject({
      code: 'VOUCHER_USED',
    })
    expect((await checkVoucher(payload, code)).valid).toBe(false)
  })

  it('exactly one of 6 concurrent bookings can redeem the same voucher', async () => {
    const { code, phone, id } = await issuedVoucher(5)
    const s = await createSession(payload, { capacity: 20 })
    const results = await Promise.allSettled(
      Array.from({ length: 6 }, () =>
        createBooking(payload, bookingInput(s.id, { phone, voucherCode: code })),
      ),
    )
    const ok = results.filter((r) => r.status === 'fulfilled')
    expect(ok).toHaveLength(1)
    for (const r of results.filter((x) => x.status === 'rejected')) {
      expect((r as PromiseRejectedResult).reason).toBeInstanceOf(ServiceError)
    }
    const v = await payload.findByID({ collection: 'vouchers', id })
    expect(v.redemptionCount).toBe(1)
    expect(v.status).toBe('redeemed')
    // Failed attempts released their seats (compensation).
    const after = await payload.findByID({ collection: 'workshop-sessions', id: s.id })
    expect(after.bookedSeats).toBe(1)
  })

  it('rejects expired vouchers', async () => {
    const { code, phone, id } = await issuedVoucher()
    await payload.update({
      collection: 'vouchers',
      id,
      data: { expiresAt: new Date(Date.now() - 60_000).toISOString() },
    })
    expect(await checkVoucher(payload, code)).toEqual({ valid: false, reason: 'expired' })
    const s = await createSession(payload)
    await expect(
      createBooking(payload, bookingInput(s.id, { phone, voucherCode: code })),
    ).rejects.toMatchObject({
      code: 'VOUCHER_EXPIRED',
    })
    const after = await payload.findByID({ collection: 'workshop-sessions', id: s.id })
    expect(after.bookedSeats).toBe(0)
  })

  it('rejects voided vouchers and unknown codes', async () => {
    const { code, phone, id } = await issuedVoucher()
    const { user: manager } = await createStaff(payload, ['manager'])
    await payload.update({
      collection: 'vouchers',
      id,
      data: { status: 'void' },
      overrideAccess: false,
      user: manager,
    })
    const s = await createSession(payload)
    await expect(
      createBooking(payload, bookingInput(s.id, { phone, voucherCode: code })),
    ).rejects.toBeInstanceOf(ServiceError)
    await expect(
      createBooking(payload, bookingInput(s.id, { voucherCode: 'RG-ZZZZZ-ZZZZZ' })),
    ).rejects.toMatchObject({
      code: 'VOUCHER_INVALID',
    })
  })

  it('a voucher bound to another customer is treated as invalid', async () => {
    const { code } = await issuedVoucher()
    const s = await createSession(payload)
    await expect(
      createBooking(payload, bookingInput(s.id, { phone: uniquePhone(), voucherCode: code })),
    ).rejects.toMatchObject({
      code: 'VOUCHER_INVALID',
    })
  })

  it('managers can only void vouchers, not re-activate or change amounts', async () => {
    const { id } = await issuedVoucher()
    const { user: manager } = await createStaff(payload, ['manager'])
    const upd = await payload.update({
      collection: 'vouchers',
      id,
      data: { discountAmount: 999_999 } as never,
      overrideAccess: false,
      user: manager,
    })
    expect(upd.discountAmount).toBe(15_000)
    await expect(
      payload.update({
        collection: 'vouchers',
        id,
        data: { status: 'redeemed' },
        overrideAccess: false,
        user: manager,
      }),
    ).rejects.toThrow()
  })
})
