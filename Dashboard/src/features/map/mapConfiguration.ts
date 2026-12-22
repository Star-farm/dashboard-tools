import type { Language } from '../../i18n'
import type { ModelSeasonsScenario } from './modelSeasonsMapData'
import { modelSeasonsMapText } from './modelSeasonsMapText'
import { scenario1FacetsForVariant } from './scenario1ConfigurationFacets'
import { scenario1DataText } from './scenario1DataText'
import { scenario2DataText } from './scenario2DataText'
import { scenario3Systems, scenario3Weather } from './scenario3Configuration'
import { scenario3DataText } from './scenario3DataText'
import { scenario4InputLevels, scenario4Markets } from './scenario4Configuration'
import { scenario4DataText } from './scenario4DataText'

interface Configuration {
  variantId: string
  group: string
  groupLabel: string
  condition: string
  conditionLabel: string
}

function optionsFor(scenario: ModelSeasonsScenario, language: Language, ids: string[]) {
  const copy = modelSeasonsMapText.copy(language)
  if (scenario === 'scenario-1') {
    const t = scenario1DataText(language)
    const options = ids.map((variantId) => {
      const { groupId, weatherId } = scenario1FacetsForVariant(variantId)
      return {
        variantId,
        group: groupId,
        groupLabel: groupId === 'bau' ? t.bauScenarioGroup : groupId === 'calendarShift' ? t.calendarShiftScenarioGroup : modelSeasonsMapText.variant(groupId, language),
        condition: weatherId,
        conditionLabel: weatherId === 'baseline' ? t.baselineWeatherCondition : weatherId === 'elNino2027' ? t.elNinoWeatherCondition : t.otherWeatherCondition,
      }
    })
    return { groupTitle: copy.scenario, conditionTitle: copy.weatherCondition, options }
  }
  if (scenario === 'scenario-2') {
    const t = scenario2DataText(language)
    const options = [
      { variantId: 'BAU_Preventive-Baseline_Weather-Standard', group: 'preventive', groupLabel: t.bauScenarioGroup },
      { variantId: 'BAU_Adaptive-Baseline_Weather-Standard', group: 'adaptive', groupLabel: t.adaptationScenarioGroup },
    ].map((item) => ({ ...item, condition: 'baseline', conditionLabel: t.baselineWeatherCondition }))
    return { groupTitle: language === 'vi' ? 'Biện pháp phòng trừ' : 'Crop protection strategy', conditionTitle: t.weatherConditionHeader, options }
  }
  if (scenario === 'scenario-3') {
    const t = scenario3DataText(language)
    const options = scenario3Systems.flatMap((system) => scenario3Weather.map((weather) => ({
      variantId: system.variants[weather],
      group: system.id,
      groupLabel: t.systemLabel(system.id),
      condition: weather,
      conditionLabel: t.weatherLabel(weather),
    })))
    return { groupTitle: t.system, conditionTitle: t.weather, options }
  }
  const t = scenario4DataText(language)
  const options = scenario4Markets.flatMap((market) => scenario4InputLevels.map((level) => ({
    variantId: market.variants[level],
    group: market.id,
    groupLabel: t.marketLabel(market.id),
    condition: level,
    conditionLabel: t.inputLabel(level),
  })))
  return { groupTitle: t.market, conditionTitle: t.inputLevel, options }
}

export function mapConfiguration(scenario: ModelSeasonsScenario, language: Language, ids: string[], selectedId: string) {
  const { groupTitle, conditionTitle, options } = optionsFor(scenario, language, ids)
  const available: Configuration[] = options.filter(({ variantId }) => ids.includes(variantId))
  const initial = scenario === 'scenario-1' ? available.find((item) => item.group === 'bau' && item.condition === 'baseline') : undefined
  const selected = available.find((item) => item.variantId === selectedId)
    ?? initial ?? available.find((item) => item.variantId === ids[0]) ?? available[0]
  const groups = new Map(available.map((item) => [item.group, item.groupLabel]))
  const conditions = available.filter((item) => item.group === selected?.group)
  function variantForGroup(group: string) {
    const matching = available.filter((item) => item.group === group)
    return (matching.find((item) => item.condition === selected?.condition) ?? matching[0])?.variantId
  }
  return { groupTitle, conditionTitle, groups, conditions, selected, variantForGroup }
}
