import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

import { defineConfig, devices } from '@playwright/test'

/**
 * E2E / smoke configuration.
 *
 * - Runs against an ISOLATED database (data/e2e.db), reset + migrated + seeded by
 *   scripts/e2e-prepare.mjs before the dev server starts.
 * - Viewport projects follow docs/REGLASS_DESIGN_SYSTEM.md §6. Smoke tests run on
 *   a representative subset by default; set E2E_ALL_VIEWPORTS=1 for the full matrix
 *   (used by Antigravity for responsive acceptance testing).
 */
const PORT = Number(process.env.E2E_PORT ?? 3100)
const baseURL = `http://localhost:${PORT}`

// Use bundled Playwright Chromium when installed; otherwise fall back cleanly to local Chrome.
const msPlaywrightDir =
  process.env.PLAYWRIGHT_BROWSERS_PATH ||
  path.join(os.homedir(), 'AppData', 'Local', 'ms-playwright')
const hasBundledChromium =
  fs.existsSync(msPlaywrightDir) &&
  fs.readdirSync(msPlaywrightDir).some((d) => d.startsWith('chromium'))
const chromiumChannel = process.env.PW_CHANNEL || (hasBundledChromium ? undefined : 'chrome')

const VIEWPORTS = [
  { name: 'mobile-320', width: 320, height: 568, core: true },
  { name: 'mobile-360', width: 360, height: 800 },
  { name: 'mobile-375', width: 375, height: 667 },
  { name: 'mobile-390', width: 390, height: 844, core: true },
  { name: 'mobile-414', width: 414, height: 896 },
  { name: 'mobile-480', width: 480, height: 800 },
  { name: 'mobile-landscape-844', width: 844, height: 390 },
  { name: 'small-tablet-640', width: 640, height: 960 },
  { name: 'tablet-768', width: 768, height: 1024, core: true },
  { name: 'tablet-820', width: 820, height: 1180 },
  { name: 'tablet-landscape-1024', width: 1024, height: 768 },
  { name: 'laptop-1280', width: 1280, height: 720 },
  { name: 'laptop-1366', width: 1366, height: 768 },
  { name: 'desktop-1440', width: 1440, height: 900, core: true },
  { name: 'desktop-1920', width: 1920, height: 1080 },
] as const

const all = process.env.E2E_ALL_VIEWPORTS === '1'

export default defineConfig({
  testDir: './tests/e2e',
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 1,
  workers: process.env.CI ? 1 : 2,
  reporter: [['list'], ['html', { open: 'never' }]],
  timeout: 90_000,
  use: {
    baseURL,
    locale: 'vi-VN',
    timezoneId: 'Asia/Ho_Chi_Minh',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [
    // API-level smoke tests run once (no viewport dependency).
    {
      name: 'api',
      testMatch: /api\.e2e\.spec\.ts/,
      use: { ...devices['Desktop Chrome'], channel: chromiumChannel },
    },
    // End-to-end customer booking + voucher + admin KPI flow (runs once serially).
    {
      name: 'booking-flow',
      testMatch: /booking-flow\.e2e\.spec\.ts/,
      use: {
        ...devices['Desktop Chrome'],
        channel: chromiumChannel,
        viewport: { width: 1440, height: 900 },
      },
    },
    ...VIEWPORTS.filter((v) => all || ('core' in v && v.core)).map((v) => ({
      name: v.name,
      testMatch: /(frontend|admin)\.e2e\.spec\.ts/,
      use: {
        ...devices['Desktop Chrome'],
        channel: chromiumChannel,
        viewport: { width: v.width, height: v.height },
        isMobile: v.width < 768,
        hasTouch: v.width < 1024,
      },
    })),
    // Cross-browser projects for Antigravity's acceptance run (require `npx playwright install firefox webkit`).
    ...(process.env.E2E_CROSS_BROWSER === '1'
      ? [
          {
            name: 'firefox-desktop',
            testMatch: /frontend\.e2e\.spec\.ts/,
            use: { ...devices['Desktop Firefox'] },
          },
          {
            name: 'webkit-iphone',
            testMatch: /frontend\.e2e\.spec\.ts/,
            use: { ...devices['iPhone 13'] },
          },
        ]
      : []),
  ],
  webServer: {
    command: `node scripts/e2e-prepare.mjs && npx next dev --port ${PORT}`,
    url: `${baseURL}/foundation`,
    reuseExistingServer: !process.env.CI,
    timeout: 240_000,
    env: {
      DATABASE_URL: 'file:./data/e2e.db',
      NEXT_PUBLIC_SITE_URL: baseURL,
      PAYLOAD_DB_PUSH: 'false',
      RATE_LIMIT_DISABLED: 'false',
      NODE_OPTIONS: '--no-deprecation',
    },
  },
})
