export type Scenario1WeatherId = 'baseline' | 'elNino2027' | 'other'

export interface Scenario1ConfigurationFacets {
  groupId: string
  weatherId: Scenario1WeatherId
}

const scenario1ConfigurationFacets: Record<string, Scenario1ConfigurationFacets> = {
  'BAU_ElNino_Base-Baseline_Weather-Standard': { groupId: 'bau', weatherId: 'baseline' },
  'BAU_ElNino_Base-El_Nino_2027-Standard': { groupId: 'bau', weatherId: 'elNino2027' },
  'Adapt_ElNino_Shift15d-Baseline_Weather-Standard': { groupId: 'calendarShift', weatherId: 'baseline' },
  'Adapt_ElNino_Shift15d-El_Nino_2027-Standard': { groupId: 'calendarShift', weatherId: 'elNino2027' },
}

export function scenario1FacetsForVariant(variantId: string): Scenario1ConfigurationFacets {
  return scenario1ConfigurationFacets[variantId] ?? { groupId: variantId, weatherId: 'other' }
}
