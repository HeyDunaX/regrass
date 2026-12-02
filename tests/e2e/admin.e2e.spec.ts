import { expect, test } from '@playwright/test'

/**
 * The Admin Panel is reachable and gated (fresh e2e DB → first-user screen or login).
 * The first request compiles the whole admin bundle in `next dev`, which can take
 * minutes on a cold cache — hence the generous timeout.
 */
test('admin panel loads and requires authentication', async ({ page }) => {
  test.setTimeout(240_000)
  await page.goto('/admin', { timeout: 200_000, waitUntil: 'domcontentloaded' })
  await expect(page).toHaveURL(/\/admin\/(login|create-first-user)/, { timeout: 60_000 })
  await expect(page.locator('input[type="email"], #field-email').first()).toBeVisible({
    timeout: 60_000,
  })
})
