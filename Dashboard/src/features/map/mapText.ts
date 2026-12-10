const vi = {
  plotInfo: 'Thông tin thửa đất', closePopup: 'Đóng thông tin thửa đất',
  play: 'Phát theo thời gian', pause: 'Tạm dừng',
  layer: 'Chỉ số', year: 'Năm', yield: 'Năng suất', income: 'Thu nhập ròng',
  yieldUnit: 'tấn/ha', incomeUnit: 'VND/ha', mapLabel: 'Bản đồ các vùng canh tác mô phỏng',
  plot: 'Vùng', area: 'Diện tích', legendTitle: 'Chú giải:',
  basemapCredit: 'Bản đồ nền tĩnh Natural Earth',
  geographicLabels: 'Tên quốc gia lân cận và biển', countryThailand: 'Thái Lan', countryLaos: 'Lào', countryCambodia: 'Campuchia', eastSea: 'Biển Đông',
  zoomIn: 'Phóng to', zoomOut: 'Thu nhỏ', resetView: 'Toàn cảnh', north: 'Bắc', retry: 'Thử lại',
}

const en: Record<keyof typeof vi, string> = {
  plotInfo: 'Plot information', closePopup: 'Close plot information',
  play: 'Play timeline', pause: 'Pause',
  layer: 'Metric', year: 'Year', yield: 'Yield', income: 'Net income',
  yieldUnit: 'ton/ha', incomeUnit: 'USD/ha', mapLabel: 'Map of simulated farming areas',
  plot: 'Area', area: 'Area', legendTitle: 'Legend:',
  basemapCredit: 'Natural Earth static basemap',
  geographicLabels: 'Nearby countries and sea labels', countryThailand: 'Thailand', countryLaos: 'Laos', countryCambodia: 'Cambodia', eastSea: 'South China Sea',
  zoomIn: 'Zoom in', zoomOut: 'Zoom out', resetView: 'Fit map', north: 'North', retry: 'Try again',
}

export const mapText = { vi, en }
