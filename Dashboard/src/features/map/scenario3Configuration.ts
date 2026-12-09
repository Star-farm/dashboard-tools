import type { ModelSeasonsProvinceData, ModelSeasonsVariant } from './modelSeasonsMapData'

export type Scenario3SystemId = 'bau' | 'ricePrawnCoconut' | 'riceShrimpPineapple'
export type Scenario3WeatherId = 'baseline' | 'salineShock'

export const scenario3Systems: { id: Scenario3SystemId; variants: Record<Scenario3WeatherId, string> }[] = [
  { id: 'bau', variants: { baseline: 'BAU-2seasons-Baseline_Weather-Standard', salineShock: 'BAU-2seasons-Saline_Intrusion_Shock-Standard' } },
  { id: 'ricePrawnCoconut', variants: { baseline: 'Rice_Prawn_Coconut-Baseline_Weather-Standard', salineShock: 'Rice_Prawn_Coconut-Saline_Intrusion_Shock-Standard' } },
  { id: 'riceShrimpPineapple', variants: { baseline: 'Rice_Shrimp_Pineapple-Baseline_Weather-Standard', salineShock: 'Rice_Shrimp_Pineapple-Saline_Intrusion_Shock-Standard' } },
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
