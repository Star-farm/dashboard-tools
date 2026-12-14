import { expect, test } from 'playwright/test'

const widths = [320, 375, 390, 430, 768, 1440]

test('scenario comparison chart tooltip fits the viewport in both languages', async ({ page }) => {
  const errors: string[] = []
  const failedRequests: string[] = []
  page.on('pageerror', (error) => {
    if (!error.message.includes('Transition was aborted because of timeout in DOM update')) errors.push(error.message)
  })
  page.on('requestfailed', (request) => failedRequests.push(request.url()))
  await page.goto('/')
  await page.getByRole('button', { name: 'English' }).click()
  await page.goto('#scenario-1-data-comparison')
  const card = page.locator('.scenario1-comparison-card').first()
  const bar = card.locator('.recharts-bar-rectangle').first()
  await expect(bar).toBeVisible()

  for (const width of widths) {
    await page.mouse.move(0, 0)
    await page.setViewportSize({ width, height: 900 })
    await card.locator('.recharts-wrapper').evaluate(async (element) => {
      await new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())))
      if (element.getBoundingClientRect().width <= 0) throw new Error('Chart has no visible width after resizing')
    })
    for (const language of ['English', 'Tiếng Việt']) {
      const lang = language === 'English' ? 'en' : 'vi'
      if (width > 767) {
        const switcher = page.locator(`.desktop-header .language-switcher button[lang="${lang}"]`)
        if (await switcher.getAttribute('aria-pressed') !== 'true') await switcher.click()
        await expect(switcher).toHaveAttribute('aria-pressed', 'true')
      } else {
        await page.locator('.mobile-menu-toggle').click()
        const switcher = page.locator(`.mobile-menu-language .language-switcher button[lang="${lang}"]`)
        if (await switcher.getAttribute('aria-pressed') !== 'true') await switcher.click()
        await expect(switcher).toHaveAttribute('aria-pressed', 'true')
        await page.locator('.mobile-menu-close').click()
      }
      await expect(bar).toBeVisible()
      await bar.scrollIntoViewIfNeeded()
      await bar.hover()
      const tooltip = card.locator('.chart-info--list')
      await expect(tooltip).toBeVisible()
      const bounds = await tooltip.evaluate((element) => {
        const rect = element.getBoundingClientRect()
        return { left: rect.left, right: rect.right, top: rect.top, bottom: rect.bottom }
      })
      expect(bounds.left).toBeGreaterThanOrEqual(-1)
      expect(bounds.right).toBeLessThanOrEqual(width + 1)
      expect(bounds.top).toBeGreaterThanOrEqual(-1)
      expect(bounds.bottom).toBeLessThanOrEqual(901)
      const compactName = tooltip.locator('.chart-info-title-mobile')
      const fullName = tooltip.locator('.chart-info-title-desktop')
      if (width <= 767) {
        await expect(compactName).toBeVisible()
        await expect(fullName).toBeHidden()
      } else {
        await expect(fullName).toBeVisible()
        await expect(compactName).toBeHidden()
      }
      await page.screenshot({ path: `test-results/tooltips/scenario-comparison-${width}-${lang}.png` })
    }
  }
  expect(errors).toEqual([])
  expect(failedRequests).toEqual([])
})
