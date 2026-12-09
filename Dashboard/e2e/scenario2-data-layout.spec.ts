import { expect, test } from 'playwright/test'

test('Scenario 2 comparison values stay inside their cells when columns are compressed', async ({ page }) => {
  await page.setViewportSize({ width: 1509, height: 900 })
  await page.goto('/')
  await page.getByRole('button', { name: 'Tiếng Việt' }).click()
  await page.goto('/#scenario-2-data-overview')
  await page.waitForSelector('.scenario1-overview-table tbody tr')
  await page.evaluate(() => {
    const table = document.querySelector<HTMLTableElement>('.scenario1-overview-table')!
    table.style.width = '100%'
    table.style.minWidth = '0'
    table.querySelectorAll('thead tr:last-child th').forEach((cell) => { (cell as HTMLElement).style.minWidth = '0' })
  })
  const layout = await page.evaluate(() => {
    const region = document.querySelector('.scenario1-overview-region')!
    const table = document.querySelector('.scenario1-overview-table')!
    const cells = [...table.querySelectorAll('tbody tr:not(.economic-group-heading)')].flatMap((row) =>
      [...row.querySelectorAll('td.economic-numeric')].map((cell) => {
        const display = cell.querySelector('.economic-metric-display')
        const rect = cell.getBoundingClientRect()
        const displayRect = display?.getBoundingClientRect()
        const runs = [...(display?.children ?? [])].map((run) => {
          const runRect = run.getBoundingClientRect()
          return { text: run.textContent, left: runRect.left, right: runRect.right, width: runRect.width, scrollWidth: (run as HTMLElement).scrollWidth }
        })
        return { text: cell.textContent, cellWidth: rect.width, displayWidth: displayRect?.width, cellLeft: rect.left, cellRight: rect.right, displayLeft: displayRect?.left, displayRight: displayRect?.right, runs }
      }),
    )
    return { viewport: innerWidth, region: { width: region.clientWidth, scrollWidth: region.scrollWidth }, table: { width: table.getBoundingClientRect().width, minWidth: getComputedStyle(table).minWidth }, cells }
  })
  const overflowingRuns = layout.cells.flatMap((cell) => cell.runs.filter((run) => run.left < cell.cellLeft - 1 || run.right > cell.cellRight + 1).map((run) => ({ ...run, cell: cell.text, cellWidth: cell.cellWidth })))
  console.log(JSON.stringify({ table: layout.table, overflowingRuns }, null, 2))
  expect(Math.max(...layout.cells.map((cell) => cell.cellWidth))).toBeLessThan(75)
  expect(overflowingRuns, 'Wrap metric values and changes inside their cells when columns are narrow').toEqual([])
})
