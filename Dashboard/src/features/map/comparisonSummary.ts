import type { Language } from '../../i18n'
import type { ModelSeasonsAnalysisMetric as Metric } from './modelSeasonsMapData'
import type { Scenario1AnalysisCategory as Category } from './scenario1Analysis'
import type { Scenario1WeatherId } from './scenario1ConfigurationFacets'

export type SummaryMetric = {
  metric: Metric
  label: string
  adaptation: number | null
  baseline: number | null
}

type Scenario = 1 | 2 | 3 | 4
type Comparison = {
  scenario: Scenario
  weather?: Scenario1WeatherId
  language: Language
  category: Category
  context: string
  adaptation: string
  baseline: string
  metrics: SummaryMetric[]
}

const indicators: Record<Scenario, Record<Category, Metric[]>> = {
  1: { economy: ['water', 'cost', 'yield', 'income'], resources: ['water', 'yield'], environment: ['water', 'totalGhg'] },
  2: { economy: ['pesticides', 'cost', 'yield', 'income'], resources: ['pesticides', 'pesticideActive'], environment: ['eiq', 'totalGhg'] },
  3: { economy: ['yield', 'cost', 'income'], resources: ['pesticideActive', 'water'], environment: ['methane', 'totalGhg'] },
  4: { economy: ['yield', 'cost', 'income'], resources: ['water', 'fertilizer'], environment: ['methane', 'totalGhg'] },
}

export function summaryMetricsFor(scenario: Scenario, category: Category) {
  return indicators[scenario][category]
}

export function comparisonSummary({ scenario, category, language, context, adaptation, baseline, weather, metrics }: Comparison) {
  const vi = language === 'vi'
  const say = (vietnamese: string, english: string) => vi ? vietnamese : english
  const number = new Intl.NumberFormat(language, { maximumFractionDigits: 1 })
  const changes = new Map<Metric, number>()
  for (const row of metrics) {
    if (row.adaptation === null || row.baseline === null) continue
    changes.set(row.metric, row.adaptation - row.baseline)
  }
  const describe = (metric: Metric) => {
    const delta = changes.get(metric)
    const row = metrics.find((item) => item.metric === metric)
    if (delta === undefined || !row) return ''
    const labels: Partial<Record<Metric, string>> = {
      yield: say('năng suất lúa', 'rice yield'),
      income: say('thu nhập ròng', 'net income'),
      cost: say('chi phí', 'production cost'),
      water: say('lượng nước tưới', 'irrigation demand'),
      pesticides: say('số lần phun', 'spray frequency'),
      fertilizer: say('lượng phân bón', 'fertilizer use'),
      methane: say('phát thải mê-tan', 'methane output'),
      totalGhg: say('tổng phát thải khí nhà kính', 'total greenhouse gas output'),
    }
    const label = labels[metric] ?? row.label.toLocaleLowerCase(language)
    const rate = row.baseline ? Math.abs(delta / row.baseline) * 100 : null
    if (delta === 0) return `${label} ${say('không đổi', 'is unchanged')}`
    if (rate !== null && rate < 0.05) return `${label} ${say('gần như không đổi', 'is nearly unchanged')}`
    const direction = delta > 0 ? say('tăng', 'is up') : say('giảm', 'is down')
    return `${label} ${direction}${rate === null ? '' : ' ' + number.format(rate) + '%'}`
  }
  const facts = indicators[scenario][category].map(describe).filter(Boolean)
  if (!facts.length) return say('Chưa đủ dữ liệu để so sánh.', 'Insufficient data for comparison.')
  const income = changes.get('income')
  const cost = changes.get('cost')
  const water = changes.get('water')
  if (category === 'economy' && income !== undefined && cost === undefined) {
    return say(
      `${context}. Với ${adaptation}, ${describe('income')} so với ${baseline}. Cần thêm dữ liệu chi phí để giải thích hiệu quả của ${adaptation}.`,
      `${context}. Under ${adaptation}, ${describe('income')} compared with ${baseline}. Cost data is needed to explain the effect of ${adaptation}.`,
    )
  }
  const mechanism = {
    1: weather === 'elNino2027'
      ? say('Gieo sạ Đông Xuân sớm 15 ngày có thể giúp lúa tránh đợt nóng và thiếu nước lúc trổ.', 'Sowing the winter–spring crop 15 days earlier may help rice avoid heat and water stress at flowering.')
      : say('Gieo sạ Đông Xuân sớm 15 ngày làm dịch chuyển lịch tưới.', 'Sowing the winter–spring crop 15 days earlier shifts the timing of irrigation demand.'),
    2: say('Nông dân chỉ phun khi sâu bệnh đạt ngưỡng, thay vì phun phòng theo lịch.', 'Farmers spray when pest pressure reaches a threshold instead of following a fixed schedule.'),
    3: say('Khi độ mặn vượt ngưỡng kéo dài, nông dân thay một vụ lúa bằng nuôi tôm.', 'When salinity stays above the threshold, farmers replace one rice crop with shrimp.'),
    4: say('Hợp tác xã bảo đảm giá sàn, còn thương lái mua theo giá thị trường. Hai nhóm giữ nguyên kỹ thuật và lượng đầu vào.', 'The cooperative guarantees a floor price while traders pay market prices. Farming practices and inputs are the same.'),
  }[scenario]

  function implication() {
    if (category === 'resources') {
      return {
        1: water !== undefined && water < 0
          ? say('Có thể ưu tiên gieo sớm khi nguồn nước tưới hạn chế.', 'Consider earlier sowing when irrigation water is scarce.')
          : say('Cần đối chiếu lịch gieo với nguồn nước trước khi đổi lịch để tiết kiệm nước.', 'Check water availability before changing the sowing date to save water.'),
        2: say('Vì liều mỗi lần phun giữ nguyên, cần theo dõi mật độ sâu bệnh để tránh các lần phun không cần thiết.', 'With the dose per spray fixed, pest monitoring helps avoid unnecessary applications.'),
        3: say('Lúa mùa mưa trên ruộng chuyển đổi không dùng thuốc bảo vệ thực vật. Cần kiểm tra nguồn nước cho cả lúa và tôm.', 'Wet-season rice on converted plots needs no pesticides. Check water availability for both rice and shrimp.'),
        4: say('Muốn tiết kiệm nước và phân bón, cần điều chỉnh cách tưới và bón phân ngay trên ruộng.', 'Saving water and fertilizer requires changes to irrigation and nutrient management.'),
      }[scenario]
    }
    if (category === 'environment') {
      return {
        1: say('Nước tưới ảnh hưởng đến năng lượng bơm, nhưng cần xét cả khí mê-tan từ ruộng lúa khi đánh giá tổng phát thải.', 'Irrigation affects pumping energy. Include methane from rice fields when assessing total emissions.'),
        2: say('Số lần phun ảnh hưởng trực tiếp đến chỉ số tác động của thuốc. Giảm phát thải còn cần quản lý nước trên ruộng.', 'Spray frequency directly affects the pesticide impact score. Emission reductions also depend on field water management.'),
        3: say('Thay một vụ lúa làm thay đổi thời gian ruộng lúa ngập nước, yếu tố ảnh hưởng đến phát thải mê-tan. Cần đánh giá cả chu kỳ lúa và tôm.', 'Replacing a rice crop changes how long rice fields stay flooded, affecting methane emissions. Assess the full rice–shrimp cycle.'),
        4: say('Để giảm phát thải, có thể đưa yêu cầu quản lý nước vào hợp đồng bao tiêu.', 'To reduce emissions, consider adding water management requirements to purchase contracts.'),
      }[scenario]
    }
    if (income === undefined || cost === undefined) return say(`Cần thêm dữ liệu để giải thích hiệu quả của ${adaptation}.`, `More data is needed to explain the effect of ${adaptation}.`)
    if (scenario === 4) return say('Khi cân nhắc hợp đồng, hãy so sánh giá thu mua sau khi trừ chi phí thực hiện cam kết.', 'Compare the contract price with the spot price after accounting for compliance costs.')
    if (scenario === 3) {
      const reason = income > 0 && cost > 0
        ? say('Doanh thu tăng thêm từ mô hình lúa–tôm vượt phần chi phí tăng.', 'Additional revenue from rice–shrimp rotation exceeds the extra costs.')
        : income < 0 && cost < 0
          ? say('Chi phí giảm chưa đủ bù phần doanh thu mất đi trong vụ này.', 'Savings do not cover the lost revenue this season.')
          : say('Năng suất lúa chỉ phản ánh một phần hiệu quả luân canh.', 'Rice yield captures only part of the value of rotation.')
      return reason + say(' Cần tính thu nhập cả năm từ lúa và tôm trước khi chuyển đổi.', ' Consider full-year earnings from rice and shrimp before switching.')
    }
    const savesWater = scenario === 1 && water !== undefined && water < 0
    if (cost < 0 && income < 0) {
      return say('Khoản tiết kiệm chi phí chưa bù được phần doanh thu giảm. ', 'Cost savings fall short of lost revenue. ') + (savesWater
        ? say('Gieo sớm phù hợp khi ưu tiên tiết kiệm nước hơn thu nhập.', 'Consider earlier sowing if saving water takes priority over income.')
        : say('Lịch cũ có lợi hơn về thu nhập.', 'The original schedule earns more.'))
    }
    if (income > 0 && cost < 0) {
      const reason = income + cost < 0
        ? say('Khoản tiết kiệm chi phí lớn hơn phần doanh thu giảm.', 'Cost savings outweigh lost revenue.')
        : say('Tiết kiệm chi phí góp phần cải thiện thu nhập.', 'Cost savings contribute to higher earnings.')
      if (savesWater) return reason + say(' Gieo sớm vừa tiết kiệm nước vừa cải thiện thu nhập.', ' Earlier sowing saves water and raises income.')
      if (scenario === 2) return reason + say(' Để duy trì lợi ích này, cần theo dõi sâu bệnh trước khi quyết định phun.', ' Monitor pest levels before deciding when to spray.')
      return reason
    }
    if (income > 0) return say('Doanh thu tăng đủ để cải thiện thu nhập sau khi trừ chi phí.', 'Higher revenue improves income after costs.')
    return say('Cần cân nhắc chi phí sản xuất vì thu nhập chưa cải thiện.', 'Review production costs because net income has not improved.')
  }

  const reference = {
    1: say('So với lịch gieo thông thường', 'Compared with the usual sowing date'),
    2: say('So với phun phòng định kỳ', 'Compared with scheduled spraying'),
    3: say('So với trồng hai vụ lúa', 'Compared with growing two rice crops'),
    4: say('So với bán cho thương lái', 'Compared with spot sales'),
  }[scenario]
  const join = say(' và ', ' and ')
  const remaining = facts.slice(2).join(join)
  const result = remaining
    ? facts.slice(0, 2).join(join) + '. ' + remaining[0].toLocaleUpperCase(language) + remaining.slice(1)
    : facts.join(join)
  return `${context}. ${mechanism} ${reference}, ${result}. ${implication()}`
}
