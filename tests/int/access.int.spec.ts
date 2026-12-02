import type { CollectionSlug, Payload } from 'payload'
import { beforeAll, describe, expect, it } from 'vitest'

import { createBooking } from '@/services/bookings'
import { exportBookingsCsv } from '@/services/exports'

import { bookingInput, createSession, createStaff, getTestPayload, reqAs } from './helpers'

let payload: Payload

beforeAll(async () => {
  payload = await getTestPayload()
  // Ensure there is data to (not) leak.
  const s = await createSession(payload)
  await createBooking(
    payload,
    bookingInput(s.id, { fullName: '=HYPERLINK("http://evil.example","bấm vào")' }),
  )
})

const PRIVATE: CollectionSlug[] = [
  'customers',
  'bookings',
  'vouchers',
  'voucher-redemptions',
  'bottle-exchanges',
  'audit-logs',
  'users',
  'orders',
  'discount-rules',
]

describe('public visitors (Local API with overrideAccess: false, same rules as REST)', () => {
  it.each(PRIVATE)('cannot list %s', async (collection) => {
    await expect(payload.find({ collection, overrideAccess: false })).rejects.toThrow()
  })

  it('sees only active workshops and open/closed sessions', async () => {
    const w = await payload.find({ collection: 'workshops', overrideAccess: false })
    expect(w.docs.every((d) => d.isActive)).toBe(true)
    await createSession(payload, { status: 'draft' })
    const s = await payload.find({
      collection: 'workshop-sessions',
      overrideAccess: false,
      limit: 500,
    })
    expect(s.docs.every((d) => d.status === 'open' || d.status === 'closed')).toBe(true)
  })

  it('cannot read unpublished pages', async () => {
    await payload.create({
      collection: 'pages',
      data: { title: 'Bản nháp bí mật', slug: 'ban-nhap-bi-mat', _status: 'draft' },
      draft: true,
    })
    const res = await payload.find({
      collection: 'pages',
      overrideAccess: false,
      where: { slug: { equals: 'ban-nhap-bi-mat' } },
    })
    expect(res.totalDocs).toBe(0)
  })

  it('cannot write to public collections', async () => {
    await expect(
      payload.create({
        collection: 'workshops',
        data: { name: 'Hack', slug: 'hack', tier: 'basic', price: 1 },
        overrideAccess: false,
      }),
    ).rejects.toThrow()
    await expect(
      payload.create({
        collection: 'media',
        data: { alt: 'x', source: 'ai-generated' },
        overrideAccess: false,
      } as never),
    ).rejects.toThrow()
  })
})

describe('role boundaries', () => {
  it('content editors have no customer/booking/voucher access', async () => {
    const { user } = await createStaff(payload, ['content-editor'])
    for (const collection of [
      'customers',
      'bookings',
      'vouchers',
      'bottle-exchanges',
      'audit-logs',
    ] as CollectionSlug[]) {
      await expect(payload.find({ collection, overrideAccess: false, user })).rejects.toThrow()
    }
    // …but can manage content
    const p = await payload.create({
      collection: 'products',
      data: {
        name: 'Bình thử',
        slug: `binh-thu-${Date.now()}`,
        price: 79_000,
        category: 'vase',
        inventory: 1,
      },
      overrideAccess: false,
      user,
    })
    expect(p.id).toBeTruthy()
  })

  it('staff can read bookings but not audit logs, users list or workshop prices', async () => {
    const { user } = await createStaff(payload, ['staff'])
    const b = await payload.find({ collection: 'bookings', overrideAccess: false, user })
    expect(b.totalDocs).toBeGreaterThan(0)
    await expect(
      payload.find({ collection: 'audit-logs', overrideAccess: false, user }),
    ).rejects.toThrow()
    const users = await payload.find({ collection: 'users', overrideAccess: false, user })
    expect(users.docs.map((u) => u.id)).toEqual([user.id]) // only self
    const w = (await payload.find({ collection: 'workshops', limit: 1 })).docs[0]!
    await expect(
      payload.update({
        collection: 'workshops',
        id: w.id,
        data: { price: 1 },
        overrideAccess: false,
        user,
      }),
    ).rejects.toThrow()
  })

  it('users cannot escalate their own role', async () => {
    const { user } = await createStaff(payload, ['staff'])
    const upd = await payload.update({
      collection: 'users',
      id: user.id,
      data: { roles: ['super-admin'] },
      overrideAccess: false,
      user,
    })
    expect(upd.roles).toEqual(['staff'])
  })

  it('disabled accounts cannot log in', async () => {
    const { email, password } = await createStaff(payload, ['manager'], 'disabled')
    await expect(
      payload.login({ collection: 'users', data: { email, password } }),
    ).rejects.toThrow()
  })

  it('audit logs are immutable even for super admins', async () => {
    const { user } = await createStaff(payload, ['super-admin'])
    const logs = await payload.find({
      collection: 'audit-logs',
      overrideAccess: false,
      user,
      limit: 1,
    })
    expect(logs.totalDocs).toBeGreaterThan(0)
    await expect(
      payload.delete({
        collection: 'audit-logs',
        id: logs.docs[0]!.id,
        overrideAccess: false,
        user,
      }),
    ).rejects.toThrow()
    await expect(
      payload.create({
        collection: 'audit-logs',
        data: { action: 'x', targetCollection: 'x' },
        overrideAccess: false,
        user,
      }),
    ).rejects.toThrow()
  })

  it('audit logs never contain customer phone numbers or passwords', async () => {
    const logs = await payload.find({ collection: 'audit-logs', limit: 1000 })
    const dump = JSON.stringify(logs.docs.map((d) => d.changes))
    expect(dump).not.toMatch(/"password"\s*:\s*\{/)
    expect(dump).not.toMatch(/09\d{8}/)
  })
})

describe('CSV export', () => {
  it('managers can export; Vietnamese preserved; formulas neutralized; audit-logged', async () => {
    const { user } = await createStaff(payload, ['manager'])
    const { csv, rowCount } = await exportBookingsCsv(await reqAs(payload, user))
    expect(rowCount).toBeGreaterThan(0)
    expect(csv.charCodeAt(0)).toBe(0xfeff)
    expect(csv).toContain('Mã đăng ký,Tên khách,Số điện thoại')
    expect(csv).toContain(`"'=HYPERLINK(""http://evil.example"",""bấm vào"")"`)
    expect(csv).not.toMatch(/(^|,)=HYPERLINK/m)
    const audit = await payload.find({
      collection: 'audit-logs',
      where: { action: { equals: 'export.bookings.csv' } },
    })
    expect(audit.totalDocs).toBeGreaterThan(0)
  })

  it('supports filters (where) and respects them', async () => {
    const { user } = await createStaff(payload, ['manager'])
    const { rowCount } = await exportBookingsCsv(await reqAs(payload, user), {
      status: { equals: 'no-show' },
    })
    expect(rowCount).toBe(0)
  })

  it('staff, content editors and anonymous users are refused', async () => {
    const { user: staff } = await createStaff(payload, ['staff'])
    const { user: editor } = await createStaff(payload, ['content-editor'])
    await expect(exportBookingsCsv(await reqAs(payload, staff))).rejects.toMatchObject({
      code: 'FORBIDDEN',
    })
    await expect(exportBookingsCsv(await reqAs(payload, editor))).rejects.toMatchObject({
      code: 'FORBIDDEN',
    })
    await expect(exportBookingsCsv(await reqAs(payload))).rejects.toMatchObject({
      code: 'UNAUTHORIZED',
    })
  })
})

describe('bootstrap', () => {
  it('only the first-ever account is auto-promoted; later accounts keep requested roles', async () => {
    const { user } = await createStaff(payload, ['content-editor'])
    expect(user.roles).toEqual(['content-editor'])
  })
})
