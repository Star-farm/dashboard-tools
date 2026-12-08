import type { Language } from '../../i18n'
import { formatQuantity } from '../../utils/formatQuantity'
import type { Scenario1AnalysisCategory, Scenario1SummaryCounts } from './scenario1Analysis'
import type { ModelSeasonsAnalysisMetric } from './modelSeasonsMapData'

type Scenario1SummaryMetric = {
  label: string
  metric: ModelSeasonsAnalysisMetric
  adaptation: number | null
  baseline: number | null
}

function comparisonSummary(language: Language, category: Scenario1AnalysisCategory, counts: Scenario1SummaryCounts, metrics: Scenario1SummaryMetric[], context: string, adaptation: string, baseline: string) {
  const number = new Intl.NumberFormat(language, { maximumFractionDigits: 1 })
  const formatPercent = (value: number) => formatQuantity(number.format(value), '%')
  const describe = ({ label, metric, adaptation: value, baseline: reference }: Scenario1SummaryMetric) => {
    if (value === null || reference === null) return language === 'vi' ? `${label}: chưa đủ dữ liệu so sánh` : `${label}: insufficient comparison data`
    const difference = value - reference
    if (Math.abs(difference) < 0.000001) return language === 'vi'
      ? `${label}: không đổi (${['roi', 'margin', 'awd'].includes(metric) ? formatQuantity(number.format(0), 'điểm %') : formatPercent(0)})`
      : `${label}: unchanged (${['roi', 'margin', 'awd'].includes(metric) ? formatQuantity(number.format(0), 'pp') : formatPercent(0)})`
    const direction = language === 'vi' ? difference > 0 ? 'cao hơn' : 'thấp hơn' : difference > 0 ? 'higher' : 'lower'
    if (reference === 0 && !['roi', 'margin', 'awd'].includes(metric)) return language === 'vi'
      ? `${label}: không thể tính phần trăm thay đổi vì giá trị đối chiếu bằng 0`
      : `${label}: percentage change cannot be calculated because the reference value is zero`
    const amount = ['roi', 'margin', 'awd'].includes(metric)
      ? formatQuantity(number.format(Math.abs(difference)), language === 'vi' ? 'điểm %' : 'pp')
      : formatPercent(Math.abs(difference / Math.abs(reference) * 100))
    return language === 'vi'
      ? `${label}: ${direction} ${amount}`
      : `${label}: ${direction} by ${amount}`
  }
  const detail = metrics.map(describe).join('; ')
  const income = metrics.find(({ metric }) => metric === 'income')
  const incomeDifference = income?.adaptation === null || income?.adaptation === undefined || income.baseline === null
    ? null
    : income.adaptation - income.baseline
  const conclusion = category === 'economy'
    ? language === 'vi'
      ? `Trong nhóm mô phỏng này, thu nhập của phương án ${adaptation} ${incomeDifference === null ? 'chưa đủ dữ liệu để đối chiếu' : Math.abs(incomeDifference) < 0.000001 ? 'tương đương' : incomeDifference > 0 ? 'cao hơn' : 'thấp hơn'} so với ${baseline.toLocaleLowerCase(language)}. Trước khi nhân rộng, cần cân nhắc nguồn vốn sản xuất, nhân lực cần bố trí và khả năng duy trì năng suất.`
      : `In this simulation group, income from the ${adaptation} approach is ${incomeDifference === null ? 'not available for comparison' : Math.abs(incomeDifference) < 0.000001 ? 'similar' : incomeDifference > 0 ? 'higher' : 'lower'} than ${baseline.toLocaleLowerCase(language)}. Before scaling up, consider production funding, staffing needs, and the ability to sustain yields.`
    : language === 'vi'
      ? `Trong nhóm mô phỏng này, phương án ${adaptation} thuận lợi hơn ở ${counts.favorable}/${counts.total} chỉ số ${category === 'resources' ? 'tài nguyên' : 'môi trường'} có dữ liệu so sánh, kém thuận lợi hơn ở ${counts.unfavorable} chỉ số và tương đương ở ${counts.unchanged}. Khi cân nhắc áp dụng, cần xem xét kỹ các chỉ số đang bất lợi.`
      : `In this simulation group, ${adaptation} is more favorable for ${counts.favorable} of ${counts.total} comparable ${category} indicators, less favorable for ${counts.unfavorable}, and similar for ${counts.unchanged}. Review the indicators that move in an unfavorable direction before applying the approach.`
  const opening = language === 'vi'
    ? `${context}, so sánh ${adaptation} với ${baseline}.`
    : `${context}, comparing ${adaptation} with ${baseline}.`
  return `${opening} ${language === 'vi' ? 'Các chỉ số' : 'Indicators'}: ${detail}. ${conclusion}`
}

const vi = {
  informationTitle: 'Bảng thông tin Scenario 1',
  comparisonTitle: 'Bảng so sánh Scenario 1',
  filters: 'Bộ lọc điều kiện',
  analysisScope: 'Phạm vi phân tích',
  seasonView: 'Cách xem theo vụ',
  betweenSeasons: 'Giữa các vụ',
  acrossYears: 'Qua các năm',
  provinceScope: 'Phạm vi tỉnh',
  configurations: 'cấu hình',
  tableCaption: 'Các chỉ số Scenario 1 theo cấu hình',
  comparisonLegend: 'Chú giải so sánh',
  changeFromReference: 'So với cấu hình đối chiếu',
  favorable: 'Thuận lợi',
  unfavorable: 'Bất lợi',
  overview: 'Tổng quan',
  economyCategory: 'Kinh tế',
  resourcesCategory: 'Tài nguyên',
  environmentCategory: 'Môi trường',
  annualAverage: 'Trung bình năm',
  bySeason: 'Theo từng vụ',
  referenceSetup: 'Cấu hình đối chiếu',
  referenceScenarioGroup: 'Nhóm kịch bản đối chiếu',
  referenceWeatherCondition: 'Điều kiện thời tiết đối chiếu',
  weatherCondition: 'Điều kiện thời tiết',
  summary: 'Nhận xét tổng hợp',
  comparisonSummary: (category: Scenario1AnalysisCategory, counts: Scenario1SummaryCounts, metrics: Scenario1SummaryMetric[], context: string, adaptation: string, baseline: string) => comparisonSummary('vi', category, counts, metrics, context, adaptation, baseline),
  cropSeasonHeader: 'Mùa vụ',
  averageFullPeriod: 'Trung bình toàn bộ khoảng thời gian',
  seasonAverageNote: 'Mỗi mùa vụ là trung bình của cùng lượt thu hoạch qua toàn bộ các năm, gia quyền theo số quan sát của từng chỉ số.',
  averageAcrossYears: 'Bình quân các năm có dữ liệu',
  averageAcrossSeasons: 'Bình quân các lượt thu hoạch trong năm',
  selectedYear: 'Năm mô phỏng',
  metricCategory: 'Danh mục chỉ số',
  selectedMetric: 'Chỉ số biểu đồ',
  overviewTable: 'Bảng so sánh theo danh mục',
  annualValue: 'Bình quân năm',
  seasonValue: 'Giá trị theo lượt thu hoạch',
  comparisonChange: 'Chênh lệch so với cấu hình đối chiếu',
  noComparison: 'Chưa có đủ dữ liệu chung để so sánh trong phạm vi này.',
  averageScopeNote: 'Bình quân được tính từ các quan sát mô phỏng có dữ liệu; giá trị thiếu được bỏ qua và số không được giữ nguyên.',
  roiNote: 'Tỷ suất hoàn vốn = thu nhập ròng bình quân / chi phí sản xuất bình quân × 100. Chỉ tính khi chi phí bình quân lớn hơn 0.',
  detail: 'Bảng dữ liệu chi tiết',
  description: 'So sánh năng suất và thu nhập của phương án canh tác như thường lệ và phương án dịch lịch mùa vụ 15 ngày trong điều kiện thời tiết cơ sở hoặc El Niño 2027.',
  province: 'Tỉnh',
  metric: 'Chỉ số',
  comparison: 'So sánh mùa thu hoạch',
  trend: 'Xu hướng theo năm',
  year: 'Năm mô phỏng',
  harvest: 'Lượt thu hoạch',
  allHarvests: 'Gộp tất cả lượt thu hoạch',
  harvestNumber: (rank: number) => `Lượt thu hoạch ${rank}`,
  harvestShort: (rank: number) => `Lượt ${rank}`,
  modelSetups: 'Cấu hình mô hình',
  plots: 'ô mô phỏng tại tỉnh',
  simulationRuns: 'lần chạy mỗi cấu hình',
  chartTitle: 'Kết quả mô phỏng theo cấu hình',
  empty: 'Không có dữ liệu cho lựa chọn này.',
  error: 'Không tải được dữ liệu Scenario 1.',
  loading: 'Đang tải dữ liệu Scenario 1…',
  retry: 'Thử lại',
  scenarioTableGroup: 'Kịch bản',
  scenarioGroupHeader: 'Nhóm kịch bản',
  weatherConditionHeader: 'Điều kiện thời tiết',
  bauScenarioGroup: 'Canh tác như thường lệ',
  calendarShiftScenarioGroup: 'Thích ứng El Niño',
  baselineWeatherCondition: 'Thời tiết cơ sở',
  elNinoWeatherCondition: 'El Niño 2027',
  otherWeatherCondition: 'Điều kiện khác',
  observations: 'số quan sát',
  seasonNote: 'Lượt thu hoạch được đánh số theo thứ tự ngày trong từng năm và lần chạy. Nhãn số không đại diện cho tên mùa vụ nông học.',
  aggregationNote: 'Giá trị là trung bình không gia quyền của các quan sát ô đất. Giá trị thiếu được bỏ qua, số không được giữ nguyên. Mỗi quan sát có trọng số như nhau, không theo diện tích ô đất.',
} as const

type Scenario1DataCopy = { [Key in keyof typeof vi]: Key extends 'harvestNumber' | 'harvestShort' ? (rank: number) => string : Key extends 'comparisonSummary' ? (category: Scenario1AnalysisCategory, counts: Scenario1SummaryCounts, metrics: Scenario1SummaryMetric[], context: string, adaptation: string, baseline: string) => string : string }

const en: Scenario1DataCopy = {
  informationTitle: 'Scenario 1 information',
  comparisonTitle: 'Scenario 1 comparison',
  filters: 'Condition filters',
  analysisScope: 'Analysis scope',
  seasonView: 'Season view',
  betweenSeasons: 'Between harvests',
  acrossYears: 'Across years',
  provinceScope: 'Province scope',
  configurations: 'setups',
  tableCaption: 'Scenario 1 indicators by setup',
  comparisonLegend: 'Comparison legend',
  changeFromReference: 'Compared with reference setup',
  favorable: 'Favorable',
  unfavorable: 'Unfavorable',
  overview: 'Overview',
  economyCategory: 'Economy',
  resourcesCategory: 'Resources',
  environmentCategory: 'Environment',
  annualAverage: 'Annual average',
  bySeason: 'By crop season',
  referenceSetup: 'Reference setup',
  referenceScenarioGroup: 'Reference scenario group',
  referenceWeatherCondition: 'Reference weather condition',
  weatherCondition: 'Weather condition',
  summary: 'Overall assessment',
  comparisonSummary: (category, counts, metrics, context, adaptation, baseline) => comparisonSummary('en', category, counts, metrics, context, adaptation, baseline),
  cropSeasonHeader: 'Crop season',
  averageFullPeriod: 'Average over the full period',
  seasonAverageNote: 'Each crop season averages the same harvest rank across all years, weighted by the observation count of each indicator.',
  averageAcrossYears: 'Average across years with data',
  averageAcrossSeasons: 'Average across harvests in the year',
  selectedYear: 'Simulation year',
  metricCategory: 'Indicator category',
  selectedMetric: 'Chart indicator',
  overviewTable: 'Category comparison table',
  annualValue: 'Annual average',
  seasonValue: 'Value by harvest',
  comparisonChange: 'Difference from reference setup',
  noComparison: 'There is not enough shared data to compare within this scope.',
  averageScopeNote: 'Averages use simulation observations with available values. Missing values are excluded and zeroes are retained.',
  roiNote: 'ROI = mean net income / mean production cost × 100. It is calculated only when mean production cost is above zero.',
  detail: 'Detailed data table',
  description: 'Compare business as usual with a 15-day crop-calendar shift under baseline weather or 2027 El Niño.',
  province: 'Province',
  metric: 'Measure',
  comparison: 'Compare harvests',
  trend: 'Yearly trend',
  year: 'Simulation year',
  harvest: 'Harvest',
  allHarvests: 'Pool all harvests',
  harvestNumber: (rank: number) => `Harvest ${rank}`,
  harvestShort: (rank: number) => `Harvest ${rank}`,
  modelSetups: 'Model setups',
  plots: 'simulated plots in province',
  simulationRuns: 'simulation runs per setup',
  chartTitle: 'Simulation results by setup',
  empty: 'No data is available for this selection.',
  error: 'Scenario 1 data could not be loaded.',
  loading: 'Loading Scenario 1 data…',
  retry: 'Retry',
  scenarioTableGroup: 'Scenario',
  scenarioGroupHeader: 'Scenario group',
  weatherConditionHeader: 'Weather condition',
  bauScenarioGroup: 'Business as usual',
  calendarShiftScenarioGroup: 'El Niño adaptation',
  baselineWeatherCondition: 'Baseline weather',
  elNinoWeatherCondition: '2027 El Niño',
  otherWeatherCondition: 'Other condition',
  observations: 'observations',
  seasonNote: 'Harvests are ranked by date within each year and simulation run. These rank labels do not represent agronomic crop-season names.',
  aggregationNote: 'Values are unweighted means of plot observations. Missing values are excluded and zero values are retained. Every observation has equal weight, regardless of plot area.',
}

export const scenario1DataText = (language: Language): Scenario1DataCopy => language === 'vi' ? vi : en
