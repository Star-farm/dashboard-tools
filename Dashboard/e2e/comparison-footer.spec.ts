import { expect, test } from 'playwright/test'

for (const scenario of [1, 2, 3, 4]) {
  test(`Scenario ${scenario} keeps the environment charts clear of the footer`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto(`/#scenario-${scenario}-data-comparison`)
    await page.locator('[role="tab"][id$="-environment"]').click()
    const lastCard = page.locator('.comparison-chart-card').last()
    await expect(lastCard).toBeVisible()
    await page.evaluate(() => document.fonts.ready)

    for (const [width, expected] of [[1440, 64], [390, 40]]) {
      await page.setViewportSize({ width, height: 900 })
      const gap = await lastCard.evaluate(card =>
        document.querySelector('.site-footer')!.getBoundingClientRect().top - card.getBoundingClientRect().bottom,
      )
      expect.soft(gap, `Scenario ${scenario} at ${width}px`).toBeCloseTo(expected, 0)
    }
  })
}
