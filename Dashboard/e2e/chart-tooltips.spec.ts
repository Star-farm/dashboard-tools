import { expect, test } from 'playwright/test'

const widths = [320, 375, 390, 430, 768, 1440]

test('seasonal pie tooltip fits the viewport in both languages', async ({ page }) => {
  const errors: string[] = []
  const failedRequests: string[] = []
  page.on('pageerror', (error) => {
    if (!error.message.includes('Transition was aborted because of timeout in DOM update')) errors.push(error.message)
  })
  page.on('requestfailed', (request) => failedRequests.push(request.url()))
  await page.goto('/')
  await page.getByRole('button', { name: 'English' }).click()
  await page.goto('#scenario-details')
  await page.locator('.analysis-view-switch button').nth(1).click()
  const chart = page.locator('.seasonal-pie-canvas .recharts-pie-sector').first()
  await expect(chart).toBeVisible()

  for (const width of widths) {
    await page.mouse.move(0, 0)
    await page.setViewportSize({ width, height: 900 })
    await page.locator('.seasonal-pie-canvas .recharts-wrapper').first().evaluate(async (element) => {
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
      await expect(chart).toBeVisible()
      await chart.scrollIntoViewIfNeeded()
      const point = await chart.locator('path').first().evaluate((path) => {
        const length = (path as SVGPathElement).getTotalLength()
        const position = (path as SVGPathElement).getPointAtLength(length * .25)
        const svg = path.ownerSVGElement!
        const bounds = svg.getBoundingClientRect()
        return { x: bounds.left + position.x * bounds.width / Number(svg.getAttribute('width')), y: bounds.top + position.y * bounds.height / Number(svg.getAttribute('height')) }
      })
      await page.mouse.move(point.x, point.y)
      const tooltip = page.locator('.seasonal-pie-tooltip').first()
      await expect(tooltip).toBeVisible()
      const bounds = await tooltip.evaluate((element) => {
        const rect = element.getBoundingClientRect()
        return { left: rect.left, right: rect.right, top: rect.top, bottom: rect.bottom }
      })
      expect(bounds.left).toBeGreaterThanOrEqual(-1)
      expect(bounds.right).toBeLessThanOrEqual(width + 1)
      expect(bounds.top).toBeGreaterThanOrEqual(-1)
      expect(bounds.bottom).toBeLessThanOrEqual(901)
      const compactName = page.locator('.seasonal-pie-tooltip-mobile-name').first()
      const fullName = page.locator('.seasonal-pie-tooltip-desktop-name').first()
      if (width <= 767) {
        await expect(compactName).toBeVisible()
        await expect(compactName).toContainText('BAU')
        await expect(fullName).toBeHidden()
      } else {
        await expect(fullName).toBeVisible()
        await expect(compactName).toBeHidden()
      }
      await page.screenshot({ path: `test-results/tooltips/seasonal-pie-${width}-${lang}.png` })
    }
  }
  expect(errors).toEqual([])
  expect(failedRequests).toEqual([])
})
