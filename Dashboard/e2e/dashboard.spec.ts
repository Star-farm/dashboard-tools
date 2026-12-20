import { expect, test } from 'playwright/test'

const viewports = [320, 375, 390, 430, 768, 1024, 1440]
const routes = [
  '#home', '#glossary', '#scenario-1-data-overview', '#province-details',
  '#map-scenario-1', '#map-scenario-2', '#map-scenario-3', '#map-scenario-4',
]

for (const route of routes) {
  test(`${route} fits the requested responsive viewports`, async ({ page }) => {
    const runtimeErrors: string[] = []
    const failedRequests: string[] = []
    page.on('pageerror', (error) => runtimeErrors.push(error.message))
    page.on('requestfailed', (request) => failedRequests.push(`${request.method()} ${request.url()}`))

    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/')
    await page.getByRole('button', { name: 'English' }).click()
    await page.goto(route)
    const heading = page.getByRole('heading', { level: 1 }).first()
    await expect(heading).toBeVisible()
    await expect(heading).not.toHaveText('')
    await page.evaluate(() => document.fonts.ready)

    for (const width of viewports) {
      await page.setViewportSize({ width, height: width < 600 ? 844 : 900 })
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), {
        message: `${route} should not overflow horizontally at ${width}px`,
      }).toBe(true)
      if (width === 375) await page.screenshot({ path: `test-results/responsive/${route.slice(1)}-${width}.png`, fullPage: true })
    }

    const englishHeading = await heading.textContent()
    const englishTitle = await page.title()
    await page.getByRole('button', { name: 'Tiếng Việt' }).click()
    await expect(page.locator('html')).toHaveAttribute('lang', 'vi')
    await expect(page.getByRole('navigation', { name: 'Menu chính' })).toBeVisible()
    await expect(heading).not.toHaveText(englishHeading ?? '')
    await expect(page).not.toHaveTitle(englishTitle)

    for (const width of viewports) {
      await page.setViewportSize({ width, height: width < 600 ? 844 : 900 })
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), {
        message: `${route} should not overflow horizontally in Vietnamese at ${width}px`,
      }).toBe(true)
      if (width === 375) await page.screenshot({ path: `test-results/responsive/${route.slice(1)}-vi-${width}.png`, fullPage: true })
    }

    const vietnameseHeading = await heading.textContent()
    await page.getByRole('button', { name: 'English' }).click()
    await expect(page.locator('html')).toHaveAttribute('lang', 'en-US')
    await expect(heading).toHaveText(englishHeading ?? '')
    await expect(heading).not.toHaveText(vietnameseHeading ?? '')

    expect(runtimeErrors, `${route} runtime errors`).toEqual([])
    expect(failedRequests, `${route} failed requests`).toEqual([])
  })
}
