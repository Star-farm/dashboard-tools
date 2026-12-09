import type { Language } from '../../i18n'
import type { ModelSeasonsAnalysisMetric } from './modelSeasonsMapData'
import type { Scenario1AnalysisCategory } from './scenario1Analysis'
import type { Scenario4InputLevel, Scenario4MarketId } from './scenario4Configuration'

const copy = {
  vi: {
    informationTitle: 'Bảng thông tin Scenario 4', comparisonTitle: 'Bảng so sánh Scenario 4',
    description: 'So sánh kênh bán qua thương lái, hợp đồng hợp tác xã và kết hợp hai kênh tại Đồng Tháp, Vĩnh Long, với đầu vào cơ sở hoặc tăng 30%.',
    analysisScope: 'Phạm vi phân tích', annualAverage: 'Trung bình năm', bySeason: 'Theo từng vụ', seasonView: 'Cách xem theo vụ', betweenSeasons: 'Giữa các vụ', acrossYears: 'Qua các năm',
    provinceScope: 'Phạm vi tỉnh', province: 'Tỉnh', filters: 'Bộ lọc điều kiện', market: 'Kênh thị trường', inputLevel: 'Mức đầu vào', configurations: 'cấu hình',
    standard: 'Đầu vào cơ sở', inputShock: 'Đầu vào tăng 30%', system: 'Kênh thị trường',
    economyCategory: 'Kinh tế', resourcesCategory: 'Tài nguyên', environmentCategory: 'Môi trường', metricCategory: 'Danh mục chỉ số',
    loading: 'Đang tải dữ liệu Scenario 4…', error: 'Không tải được dữ liệu Scenario 4.', retry: 'Thử lại', empty: 'Không có dữ liệu cho lựa chọn này.',
    tableCaption: 'Các chỉ số Scenario 4 theo kênh thị trường và mức đầu vào', scenarioTableGroup: 'Kênh thị trường', cropSeasonHeader: 'Mùa vụ',
    averageScopeNote: 'Giá trị là trung bình có trọng số theo số quan sát mô phỏng. Các mức đầu vào được so sánh trong cùng kênh thị trường.',
    comparisonLegend: 'Chú giải mức đầu vào', summary: 'Nhận xét tổng hợp', selectedSeason: 'Mùa vụ', selectedYear: 'Năm mô phỏng',
    noComparison: 'Chưa đủ dữ liệu chung để so sánh trong phạm vi này.',
    marketLabel: (id: Scenario4MarketId) => ({ middlemen: 'Thương lái', cooperative: 'Hợp đồng hợp tác xã', combined: 'Thương lái và hợp tác xã' })[id],
    inputLabel: (id: Scenario4InputLevel) => id === 'standard' ? 'Đầu vào cơ sở' : 'Đầu vào tăng 30%',
    comparisonSummary: (category: Scenario1AnalysisCategory, rows: { label: string; metric: ModelSeasonsAnalysisMetric; value: number | null; baseline: number | null }[], context: string) => {
      const categoryLabel = category === 'economy' ? 'kinh tế' : category === 'resources' ? 'tài nguyên' : 'môi trường'
      const points = rows.filter((row) => row.value !== null && row.baseline !== null).map((row) => {
        const delta = row.value! - row.baseline!
        const direction = delta === 0 ? 'không đổi' : delta > 0 ? 'tăng' : 'giảm'
        const rate = ['roi', 'margin', 'awd'].includes(row.metric)
        const amount = rate || row.baseline === 0 ? `${Math.abs(delta).toFixed(1)}${rate ? ' điểm %' : ''}` : `${Math.abs(delta / Math.abs(row.baseline!) * 100).toFixed(1)}%`
        return `${row.label}: ${direction}${delta === 0 ? '' : ` ${amount}`}`
      })
      return points.length ? `${context}. Nhóm chỉ số ${categoryLabel}; mức thay đổi so với kênh thương lái: ${points.join('; ')}.` : 'Chưa đủ dữ liệu chung để so sánh trong phạm vi này.'
    },
  },
  en: {
    informationTitle: 'Scenario 4 information', comparisonTitle: 'Scenario 4 comparison',
    description: 'Compare middlemen, cooperative contracts, and combined market channels in Dong Thap and Vinh Long under baseline inputs or a 30% input increase.',
    analysisScope: 'Analysis scope', annualAverage: 'Annual average', bySeason: 'By crop season', seasonView: 'Season view', betweenSeasons: 'Between seasons', acrossYears: 'Across years',
    provinceScope: 'Province scope', province: 'Province', filters: 'Condition filters', market: 'Market channel', inputLevel: 'Input level', configurations: 'setups',
    standard: 'Baseline inputs', inputShock: 'Inputs up 30%', system: 'Market channel',
    economyCategory: 'Economy', resourcesCategory: 'Resources', environmentCategory: 'Environment', metricCategory: 'Indicator category',
    loading: 'Loading Scenario 4 data…', error: 'Scenario 4 data could not be loaded.', retry: 'Retry', empty: 'No data is available for this selection.',
    tableCaption: 'Scenario 4 indicators by market channel and input level', scenarioTableGroup: 'Market channel', cropSeasonHeader: 'Crop season',
    averageScopeNote: 'Values are weighted means based on simulation observation counts. Input levels are compared within each market channel.',
    comparisonLegend: 'Input level legend', summary: 'Overall assessment', selectedSeason: 'Crop season', selectedYear: 'Simulation year',
    noComparison: 'There is not enough shared data to compare this scope.',
    marketLabel: (id: Scenario4MarketId) => ({ middlemen: 'Middlemen', cooperative: 'Cooperative contract', combined: 'Middlemen and cooperative' })[id],
    inputLabel: (id: Scenario4InputLevel) => id === 'standard' ? 'Baseline inputs' : 'Inputs up 30%',
    comparisonSummary: (category: Scenario1AnalysisCategory, rows: { label: string; metric: ModelSeasonsAnalysisMetric; value: number | null; baseline: number | null }[], context: string) => {
      const categoryLabel = category
      const points = rows.filter((row) => row.value !== null && row.baseline !== null).map((row) => {
        const delta = row.value! - row.baseline!
        const direction = delta === 0 ? 'unchanged' : delta > 0 ? 'increased' : 'decreased'
        const rate = ['roi', 'margin', 'awd'].includes(row.metric)
        const amount = rate || row.baseline === 0 ? `${Math.abs(delta).toFixed(1)}${rate ? ' pp' : ''}` : `${Math.abs(delta / Math.abs(row.baseline!) * 100).toFixed(1)}%`
        return `${row.label}: ${direction}${delta === 0 ? '' : ` by ${amount}`}`
      })
      return points.length ? `${context}. ${categoryLabel} indicators; change compared with the middlemen channel: ${points.join('; ')}.` : 'There is not enough shared data to compare this scope.'
    },
  },
} as const

export const scenario4DataText = (language: Language) => copy[language]
