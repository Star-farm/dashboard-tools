import type { ModelSeasonsProvince, ModelSeasonsProvinceData, ModelSeasonsVariant } from './modelSeasonsMapData'

export type Scenario4MarketId = 'middlemen' | 'cooperative' | 'combined'
export type Scenario4InputLevel = 'standard' | 'inputShock'

export const scenario4Provinces: ModelSeasonsProvince[] = ['dong-thap', 'vinh-long']
export const scenario4InputLevels: Scenario4InputLevel[] = ['standard', 'inputShock']

export const scenario4Markets: { id: Scenario4MarketId; variants: Record<Scenario4InputLevel, string> }[] = [
  {
    id: 'middlemen',
    variants: {
      standard: 'Spot_Market_Middlemen-Baseline_Weather-Standard',
      inputShock: 'Spot_Market_Middlemen-Baseline_Weather-Input_Shock_Plus30pct',
    },
  },
  {
    id: 'cooperative',
    variants: {
      standard: 'Formal_Cooperative_Contract-Baseline_Weather-Standard',
      inputShock: 'Formal_Cooperative_Contract-Baseline_Weather-Input_Shock_Plus30pct',
    },
  },
  {
    id: 'combined',
    variants: {
      standard: 'Spot_Market_Middlemen,Formal_Cooperative_Contract-Baseline_Weather-Standard',
      inputShock: 'Spot_Market_Middlemen,Formal_Cooperative_Contract-Baseline_Weather-Input_Shock_Plus30pct',
    },
  },
]

export function scenario4Variants(data: ModelSeasonsProvinceData | undefined): ModelSeasonsVariant[] {
  return data?.variants.filter((variant) => variant.scenarioId === 'scenario-4') ?? []
}

export function scenario4Variant(variants: ModelSeasonsVariant[], market: Scenario4MarketId, inputLevel: Scenario4InputLevel) {
  const config = scenario4Markets.find((item) => item.id === market)
  return variants.find((variant) => variant.variantId === config?.variants[inputLevel])
}
