import type { Language } from '../../i18n'
import type { ModelSeasonsProvince, ModelSeasonsScenario } from './modelSeasonsMapData'

const provinces: Record<ModelSeasonsProvince, { vi: string; en: string }> = {
  'an-giang': { vi: 'An Giang', en: 'An Giang' },
  'dong-thap': { vi: 'Đồng Tháp', en: 'Dong Thap' },
  'vinh-long': { vi: 'Vĩnh Long', en: 'Vinh Long' },
}

const scenarios: Record<ModelSeasonsScenario, { vi: string; en: string }> = {
  'scenario-1': { vi: 'Cú sốc khí hậu và điều chỉnh lịch mùa vụ', en: 'Climate Shock & Calendar Shift' },
  'scenario-2': { vi: 'Thâm canh bền vững', en: 'Sustainable Intensification' },
  'scenario-3': { vi: 'Đa dạng hóa theo ngưỡng', en: 'Threshold-Based Diversification' },
  'scenario-4': { vi: 'Động thái thị trường và hợp đồng', en: 'Market Dynamics & Contracts' },
}

const scenarioDescriptions: Record<ModelSeasonsScenario, { vi: string; en: string }> = {
  'scenario-1': {
    vi: 'So sánh các chỉ số kinh tế, tài nguyên và môi trường theo ô đất giữa canh tác BAU và điều chỉnh lịch mùa vụ 15 ngày, dưới thời tiết cơ sở hoặc El Niño 2027.',
    en: 'Compare economic, resource and environmental indicators by plot for BAU and a 15-day crop calendar shift under baseline weather or 2027 El Niño.',
  },
  'scenario-2': {
    vi: 'So sánh các chỉ số kinh tế, tài nguyên và môi trường theo ô đất giữa cấu hình phòng trừ chủ động và thích ứng tại Đồng Tháp, dưới thời tiết cơ sở.',
    en: 'Compare economic, resource and environmental indicators by plot for preventive and adaptive crop protection setups under baseline weather in Dong Thap.',
  },
  'scenario-3': {
    vi: 'So sánh các chỉ số kinh tế, tài nguyên và môi trường theo ô đất giữa lúa 2 vụ thích ứng theo ngưỡng mặn và lúa 2 vụ liên tục, dưới thời tiết cơ sở hoặc cú sốc xâm nhập mặn.',
    en: 'Compare economic, resource and environmental indicators by plot for adaptive threshold rice 2-season and continuous rice 2-season systems under baseline weather or a saline intrusion shock.',
  },
  'scenario-4': {
    vi: 'So sánh các chỉ số kinh tế, tài nguyên và môi trường theo ô đất giữa bán qua thương lái và hợp đồng hợp tác xã, với đầu vào cơ sở hoặc tăng 30%.',
    en: 'Compare economic, resource and environmental indicators by plot for middlemen and cooperative contracts with baseline inputs or a 30% input shock.',
  },
}

const cropSeasons: Record<number, { vi: string; en: string }> = {
  1: { vi: 'Đông Xuân', en: 'Winter–Spring' },
  2: { vi: 'Hè Thu', en: 'Summer–Autumn' },
  3: { vi: 'Thu Đông', en: 'Autumn–Winter' },
}

const variants: Record<string, { vi: string; en: string }> = {
  'Adapt_ElNino_Shift15d-Baseline_Weather-Standard': { vi: 'Thích ứng El Niño · thời tiết cơ sở', en: 'El Niño adaptation · baseline weather' },
  'Adapt_ElNino_Shift15d-El_Nino_2027-Standard': { vi: 'Thích ứng El Niño · El Niño 2027', en: 'El Niño adaptation · 2027 El Niño' },
  'BAU_ElNino_Base-Baseline_Weather-Standard': { vi: 'Canh tác như thường lệ · thời tiết cơ sở', en: 'Business as usual · baseline weather' },
  'BAU_ElNino_Base-El_Nino_2027-Standard': { vi: 'Canh tác như thường lệ · El Niño 2027', en: 'Business as usual · 2027 El Niño' },
  'BAU_Preventive-Baseline_Weather-Standard': { vi: 'Phòng trừ chủ động · thời tiết cơ sở', en: 'Preventive setup · baseline weather' },
  'BAU_Adaptive-Baseline_Weather-Standard': { vi: 'Phòng trừ thích ứng · thời tiết cơ sở', en: 'Adaptive setup · baseline weather' },
  'Adaptive_Threshold_Rice_2S-Baseline_Weather-Standard': { vi: 'Lúa 2 vụ thích ứng ngưỡng mặn · thời tiết cơ sở', en: 'Adaptive threshold rice 2-season · baseline weather' },
  'Adaptive_Threshold_Rice_2S-Saline_Intrusion_Shock-Standard': { vi: 'Lúa 2 vụ thích ứng ngưỡng mặn · cú sốc xâm nhập mặn', en: 'Adaptive threshold rice 2-season · saline intrusion shock' },
  'Continuous_Rice_2S-Baseline_Weather-Standard': { vi: 'Lúa 2 vụ liên tục · thời tiết cơ sở', en: 'Continuous rice 2-season · baseline weather' },
  'Continuous_Rice_2S-Saline_Intrusion_Shock-Standard': { vi: 'Lúa 2 vụ liên tục · cú sốc xâm nhập mặn', en: 'Continuous rice 2-season · saline intrusion shock' },
  'Formal_Cooperative_Contract-Baseline_Weather-Input_Shock_Plus30pct': { vi: 'Hợp đồng hợp tác xã · đầu vào tăng 30%', en: 'Formal cooperative contract · inputs up 30%' },
  'Formal_Cooperative_Contract-Baseline_Weather-Standard': { vi: 'Hợp đồng hợp tác xã · đầu vào cơ sở', en: 'Formal cooperative contract · baseline inputs' },
  'Spot_Market_Middlemen-Baseline_Weather-Input_Shock_Plus30pct': { vi: 'Thương lái · đầu vào tăng 30%', en: 'Middlemen · inputs up 30%' },
  'Spot_Market_Middlemen-Baseline_Weather-Standard': { vi: 'Thương lái · đầu vào cơ sở', en: 'Middlemen · baseline inputs' },
}

const copy = {
  vi: {
    nav: 'Mô hình mùa vụ',
    title: 'Bản đồ mô hình mùa vụ',
    cropSeason: 'Mùa vụ',
    allCropSeasons: 'Trung bình các mùa vụ',
    setup: 'Cấu hình mô phỏng',
    province: 'Tỉnh',
    variant: 'Cấu hình mô hình',
    scenario: 'Nhóm kịch bản',
    weatherCondition: 'Điều kiện thời tiết',
    plotValue: 'Giá trị theo ô đất',
    legendNote: 'Gi\u00e1 tr\u1ecb t\u1ea1i ranh gi\u1edbi thu\u1ed9c m\u1ee9c m\u00e0u ti\u1ebfp theo.',
    instructions: 'Cuộn chuột để thu phóng, kéo để di chuyển. Có thể dùng các nút phóng to, thu nhỏ và phím mũi tên.',
    error: 'Không tải được dữ liệu bản đồ.',
    loading: 'Đang tải dữ liệu bản đồ mô hình mùa vụ…',
  },
  en: {
    nav: 'Model seasons',
    title: 'Crop season model map',
    cropSeason: 'Crop season',
    allCropSeasons: 'Average across crop seasons',
    setup: 'Simulation setup',
    province: 'Province',
    variant: 'Model setup',
    scenario: 'Scenario group',
    weatherCondition: 'Weather condition',
    plotValue: 'Plot value',
    legendNote: 'Boundary values belong to the next color range.',
    instructions: 'Scroll to zoom and drag to pan. You can also use the zoom buttons and arrow keys.',
    error: 'Map data could not be loaded.',
    loading: 'Loading model seasons map data…',
  },
}

export const modelSeasonsMapText = {
  province: (province: ModelSeasonsProvince, language: Language) => provinces[province][language],
  scenario: (scenarioId: ModelSeasonsScenario, language: Language) => scenarios[scenarioId][language],
  menuScenario: (scenarioId: ModelSeasonsScenario, language: Language) => scenarios[scenarioId][language],
  scenarioDescription: (scenarioId: ModelSeasonsScenario, language: Language) => scenarioDescriptions[scenarioId][language],
  cropSeason: (rank: number, language: Language) => cropSeasons[rank]?.[language] ?? `${copy[language].cropSeason} ${rank}`,
  variant: (variantId: string, language: Language) => variants[variantId]?.[language] ?? variantId.replaceAll('_', ' '),
  copy: (language: Language) => copy[language],
}
