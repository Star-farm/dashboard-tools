import type { Language } from '../../i18n'
import { formatQuantity } from '../../utils/formatQuantity'
import type { Scenario1AnalysisCategory, Scenario1SummaryCounts } from './scenario1Analysis'
import type { ModelSeasonsAnalysisMetric } from './modelSeasonsMapData'

type Scenario2SummaryMetric = {
  label: string
  metric: ModelSeasonsAnalysisMetric
  adaptation: number | null
  baseline: number | null
}

function comparisonSummary(language: Language, category: Scenario1AnalysisCategory, counts: Scenario1SummaryCounts, metrics: Scenario2SummaryMetric[], context: string, adaptation: string, baseline: string) {
  const number = new Intl.NumberFormat(language, { maximumFractionDigits: 1 })
  const formatPercent = (value: number) => formatQuantity(number.format(value), '%')
  const describe = ({ label, metric, adaptation: value, baseline: reference }: Scenario2SummaryMetric) => {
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
    return language === 'vi' ? `${label}: ${direction} ${amount}` : `${label}: ${direction} by ${amount}`
  }
  const detail = metrics.map(describe).join('; ')
  const income = metrics.find(({ metric }) => metric === 'income')
  const incomeDifference = income?.adaptation === null || income?.adaptation === undefined || income.baseline === null
    ? null
    : income.adaptation - income.baseline
  const conclusion = category === 'economy'
    ? language === 'vi'
      ? `Trong phạm vi mô phỏng này, thu nhập của phương án ${adaptation} ${incomeDifference === null ? 'chưa đủ dữ liệu để đối chiếu' : Math.abs(incomeDifference) < 0.000001 ? 'tương đương' : incomeDifference > 0 ? 'cao hơn' : 'thấp hơn'} so với ${baseline.toLocaleLowerCase(language)}. Khi cân nhắc áp dụng, cần xem đồng thời chi phí, nhân lực, năng suất và lợi nhuận.`
      : `In this simulation scope, income from ${adaptation} is ${incomeDifference === null ? 'not available for comparison' : Math.abs(incomeDifference) < 0.000001 ? 'similar' : incomeDifference > 0 ? 'higher' : 'lower'} than ${baseline.toLocaleLowerCase(language)}. Consider costs, labor, yield, and profit together when assessing the practice.`
    : language === 'vi'
      ? `Trong phạm vi mô phỏng này, phương án ${adaptation} thuận lợi hơn ở ${counts.favorable}/${counts.total} chỉ số ${category === 'resources' ? 'tài nguyên' : 'môi trường'} có dữ liệu so sánh, kém thuận lợi hơn ở ${counts.unfavorable} chỉ số và không đổi ở ${counts.unchanged}. Cần xem xét các chỉ số bất lợi trước khi áp dụng.`
      : `In this simulation scope, ${adaptation} is more favorable for ${counts.favorable} of ${counts.total} comparable ${category} indicators, less favorable for ${counts.unfavorable}, and unchanged for ${counts.unchanged}. Review the unfavorable indicators before applying the practice.`
  const opening = language === 'vi' ? `${context}, so sánh ${adaptation} với ${baseline}.` : `${context}, comparing ${adaptation} with ${baseline}.`
  return `${opening} ${language === 'vi' ? 'Các chỉ số' : 'Indicators'}: ${detail}. ${conclusion}`
}

const copy = {
  vi: {
    informationTitle: 'Bảng thông tin Scenario 2',
    comparisonTitle: 'Bảng so sánh Scenario 2',
    description: 'So sánh canh tác như thường lệ với thực hành 1M5R thích ứng trong điều kiện thời tiết cơ sở tại Đồng Tháp.',
    analysisScope: 'Phạm vi phân tích',
    seasonView: 'Cách xem theo vụ',
    betweenSeasons: 'Giữa các vụ',
    acrossYears: 'Qua các năm',
    filters: 'Bộ lọc',
    selectedYear: 'Năm mô phỏng',
    annualAverage: 'Trung bình năm',
    bySeason: 'Theo từng vụ',
    configurations: 'cấu hình',
    dongThap: 'Đồng Tháp',
    scenarioTableGroup: 'Cấu hình mô phỏng',
    scenarioGroupHeader: 'Cấu hình',
    cropSeasonHeader: 'Mùa vụ',
    economyCategory: 'Kinh tế',
    resourcesCategory: 'Tài nguyên',
    environmentCategory: 'Môi trường',
    tableCaption: 'Các chỉ số Scenario 2 theo cấu hình',
    bauScenarioGroup: 'Canh tác như thường lệ',
    adaptationScenarioGroup: '1M5R bền vững, thích ứng',
    baselineWeatherCondition: 'Thời tiết cơ sở',
    weatherConditionHeader: 'Điều kiện thời tiết',
    comparisonLegend: 'Chú giải so sánh với Canh tác như thường lệ',
    changeFromReference: 'So với Canh tác như thường lệ',
    favorable: 'Thuận lợi',
    unfavorable: 'Bất lợi',
    unchanged: 'Không đổi',
    averageScopeNote: 'Giá trị là trung bình có trọng số theo số quan sát mô phỏng.',
    loading: 'Đang tải dữ liệu Scenario 2…',
    error: 'Không tải được dữ liệu Scenario 2.',
    retry: 'Thử tải lại',
    empty: 'Không có dữ liệu cho Scenario 2 trong phạm vi này.',
    metricCategory: 'Danh mục chỉ số',
    summary: 'Nhận xét tổng hợp',
    comparisonSummary: (category: Scenario1AnalysisCategory, counts: Scenario1SummaryCounts, metrics: Scenario2SummaryMetric[], context: string, adaptation: string, baseline: string) => comparisonSummary('vi', category, counts, metrics, context, adaptation, baseline),
    noComparison: 'Chưa đủ dữ liệu chung để tổng hợp so sánh trong phạm vi này.',
    selectedMetric: 'Chỉ số biểu đồ',
    chartUnit: 'Đơn vị',
    seasonValues: 'Giá trị theo lượt thu hoạch',
  },
  en: {
    informationTitle: 'Scenario 2 information',
    comparisonTitle: 'Scenario 2 comparison',
    description: 'Compare business-as-usual farming with adaptive 1M5R practices under baseline weather in Dong Thap.',
    analysisScope: 'Analysis scope',
    seasonView: 'Season view',
    betweenSeasons: 'Between crop seasons',
    acrossYears: 'Across years',
    filters: 'Filters',
    selectedYear: 'Simulation year',
    annualAverage: 'Annual average',
    bySeason: 'By crop season',
    configurations: 'configurations',
    dongThap: 'Dong Thap',
    scenarioTableGroup: 'Simulation setup',
    scenarioGroupHeader: 'Setup',
    cropSeasonHeader: 'Crop season',
    economyCategory: 'Economy',
    resourcesCategory: 'Resources',
    environmentCategory: 'Environment',
    tableCaption: 'Scenario 2 indicators by simulation setup',
    bauScenarioGroup: 'Business as usual',
    adaptationScenarioGroup: 'Adaptive sustainable 1M5R',
    baselineWeatherCondition: 'Baseline weather',
    weatherConditionHeader: 'Weather condition',
    comparisonLegend: 'Comparison with business as usual',
    changeFromReference: 'Compared with business as usual',
    favorable: 'Favorable',
    unfavorable: 'Unfavorable',
    unchanged: 'Unchanged',
    averageScopeNote: 'Values are weighted means based on the number of simulation observations.',
    loading: 'Loading Scenario 2 data…',
    error: 'Scenario 2 data could not be loaded.',
    retry: 'Retry',
    empty: 'No Scenario 2 data is available for this scope.',
    metricCategory: 'Indicator category',
    summary: 'Overall assessment',
    comparisonSummary: (category: Scenario1AnalysisCategory, counts: Scenario1SummaryCounts, metrics: Scenario2SummaryMetric[], context: string, adaptation: string, baseline: string) => comparisonSummary('en', category, counts, metrics, context, adaptation, baseline),
    noComparison: 'There is not enough shared data to summarize this comparison scope.',
    selectedMetric: 'Chart indicator',
    chartUnit: 'Unit',
    seasonValues: 'Values by harvest rank',
  },
}

export const scenario2DataText = (language: Language) => copy[language]
