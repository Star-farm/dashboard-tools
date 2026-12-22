import { expect, test } from 'playwright/test'

const widths = [320, 375, 390, 430, 768, 1440]

test('negative profit margins start at zero and leave room for labels', async ({ page }) => {
  await page.goto('/#scenario-1-data-comparison')
  const card = page.locator('article[aria-labelledby="scenario1-comparison-margin"]')
  const bars = card.locator('.recharts-bar-rectangle')
  await expect(bars).toHaveCount(2)
  for (const width of [1440, 375]) {
    await page.setViewportSize({ width, height: 900 })
    await expect.poll(() => card.evaluate((element) => {
      const zero = Array.from(element.querySelectorAll('.recharts-yAxis-tick-labels text'))
        .find(tick => tick.textContent === '0')
      if (!zero) return 'missing zero tick'
      const baseline = Number(zero.getAttribute('y'))
      const labels = element.querySelectorAll<SVGTextElement>('.recharts-label-list text')
      const nameTop = element.querySelector('.recharts-xAxis-tick-labels')!.getBoundingClientRect().top
      const rects = element.querySelectorAll<SVGGraphicsElement>('.recharts-bar-rectangle')
      return rects.length === 2 && labels.length === 2 && Array.from(rects).every((bar, i) => {
        const label = labels[i].getBoundingClientRect()
        return Math.abs(bar.getBBox().y - baseline) < 1 && label.top >= bar.getBoundingClientRect().bottom && label.bottom < nameTop
      })
    })).toBe(true)
  }
})

test('seasonal profit labels stay separate on narrow screens', async ({ page }) => {
  await page.goto('/#scenario-1-data-comparison')
  await page.getByRole('button', { name: 'By crop season' }).click()
  const labels = page.locator('article[aria-labelledby="scenario1-comparison-margin"] .recharts-label-list text')
  await expect(labels).toHaveCount(4)
  for (const width of [320, 375]) {
    await page.setViewportSize({ width, height: 900 })
    await expect.poll(() => labels.evaluateAll(nodes => {
      const boxes = nodes.map(node => node.getBoundingClientRect()).sort((a, b) => a.left - b.left)
      return boxes.length === 4 && boxes.every((box, i) => box.right <= window.innerWidth && (i === 0 || box.left > boxes[i - 1].right))
    })).toBe(true)
  }
})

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
