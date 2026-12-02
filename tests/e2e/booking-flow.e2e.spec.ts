import { expect, test } from '@playwright/test'

/**
 * Full end-to-end customer & admin business flow against the isolated e2e SQLite DB:
 * 1. Create first Super Admin + schedule an open Flower session + create verified exchange + issue voucher
 * 2. Customer visits `/dang-ky`, tests invalid demo voucher (`RG-DEMO-3`), applies real voucher
 * 3. Submits booking -> server calculates authoritative total (238.000đ - 15.000đ = 223.000đ)
 * 4. Redirects to `/dang-ky/xac-nhan?ma=RGB-...` showing server-confirmed details
 * 5. Re-validating the redeemed voucher reports `used` (duplicate prevention)
 * 6. Authorized admin exports CSV and sees the booking reference; Admin dashboard renders real KPIs
 */

test.describe('end-to-end booking, voucher & admin dashboard flow', () => {
  test('complete customer booking with real staff-issued voucher and admin verification', async ({
    page,
    request,
  }) => {
    test.setTimeout(180_000)

    const adminEmail = `e2e-admin-${Date.now()}@reglass.test`
    const adminPassword = 'ReglassE2E!StrongPassword2026'

    // 1. Bootstrap first admin (or log in if already created in this e2e DB)
    const firstUserRes = await request.post('/api/users/first-register', {
      data: {
        email: adminEmail,
        password: adminPassword,
        name: 'E2E Super Admin',
      },
    })
    let token: string | undefined
    if (firstUserRes.ok()) {
      const json = await firstUserRes.json()
      token = json.token
    }
    if (!token) {
      const loginRes = await request.post('/api/users/login', {
        data: { email: adminEmail, password: adminPassword },
      })
      if (loginRes.ok()) {
        token = (await loginRes.json()).token
      }
    }
    expect(token, 'Super Admin JWT token').toBeTruthy()

    const authHeaders = { Authorization: `JWT ${token}` }

    // Fetch Flower workshop ID
    const workshopsJson = await (await request.get('/api/public/workshops')).json()
    const flower = workshopsJson.data.find((w: { tier: string }) => w.tier === 'flower')
    expect(flower).toBeTruthy()

    // Create a future open workshop session (capacity 8)
    const startsAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
    const endsAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000 + 2 * 60 * 60 * 1000).toISOString()
    const sessionRes = await request.post('/api/workshop-sessions', {
      headers: authHeaders,
      data: {
        workshop: flower.id,
        startsAt,
        endsAt,
        capacity: 8,
        status: 'open',
        location: 'Xưởng thử nghiệm E2E',
      },
    })
    expect(sessionRes.status()).toBe(201)
    const session = (await sessionRes.json()).doc

    // Create customer + bottle exchange -> verify 3 accepted bottles -> issue voucher (15.000đ)
    const testPhone = '0987654321'
    const custRes = await request.post('/api/customers', {
      headers: authHeaders,
      data: { fullName: 'Trần Minh Anh', phone: testPhone, email: 'minhanh@example.test' },
    })
    expect(custRes.status()).toBe(201)
    const customer = (await custRes.json()).doc

    const exchRes = await request.post('/api/bottle-exchanges', {
      headers: authHeaders,
      data: {
        customer: customer.id,
        method: 'exchange-for-discount',
        requestedQuantity: 5,
      },
    })
    expect(exchRes.status()).toBe(201)
    const exchange = (await exchRes.json()).doc

    // Staff approves only 3 of 5 declared bottles -> 15.000đ discount
    const verifyRes = await request.post(`/api/staff/bottle-exchanges/${exchange.id}/verify`, {
      headers: authHeaders,
      data: { acceptedQuantity: 3, rejectedQuantity: 2, rejectionReason: ['damaged'] },
    })
    expect(verifyRes.status()).toBe(200)

    const issueRes = await request.post(
      `/api/staff/bottle-exchanges/${exchange.id}/issue-voucher`,
      { headers: authHeaders, data: {} },
    )
    expect(issueRes.status()).toBe(201)
    const voucher = (await issueRes.json()).data
    expect(voucher.discountAmount).toBe(15000)

    // 2. Customer journey in the browser on `/dang-ky`
    await page.goto(`/dang-ky?goi=flower&buoi=${session.id}&soNguoi=2`)
    await expect(page.getByRole('heading', { level: 1, name: /Đăng ký workshop/ })).toBeVisible()

    // Fill customer details
    await page.getByLabel('Họ và tên *').fill('Trần Minh Anh')
    await page.getByLabel('Số điện thoại *').fill(testPhone)
    await page.getByLabel('Email (không bắt buộc)').fill('minhanh@example.test')

    // Illustrative demo voucher must be rejected by real backend
    const voucherInput = page.getByPlaceholder(/Nhập mã ưu đãi/)
    await voucherInput.fill('RG-DEMO-3')
    await page.getByRole('button', { name: 'Áp dụng mã' }).click()
    await expect(page.locator('#voucher-status')).toContainText('không hợp lệ')

    // Apply real staff-issued voucher -> shows 15.000đ discount
    await voucherInput.fill(voucher.code)
    await page.getByRole('button', { name: 'Áp dụng mã' }).click()
    await expect(page.locator('#voucher-status')).toContainText('15.000đ')

    // Submit booking -> redirects to confirmation page
    await page.getByRole('button', { name: /Xác nhận đăng ký workshop/ }).click()
    await expect(page).toHaveURL(/\/dang-ky\/xac-nhan\?ma=RGB-/, { timeout: 20_000 })

    const refText = (await page.getByTestId('booking-reference').textContent())?.trim() ?? ''
    expect(refText).toMatch(/^RGB-/)
    await expect(page.getByTestId('booking-total')).toContainText('223.000đ')

    // 3. Re-validating the redeemed voucher must report `used`
    const revalidateRes = await request.post('/api/public/vouchers/validate', {
      data: { code: voucher.code, phone: testPhone },
    })
    expect((await revalidateRes.json()).data).toEqual({ valid: false, reason: 'used' })

    // 4. Verify remaining session seats dropped from 8 -> 6
    const availRes = await request.get(`/api/public/workshops/${flower.id}/sessions`)
    const updatedSession = (await availRes.json()).data.find(
      (s: { id: number }) => s.id === session.id,
    )
    expect(updatedSession.remainingSeats).toBe(6)

    // 5. Authorized CSV export includes the newly created booking
    const csvRes = await request.get('/api/staff/exports/bookings.csv', { headers: authHeaders })
    expect(csvRes.status()).toBe(200)
    const csvText = await csvRes.text()
    expect(csvText).toContain(refText)
    expect(csvText).toContain('223000')

    // 6. Admin dashboard logs in and displays real KPI cards from DB
    await page.goto('/admin/login', { timeout: 120_000, waitUntil: 'domcontentloaded' })
    await page.locator('input[type="email"], #field-email').first().fill(adminEmail)
    await page.locator('input[type="password"], #field-password').first().fill(adminPassword)
    await page.getByRole('button', { name: /Đăng nhập|Login/i }).click()
    await expect(page.getByText('Bảng điều khiển RE:GLASS')).toBeVisible({ timeout: 60_000 })
    await expect(page.getByText('Đăng ký chờ xác nhận')).toBeVisible()
  })
})
