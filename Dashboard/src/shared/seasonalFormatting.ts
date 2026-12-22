import { scenarioMetricLabel, scenarioUnitLabel, translations, type Language } from '../i18n'
import { scenarioMetrics } from './scenarioTypes'
import { isModelIndicator, modelIndicators, type ModelMetric } from './modelSeasonMetrics'
import type { SeasonalMetric } from './seasonalData'
import { formatQuantity } from '../utils/formatQuantity'

export function seasonalLabel(metric: ModelMetric, language: Language) {
  if (isModelIndicator(metric)) return modelIndicators[metric][language]
  if (metric === 'awd') return translations[language].scenarioAwd
  if (metric === 'fertilizer' && language === 'vi') return 'Sử dụng phân bón'
  return scenarioMetricLabel(language, metric)
}

export function seasonalChartTitle(
  metric: ModelMetric,
  language: Language,
  years: readonly number[],
  view: 'annual' | 'seasons' | 'trend',
  cropSeason: string,
) {
  const label = seasonalLabel(metric, language)
  if (view === 'trend') {
    return language === 'vi'
      ? `${label} qua các năm · mùa vụ ${cropSeason}`
      : `${label} over the years · ${cropSeason}`
  }

  const period = years.length > 1 ? `${years[0]} - ${years.at(-1)}` : years[0]
  if (language === 'vi') {
    const name = label.replace(/ trung bình$/, '')
    const breakdown = view === 'seasons' ? ' theo từng mùa vụ,' : ''
    return `${name}${breakdown} trung bình${period ? ` giai đoạn ${period}` : ''}`
  }
  const breakdown = view === 'seasons' ? ' by crop season' : ''
  const average = /^(Average|Mean) /.test(label) ? label : `${label} average`
  return `${average}${breakdown}${period ? ` for ${period}` : ''}`
}

export function seasonalUnit(metric: ModelMetric, language: Language) {
  if (isModelIndicator(metric)) {
    const unit = modelIndicators[metric].unit
    if (typeof unit !== 'string') return unit[language]
    if (language === 'vi' && unit === 'kg a.i./ha') return 'kg hoạt chất/ha'
    return unit
  }
  const kind = metric === 'awd' ? 'percentage' : scenarioMetrics.find((item) => item.id === metric)!.kind
  return kind === 'money' ? language === 'vi' ? 'VNĐ/ha' : 'USD/ha' : kind === 'percentage' ? '%' : scenarioUnitLabel(language, kind)
}
export function seasonalChartUnit(metric: ModelMetric, language: Language) {
  const unit = seasonalUnit(metric, language)
  return language === 'vi' && ['income', 'cost', 'straw'].includes(metric) ? 'triệu VNĐ/ha' : unit
}
export function seasonalPrecision(metric: ModelMetric) {
  return metric === 'soilHealth' || metric === 'waterPollution' ? 4 : 2
}

export function seasonalNumber(value: number, metric: ModelMetric, language: Language) {
  const digits = language === 'vi' && ['income', 'cost', 'straw'].includes(metric) ? 0 : 2
  return new Intl.NumberFormat(language, { minimumFractionDigits: digits, maximumFractionDigits: digits === 0 ? 0 : seasonalPrecision(metric) }).format(value)
}
export function seasonalChange(from: number, to: number, metric: SeasonalMetric, language: Language) {
  const difference = to - from, equal = Math.abs(difference) < .000001
  const lower = scenarioMetrics.find((item) => item.id === metric)?.preferred === 'lower'
  const tone = equal ? 'neutral' : (difference < 0) === lower ? 'good' : 'bad'
  const amount = equal ? '' : ['roi', 'margin', 'awd'].includes(metric)
    ? `${new Intl.NumberFormat(language, { maximumFractionDigits: 1 }).format(Math.abs(difference))} ${language === 'vi' ? 'điểm %' : 'pp'}`
    : from > 0 ? `${new Intl.NumberFormat(language, { maximumFractionDigits: 1 }).format(Math.abs(difference / from * 100))}%`
      : formatQuantity(seasonalNumber(Math.abs(difference), metric, language), seasonalUnit(metric, language))
  const direction = language === 'vi' ? equal ? 'không đổi' : difference > 0 ? 'tăng' : 'giảm' : equal ? 'unchanged' : difference > 0 ? 'increases' : 'decreases'
  return { tone, text: `${direction}${amount ? ` ${amount}` : ''}` }
}

