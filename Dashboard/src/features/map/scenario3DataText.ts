import type { Language } from '../../i18n'
import { formatQuantity } from '../../utils/formatQuantity'
import type { Scenario1AnalysisCategory } from './scenario1Analysis'
import type { ModelSeasonsAnalysisMetric } from './modelSeasonsMapData'
import type { Scenario3SystemId, Scenario3WeatherId } from './scenario3Configuration'

type Scenario3SummaryMetric = {
  label: string
  metric: ModelSeasonsAnalysisMetric
  value: number | null
  baseline: number | null
}

type Scenario3SummaryComparison = {
  label: string
  metrics: Scenario3SummaryMetric[]
}

function comparisonSummary(language: Language, category: Scenario1AnalysisCategory, comparisons: Scenario3SummaryComparison[], context: string, baselineLabel: string) {
  const number = new Intl.NumberFormat(language, { maximumFractionDigits: 1 })
  const rateMetrics: ModelSeasonsAnalysisMetric[] = ['roi', 'margin', 'awd']
  const formatPercent = (value: number) => formatQuantity(number.format(value), '%')
  const describe = ({ label, metric, value, baseline }: Scenario3SummaryMetric) => {
    if (value === null || baseline === null) return language === 'vi' ? label + ': chưa đủ dữ liệu so sánh' : label + ': insufficient comparison data'
    const difference = value - baseline
    if (Math.abs(difference) < 0.000001) return language === 'vi'
      ? label + ': không đổi (' + (rateMetrics.includes(metric) ? formatQuantity(number.format(0), 'điểm %') : formatPercent(0)) + ')'
      : label + ': unchanged (' + (rateMetrics.includes(metric) ? formatQuantity(number.format(0), 'pp') : formatPercent(0)) + ')'
    const direction = language === 'vi' ? difference > 0 ? 'cao hơn' : 'thấp hơn' : difference > 0 ? 'higher' : 'lower'
    if (baseline === 0 && !rateMetrics.includes(metric)) return language === 'vi'
      ? label + ': ' + direction + ' ' + number.format(Math.abs(difference)) + ' (giá trị đối chiếu bằng 0)'
      : label + ': ' + direction + ' by ' + number.format(Math.abs(difference)) + ' (reference value is zero)'
    const amount = rateMetrics.includes(metric)
      ? formatQuantity(number.format(Math.abs(difference)), language === 'vi' ? 'điểm %' : 'pp')
      : formatPercent(Math.abs(difference / Math.abs(baseline) * 100))
    return language === 'vi' ? label + ': ' + direction + ' ' + amount : label + ': ' + direction + ' by ' + amount
  }
  const categoryLabel = language === 'vi'
    ? category === 'economy' ? 'kinh tế' : category === 'resources' ? 'tài nguyên' : 'môi trường'
    : category
  const descriptions = comparisons.map(({ label, metrics }) => {
    const detail = metrics.map(describe).join('; ')
    return language === 'vi'
      ? label + ' so với ' + baselineLabel + '. Chênh lệch: ' + (detail || 'chưa có chỉ số')
      : label + ' vs ' + baselineLabel + '. Deltas: ' + (detail || 'no indicators available')
  })
  const opening = language === 'vi'
    ? context + ', nhận xét nhóm chỉ số ' + categoryLabel + ' khi so sánh từng phương án với ' + baselineLabel + '.'
    : context + ', an assessment of ' + categoryLabel + ' indicators comparing each alternative with ' + baselineLabel + '.'
  return opening + ' ' + descriptions.join(' ')
}

const copy = {
  vi: {
    informationTitle: 'Bảng thông tin kịch bản', comparisonTitle: 'Bảng so sánh kịch bản',
    description: 'So sánh mô hình lúa 2 vụ thích ứng theo ngưỡng mặn và mô hình lúa 2 vụ liên tục tại An Giang, Vĩnh Long trong thời tiết cơ sở và cú sốc xâm nhập mặn.',
    analysisScope: 'Phạm vi phân tích', annualAverage: 'Trung bình năm', bySeason: 'Theo từng vụ',
    seasonView: 'Cách xem theo vụ', betweenSeasons: 'Giữa các vụ', acrossYears: 'Qua các năm', provinceScope: 'Phạm vi tỉnh', selectedYear: 'Năm mô phỏng',
    filters: 'Bộ lọc điều kiện',
    province: 'Tỉnh', weather: 'Điều kiện thời tiết', baseline: 'Thời tiết cơ sở', salineShock: 'Cú sốc xâm nhập mặn',
    system: 'Hệ canh tác', adaptiveThresholdRice2S: 'Lúa 2 vụ thích ứng ngưỡng mặn', continuousRice2S: 'Lúa 2 vụ liên tục',
    economyCategory: 'Kinh tế', resourcesCategory: 'Tài nguyên', environmentCategory: 'Môi trường',
    metricCategory: 'Danh mục chỉ số', loading: 'Đang tải dữ liệu Scenario 3…', error: 'Không tải được dữ liệu Scenario 3.', retry: 'Thử lại', empty: 'Không có dữ liệu cho lựa chọn này.',
    tableCaption: 'Các chỉ số Scenario 3 theo hệ canh tác', scenarioTableGroup: 'Hệ canh tác', scenarioGroupHeader: 'Hệ canh tác', cropSeasonHeader: 'Mùa vụ',
    configurations: 'cấu hình', weatherReferenceNote: 'Chênh lệch được so với thời tiết cơ sở của cùng hệ canh tác và cùng mùa vụ.', averageScopeNote: 'Giá trị là trung bình có trọng số theo số quan sát mô phỏng.',
    comparisonTitleSuffix: 'so với lúa 2 vụ liên tục cùng điều kiện thời tiết', chartTitle: 'Kết quả mô phỏng theo hệ canh tác',
    selectedSeason: 'Mùa vụ', comparisonLegend: 'Chú giải so sánh', changeFromReference: 'Chú giải:', referenceSetup: 'Cấu hình đối chiếu', favorable: 'Thuận lợi', unfavorable: 'Bất lợi', unchanged: 'Không đổi',
    summary: 'Nhận xét tổng hợp',
    noComparison: 'Chưa đủ dữ liệu chung để tổng hợp so sánh trong phạm vi này.',
    comparisonSummary: (category: Scenario1AnalysisCategory, comparisons: Scenario3SummaryComparison[], context: string, baselineLabel: string) => comparisonSummary('vi', category, comparisons, context, baselineLabel),
  },
  en: {
    informationTitle: 'Scenario information', comparisonTitle: 'Scenario 3 comparison',
    description: 'Compare adaptive threshold rice 2-season and continuous rice 2-season systems in An Giang and Vinh Long under baseline weather and a saline intrusion shock.',
    analysisScope: 'Analysis scope', annualAverage: 'Annual average', bySeason: 'By crop season',
    seasonView: 'Season view', betweenSeasons: 'Between seasons', acrossYears: 'Across years', provinceScope: 'Province scope', selectedYear: 'Simulation year',
    filters: 'Condition filters',
    province: 'Province', weather: 'Weather condition', baseline: 'Baseline weather', salineShock: 'Saline intrusion shock',
    system: 'Farming system', adaptiveThresholdRice2S: 'Adaptive threshold rice 2-season', continuousRice2S: 'Continuous rice 2-season',
    economyCategory: 'Economy', resourcesCategory: 'Resources', environmentCategory: 'Environment',
    metricCategory: 'Indicator category', loading: 'Loading Scenario 3 data…', error: 'Scenario 3 data could not be loaded.', retry: 'Retry', empty: 'No data is available for this selection.',
    tableCaption: 'Scenario 3 indicators by farming system', scenarioTableGroup: 'Farming system', scenarioGroupHeader: 'Farming system', cropSeasonHeader: 'Crop season',
    configurations: 'configurations', weatherReferenceNote: 'Changes are relative to baseline weather for the same farming system and crop season.', averageScopeNote: 'Values are weighted means based on the number of simulation observations.',
    comparisonTitleSuffix: 'compared with Continuous Rice 2S under the same weather condition', chartTitle: 'Simulation results by farming system',
    selectedSeason: 'Crop season', comparisonLegend: 'Comparison legend', changeFromReference: 'Legend:', referenceSetup: 'Reference setup', favorable: 'Favorable', unfavorable: 'Unfavorable', unchanged: 'Unchanged',
    summary: 'Overall assessment',
    noComparison: 'There is not enough shared data to summarize this comparison scope.',
    comparisonSummary: (category: Scenario1AnalysisCategory, comparisons: Scenario3SummaryComparison[], context: string, baselineLabel: string) => comparisonSummary('en', category, comparisons, context, baselineLabel),
  },
} as const

const systemLabels: Record<Scenario3SystemId, 'adaptiveThresholdRice2S' | 'continuousRice2S'> = { adaptiveThresholdRice2S: 'adaptiveThresholdRice2S', continuousRice2S: 'continuousRice2S' }
const weatherLabels: Record<Scenario3WeatherId, 'baseline' | 'salineShock'> = { baseline: 'baseline', salineShock: 'salineShock' }
export const scenario3DataText = (language: Language) => ({ ...copy[language], systemLabel: (id: Scenario3SystemId) => copy[language][systemLabels[id]], weatherLabel: (id: Scenario3WeatherId) => copy[language][weatherLabels[id]] })
