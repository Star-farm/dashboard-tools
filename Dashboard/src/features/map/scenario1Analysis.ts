import type { Language } from '../../i18n'
import { formatQuantity } from '../../utils/formatQuantity'
import type { ModelSeasonsAnalysisMetric, ModelSeasonsAnalysisRecord, ModelSeasonsVariant } from './modelSeasonsMapData'

export type Scenario1AnalysisCategory = 'economy' | 'resources' | 'environment'
export type Scenario1Scope = 'annual' | 'season'

export const scenario1AnalysisCategories: { id: Scenario1AnalysisCategory; metrics: ModelSeasonsAnalysisMetric[] }[] = [
  { id: 'economy', metrics: ['income', 'straw', 'cost', 'labor', 'yield', 'margin', 'roi'] },
  { id: 'resources', metrics: ['water', 'fertilizer', 'pesticides'] },
  { id: 'environment', metrics: ['methane', 'intensity', 'awd'] },
]

export const scenario1AnalysisMetrics = scenario1AnalysisCategories.flatMap(({ metrics }) => metrics)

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

export function analysisSeasons(variants: ModelSeasonsVariant[], year: number): number[] {
  return [...new Set(variants.flatMap((variant) => variant.analysisRecords.filter((record) => record.year === year && record.season > 0).map((record) => record.season)))].sort((a, b) => a - b)
}

export function compareMetric(value: number | null, baseline: number | null, metric: ModelSeasonsAnalysisMetric, language: Language, unit: string): string {
  if (value === null || baseline === null) return '—'
  const difference = value - baseline
  if (Math.abs(difference) < 0.000001) return language === 'vi' ? 'Không đổi' : 'Unchanged'
  if (metric === 'roi' || metric === 'margin' || metric === 'awd') {
    const amount = new Intl.NumberFormat(language, { maximumFractionDigits: 1 }).format(Math.abs(difference))
    return `${difference > 0 ? '+' : '−'}${formatQuantity(amount, language === 'vi' ? 'điểm %' : 'pp')}`
  }
  const amount = baseline === 0
    ? formatQuantity(new Intl.NumberFormat(language, { maximumFractionDigits: 2 }).format(Math.abs(difference)), unit)
    : formatQuantity(new Intl.NumberFormat(language, { maximumFractionDigits: 1 }).format(Math.abs(difference / Math.abs(baseline) * 100)), '%')
  return `${difference > 0 ? '+' : '−'}${amount}`
}

export function insightText(comparisons: { value: number | null; baseline: number | null }[], preferred: 'higher' | 'lower', language: Language, metricLabel: string, referenceLabel: string, metric: ModelSeasonsAnalysisMetric): string {
  const pairs = comparisons.filter(({ value, baseline }) => value !== null && baseline !== null)
  const deltas = pairs.map(({ value, baseline }) => value! - baseline!)
  if (!deltas.length) return language === 'vi'
    ? `Chưa có đủ dữ liệu chung để so sánh ${metricLabel.toLocaleLowerCase(language)} với ${referenceLabel}.`
    : `There is not enough shared data to compare ${metricLabel.toLocaleLowerCase(language)} with ${referenceLabel}.`
  const good = deltas.filter((delta) => (delta > 0) === (preferred === 'higher') && Math.abs(delta) >= 0.000001).length
  const bad = deltas.filter((delta) => (delta < 0) === (preferred === 'higher') && Math.abs(delta) >= 0.000001).length
  const equal = deltas.length - good - bad
  const direction = language === 'vi'
    ? [good ? `thuận lợi ở ${good}/${deltas.length} cấu hình` : '', bad ? `bất lợi ở ${bad}/${deltas.length} cấu hình` : '', equal ? `không đổi ở ${equal}/${deltas.length} cấu hình` : ''].filter(Boolean).join(', ')
    : [good ? `favorable in ${good}/${deltas.length} setups` : '', bad ? `unfavorable in ${bad}/${deltas.length} setups` : '', equal ? `unchanged in ${equal}/${deltas.length} setups` : ''].filter(Boolean).join(', ')
  const scope = language === 'vi' ? 'so với' : 'compared with'
  const relativeChanges = pairs.flatMap(({ value, baseline }) => baseline === 0 ? [] : [(value! - baseline!) / Math.abs(baseline!) * 100])
  const changes = relativeChanges.length
    ? `${new Intl.NumberFormat(language, { maximumFractionDigits: 1 }).format(Math.min(...relativeChanges))}%–${new Intl.NumberFormat(language, { maximumFractionDigits: 1 }).format(Math.max(...relativeChanges))}%`
    : `${new Intl.NumberFormat(language, { maximumFractionDigits: 2 }).format(Math.min(...deltas))}–${new Intl.NumberFormat(language, { maximumFractionDigits: 2 }).format(Math.max(...deltas))}`
  const range = ['roi', 'margin', 'awd'].includes(metric)
    ? `${new Intl.NumberFormat(language, { maximumFractionDigits: 1 }).format(Math.min(...deltas))}–${new Intl.NumberFormat(language, { maximumFractionDigits: 1 }).format(Math.max(...deltas))} ${language === 'vi' ? 'điểm %' : 'pp'}`
    : relativeChanges.length ? changes : `${changes} ${language === 'vi' ? 'đơn vị' : 'units'}`
  return language === 'vi'
    ? `${metricLabel} ${direction} ${scope} ${referenceLabel} trong phạm vi đang chọn; chênh lệch nằm trong khoảng ${range}.`
    : `${metricLabel} is ${direction} ${scope} ${referenceLabel} within the selected scope; differences range from ${range}.`
}

export function preferredDirection(metric: ModelSeasonsAnalysisMetric): 'higher' | 'lower' {
  return ['cost', 'labor', 'water', 'fertilizer', 'pesticides', 'methane', 'intensity'].includes(metric) ? 'lower' : 'higher'
}
