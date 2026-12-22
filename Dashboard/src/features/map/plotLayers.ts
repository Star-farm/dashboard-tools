import type { Language } from '../../i18n'
import { modelIndicators } from '../../shared/modelSeasonMetrics'
import type { MapMetric } from './mapTypes'
import { mapText } from './mapText'
import { mapColors, incomeMapColors } from './mapData'

export interface PlotLayerData {
  records: { year: number; season: number; values: (number | null)[] }[]
  categories?: string[]
}

export const layerGroups = {
  economy: { vi: 'Kinh tế', en: 'Economy' },
  resources: { vi: 'Tài nguyên', en: 'Resources' },
  environment: { vi: 'Môi trường', en: 'Environment' },
}

function layer(group: keyof typeof layerGroups, vi: string, en: string, unit = '', englishUnit = unit) {
  return { group, vi, en, units: { vi: unit, en: englishUnit } }
}

const { vi, en } = mapText
export const layers = {
  yield: layer('economy', vi.yield, en.yield, vi.yieldUnit, en.yieldUnit),
  income: layer('economy', vi.income, en.income, vi.incomeUnit, en.incomeUnit),
  profit_margin: layer('economy', 'Tỷ suất lợi nhuận', 'Profit margin', '%'),
  cropping_system: layer('resources', 'Hệ thống canh tác', 'Cropping system'),
  water_pumped_mm: layer('resources', 'Lượng nước bơm', 'Water pumped', 'mm'),
  fertilizer_type: layer('resources', 'Loại phân bón', 'Fertilizer type'),
  fertilizer_n_kg_ha: layer('resources', 'Lượng đạm bón', 'Nitrogen applied', 'kg N/ha'),
  fertilizer_product_kg_ha: layer('resources', 'Lượng phân bón thương phẩm', 'Fertilizer product', 'kg/ha'),
  pesticide_type: layer('resources', 'Loại thuốc bảo vệ thực vật', 'Pesticide type'),
  pesticide_count: layer('resources', 'Số lần dùng thuốc bảo vệ thực vật', 'Pesticide applications', 'lần', 'applications'),
  pesticide_kg_ha: layer('resources', 'Lượng thuốc bảo vệ thực vật', 'Pesticide quantity', 'kg/ha'),
  pesticide_ai_kg_ha: layer('resources', 'Lượng hoạt chất thuốc bảo vệ thực vật', 'Pesticide active ingredient', 'kg hoạt chất/ha', 'kg a.i./ha'),
  pesticide_eiq_ha: layer('environment', 'Tác động của thuốc bảo vệ thực vật', 'Pesticide impact', 'EIQ/ha'),
  nitrogen_leaching_kg_ha: layer('environment', 'Nito rửa trôi', 'Nitrogen leaching', 'kg N/ha'),
  methane_kg_ha: layer('environment', 'Phát thải metan', 'Methane emissions', 'kg CH₄/ha'),
  total_ghg_co2e_ha: layer('environment', 'Tổng phát thải khí nhà kính', 'Total greenhouse gas emissions', 'kg CO₂e/ha'),
  max_salinity_g_l: layer('environment', 'Độ mặn tối đa', 'Maximum salinity', 'g/L'),
  salinity_stress_days: layer('environment', 'Số ngày chịu stress mặn', 'Salinity stress', 'ngày', 'days'),
  heat_sterility_pct: layer('environment', 'Tỷ lệ bất thụ do nhiệt', 'Heat sterility', '%'),
  pollution_level: layer('environment', 'Mức độ ô nhiễm nước', 'Water pollution level', modelIndicators.waterPollution.unit.vi, modelIndicators.waterPollution.unit.en),
  soil_health: layer('environment', 'Sức khỏe đất', 'Soil health', modelIndicators.soilHealth.unit.vi, modelIndicators.soilHealth.unit.en),
}

export type PlotLayer = keyof typeof layers
export const layerIds = Object.keys(layers) as PlotLayer[]

export function isBaseLayer(id: PlotLayer): id is MapMetric {
  return id === 'yield' || id === 'income'
}

const categoryLabels: Record<string, { vi: string; en: string }> = {
  Pure_Rice: { vi: 'Chuyên lúa', en: 'Rice only' },
  Rice_Shrimp: { vi: 'Lúa – tôm', en: 'Rice–shrimp' },
  CONVENTIONAL_UREA_NPK: { vi: 'Urê và NPK thông thường', en: 'Conventional urea and NPK' },
  BROAD_SPECTRUM_CHEMICAL: { vi: 'Thuốc hóa học phổ rộng', en: 'Broad-spectrum chemical' },
  None: { vi: 'Không sử dụng', en: 'None' },
}

export function categoryLabel(code: string, language: Language) {
  return categoryLabels[code]?.[language] ?? code.replaceAll('_', ' ')
}

export function layerValue(id: PlotLayer, value: number | null | undefined, language: Language, categories?: string[]) {
  if (value == null) return language === 'vi' ? 'Không có dữ liệu' : 'No data'
  if (categories) return categoryLabel(categories[value], language)
  const digits = id === 'income' && language === 'vi' ? 0 : isBaseLayer(id) ? 2 : 4
  return value.toLocaleString(language, { maximumFractionDigits: digits })
}

export function layerScale(id: PlotLayer, data: PlotLayerData | undefined, incomeStep: number) {
  if (id === 'yield') return { colors: mapColors, breaks: Array.from({ length: 9 }, (_, i) => i) }
  if (id === 'income') {
    if (!Number.isFinite(incomeStep)) return { colors: [], breaks: [] }
    return { colors: incomeMapColors, breaks: [-Infinity, ...Array.from({ length: 8 }, (_, i) => Math.round(i * incomeStep))] }
  }
  if (data?.categories) {
    const colors = data.categories.map((code) => code === 'None' ? '#d4b483' : code === 'Rice_Shrimp' ? '#3076a2' : '#34785b')
    return { colors, breaks: Array.from({ length: colors.length + 1 }, (_, i) => i) }
  }
  let min = Infinity, max = -Infinity
  for (const record of data?.records ?? []) {
    for (const value of record.values) {
      if (value == null) continue
      min = Math.min(min, value)
      max = Math.max(max, value)
    }
  }
  if (min === Infinity) return { colors: [], breaks: [] }
  const digits = min >= 0 && max <= 1 ? 1 : 0
  const thousands = Math.max(Math.abs(min), Math.abs(max)) >= 1000
  const scale = 10 ** digits
  const start = Math.floor(thousands ? min / 500 : min * scale)
  const end = Math.ceil(thousands ? max / 500 : max * scale)
  if (start === end) return { colors: ['#34785b'], breaks: [min, max], digits }
  const palette = layers[id].group === 'environment' && id !== 'soil_health'
    ? ['#fff2cd', '#fbe0aa', '#f7cd87', '#f0b56f', '#e99c56', '#d47e49', '#bf603c', '#a34832', '#873127']
    : ['#e1ebcd', '#c8ddb3', '#aecf98', '#92c290', '#76b487', '#599d76', '#3d8665', '#2e6c52', '#20513f']
  const span = end - start
  const step = Math.ceil(span / 8)
  const bands = thousands ? Math.ceil(span / step) : Math.min(span, 5)
  const breaks = Array.from({ length: bands + 1 }, (_, i) => thousands
    ? (start + i * step) * 500
    : (start + Math.round(span * i / bands)) / scale)
  const colors = bands === 1 ? [palette[4]] : Array.from({ length: bands }, (_, i) => palette[Math.round(i * (palette.length - 1) / (bands - 1))])
  return { colors, breaks, digits }
}
