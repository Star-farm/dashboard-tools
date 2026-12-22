import type { SeasonalMetric } from './seasonalData'

type Indicator = {
  vi: string
  en: string
  unit: string | { vi: string; en: string }
  preferred: 'higher' | 'lower' | 'neutral'
}

export const modelIndicators = {
  pureRice: { vi: 'Tỷ lệ diện tích chuyên lúa', en: 'Pure rice area share', unit: '%', preferred: 'neutral' },
  activeRice: { vi: 'Tỷ lệ diện tích thu hoạch lúa', en: 'Harvested rice area share', unit: '%', preferred: 'neutral' },
  activeShrimp: { vi: 'Tỷ lệ diện tích thu hoạch tôm', en: 'Harvested shrimp area share', unit: '%', preferred: 'neutral' },
  fertilizerBulk: { vi: 'Lượng phân bón thương phẩm', en: 'Fertilizer product quantity', unit: 'kg/ha', preferred: 'lower' },
  pesticideQuantity: { vi: 'Lượng thuốc bảo vệ thực vật', en: 'Pesticide quantity', unit: 'kg/ha', preferred: 'lower' },
  pesticideActive: { vi: 'Lượng hoạt chất thuốc bảo vệ thực vật', en: 'Pesticide active ingredient', unit: 'kg a.i./ha', preferred: 'lower' },
  eiq: { vi: 'Tác động môi trường của thuốc bảo vệ thực vật', en: 'Pesticide environmental impact', unit: 'EIQ/ha', preferred: 'lower' },
  waterPollution: { vi: 'Chỉ số ô nhiễm nước', en: 'Water pollution index', unit: { vi: 'thang 0–1', en: '0–1 scale' }, preferred: 'lower' },
  nitrogenLeaching: { vi: 'Nito rửa trôi và bay hơi', en: 'Nitrogen leaching and volatilization', unit: 'kg N/ha', preferred: 'lower' },
  n2o: { vi: 'Phát thải dinitomonoxit', en: 'Nitrous oxide emissions', unit: 'kg CO₂e/ha', preferred: 'lower' },
  totalGhg: { vi: 'Tổng phát thải khí nhà kính', en: 'Total greenhouse gas emissions', unit: 'kg CO₂e/ha', preferred: 'lower' },
  soilHealth: { vi: 'Chỉ số sức khỏe đất', en: 'Soil health index', unit: { vi: 'thang 0,6–1', en: '0.6–1 scale' }, preferred: 'higher' },
  peakSalinity: { vi: 'Độ mặn đỉnh trung bình', en: 'Mean peak salinity', unit: 'g/L', preferred: 'lower' },
} as const satisfies Record<string, Indicator>

export type ModelMetric = SeasonalMetric | keyof typeof modelIndicators

export function isModelIndicator(metric: ModelMetric): metric is keyof typeof modelIndicators {
  return metric in modelIndicators
}

export function isPercentageMetric(metric: ModelMetric) {
  return isModelIndicator(metric) ? modelIndicators[metric].unit === '%' : ['roi', 'margin', 'awd'].includes(metric)
}
