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
    vi: 'So sánh năng suất và thu nhập theo ô đất giữa canh tác BAU và điều chỉnh lịch mùa vụ 15 ngày, dưới thời tiết cơ sở hoặc El Niño 2027.',
    en: 'Compare plot yield and income for BAU and a 15-day crop calendar shift under baseline weather or 2027 El Niño.',
  },
  'scenario-2': {
    vi: 'So sánh năng suất và thu nhập theo ô đất giữa canh tác BAU phòng ngừa và thực hành 1M5R thích ứng, trong điều kiện thời tiết cơ sở tại Đồng Tháp.',
    en: 'Compare plot yield and income for preventive BAU and adaptive 1M5R practices under baseline weather in Dong Thap.',
  },
  'scenario-3': {
    vi: 'So sánh năng suất và thu nhập theo ô đất giữa canh tác BAU hai vụ, lúa–tôm–dừa và lúa–tôm–khóm, dưới thời tiết cơ sở hoặc cú sốc xâm nhập mặn.',
    en: 'Compare plot yield and income for two-season BAU, rice–prawn–coconut, and rice–shrimp–pineapple under baseline weather or a saline intrusion shock.',
  },
  'scenario-4': {
    vi: 'So sánh năng suất và thu nhập theo ô đất giữa bán qua thương lái, hợp đồng hợp tác xã và kết hợp hai kênh, với đầu vào cơ sở hoặc tăng 30%.',
    en: 'Compare plot yield and income for middlemen, cooperative contracts, and combined markets with baseline inputs or a 30% input shock.',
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
  'BAU_Preventive-Baseline_Weather-Standard': { vi: 'BAU phòng ngừa · thời tiết cơ sở', en: 'Preventive BAU · baseline weather' },
  'Sust_1M5R_Adaptive-Baseline_Weather-Standard': { vi: '1M5R bền vững, thích ứng · thời tiết cơ sở', en: 'Adaptive sustainable 1M5R · baseline weather' },
  'BAU-2seasons-Baseline_Weather-Standard': { vi: 'BAU hai vụ · thời tiết cơ sở', en: 'Two-season BAU · baseline weather' },
  'BAU-2seasons-Saline_Intrusion_Shock-Standard': { vi: 'BAU hai vụ · cú sốc xâm nhập mặn', en: 'Two-season BAU · saline intrusion shock' },
  'Rice_Prawn_Coconut-Baseline_Weather-Standard': { vi: 'Lúa, tôm, dừa · thời tiết cơ sở', en: 'Rice, prawn, coconut · baseline weather' },
  'Rice_Prawn_Coconut-Saline_Intrusion_Shock-Standard': { vi: 'Lúa, tôm, dừa · cú sốc xâm nhập mặn', en: 'Rice, prawn, coconut · saline intrusion shock' },
  'Rice_Shrimp_Pineapple-Baseline_Weather-Standard': { vi: 'Lúa, tôm, khóm · thời tiết cơ sở', en: 'Rice, shrimp, pineapple · baseline weather' },
  'Rice_Shrimp_Pineapple-Saline_Intrusion_Shock-Standard': { vi: 'Lúa, tôm, khóm · cú sốc xâm nhập mặn', en: 'Rice, shrimp, pineapple · saline intrusion shock' },
  'Formal_Cooperative_Contract-Baseline_Weather-Input_Shock_Plus30pct': { vi: 'Hợp đồng hợp tác xã · đầu vào tăng 30%', en: 'Formal cooperative contract · inputs up 30%' },
  'Formal_Cooperative_Contract-Baseline_Weather-Standard': { vi: 'Hợp đồng hợp tác xã · đầu vào cơ sở', en: 'Formal cooperative contract · baseline inputs' },
  'Spot_Market_Middlemen,Formal_Cooperative_Contract-Baseline_Weather-Input_Shock_Plus30pct': { vi: 'Thương lái và hợp tác xã · đầu vào tăng 30%', en: 'Middlemen and cooperative contract · inputs up 30%' },
  'Spot_Market_Middlemen,Formal_Cooperative_Contract-Baseline_Weather-Standard': { vi: 'Thương lái và hợp tác xã · đầu vào cơ sở', en: 'Middlemen and cooperative contract · baseline inputs' },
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
    mean: 'Giá trị trung bình cấp tỉnh',
    plotValue: 'Giá trị theo ô đất',
    observations: 'lượt quan sát plot',
    aggregation: 'Giá trị là trung bình không gia quyền của các quan sát plot trong các lần mô phỏng. Bỏ qua giá trị thiếu và giữ nguyên số không. Không có trọng số diện tích plot.',
    seasonMapping: 'Tên Đông Xuân, Hè Thu và Thu Đông là nhãn hiển thị cho lượt thu hoạch thứ 1, 2 và 3 theo thứ tự thời gian trong dữ liệu mô phỏng.',
    legendNote: 'Ngưỡng màu là các phân vị của cấu hình đang chọn qua các năm và vụ có dữ liệu.',
    instructions: 'Cuộn chuột để thu phóng, kéo để di chuyển. Có thể dùng các nút phóng to, thu nhỏ và phím mũi tên.',
    error: 'Không tải được dữ liệu bản đồ.',
    loading: 'Đang tải dữ liệu bản đồ mô hình mùa vụ…',
    source: 'Nguồn: plot_yield_data trong model-seasons và plot_shapefile trong STAR FARM/includes.',
    empty: 'Không có dữ liệu cho cấu hình và khoảng thời gian đang chọn.',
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
    mean: 'Province-level mean',
    plotValue: 'Plot value',
    observations: 'plot observations',
    aggregation: 'Values are unweighted means of plot observations across simulation runs. Missing values are excluded and zero values are retained. Plot area is not used as a weight.',
    seasonMapping: 'Winter–Spring, Summer–Autumn, and Autumn–Winter are display labels for harvests ranked 1, 2, and 3 by date in the simulation data.',
    legendNote: 'Color thresholds are quantiles of the selected setup across years and crop seasons with data.',
    instructions: 'Scroll to zoom and drag to pan. You can also use the zoom buttons and arrow keys.',
    error: 'Map data could not be loaded.',
    loading: 'Loading model seasons map data…',
    source: 'Source: model-seasons plot_yield_data and STAR FARM/includes plot_shapefile.',
    empty: 'No data is available for the selected setup and time period.',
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
