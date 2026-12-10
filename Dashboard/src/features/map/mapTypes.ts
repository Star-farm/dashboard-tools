export type MapMetric = 'yield' | 'income'

export interface MapCurrency {
  sourceCurrency: 'USD'
  displayCurrency: 'VND'
  vndPerUsd: number
  basis: string
  matchedRecords: number
}

export interface PlotShape {
  id: number
  record: number
  areaHa: number
  path: string
  bounds?: [number, number, number, number]
  center: [number, number]
}

export interface PlotGeometry {
  width: number
  height: number
  metersPerUnit: number
  crs: string
  bounds: number[]
  sourceSha256: string
  plots: PlotShape[]
}

export interface AdminBoundaryFeature {
  type: 'Feature'
  properties: { code: string; name: string; nameEn: string; fullName: string; provinceCode: string; provinceName: string; kind: 'ward' | 'province'; center: [number, number] }
  geometry: { type: 'Polygon' | 'MultiPolygon'; coordinates: number[][][][] | number[][][] }
}

export interface AdminBoundaryData {
  type: 'FeatureCollection'
  projection: 'EPSG:32648'
  bounds: [number, number, number, number]
  focusBounds?: [number, number, number, number]
  features: AdminBoundaryFeature[]
}
