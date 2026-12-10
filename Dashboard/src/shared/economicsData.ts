export const economicMetrics = ['income', 'cost', 'straw', 'roi', 'margin', 'yield', 'labor'] as const
export type EconomicMetric = typeof economicMetrics[number]
export type EconomicGroup = 'bau' | 'oneMha'
export type EconomicSeason = 'sustainable' | 'threeSeasons' | 'twoSeasons'
export type EconomicClimate = 'mild' | 'severe'
export type EconomicResource = 'normal' | 'neutral' | 'shortage'
export type EconomicAwd = 'with' | 'without' | 'mixed'

export interface EconomicRow {
  code: string
  name: { vi: string; en: string }
  group: EconomicGroup
  season: EconomicSeason
  climate: EconomicClimate
  resource: EconomicResource
  awd: EconomicAwd
  startYear: number
  endYear: number
  historical: boolean
  count: number
  USD: Record<EconomicMetric, number | null>
  VND: Record<EconomicMetric, number | null>
}

export type EconomicFilters = Record<'group' | 'season' | 'climate' | 'resource' | 'awd', string>
export const emptyEconomicFilters: EconomicFilters = { group: 'all', season: 'all', climate: 'all', resource: 'all', awd: 'all' }

export function filterEconomicRows<T extends Pick<EconomicRow, keyof EconomicFilters>>(rows: readonly T[], filters: EconomicFilters): T[] {
  return rows.filter((row) => (Object.keys(filters) as (keyof EconomicFilters)[]).every((key) => filters[key] === 'all' || row[key] === filters[key]))
}
