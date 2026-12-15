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
      design: 'Giai đoạn 2028–2045; 3 tỉnh; 2 lịch gieo sạ × 2 chế độ khí hậu × 3 tỉnh × 20 lần lặp ghép cặp, tương ứng 240 cấu hình và 8.160 vụ mùa được mô phỏng.',
      comparisons: ['Lịch cơ sở ngày thứ 320 so với lịch gieo sớm ngày thứ 305 (sớm hơn 15 ngày).', 'Khí hậu cơ sở so với điều kiện El Niño 2027.', 'Các chỉ số theo dõi gồm năng suất, thu nhập ròng, nước bơm tưới, phát thải từ bơm và mức độ bất dục do nắng nóng lúc trổ.'],
      locations: 'Đồng Tháp, An Giang và Vĩnh Long.',
      results: ['Trên trung bình năm, gieo sớm làm tăng thu nhập khoảng 33,6–43,1 USD/ha, giảm lượng nước bơm khoảng 129,8–132,8 mm/ha (xấp xỉ 16–18%) và giảm phát thải từ bơm khoảng 58,4–59,8 kg CO₂e/ha.', 'Trong các năm El Niño, năng suất cao hơn khoảng 0,32–0,61 tấn/ha, tương đương 15,1–20% so với lịch cơ sở. Tỷ lệ bất dục do nắng nóng giảm khoảng 18,9–19,8 điểm phần trăm.', 'Lợi ích khác nhau theo tỉnh và mức độ cú sốc; các con số tổng hợp không có nghĩa là mọi thửa ruộng đều đạt cùng mức cải thiện.'],
      considerations: ['Điều chỉnh lịch gieo sạ giúp né một phần rủi ro nhưng không loại bỏ cú sốc nghiêm trọng. Trong cấu hình El Niño nặng, bất dục vẫn khoảng 29,6–32,9%; Vĩnh Long có khoảng 23,7 ngày chịu áp lực mặn.', 'Kết quả phụ thuộc vào lịch thời vụ, chế độ khí hậu và các thực hành được cố định trong mô hình. Đây là so sánh mô phỏng, không phải cam kết về năng suất hay lượng nước tiết kiệm tại từng hộ.'],
    },
    en: {
      question: 'Can moving Winter–Spring sowing 15 days earlier reduce El Niño losses while saving water and maintaining farm performance?',
      context: 'The model uses day 320 of the year as the baseline sowing date and compares it with day 305. OM18 rice, manual broadcast seeding, continuous flooding, fertilizer rates and the Summer–Autumn calendar stay fixed so the comparison isolates sowing date.',
      approach: 'Each location is simulated under baseline climate and a 2027 El Niño shock. Winter–Spring sowing shifts while other farming practices remain constant. This isolates the effect of avoiding periods of heat and water shortage from changes in variety or technique.',
      design: 'The model covers 2028–2045 and three provinces: 2 sowing calendars × 2 climate regimes × 3 provinces × 20 paired replications, for 240 configurations and 8,160 simulated crop seasons.',
      comparisons: ['Baseline day-320 sowing versus day-305 sowing, 15 days earlier.', 'Baseline climate versus the 2027 El Niño condition.', 'Tracked measures include yield, net income, pumped irrigation water, pumping emissions and heat-induced sterility around flowering.'],
      locations: 'Dong Thap, An Giang and Vinh Long.',
      results: ['On an annual average, earlier sowing raises income by about USD 33.6–43.1/ha, reduces pumped water by 129.8–132.8 mm/ha (about 16–18%) and lowers pumping emissions by 58.4–59.8 kg CO₂e/ha.', 'In El Niño years, yield is about 0.32–0.61 t/ha higher, or 15.1–20% above the baseline calendar. Heat-induced sterility falls by about 18.9–19.8 percentage points.', 'Benefits vary by province and shock severity; these averages do not mean every plot receives the same improvement.'],
      considerations: ['A calendar shift avoids part of the risk but does not remove severe shocks. Under the severe El Niño configuration, sterility remains around 29.6–32.9%; Vinh Long experiences about 23.7 salinity-stress days.', 'Results depend on the modeled calendar, climate regime and fixed farming practices. This is a simulation comparison, not a guarantee of yield or water savings for an individual farm.'],
    },
  },
  'scenario-2': {
    vi: {
      question: 'Quản lý sâu bệnh theo ngưỡng có thể giảm số lần phun thuốc mà vẫn duy trì năng suất so với phun phòng theo lịch không?',
      context: 'Mô hình tập trung vào hệ thống lúa ba vụ tại Đồng Tháp. Phương án cơ sở phun thuốc phòng ngừa theo lịch. Phương án thích ứng yêu cầu thăm đồng hằng tuần và chỉ phun khi mật độ sâu bệnh vượt ngưỡng gây hại kinh tế.',
      approach: 'Hai phương án giữ nguyên giống OM18, tưới ngập liên tục, gieo sạ thủ công, mức phân bón và lịch mùa vụ (ngày thứ 320, 95 và 215 trong năm). Khác biệt chính là quy tắc quyết định phun thuốc: theo lịch cố định hay theo kết quả theo dõi và ngưỡng sâu bệnh.',
      design: 'Mô phỏng giai đoạn 2028–2045 tại 992 cụm ruộng ở Đồng Tháp, với 20 lần lặp ghép cặp. Kết quả báo cáo tổng hợp số vụ, lượng thuốc, năng suất, thu nhập và công lao động theo dõi.',
      comparisons: ['Phun phòng theo lịch cố định so với quản lý dịch hại tổng hợp dựa trên ngưỡng.', 'Số lần phun, năng suất theo mùa vụ và cả năm, thu nhập ròng và thời gian thăm đồng.', 'Cả hai phương án cùng chịu điều kiện canh tác nền để hạn chế ảnh hưởng từ những thay đổi khác.'],
      locations: 'Đồng Tháp; cấu hình đại diện gồm 992 cụm ruộng trong hệ thống canh tác lúa ba vụ.',
      results: ['Quản lý theo ngưỡng giảm số lần phun trung bình 19,63%, tương đương khoảng 1,34 lần/ha/vụ hoặc 4,03 lần/ha/năm.', 'Năng suất năm gần như không đổi: khoảng 16,45 so với 16,44 tấn/ha/năm (chênh lệch −0,01%; p = 0,78). Thu nhập ròng trung bình tăng khoảng 55,43 USD/ha/năm, tương đương 4,38%.', 'Mức tăng năng suất Hè Thu khoảng 39,8 kg/ha (0,76%) trong mô phỏng; thay đổi ở các vụ khác không đồng đều. Thăm đồng làm tăng công theo dõi ròng khoảng 2,64 giờ/ha/vụ theo số liệu báo cáo.'],
      considerations: ['Giảm phun không đồng nghĩa mọi vụ đều tăng năng suất; kết quả cả năm cho thấy năng suất gần như giữ nguyên và tác động khác nhau giữa các mùa.', 'Quy tắc thích ứng cần năng lực thăm đồng thường xuyên và nhận biết ngưỡng sâu bệnh. Mô hình giữ nguyên hệ thống lúa liên tục, nên không đánh giá thay đổi luân canh hay các biện pháp quản lý dịch hại dài hạn khác.'],
    },
    en: {
      question: 'Can threshold-based pest management reduce spraying while maintaining yield compared with scheduled preventive spraying?',
      context: 'The model focuses on a triple-rice system in Dong Thap. The baseline sprays preventively on a calendar. The adaptive option requires weekly field scouting and sprays only when pest density exceeds the economic damage threshold.',
      approach: 'Both options keep OM18, continuous flooding, manual broadcast seeding, fertilizer rates and crop dates (days 320, 95 and 215 of the year) unchanged. The main difference is the spray decision rule: fixed schedule or scouting results compared with pest thresholds.',
      design: 'The simulation covers 2028–2045 and 992 field clusters in Dong Thap, with 20 paired replications. Reported outcomes include crop seasons, pesticide applications, yield, income and scouting labor.',
      comparisons: ['Fixed calendar spraying versus threshold-based integrated pest management.', 'Spray frequency, seasonal and annual yield, net income and scouting time.', 'Both options use the same baseline farming conditions to limit the effect of unrelated changes.'],
      locations: 'Dong Thap; the modeled system represents 992 field clusters under triple-rice cultivation.',
      results: ['Threshold-based management reduces average spraying by 19.63%, about 1.34 applications/ha/crop season or 4.03/ha/year.', 'Annual yield is nearly unchanged: about 16.45 versus 16.44 t/ha/year (−0.01%; p = 0.78). Average net income rises by about USD 55.43/ha/year, or 4.38%.', 'Summer–Autumn yield increases by about 39.8 kg/ha (0.76%) in the simulation; other seasonal changes are not uniform. Scouting adds about 2.64 net labor hours/ha/crop season according to the report.'],
      considerations: ['Fewer sprays do not mean every season has higher yield; annual yield is nearly unchanged and seasonal effects vary.', 'The adaptive rule requires regular scouting and the ability to recognize pest thresholds. The model keeps continuous rice cultivation, so it does not evaluate crop rotation or other long-term pest management changes.'],
    },
  },
  'scenario-3': {
    vi: {
      question: 'Khi độ mặn kéo dài vượt ngưỡng, chuyển từ lúa hai vụ sang luân canh lúa–tôm ảnh hưởng thế nào đến thu nhập, sử dụng đầu vào và môi trường?',
      context: 'Phương án cơ sở tiếp tục trồng lúa hai vụ. Theo phương án thích ứng, một thửa ruộng chuyển sang nuôi tôm sú nước lợ vào mùa khô khi độ mặn ở kênh cấp hai vượt 4 g/L hơn 10 ngày liên tiếp; sau đó trồng lúa mùa mưa với đầu vào thấp hơn.',
      approach: 'Hai phương án cùng dùng giống lúa OM5451, gieo sạ khô theo lịch ngày thứ 35 và 210, tưới ngập liên tục khi trồng lúa, cùng mức phân bón và quản lý dịch hại cơ sở. Trên thửa đã chuyển đổi, lúa mùa mưa không dùng thuốc bảo vệ thực vật và giảm 40% lượng đạm.',
      design: 'Mô phỏng giai đoạn 2028–2045 tại An Giang và Vĩnh Long, dưới khí hậu cơ sở và cú sốc xâm nhập mặn. Hai quy tắc canh tác × hai tỉnh × hai chế độ thủy khí hậu × 20 lần lặp tạo thành 160 cấu hình và 5.760 vụ mùa được mô phỏng.',
      comparisons: ['Lúa hai vụ liên tục so với quy tắc chuyển đổi động sang lúa–tôm khi vượt ngưỡng mặn.', 'Khí hậu cơ sở so với điều kiện xâm nhập mặn.', 'Theo dõi diện tích chuyển đổi, thu nhập, lượng thuốc, phân đạm, phát thải metan và phân phối thu nhập.'],
      locations: 'An Giang (2.768 cụm ruộng) và Vĩnh Long (567 cụm ruộng).',
      results: ['Đến năm 2045, tỷ lệ diện tích chuyển đổi đạt 35,9% ở An Giang theo khí hậu cơ sở và 46,7% khi có cú sốc mặn; tại Vĩnh Long lần lượt là 85,3% và 95,9%.', 'Thu nhập tăng thêm hằng năm ước tính ở An Giang khoảng 122 USD/ha trong khí hậu cơ sở và 219 USD/ha khi có cú sốc; ở Vĩnh Long khoảng 187 và 442 USD/ha tương ứng.', 'Luân canh làm giảm lượng thuốc bảo vệ thực vật, phân đạm và phát thải metan trong các cấu hình được mô phỏng. Mức giảm tùy tỉnh và điều kiện thủy khí hậu.'],
      considerations: ['Lợi ích thu nhập đi kèm phân phối lợi ích không đồng đều: chỉ số Gini tăng. Tại Vĩnh Long, các hộ giữ nước ngọt có thể chịu tác động lan truyền mặn, với mức giảm khoảng 140 USD/ha/năm trong một cấu hình.', 'Kết quả phụ thuộc vào ngưỡng mặn, khả năng chuyển đổi và điều kiện thủy lợi. Mô phỏng không bảo đảm mọi hộ có thể nuôi tôm thành công hoặc chuyển đổi cùng thời điểm.'],
    },
    en: {
      question: 'When salinity stays above a threshold, how does switching from two-season rice to rice–shrimp rotation affect income, input use and the environment?',
      context: 'The baseline continues two rice seasons. Under the adaptive option, a plot switches to brackish tiger shrimp in the dry season when salinity in a secondary canal exceeds 4 g/L for more than 10 consecutive days, then grows rice in the wet season with lower inputs.',
      approach: 'Both options use OM5451, dry seeding on days 35 and 210, continuous flooding during rice production, and the same baseline fertilizer and pest management. On converted plots, wet-season rice uses no pesticides and 40% less nitrogen.',
      design: 'The model covers 2028–2045 in An Giang and Vinh Long under baseline climate and saline shock. Two farming rules × two provinces × two hydro-climate regimes × 20 replications produce 160 configurations and 5,760 simulated crop seasons.',
      comparisons: ['Continuous two-season rice versus salinity-triggered conversion to rice–shrimp.', 'Baseline climate versus saline intrusion conditions.', 'Tracked measures include converted area, income, pesticide and nitrogen use, methane emissions and income distribution.'],
      locations: 'An Giang (2,768 field clusters) and Vinh Long (567 field clusters).',
      results: ['By 2045, converted area reaches 35.9% in An Giang under baseline climate and 46.7% under saline shock; in Vinh Long the corresponding shares are 85.3% and 95.9%.', 'Estimated additional annual income is about USD 122/ha under baseline climate and USD 219/ha under saline shock in An Giang; in Vinh Long it is about USD 187 and USD 442/ha, respectively.', 'Rotation reduces pesticide and nitrogen use and methane emissions in the simulated configurations. The amount varies by province and hydro-climate conditions.'],
      considerations: ['Income gains are unevenly distributed: the Gini index rises. In Vinh Long, freshwater-holding farms may experience salinity spillover, with losses of about USD 140/ha/year in one configuration.', 'Results depend on the salinity threshold, ability to convert and water management conditions. The simulation does not guarantee that every farm can successfully raise shrimp or convert at the same time.'],
    },
  },
  'scenario-4': {
    vi: {
      question: 'Kênh tiêu thụ và hợp đồng với hợp tác xã có thể giúp hộ trồng lúa ứng phó thế nào khi chi phí đầu vào tăng?',
      context: 'Kịch bản xem xét lựa chọn bán lúa qua thương lái hoặc tham gia hợp đồng chính thức thông qua hợp tác xã. Mỗi kênh được đặt trong điều kiện đầu vào cơ sở và tình huống chi phí đầu vào tăng 30%.',
      approach: 'So sánh tập trung vào mối liên hệ giữa kênh tiêu thụ, cú sốc chi phí và kết quả sản xuất. Kênh hợp tác xã đại diện cho hình thức hợp đồng chính thức; kênh thương lái đại diện cho giao dịch thị trường qua trung gian. Cần đọc các kết quả theo từng tỉnh và cấu hình đầu vào vì chi phí, năng suất và thu nhập có thể khác nhau theo địa bàn.',
      design: 'Bốn cấu hình kết hợp hai kênh tiêu thụ với hai mức đầu vào. Các chỉ số trên dashboard cho phép đối chiếu năng suất và thu nhập theo tỉnh, cụm ruộng và cấu hình đang chọn. Không gán một tỷ lệ lợi ích cố định cho hợp đồng; kết quả cần được xem trong bảng và bản đồ tương ứng.',
      comparisons: ['Thương lái so với hợp đồng chính thức qua hợp tác xã.', 'Đầu vào cơ sở so với cú sốc tăng 30% chi phí đầu vào.', 'Năng suất và thu nhập theo tỉnh, cụm ruộng và phương án được chọn.'],
      locations: 'An Giang, Đồng Tháp và Vĩnh Long.',
      results: ['Trang mô tả này nêu phạm vi và cách đọc phép so sánh; không khẳng định trước rằng một kênh tiêu thụ luôn tạo thu nhập cao hơn.', 'Để đánh giá mức độ chống chịu, hãy đối chiếu thay đổi thu nhập giữa điều kiện đầu vào cơ sở và cú sốc 30% trong từng kênh, sau đó kiểm tra chênh lệch giữa các tỉnh.', 'Năng suất và thu nhập là các kết quả cần xem riêng: hợp đồng có thể thay đổi giá bán hoặc điều kiện giao dịch mà không nhất thiết làm thay đổi sản lượng.'],
      considerations: ['Cấu hình không nêu điều khoản cụ thể như giá sàn, chia sẻ chi phí hay cam kết sản lượng. Vì vậy không nên diễn giải “hợp đồng hợp tác xã” như một cơ chế bảo hiểm có mức bảo vệ cố định.', 'Kết quả phụ thuộc vào giả định giá bán, chi phí và cách mô hình biểu diễn từng kênh. Bảng và bản đồ thể hiện kết quả của cấu hình đang chọn, không phải dự báo chắc chắn cho một hợp đồng thực tế.'],
    },
    en: {
      question: 'How might sales channels and cooperative contracts help rice farmers respond to rising input costs?',
      context: 'The scenario considers selling rice through middlemen or entering a formal contract through a cooperative. Each channel is evaluated under baseline input costs and a case where input costs rise by 30%.',
      approach: 'The comparison focuses on how sales channel and the cost shock relate to production outcomes. Cooperative sales represent a formal contract channel; middlemen represent intermediary market transactions. Results should be read by province and input configuration because costs, yield and income may vary by location.',
      design: 'Four configurations combine two sales channels with two input-cost levels. Dashboard indicators allow yield and income to be compared by province, field cluster and selected configuration. No fixed contract benefit is assumed here; review the corresponding tables and map for modeled outcomes.',
      comparisons: ['Middlemen sales versus a formal cooperative contract.', 'Baseline inputs versus a 30% input cost shock.', 'Yield and income by province, field cluster and selected option.'],
      locations: 'An Giang, Dong Thap and Vinh Long.',
      results: ['This description defines the scope and how to read the comparison; it does not assume that one sales channel always produces higher income.', 'To assess resilience, compare the income change between baseline input costs and the 30% shock within each channel, then check how the difference varies by province.', 'Yield and income are separate outcomes: a contract can change the sale price or transaction terms without necessarily changing production volume.'],
      considerations: ['The configuration does not specify terms such as a floor price, cost sharing or production commitments. “Cooperative contract” should not be interpreted as insurance with a fixed level of protection.', 'Results depend on the modeled assumptions for prices, costs and each channel. Tables and maps show the selected configuration, not a guaranteed forecast for a real contract.'],
    },
  },
}
