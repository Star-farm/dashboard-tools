import type { Language } from '../../i18n'
import type { ModelSeasonsAnalysisMetric as Metric, ModelSeasonsScenario, ModelSeasonsVariant as Variant } from '../map/modelSeasonsMapData'
import { analysisMeanByVariant } from '../map/scenario1Analysis'

export const variantFacets = (id: string) => {
  const parts = id.split('-')
  const input = parts.pop() ?? ''
  const weather = parts.pop() ?? ''
  return { group: parts.join('-'), weather, input }
}

const groups: Record<ModelSeasonsScenario, [string, string]> = {
  'scenario-1': ['Adapt_ElNino_Shift15d', 'BAU_ElNino_Base'],
  'scenario-2': ['BAU_Adaptive', 'BAU_Preventive'],
  'scenario-3': ['Adaptive_Threshold_Rice_2S', 'Continuous_Rice_2S'],
  'scenario-4': ['Formal_Cooperative_Contract', 'Spot_Market_Middlemen'],
}

function change(selected: Variant, reference: Variant, metric: Metric) {
  const current = analysisMeanByVariant(selected, metric, 'annual')
  const base = analysisMeanByVariant(reference, metric, 'annual')
  return current === null || !base ? null : (current - base) / Math.abs(base) * 100
}

export function provinceSummary(scenario: ModelSeasonsScenario, selected: Variant, variants: Variant[], language: Language, vndPerUsd: number) {
  const vi = language === 'vi'
  const say = (vietnamese: string, english: string) => vi ? vietnamese : english
  const value = analysisMeanByVariant(selected, 'income', 'annual')
  if (value === null) return null
  const money = new Intl.NumberFormat(language, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  const income = vi ? `${money.format(value * vndPerUsd / 1_000_000)} triệu đồng/ha` : `USD ${money.format(value)}/ha`
  const { group, weather, input } = variantFacets(selected.variantId)
  const [alternative, conventional] = groups[scenario]
  const adapted = group === alternative
  const other = adapted ? conventional : alternative
  const peer = variants.find((variant) => variant.variantId === `${other}-${weather}-${input}`)
  const normal = variants.find((variant) => variant.variantId === `${group}-Baseline_Weather-Standard`)
  const shock = weather !== 'Baseline_Weather' || input !== 'Standard'
  const number = new Intl.NumberFormat(language, { maximumFractionDigits: 1 })
  const relative = (delta: number) => {
    if (Math.abs(delta) < 0.05) return say('gần như không đổi', 'nearly unchanged')
    return `${delta > 0 ? say('cao hơn', 'higher by') : say('thấp hơn', 'lower by')} ${number.format(Math.abs(delta))}%`
  }
  const baselineChange = shock && normal ? change(selected, normal, 'income') : null
  const reference = scenario === 'scenario-4'
    ? say('khi giá đầu vào ở mức cơ sở', 'baseline input prices')
    : scenario === 'scenario-3'
      ? say('điều kiện mặn cơ sở', 'baseline salinity')
      : say('điều kiện thời tiết cơ sở', 'baseline weather')
  const opening = baselineChange === null ? '. ' : `, ${relative(baselineChange)} ${say('so với', 'compared with')} ${reference}. `
  const insufficient = { income, assessment: opening + say('Chưa đủ dữ liệu để so sánh hai phương án.', 'There is insufficient data to compare the two options.') }
  if (!peer) return insufficient
  const net = change(selected, peer, 'income')
  if (net === null) return insufficient
  const cost = change(selected, peer, 'cost')
  const water = change(selected, peer, 'water')
  const yieldChange = change(selected, peer, 'yield')

  const describe = () => {
    switch (scenario) {
      case 'scenario-1': {
        const emissions = change(selected, peer, 'totalGhg')
        const second = shock ? cost : emissions
        if (water === null || second === null || (!shock && yieldChange === null)) return null
        const compared = adapted
          ? say('So với lịch gieo sạ thông thường, gieo sạ sớm 15 ngày', 'Compared with the usual schedule, sowing 15 days earlier')
          : say('So với gieo sạ sớm 15 ngày, lịch gieo sạ thông thường', 'Compared with sowing 15 days earlier, the usual schedule')
        const indicator = shock ? say('chi phí sản xuất', 'production costs') : say('phát thải khí nhà kính', 'greenhouse gas emissions')
        const outcome = shock || yieldChange === null
          ? say('Thu nhập ròng', 'Net income is')
          : say(`Năng suất ${relative(yieldChange)} và thu nhập ròng`, `Yield is ${relative(yieldChange)} and net income is`)
        const impact = say(
          adapted && water < -0.05 && second < -0.05
            ? `Gieo sạ sớm 15 ngày giúp tiết kiệm ${number.format(-water)}% lượng nước tưới và giảm ${number.format(-second)}% ${indicator}. ${outcome} ${relative(net)} so với lịch gieo sạ thông thường.`
            : `${compared} có lượng nước tưới ${relative(water)} và ${indicator} ${relative(second)}. ${outcome} ${relative(net)}.`,
          `${compared} results in water use ${relative(water)} and ${indicator} ${relative(second)}. ${outcome} ${relative(net)}.`,
        )
        const earlyEarnsMore = adapted ? net > 0 : net < 0
        if ((adapted ? water : -water) >= -0.05 || Math.abs(net) < 0.05) return impact
        if (shock && earlyEarnsMore && baselineChange !== null && baselineChange < -0.05) {
          return impact + say(' Gieo sạ sớm giúp hạn chế thiệt hại do El Niño nhưng chưa đủ để duy trì thu nhập như khi thời tiết bình thường.', ' Earlier sowing limits El Niño losses but does not restore income to normal-weather levels.')
        }
        if (!earlyEarnsMore && cost !== null && (adapted ? cost : -cost) < 0) {
          return impact + say(' Khoản tiết kiệm chi phí chưa bù được phần doanh thu giảm. Gieo sạ sớm phù hợp khi ưu tiên tiết kiệm nước.', ' Cost savings fall short of lost revenue. Consider earlier sowing when saving water is the priority.')
        }
        return impact + (earlyEarnsMore
          ? say(' Gieo sạ sớm vừa tiết kiệm nước vừa cải thiện thu nhập.', ' Earlier sowing saves water and improves income.')
          : say(' Lợi ích chính của gieo sạ sớm là tiết kiệm nước, trong khi lịch thông thường đem lại thu nhập cao hơn.', ' Earlier sowing saves water, while the usual schedule earns more.'))
      }
      case 'scenario-2': {
        const sprays = change(selected, peer, 'pesticides')
        if (sprays === null || cost === null) return null
        const comparison = adapted
          ? say('Khi chỉ phun lúc sâu bệnh đạt ngưỡng', 'With threshold-based spraying')
          : say('Khi phun phòng theo lịch', 'With scheduled spraying')
        const referenceMethod = adapted ? say('phun phòng theo lịch', 'scheduled spraying') : say('phun theo ngưỡng sâu bệnh', 'threshold-based spraying')
        return say(
          `${comparison}, số lần phun ${relative(sprays)}, chi phí sản xuất ${relative(cost)} và thu nhập ròng ${relative(net)} so với ${referenceMethod}. Theo dõi mật độ sâu bệnh giúp tránh các lần phun không cần thiết và tiết kiệm chi phí.`,
          `${comparison}, spray frequency is ${relative(sprays)}, production costs are ${relative(cost)} and net income is ${relative(net)} compared with ${referenceMethod}. Monitoring pest levels helps avoid unnecessary spraying and saves money.`,
        )
      }
      case 'scenario-3': {
        if (water === null) return null
        const comparison = adapted
          ? say('So với duy trì hai vụ lúa, luân canh lúa và tôm theo ngưỡng mặn', 'Compared with double rice cropping, salinity-triggered rice–shrimp rotation')
          : say('So với luân canh lúa và tôm theo ngưỡng mặn, duy trì hai vụ lúa', 'Compared with salinity-triggered rice–shrimp rotation, double rice cropping')
        return say(
          `${comparison} có thu nhập ròng ${relative(net)} và lượng nước tưới ${relative(water)}. Nuôi tôm thay một vụ lúa tạo thêm nguồn thu khi nước mặn kéo dài, nhưng cần bảo đảm đủ nước trước khi chuyển đổi.`,
          `${comparison} results in net income ${relative(net)} and irrigation use ${relative(water)}. Shrimp provide an alternative source of income during prolonged salinity, but farmers need to secure enough water before switching.`,
        )
      }
      case 'scenario-4': {
        const comparison = adapted
          ? say('Bán qua hợp tác xã', 'Selling through a cooperative')
          : say('Bán cho thương lái', 'Selling to traders')
        const channel = adapted ? say('bán cho thương lái', 'selling to traders') : say('bán qua hợp tác xã', 'selling through a cooperative')
        return say(
          `${comparison} đem lại thu nhập ròng ${relative(net)} so với ${channel}. Hợp đồng bao tiêu bảo đảm giá sàn điều chỉnh theo lạm phát, giúp ${shock ? 'hạn chế thiệt hại khi giá phân bón và nhiên liệu tăng 30%' : 'giảm rủi ro khi giá lúa thị trường giảm'}.`,
          `${comparison} yields net income ${relative(net)} compared with ${channel}. The contract guarantees an inflation-adjusted price floor, helping ${shock ? 'limit losses when fertilizer and fuel prices rise by 30%' : 'protect earnings when market prices fall'}.`,
        )
      }
    }
  }
  const description = describe()
  return description ? { income, assessment: opening + description } : insufficient
}
