import { isModelIndicator, isPercentageMetric, modelIndicators } from '../../shared/modelSeasonMetrics'
import { scenarioMetrics } from '../../shared/scenarioTypes'
import type { Language } from '../../i18n'
import { formatQuantity } from '../../utils/formatQuantity'
import type { ModelSeasonsAnalysisMetric, ModelSeasonsAnalysisRecord, ModelSeasonsVariant } from './modelSeasonsMapData'

export type Scenario1AnalysisCategory = 'economy' | 'resources' | 'environment'
export type Scenario1Scope = 'annual' | 'season'
export interface Scenario1SummaryCounts { favorable: number; unfavorable: number; unchanged: number; total: number }

export const scenario1AnalysisCategories: { id: Scenario1AnalysisCategory; metrics: ModelSeasonsAnalysisMetric[] }[] = [
  { id: 'economy', metrics: ['income', 'straw', 'cost', 'labor', 'yield', 'margin', 'roi'] },
  { id: 'resources', metrics: ['water', 'fertilizer', 'pesticides', 'pureRice', 'activeRice', 'activeShrimp', 'fertilizerBulk', 'pesticideQuantity', 'pesticideActive'] },
  { id: 'environment', metrics: ['methane', 'intensity', 'awd', 'eiq', 'waterPollution', 'nitrogenLeaching', 'n2o', 'totalGhg', 'soilHealth', 'peakSalinity'] },
]

export const scenario1AnalysisMetrics = scenario1AnalysisCategories.flatMap(({ metrics }) => metrics)

export function areaComparisonNote(category: Scenario1AnalysisCategory, language: Language) {
  if (category !== 'resources') return ''
  return language === 'vi'
    ? ' Các tỷ lệ diện tích chỉ mô tả cơ cấu sản xuất nên không tính vào số chỉ số thuận lợi hoặc bất lợi.'
    : ' Area shares describe the production mix and are excluded from the assessment of favorable and unfavorable changes.'
}

export function analysisRecords(variant: ModelSeasonsVariant, season?: number, year?: number): ModelSeasonsAnalysisRecord[] {
  return variant.analysisRecords.filter((record) => (season === undefined || record.season === season) && (year === undefined || record.year === year))
}

export function analysisMean(records: ModelSeasonsAnalysisRecord[], metric: ModelSeasonsAnalysisMetric): number | null {
  if (metric === 'roi') {
    const income = analysisMean(records, 'income')
    const cost = analysisMean(records, 'cost')
    return income === null || cost === null || cost <= 0 ? null : income / cost * 100
  }
  const measures = records.map((record) => record.metrics[metric]).filter((measure) => measure?.value !== null && measure?.value !== undefined && measure.count > 0)
  const count = measures.reduce((total, measure) => total + measure.count, 0)
  return count ? measures.reduce((total, measure) => total + measure.value! * measure.count, 0) / count : null
}

export function analysisMeanByVariant(variant: ModelSeasonsVariant, metric: ModelSeasonsAnalysisMetric, scope: Scenario1Scope, year?: number): number | null {
  return analysisMean(analysisRecords(variant, scope === 'annual' ? 0 : undefined, year), metric)
}

export function analysisYears(variants: ModelSeasonsVariant[]): number[] {
  return [...new Set(variants.flatMap((variant) => variant.analysisRecords.filter((record) => record.season === 0).map((record) => record.year)))].sort((a, b) => a - b)
}

export function analysisSeasons(variants: ModelSeasonsVariant[], year?: number): number[] {
  return [...new Set(variants.flatMap((variant) => variant.analysisRecords.filter((record) => (year === undefined || record.year === year) && record.season > 0).map((record) => record.season)))].sort((a, b) => a - b)
}

export function compareMetric(value: number | null, baseline: number | null, metric: ModelSeasonsAnalysisMetric, language: Language, unit: string): string {
  if (value === null || baseline === null) return '—'
  const difference = value - baseline
  if (Math.abs(difference) < 0.000001) return language === 'vi' ? 'Không đổi' : 'Unchanged'
  if (isPercentageMetric(metric)) {
    const amount = new Intl.NumberFormat(language, { maximumFractionDigits: 1 }).format(Math.abs(difference))
    return `${difference > 0 ? '+' : '−'}${formatQuantity(amount, language === 'vi' ? 'điểm %' : 'pp')}`
  }
  const amount = baseline === 0
    ? formatQuantity(new Intl.NumberFormat(language, { maximumFractionDigits: 2 }).format(Math.abs(difference)), unit)
    : formatQuantity(new Intl.NumberFormat(language, { maximumFractionDigits: 1 }).format(Math.abs(difference / Math.abs(baseline) * 100)), '%')
  return `${difference > 0 ? '+' : '−'}${amount}`
}

export function summarizeScenario1Comparisons(comparisons: { value: number | null; baseline: number | null; preferred: ReturnType<typeof preferredDirection> }[]): Scenario1SummaryCounts {
  const pairs = comparisons.filter(({ value, baseline, preferred }) => preferred !== 'neutral' && value !== null && baseline !== null)
  return pairs.reduce<Scenario1SummaryCounts>((counts, { value, baseline, preferred }) => {
    const difference = value! - baseline!
    if (Math.abs(difference) < 0.000001) counts.unchanged++
    else if ((difference > 0) === (preferred === 'higher')) counts.favorable++
    else counts.unfavorable++
    counts.total++
    return counts
  }, { favorable: 0, unfavorable: 0, unchanged: 0, total: 0 })
}

export function preferredDirection(metric: ModelSeasonsAnalysisMetric) {
  if (isModelIndicator(metric)) return modelIndicators[metric].preferred
  return scenarioMetrics.find(({ id }) => id === metric)?.preferred ?? 'higher'
}

export function comparisonTone(value: number | null, reference: number | null, metric: ModelSeasonsAnalysisMetric) {
  const preferred = preferredDirection(metric)
  if (preferred === 'neutral' || value === null || reference === null || Math.abs(value - reference) < 0.000001) return ''
  return (value > reference) === (preferred === 'higher') ? 'above' : 'below'
}
