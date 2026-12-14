import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { aggregateSeasonalData, cultivatedPeriods, seasonalMetricGroups, seasonalTopicData, packSeasonalData, unpackSeasonalData } from '../src/shared/seasonalData'
import type { PackedSeasonalData } from '../src/shared/seasonalData'
import { seasonalChange } from '../src/shared/seasonalFormatting'
import allCached from '../src/data/all-seasonal.json'

const data = unpackSeasonalData(allCached as PackedSeasonalData), all = data
function fixture(multiplier = 1) {
  const header = 'datetime,Scenario Group,Season Type,Climate Type,Resource Scenario,Net Income,Avg Yield,Production Cost,Straw Value,Profit Margin,Labor Intensity,Water Usage,Fertilizer Usage,Pesticide Usage,Methane Emissions,Emission Intensity,AWD Adoption\n'
  const row = (date: string, income: number, yieldValue: number, group = 'Business As Usual', system = '3 Seasons') => `${date},${group},${system},Mild Climate,Normal Economy,${income * multiplier},${yieldValue},${20 * multiplier},${5 * multiplier},50,100,200,50,2,300,0.05,${group === '1Mha' ? 'With AWD' : 'Without AWD'}`
  return header + [
    row('2022-03-01', 9999, 99), row('2027-03-01', 9999, 99, 'Business As Usual', '2 Seasons'),
    row('2027-02-28', 10, 4), row('2027-03-02', 30, 6), row('2027-07-15', 40, 7), row('2027-11-18', -10, 3),
    row('2027-03-01', 50, 5, '1Mha', '2 Seasons'), row('2027-02-28', 70, 7, '1Mha', '2 Seasons'), row('2027-08-15', 0, 8, '1Mha', '2 Seasons'),
    row('2048-07-31', 100, 9, '1Mha', '2 Seasons'), row('2027-11-18', 80, 7, 'Business As Usual', 'Sustainable'),
  ].join('\n')
}

describe('seasonal data for all topics and farming systems', () => {
  it('separates years, crops and all four families, computes every metric and calculates ROI from means', () => {
    const result = aggregateSeasonalData(fixture(), fixture(1000))
    expect(result.rows).toHaveLength(8)
    const early = result.rows.find((row) => row.family === 'bau3s' && row.period === 'early')!
    expect(early.USD.income).toEqual({ mean: 20 })
    expect(early.VND.income!.mean).toBe(20000)
    expect(early.VND.yield).toEqual(early.USD.yield)
    expect(early.USD.roi!.mean).toBe(100)
    expect(early.USD.water!.mean).toBe(200)
    expect(early.USD.methane!.mean).toBe(300)
    expect(early.USD.awd!.mean).toBe(0)
    expect(result.rows.find((row) => row.family === 'oneMha')!.USD.awd!.mean).toBe(100)
    expect(result.rows.find((row) => row.family === 'bau2s')!.USD.income!.mean).toBe(9999)
    expect(result.rows.find((row) => row.family === 'bauss')!.USD.income!.mean).toBe(80)
    expect(result.rows.find((row) => row.family === 'bau3s' && row.period === 'late')!.USD.income!.mean).toBe(-10)
    expect(result.rows.find((row) => row.family === 'oneMha' && row.period === 'middle' && row.year === 2027)!.USD.income!.mean).toBe(0)
    expect(result.rows.find((row) => row.year === 2048)!.period).toBe('middle')
    expect(cultivatedPeriods('oneMha')).toEqual(['early', 'middle'])
    expect(cultivatedPeriods('bau2s')).toEqual(['early', 'middle'])
    expect(cultivatedPeriods('bauss')).toHaveLength(3)
  })

  it('preserves missing measurements, rejects malformed sources and keeps per-topic payloads separate', () => {
    const blank = fixture().replace('Normal Economy,40,7', 'Normal Economy,,7')
    expect(aggregateSeasonalData(blank, blank).rows.find((row) => row.family === 'bau3s' && row.period === 'middle')!.USD.income).toBeNull()
    expect(() => aggregateSeasonalData(fixture().replace('2027-07-15', '2027-02-30'), fixture())).toThrow(/date/)
    expect(() => aggregateSeasonalData(fixture().replace('Normal Economy,40,7', 'Normal Economy,NaN,7'), fixture())).toThrow(/non-finite/)
    expect(() => aggregateSeasonalData(fixture(), fixture().replace('2027-07-15', '2027-03-15'))).toThrow(/populations|match/)
    expect(Object.keys(seasonalTopicData(all, 'resources').rows[0].USD)).toEqual(['water', 'fertilizer', 'pesticides'])
  })

  it('matches all source CSVs and includes the combined business-as-usual baseline', () => {
    const master = readFileSync('src/data/STAR_FARM CSV - Master file.csv', 'utf8')
    const combined = readFileSync('src/data/STAR_FARM CSV - Dữ liệu tổng.csv', 'utf8')
    const detailed = aggregateSeasonalData(master, combined)
    const overall = aggregateSeasonalData(master, combined, true)
    const merged = { ...detailed, rows: [...detailed.rows, ...overall.rows.filter((row) => row.family === 'bau')] }
    expect(merged).toEqual(all)
    expect(all.rows).toHaveLength(1248)
    expect(overall.rows.filter((row) => row.family === 'bau')).toHaveLength(288)
    expect(all.rows.filter((row) => row.family === 'bau')).toHaveLength(288)
    const economics = seasonalTopicData(all, 'economics')
    expect(economics.rows).toHaveLength(all.rows.length)
    expect(Object.keys(economics.rows[0].USD)).toEqual(['income', 'cost', 'straw', 'roi', 'margin', 'yield', 'labor'])
    expect(economics.rows[0].USD).toEqual(Object.fromEntries(seasonalMetricGroups.economics.map((metric) => [metric, data.rows[0].USD[metric] ?? null])))
    expect(unpackSeasonalData(packSeasonalData(all, 'all'))).toEqual(all)
    for (const row of all.rows) {
      expect(cultivatedPeriods(row.family)).toContain(row.period)
      expect(Object.keys(row.USD)).toHaveLength(seasonalMetricGroups.all.length)
      expect(row.code).toBeTruthy()
      expect(row.USD.income!.mean).toBeTypeOf('number')
    }
  })

  it('uses percentage points for rates, favorable colors for lower inputs, and absolute changes from nonpositive income', () => {
    expect(seasonalChange(30, 40, 'margin', 'vi')).toEqual({ tone: 'good', text: 'tăng 10 điểm %' })
    expect(seasonalChange(30, 40, 'roi', 'en').text).toContain('10 pp')
    expect(seasonalChange(100, 80, 'water', 'en').tone).toBe('good')
    expect(seasonalChange(100, 120, 'cost', 'vi').tone).toBe('bad')
    expect(seasonalChange(-10, 30, 'income', 'en').text).toContain('40.00 USD/ha')
  })
})
