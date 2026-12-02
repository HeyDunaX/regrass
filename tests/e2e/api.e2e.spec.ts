import { expect, test } from '@playwright/test'

/** HTTP-level smoke tests: real REST surface, no auth. */

test.describe('public API', () => {
  test('lists the three seeded workshop packages with server prices', async ({ request }) => {
    const res = await request.get('/api/public/workshops')
    expect(res.status()).toBe(200)
    const { data } = await res.json()
    expect(data.map((w: { tier: string; price: number }) => [w.tier, w.price])).toEqual([
      ['basic', 79000],
      ['flower', 119000],
      ['premium', 159000],
    ])
  })

  test('quote endpoint returns an ESTIMATE using the active discount table', async ({
    request,
  }) => {
    const list = await (await request.get('/api/public/workshops')).json()
    const flower = list.data.find((w: { tier: string }) => w.tier === 'flower')
    const res = await request.post('/api/public/quote', {
      data: { workshopId: flower.id, participants: 2, declaredBottles: 3, bringsBottles: true },
    })
    expect(res.status()).toBe(200)
    const { data } = await res.json()
    expect(data.total).toBe(223000)
    expect(data.isEstimate).toBe(true)
  })

  test('booking endpoint rejects client-supplied prices (strict schema)', async ({ request }) => {
    const res = await request.post('/api/public/bookings', {
      data: {
        sessionId: 1,
        participants: 1,
        customer: { fullName: 'Nguyễn Văn A', phone: '0912345678' },
        idempotencyKey: '3f1c1d1e-1111-4a2b-8c3d-1234567890ab',
        total: 1,
      },
    })
    expect(res.status()).toBe(400)
    const body = await res.json()
    expect(body.error.code).toBe('VALIDATION')
    expect(JSON.stringify(body)).not.toMatch(/stack|at Object\.|node_modules/)
  })

  test('voucher validation never reveals details for unknown codes', async ({ request }) => {
    const res = await request.post('/api/public/vouchers/validate', {
      data: { code: 'RG-AAAAA-BBBBB' },
    })
    expect(res.status()).toBe(200)
    expect((await res.json()).data).toEqual({ valid: false, reason: 'not_found' })
  })
})

test.describe('protected data is not exposed to anonymous visitors', () => {
  for (const path of [
    '/api/customers',
    '/api/bookings',
    '/api/vouchers',
    '/api/voucher-redemptions',
    '/api/bottle-exchanges',
    '/api/audit-logs',
    '/api/users',
    '/api/orders',
    '/api/discount-rules',
  ]) {
    test(`GET ${path} → 403`, async ({ request }) => {
      const res = await request.get(path)
      expect(res.status()).toBe(403)
    })
  }

  test('staff endpoints require authentication', async ({ request }) => {
    expect((await request.get('/api/staff/exports/bookings.csv')).status()).toBe(401)
    expect(
      (await request.post('/api/staff/bottle-exchanges/1/issue-voucher', { data: {} })).status(),
    ).toBe(401)
    expect((await request.post('/api/staff/bookings/1/confirm', { data: {} })).status()).toBe(401)
  })

  test('collection create endpoints are closed', async ({ request }) => {
    const res = await request.post('/api/vouchers', {
      data: { code: 'RG-HACKD-HACKD', discountAmount: 30000 },
    })
    expect([401, 403]).toContain(res.status())
  })

  test('GraphQL is disabled', async ({ request }) => {
    const res = await request.post('/api/graphql', { data: { query: '{ __typename }' } })
    expect(res.status()).not.toBe(200)
  })

  test('security headers are present', async ({ request }) => {
    const res = await request.get('/foundation')
    expect(res.headers()['x-content-type-options']).toBe('nosniff')
    expect(res.headers()['x-frame-options']).toBe('SAMEORIGIN')
    expect(res.headers()['x-powered-by']).toBeUndefined()
  })
})

test.describe('rate limiting', () => {
  test('voucher validation is throttled', async ({ request }) => {
    let limited = false
    for (let i = 0; i < 15; i++) {
      const res = await request.post('/api/public/vouchers/validate', {
        data: { code: `RG-AAAA${i % 10}-BBBBB` },
        headers: { 'x-real-ip': '203.0.113.77' },
      })
      if (res.status() === 429) {
        limited = true
        expect(res.headers()['retry-after']).toBeTruthy()
        break
      }
    }
    expect(limited).toBe(true)
  })
})
