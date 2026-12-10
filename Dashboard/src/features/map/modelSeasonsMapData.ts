import type { MapMetric } from './mapTypes'
import type { ScenarioMetric } from '../../shared/scenarioTypes'

export type ModelSeasonsProvince = 'an-giang' | 'dong-thap' | 'vinh-long'
export type ModelSeasonsScenario = 'scenario-1' | 'scenario-2' | 'scenario-3' | 'scenario-4'

export interface ModelSeasonsMeasure {
  value: number | null
  count: number
}

export interface ModelSeasonsRecord {
  year: number
  season: number
  yield: ModelSeasonsMeasure
  income: ModelSeasonsMeasure
}

export type ModelSeasonsAnalysisMetric = ScenarioMetric | 'awd'
export interface ModelSeasonsAnalysisMeasure { value: number | null; count: number }
export interface ModelSeasonsAnalysisRecord {
  year: number
  season: number
  metrics: Record<ModelSeasonsAnalysisMetric, ModelSeasonsAnalysisMeasure>
}

export interface ModelSeasonsVariant {
  id: string
  scenarioId: string
  variantId: string
  source: string
  plotDataFile: string
  plotCount: number
  simulationCount: number
  yearStart: number
  yearEnd: number
  maxHarvests: number
  records: ModelSeasonsRecord[]
  analysisRecords: ModelSeasonsAnalysisRecord[]
}

export interface ModelSeasonsProvinceData {
  version: 1
  province: ModelSeasonsProvince
  aggregation: 'unweighted-plot-observation-mean'
  variants: ModelSeasonsVariant[]
}

export type ModelSeasonsMapVariant = Pick<ModelSeasonsVariant,
  'id' | 'scenarioId' | 'variantId' | 'plotDataFile' | 'yearStart' | 'yearEnd' | 'maxHarvests' | 'records'
>

export interface ModelSeasonsMapManifest {
  version: 1
  provinces: Record<ModelSeasonsProvince, ModelSeasonsMapVariant[]>
}

export interface ModelSeasonsPlotRecord {
  year: number
  season: number
  plotValues: Record<MapMetric, (number | null)[]>
}

export interface ModelSeasonsPlotData {
  version: 1
  province: ModelSeasonsProvince
  variantId: string
  plotCount: number
  records: ModelSeasonsPlotRecord[]
}

export const modelSeasonsProvinceInfo: Record<ModelSeasonsProvince, { code: string; file: string }> = {
  'an-giang': { code: '91', file: 'model-seasons/an-giang.json' },
  'dong-thap': { code: '82', file: 'model-seasons/dong-thap.json' },
  'vinh-long': { code: '86', file: 'model-seasons/vinh-long.json' },
}

export function provinceMeasure(variant: Pick<ModelSeasonsVariant, 'records'>, year: number, season: number, metric: MapMetric): ModelSeasonsMeasure {
  return variant.records.find((record) => record.year === year && record.season === season)?.[metric] ?? { value: null, count: 0 }
}

export function plotValueBreaks(data: ModelSeasonsPlotData | undefined, metric: MapMetric): number[] {
  const values: number[] = (data?.records ?? [])
    .filter((record) => record.season > 0)
    .flatMap((record) => record.plotValues[metric])
    .filter((value): value is number => value !== null && Number.isFinite(value))
    .sort((a, b) => a - b)
  if (!values.length) return []
  return [0, 0.2, 0.4, 0.6, 0.8, 1].map((quantile) => values[Math.min(values.length - 1, Math.floor(quantile * (values.length - 1)))])
}
