import type { ModelSeasonsProvinceData, ModelSeasonsVariant } from './modelSeasonsMapData'

export type Scenario3SystemId = 'adaptiveThresholdRice2S' | 'continuousRice2S'
export type Scenario3WeatherId = 'baseline' | 'salineShock'

export const scenario3Systems: { id: Scenario3SystemId; variants: Record<Scenario3WeatherId, string> }[] = [
  { id: 'adaptiveThresholdRice2S', variants: { baseline: 'Adaptive_Threshold_Rice_2S-Baseline_Weather-Standard', salineShock: 'Adaptive_Threshold_Rice_2S-Saline_Intrusion_Shock-Standard' } },
  { id: 'continuousRice2S', variants: { baseline: 'Continuous_Rice_2S-Baseline_Weather-Standard', salineShock: 'Continuous_Rice_2S-Saline_Intrusion_Shock-Standard' } },
]

export const scenario3Weather: Scenario3WeatherId[] = ['baseline', 'salineShock']
export const scenario3Provinces = ['an-giang', 'vinh-long'] as const

export function scenario3Variants(data: ModelSeasonsProvinceData | undefined): ModelSeasonsVariant[] {
  return data?.variants.filter((variant) => variant.scenarioId === 'scenario-3') ?? []
}

export function scenario3Variant(variants: ModelSeasonsVariant[], system: Scenario3SystemId, weather: Scenario3WeatherId) {
  const config = scenario3Systems.find((item) => item.id === system)
  return variants.find((variant) => variant.variantId === config?.variants[weather])
}
