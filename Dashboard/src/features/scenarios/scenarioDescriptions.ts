import type { ModelSeasonsScenario } from '../map/modelSeasonsMapData'

type ScenarioDescriptionCopy = {
  question: string
  context: string
  approach: string
  design: string
  comparisons: string[]
  locations: string
  results: string[]
  considerations: string[]
}

export const scenarioDescriptions: Record<ModelSeasonsScenario, { vi: ScenarioDescriptionCopy; en: ScenarioDescriptionCopy }> = {
  'scenario-1': {
    vi: {
      question: 'Điều chỉnh lịch gieo sạ Đông Xuân sớm hơn 15 ngày có giúp giảm thiệt hại do El Niño, đồng thời tiết kiệm nước và giữ hiệu quả sản xuất không?',
      context: 'Mô hình lấy lịch gieo sạ ngày thứ 320 trong năm làm phương án cơ sở và so sánh với ngày thứ 305. Giống OM18, phương thức gieo sạ thủ công, tưới ngập liên tục, lượng phân bón và lịch Hè Thu được giữ nguyên để tập trung đánh giá tác động của thời điểm gieo sạ.',
      approach: 'Mỗi địa bàn được mô phỏng dưới khí hậu cơ sở và cú sốc El Niño 2027. Thời điểm gieo sạ Đông Xuân thay đổi, còn các thực hành canh tác khác không đổi. Thiết kế này cho phép tách riêng lợi ích của việc né thời điểm nắng nóng và thiếu nước khỏi các thay đổi về giống hay kỹ thuật.',
      design: 'Mô hình chạy từ 2028 đến 2045, với 17 năm đủ hai vụ (2029–2045). Hai lịch gieo × 2 chế độ khí hậu × 3 tỉnh × 20 lần lặp ghép cặp cho 240 lượt mô phỏng và 8.160 vụ.',
      comparisons: ['Lịch cơ sở ngày thứ 320 so với lịch gieo sớm ngày thứ 305 (sớm hơn 15 ngày).', 'Khí hậu cơ sở so với điều kiện El Niño 2027.', 'Các chỉ số theo dõi gồm năng suất, thu nhập ròng, nước bơm tưới, phát thải từ bơm và mức độ bất dục do nắng nóng lúc trổ.'],
      locations: 'Đồng Tháp, An Giang và Vĩnh Long.',
      results: ['Gieo sớm giảm lượng nước bơm tưới vụ Đông Xuân 16,2% dưới khí hậu cơ sở và 18,1% trong kịch bản El Niño. Phát thải từ bơm giảm 59,2–59,7 kg CO₂e/ha.', 'Dưới khí hậu cơ sở, năng suất giảm 0,12–0,18 tấn/ha. Thu nhập ròng giảm 4,8–8,1 USD/ha ở Đồng Tháp và An Giang nhưng tăng 6,4 USD/ha ở Vĩnh Long.', 'Trong kịch bản El Niño, thu nhập ròng vụ Đông Xuân tăng trung bình 14,8–20,7 USD/ha. Riêng các đợt nóng gay gắt, tỷ lệ bất dục do nhiệt giảm từ 13,93% xuống 2,48% và năng suất tăng 0,15–0,39 tấn/ha.'],
      considerations: ['Ở vùng nước ngọt, dự báo El Niño theo mùa có thể giúp chọn năm nên gieo sớm.', 'Trong các vụ chịu sốc nhiệt do El Niño, lúa gieo sớm ở vùng cửa sông Vĩnh Long vẫn chịu mặn trung bình 28,9 ngày.'],
    },
    en: {
      question: 'Can moving Winter–Spring sowing 15 days earlier reduce El Niño losses while saving water and maintaining farm performance?',
      context: 'The model uses day 320 of the year as the baseline sowing date and compares it with day 305. OM18 rice, manual broadcast seeding, continuous flooding, fertilizer rates and the Summer–Autumn calendar stay fixed so the comparison isolates sowing date.',
      approach: 'Each location is simulated under baseline climate and a 2027 El Niño shock. Winter–Spring sowing shifts while other farming practices remain constant. This isolates the effect of avoiding periods of heat and water shortage from changes in variety or technique.',
      design: 'The model spans 2028–2045, with 17 full two-season years (2029–2045). Two calendars × 2 climate regimes × 3 provinces × 20 paired replications give 240 runs and 8,160 crop seasons.',
      comparisons: ['Baseline day-320 sowing versus day-305 sowing, 15 days earlier.', 'Baseline climate versus the 2027 El Niño condition.', 'Tracked measures include yield, net income, pumped irrigation water, pumping emissions and heat-induced sterility around flowering.'],
      locations: 'Dong Thap, An Giang and Vinh Long.',
      results: ['Earlier sowing cuts Winter–Spring irrigation pumping by 16.2% under baseline weather and 18.1% under El Niño. Pumping emissions fall by 59.2–59.7 kg CO₂e/ha.', 'Under baseline weather, yield falls by 0.12–0.18 t/ha. Net income falls by USD 4.8–8.1/ha in Dong Thap and An Giang but rises by USD 6.4/ha in Vinh Long.', 'Under El Niño, average Winter–Spring net income rises by USD 14.8–20.7/ha. During acute heatwaves, heat-induced sterility falls from 13.93% to 2.48% and yield rises by 0.15–0.39 t/ha.'],
      considerations: ['In freshwater areas, seasonal El Niño forecasts can help farmers decide when to sow early.', 'During seasons with El Niño heat shocks, early-sown rice in estuarine Vinh Long still faces an average of 28.9 days of salinity stress.'],
    },
  },
  'scenario-2': {
    vi: {
      question: 'Quản lý sâu bệnh theo ngưỡng có thể giảm số lần phun thuốc mà vẫn duy trì năng suất so với phun phòng theo lịch không?',
      context: 'Mô hình tập trung vào hệ thống lúa ba vụ tại Đồng Tháp. Phương án cơ sở phun thuốc phòng ngừa theo lịch. Phương án thích ứng yêu cầu thăm đồng hằng tuần và chỉ phun khi mật độ sâu bệnh vượt ngưỡng gây hại kinh tế.',
      approach: 'Cả hai phương án dùng giống OM18, sạ thủ công, tưới ngập liên tục và giữ nguyên lịch mùa vụ, lượng phân bón, loại thuốc và liều phun.',
      design: 'Mô hình chạy từ 2028 đến 2045, với 17 năm đủ ba vụ (2029–2045). Hai phương án × 20 lần lặp ghép cặp cho 40 lượt mô phỏng và 2.040 vụ.',
      comparisons: ['Phun phòng 15 ngày một lần so với quản lý dịch hại tổng hợp (IPM) theo ngưỡng từng vụ.', 'Theo dõi số lần phun, lượng hoạt chất, độc tính sinh thái, công lao động, năng suất và thu nhập ròng.'],
      locations: '992 cụm ruộng trong vùng đê bao cao ở Đồng Tháp.',
      results: ['Mỗi năm, IPM giảm số lần phun từ 20,60 xuống 15,93 (giảm 22,66%) và lượng hoạt chất từ 7,21 xuống 5,58 kg/ha.', 'Số lần phun giảm 48,5% vụ Đông Xuân, 7,3% vụ Hè Thu và 11,5% vụ Thu Đông.', 'Tổng sản lượng lúa trên mỗi ha mỗi năm gần như giữ nguyên (16,39 so với 16,35 tấn). Chi phí giảm 66,95 USD/ha/năm và thu nhập ròng tăng 57,40 USD/ha/năm (4,51%).'],
      considerations: ['Thăm đồng cần thêm 6 giờ/ha/vụ. Riêng vụ Đông Xuân, giảm công phun giúp tiết kiệm tổng cộng 2,46 giờ/ha sau khi tính cả công thăm đồng.', 'Với IPM, số lần phun trung bình vẫn tăng từ 14,90 lần/năm trong giai đoạn 2029–2036 lên 16,84 lần/năm trong giai đoạn 2037–2045.'],
    },
    en: {
      question: 'Can threshold-based pest management reduce spraying while maintaining yield compared with scheduled preventive spraying?',
      context: 'The model focuses on a triple-rice system in Dong Thap. The baseline sprays preventively on a calendar. The adaptive option requires weekly field scouting and sprays only when pest density exceeds the economic damage threshold.',
      approach: 'Both strategies use OM18, manual broadcast seeding, continuous flooding and the same crop calendar, fertilizer rates, pesticide and dose per spray.',
      design: 'The model spans 2028–2045, with 17 full triple-cropping years (2029–2045). Two strategies × 20 paired replications give 40 runs and 2,040 crop seasons.',
      comparisons: ['Preventive spraying every 15 days versus integrated pest management (IPM) with season-specific thresholds.', 'The model tracks spray frequency, active ingredient use, ecotoxicity, labor, yield and net income.'],
      locations: '992 field clusters behind high dykes in Dong Thap.',
      results: ['IPM cuts annual sprays from 20.60 to 15.93 (22.66%) and annual active ingredient use from 7.21 to 5.58 kg/ha.', 'Spray frequency falls by 48.5% in Winter–Spring, 7.3% in Summer–Autumn and 11.5% in Autumn–Winter.', 'Annual grain yield barely changes (16.39 versus 16.35 t/ha). Annual costs fall by USD 66.95/ha and annual net income rises by USD 57.40/ha (4.51%).'],
      considerations: ['Scouting takes an extra 6 hours/ha each season. In Winter–Spring, fewer sprays save a net 2.46 hours/ha after accounting for scouting.', 'Even with IPM, annual sprays rise from an average of 14.90 in 2029–2036 to 16.84 in 2037–2045.'],
    },
  },
  'scenario-3': {
    vi: {
      question: 'Khi độ mặn kéo dài vượt ngưỡng, chuyển từ lúa hai vụ sang luân canh lúa–tôm ảnh hưởng thế nào đến thu nhập, sử dụng đầu vào và môi trường?',
      context: 'Phương án cơ sở duy trì hai vụ lúa. Khi độ mặn ở kênh cấp hai vượt 4 g/L trong hơn 10 ngày liên tiếp, phương án thích ứng chuyển thửa ruộng sang nuôi tôm sú nước lợ vào mùa khô và trồng lúa vào mùa mưa.',
      approach: 'Hai phương án bắt đầu với hai vụ lúa OM5451. Trong mô hình, ruộng đã chuyển sang lúa–tôm sẽ duy trì luân canh đến hết kỳ mô phỏng. Lúa mùa mưa không dùng thuốc bảo vệ thực vật và giảm 40% lượng đạm.',
      design: 'Mô phỏng giai đoạn 2028–2045 tại An Giang và Vĩnh Long, dưới khí hậu cơ sở và cú sốc xâm nhập mặn. Hai quy tắc canh tác × hai tỉnh × hai chế độ thủy khí hậu × 20 lần lặp tạo thành 160 cấu hình và 5.760 vụ mùa được mô phỏng.',
      comparisons: ['Duy trì lúa hai vụ hoặc chuyển sang lúa–tôm theo ngưỡng mặn.', 'So sánh diện tích chuyển đổi, thu nhập, lượng thuốc, phát thải khí nhà kính và chênh lệch thu nhập dưới điều kiện cơ sở và khi xâm nhập mặn tăng mạnh.'],
      locations: 'An Giang (2.768 cụm ruộng) và Vĩnh Long (567 cụm ruộng).',
      results: ['Đến năm 2045, tỷ lệ diện tích lúa–tôm ở An Giang đạt 36,3% trong điều kiện cơ sở và 47,6% khi xâm nhập mặn tăng mạnh. Tại Vĩnh Long, tỷ lệ tương ứng là 88,6% và 96,1%.', 'So với duy trì lúa hai vụ, thu nhập ròng bình quân tăng lần lượt 142,9 và 255,1 USD/ha/năm ở An Giang, 298,3 và 591,3 USD/ha/năm ở Vĩnh Long theo hai điều kiện trên.', 'Lượng hoạt chất thuốc bảo vệ thực vật giảm 24,2–30,0% ở An Giang và 62,0–71,3% ở Vĩnh Long. Tổng phát thải khí nhà kính giảm tương ứng 9,5–11,3% và 30,3–33,2%.'],
      considerations: ['Ở An Giang, lợi ích tập trung ở vùng chuyển đổi khiến chênh lệch thu nhập tăng.', 'Khi xâm nhập mặn tăng mạnh ở Vĩnh Long, việc mở cống lấy nước lợ cho tôm làm 32 cụm ruộng còn trồng lúa thiệt hại 170 USD/ha/năm. Các hộ dùng chung kênh cần phối hợp điều tiết nước.'],
    },
    en: {
      question: 'When salinity stays above a threshold, how does switching from two-season rice to rice–shrimp rotation affect income, input use and the environment?',
      context: 'The baseline continues two rice seasons. Under the adaptive option, a plot switches to brackish tiger shrimp in the dry season when salinity in a secondary canal exceeds 4 g/L for more than 10 consecutive days, then grows rice in the wet season with lower inputs.',
      approach: 'Both options start with two OM5451 rice crops. Converted plots stay in rotation for the rest of the simulation. Wet-season rice on these plots uses no pesticides and 40% less nitrogen.',
      design: 'The model covers 2028–2045 in An Giang and Vinh Long under baseline climate and saline shock. Two farming rules × two provinces × two hydro-climate regimes × 20 replications produce 160 configurations and 5,760 simulated crop seasons.',
      comparisons: ['Continuous double rice versus salinity-triggered rice–shrimp rotation.', 'The model compares converted area, income, pesticide use, greenhouse gas emissions and income inequality under baseline conditions and a salinity shock.'],
      locations: 'An Giang (2,768 field clusters) and Vinh Long (567 field clusters).',
      results: ['By 2045, rice–shrimp covers 36.3% of the area in An Giang under baseline conditions and 47.6% under the salinity shock. The corresponding shares in Vinh Long are 88.6% and 96.1%.', 'Compared with continuous double rice, annual net income rises by USD 142.9/ha at baseline and USD 255.1/ha under the shock in An Giang. The corresponding gains in Vinh Long are USD 298.3 and 591.3/ha/year.', 'Pesticide active ingredient use falls by 24.2–30.0% in An Giang and 62.0–71.3% in Vinh Long. Total greenhouse gas emissions fall by 9.5–11.3% and 30.3–33.2%, respectively.'],
      considerations: ['In An Giang, gains concentrate in converted areas, widening income gaps.', 'Under the Vinh Long salinity shock, opening sluices for shrimp ponds costs the 32 remaining rice clusters USD 170/ha/year. Farms sharing canals need to coordinate water management.'],
    },
  },
  'scenario-4': {
    vi: {
      question: 'Kênh tiêu thụ và hợp đồng với hợp tác xã có thể giúp hộ trồng lúa ứng phó thế nào khi chi phí đầu vào tăng?',
      context: 'Khi thu hoạch, nông hộ bán lúa cho thương lái theo giá thị trường hoặc bán qua hợp tác xã theo hợp đồng bao tiêu. Hợp đồng bảo đảm giá sàn điều chỉnh theo lạm phát.',
      approach: 'Hai nhóm cùng trồng hai vụ lúa OM18 với kỹ thuật và lượng đầu vào như nhau. Mô hình loại trừ khoản thưởng chất lượng và thu nhập bổ sung từ cây lâu năm để tách tác động của hợp đồng.',
      design: 'Mô hình chạy từ 2028 đến 2045, với 17 năm đủ hai vụ (2029–2045). Hai kênh bán × 2 điều kiện thị trường × 3 tỉnh × 20 lần lặp ghép cặp cho 240 lượt mô phỏng và 8.160 vụ.',
      comparisons: ['Bán cho thương lái so với hợp đồng bao tiêu qua hợp tác xã.', 'Thị trường cơ sở so với trường hợp giá phân bón hóa học và nhiên liệu bơm tưới tăng 30%.', 'Theo dõi thu nhập ròng, biến động thu nhập qua các năm và nguy cơ mất khả năng thanh toán.'],
      locations: 'An Giang, Đồng Tháp và Vĩnh Long.',
      results: ['Khi giá phân bón và nhiên liệu tăng 30%, tổng chi phí sản xuất tăng 24,8% (459–460 USD/ha/năm).', 'So với bán cho thương lái, hợp đồng giúp tăng thu nhập ròng 188,0–192,7 USD/ha/năm, tương đương 20,1–21,3% trong điều kiện cơ sở và 38,5–44,2% khi giá đầu vào tăng.', 'Khi giá đầu vào tăng, hợp đồng làm giảm nguy cơ mất khả năng thanh toán từ 10,33% xuống 2,87% ở Đồng Tháp, từ 14,77% xuống 6,22% ở An Giang và từ 13,29% xuống 6,36% ở Vĩnh Long.'],
      considerations: ['Khoản thu nhập tăng thêm chỉ bù được khoảng 41,5% phần chi phí tăng. Hộ mất mùa vẫn có thể gặp khó khăn trong thanh toán.', 'Trong mô hình, đổi kênh bán không làm thay đổi năng suất, lượng thuốc hay phát thải khí nhà kính.'],
    },
    en: {
      question: 'How might sales channels and cooperative contracts help rice farmers respond to rising input costs?',
      context: 'At harvest, farmers sell rice to middlemen at spot prices or through a cooperative that guarantees a floor price indexed to inflation.',
      approach: 'Both groups grow two OM18 rice crops with identical practices and inputs. The model excludes quality premiums and extra income from perennial crops to isolate the effect of the contract.',
      design: 'The model spans 2028–2045, with 17 full two-season years (2029–2045). Two sales channels × 2 market conditions × 3 provinces × 20 paired replications give 240 runs and 8,160 crop seasons.',
      comparisons: ['Spot sales to middlemen versus cooperative purchase contracts.', 'Standard market conditions versus a 30% rise in synthetic fertilizer and irrigation fuel prices.', 'The model tracks net income, year-to-year income volatility and insolvency risk.'],
      locations: 'An Giang, Dong Thap and Vinh Long.',
      results: ['A 30% rise in fertilizer and fuel prices raises total production costs by 24.8% (USD 459–460/ha/year).', 'Compared with spot sales, contracts raise annual net income by USD 188.0–192.7/ha. Gains range from 20.1–21.3% under standard conditions to 38.5–44.2% under the input price shock.', 'Under the shock, contracts cut insolvency risk from 10.33% to 2.87% in Dong Thap, 14.77% to 6.22% in An Giang and 13.29% to 6.36% in Vinh Long.'],
      considerations: ['The additional income offsets about 41.5% of the cost increase. Crop losses can still leave households unable to pay their bills.', 'Changing sales channels leaves yield, pesticide use and greenhouse gas emissions unchanged in the model.'],
    },
  },
}
