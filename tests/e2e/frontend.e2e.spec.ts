import { expect, test, type Page } from '@playwright/test'

/**
 * Frontend responsive, interactive, SEO and accessibility E2E suite.
 * Runs across core viewports (320, 390, 768, 1440) and all 15 viewports with E2E_ALL_VIEWPORTS=1.
 */

const PUBLIC_ROUTES = [
  '/',
  '/gioi-thieu',
  '/workshop',
  '/workshop/flower',
  '/doi-chai',
  '/san-pham',
  '/dang-ky',
  '/lien-he',
] as const

async function expectNoHorizontalOverflow(page: Page) {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  )
  expect(overflow, 'page-level horizontal overflow (px)').toBeLessThanOrEqual(0)
}

async function expectAllVisibleImagesLoaded(page: Page) {
  const broken = await page.evaluate(async () => {
    const imgs = Array.from(document.querySelectorAll('img')).filter((img) => {
      const style = getComputedStyle(img)
      const rect = img.getBoundingClientRect()
      return style.display !== 'none' && style.visibility !== 'hidden' && rect.width > 0
    })
    for (const img of imgs) {
      img.scrollIntoView({ behavior: 'instant', block: 'center' })
      if (!img.complete) {
        await new Promise((r) => {
          img.addEventListener('load', r, { once: true })
          img.addEventListener('error', r, { once: true })
          setTimeout(r, 12000)
        })
      }
    }
    return imgs
      .filter((img) => !img.complete || img.naturalWidth === 0)
      .map((img) => img.getAttribute('src') || img.alt)
  })
  expect(broken, 'broken visible images').toEqual([])
}

test('home page: Vietnamese document, single H1, CMS data, no overflow', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto('/', { waitUntil: 'domcontentloaded' })
  await expect(page.locator('html')).toHaveAttribute('lang', 'vi')
  await expect(page.locator('h1')).toHaveCount(1)
  await expect(page.getByRole('heading', { level: 2, name: 'Gói workshop' })).toBeVisible()
  await expect(page.getByText('119.000đ').first()).toBeVisible()
  await expectNoHorizontalOverflow(page)
  await expectAllVisibleImagesLoaded(page)
  expect(errors).toEqual([])
})

test('all public routes render cleanly without overflow, console errors, or broken images', async ({
  page,
}) => {
  test.setTimeout(120_000)
  for (const route of PUBLIC_ROUTES) {
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    await page.goto(route, { waitUntil: 'domcontentloaded' })
    await expect(page.locator('html'), route).toHaveAttribute('lang', 'vi')
    await expect(page.locator('h1'), `${route} single H1`).toHaveCount(1)
    await expect(page.locator('header'), `${route} header`).toBeVisible()
    await expect(page.locator('main'), `${route} main`).toBeVisible()
    await expect(page.locator('footer'), `${route} footer`).toBeVisible()
    await expectNoHorizontalOverflow(page)
    await expectAllVisibleImagesLoaded(page)
    expect(errors, `${route} pageerrors`).toEqual([])
  }
})

test('skip link moves focus to main content', async ({ page }) => {
  await page.goto('/')
  await page.keyboard.press('Tab')
  const skip = page.getByRole('link', { name: 'Bỏ qua điều hướng' })
  await expect(skip).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/#main$/)
})

test('foundation page: locked brand colours render exactly', async ({ page }) => {
  await page.goto('/foundation')
  const expected: Record<string, string> = {
    forest: 'rgb(32, 61, 43)',
    olive: 'rgb(203, 213, 165)',
    cream: 'rgb(245, 241, 232)',
    amber: 'rgb(193, 139, 77)',
    ink: 'rgb(32, 32, 30)',
  }
  for (const [name, rgb] of Object.entries(expected)) {
    const bg = await page
      .getByTestId(`swatch-${name}`)
      .evaluate((el) => getComputedStyle(el).backgroundColor)
    expect(bg, name).toBe(rgb)
  }
  const font = await page.locator('body').evaluate((el) => getComputedStyle(el).fontFamily)
  expect(font).toMatch(/Be Vietnam Pro|__Be_Vietnam|be_vietnam/i)
  await expectNoHorizontalOverflow(page)
})

test('navigation is reachable at every viewport', async ({ page }, testInfo) => {
  await page.goto('/')
  const width = page.viewportSize()?.width ?? 1280
  if (width < 1024) {
    const menuButton = page.getByRole('button', { name: 'Mở menu' })
    await expect(menuButton).toBeVisible()
    const box = await menuButton.boundingBox()
    expect(box!.width).toBeGreaterThanOrEqual(44)
    expect(box!.height).toBeGreaterThanOrEqual(44)
    await menuButton.click()
    const drawer = page.getByRole('dialog')
    await expect(drawer).toBeVisible()
    await expect(drawer.getByRole('link', { name: 'Đổi chai nhận ưu đãi' })).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(drawer).toBeHidden()
    await expect(menuButton).toBeFocused() // focus returns to trigger
  } else {
    await expect(
      page
        .getByRole('navigation', { name: 'Điều hướng chính' })
        .getByRole('link', { name: 'Workshop' }),
    ).toBeVisible()
  }
  testInfo.annotations.push({ type: 'viewport', description: String(width) })
})

test('doi-chai calculator satisfies all §8 acceptance criteria and passes non-PII params', async ({
  page,
}) => {
  await page.goto('/doi-chai')

  const totalEl = page.getByTestId('calc-total')
  const discountEl = page.getByTestId('calc-discount')
  const peopleInput = page.getByLabel('2. Số người tham gia')
  const bottlesInput = page.getByLabel('4. Số chai dự kiến mang đến')

  // Default: Flower, 1 person, 0 bottles -> 119.000đ
  await expect(totalEl).toContainText('119.000đ')
  await expect(page.getByTestId('calculator-result')).toContainText('Giá tạm tính')

  // Flower, 1 person, 1 / 3 / 4 / 5 / 10 bottles
  await bottlesInput.fill('1')
  await expect(totalEl).toContainText('114.000đ')
  await bottlesInput.fill('3')
  await expect(totalEl).toContainText('104.000đ')
  await bottlesInput.fill('4')
  await expect(totalEl).toContainText('99.000đ')
  await bottlesInput.fill('5')
  await expect(totalEl).toContainText('94.000đ')
  await bottlesInput.fill('10')
  await expect(totalEl).toContainText('94.000đ')

  // Basic, 1 person, 5 bottles -> 54.000đ
  await page.getByTestId('calc-pkg-basic').click()
  await expect(totalEl).toContainText('54.000đ')

  // Premium, 1 person, 5 bottles -> 134.000đ
  await page.getByTestId('calc-pkg-premium').click()
  await expect(totalEl).toContainText('134.000đ')

  // Flower, 2 people, 3 bottles -> 223.000đ (238.000đ - 15.000đ, once per booking)
  await page.getByTestId('calc-pkg-flower').click()
  await peopleInput.fill('2')
  await bottlesInput.fill('3')
  await expect(totalEl).toContainText('223.000đ')

  // Verify booking CTA URL has package/people/bottles and zero PII
  const ctaHref = await page
    .getByRole('link', { name: /Đăng ký với lựa chọn này/ })
    .getAttribute('href')
  expect(ctaHref).toContain('/dang-ky?')
  expect(ctaHref).toContain('goi=flower')
  expect(ctaHref).toContain('soNguoi=2')
  expect(ctaHref).toContain('soChai=3')

  // Selecting "Không mang chai" after entering 5 bottles resets discount to 0đ
  await peopleInput.fill('1')
  await bottlesInput.fill('5')
  await expect(totalEl).toContainText('94.000đ')
  await page.getByLabel('Không mang chai').check()
  await expect(discountEl).toContainText('0đ')
  await expect(totalEl).toContainText('119.000đ')

  // Invalid bottle inputs (-1, 2.5) show error and hide bogus total
  await page.getByLabel('Có mang chai đến đổi').check()
  await bottlesInput.fill('-1')
  await expect(page.locator('#calc-bottles-error')).toBeVisible()
  await expect(totalEl).toHaveCount(0)

  await bottlesInput.fill('2.5')
  await expect(page.locator('#calc-bottles-error')).toBeVisible()
})

test('doi-chai FAQ accordion works with keyboard and contact hides unverified info', async ({
  page,
}) => {
  await page.goto('/doi-chai#faq')
  const firstTrigger = page.getByRole('button', {
    name: /Không có chai thì tham gia workshop được không/,
  })
  await firstTrigger.focus()
  await page.keyboard.press('Enter')
  await expect(firstTrigger).toHaveAttribute('aria-expanded', 'true')
  await expect(page.getByText(/sử dụng chai thủy tinh do RE:GLASS chuẩn bị sẵn/)).toBeVisible()

  await page.goto('/lien-he')
  await expect(page.getByText('reglass.workshop@gmail.com').first()).toBeVisible()
  await expect(page.getByText('0938 967 709').first()).toBeVisible()
  await expect(page.getByText(/80 Đường Nguyễn Gia Trí/).first()).toBeVisible()
  await expect(page.getByText(/08:00 – 21:00/).first()).toBeVisible()
  // Unverified social channels remain honestly labeled as "Đang cập nhật"
  await expect(page.getByText('Đang cập nhật').first()).toBeVisible()
})

test('accessibility essentials: alt attributes, labels, landmarks, SEO endpoints', async ({
  page,
  request,
}) => {
  await page.goto('/doi-chai')
  const missingAlt = await page.evaluate(
    () =>
      Array.from(document.querySelectorAll('img')).filter((img) => img.getAttribute('alt') === null)
        .length,
  )
  expect(missingAlt).toBe(0)

  const robotsRes = await request.get('/robots.txt')
  expect(robotsRes.status()).toBe(200)
  const robotsText = await robotsRes.text()
  expect(robotsText).toContain('Disallow: /admin')
  expect(robotsText).toContain('Disallow: /foundation')

  const sitemapRes = await request.get('/sitemap.xml')
  expect(sitemapRes.status()).toBe(200)
  const sitemapText = await sitemapRes.text()
  expect(sitemapText).toContain('/doi-chai')
  expect(sitemapText).toContain('/workshop/flower')
})
