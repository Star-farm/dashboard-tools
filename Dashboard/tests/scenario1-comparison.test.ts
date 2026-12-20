import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import type { ModelSeasonsProvinceData } from '../src/features/map/modelSeasonsMapData'
import { analysisMeanByVariant, analysisSeasons, analysisYears } from '../src/features/map/scenario1Analysis'
import { scenario1FacetsForVariant } from '../src/features/map/scenario1ConfigurationFacets'

describe('Scenario 1 comparison data', () => {
  it.each(['an-giang', 'dong-thap', 'vinh-long'])('pairs both farming options under each weather condition in %s', (province) => {
    const data: ModelSeasonsProvinceData = JSON.parse(readFileSync('public/map-data/model-seasons/' + province + '.json', 'utf8'))
    const variants = data.variants.filter(variant => variant.scenarioId === 'scenario-1')
    for (const weather of ['baseline', 'elNino2027']) {
      const pair = variants.filter(variant => scenario1FacetsForVariant(variant.variantId).weatherId === weather)
      expect(pair.map(variant => scenario1FacetsForVariant(variant.variantId).groupId).sort()).toEqual(['bau', 'calendarShift'])
      const years = analysisYears([pair[0]])
      expect(years.length).toBeGreaterThan(0)
      expect(analysisYears([pair[1]])).toEqual(years)
      for (const year of years) {
        const seasons = analysisSeasons([pair[0]], year)
        expect(seasons.length).toBeGreaterThan(0)
        expect(analysisSeasons([pair[1]], year)).toEqual(seasons)
      }
      for (const variant of pair) {
        const annual = variant.analysisRecords.find(record => record.year === years[0] && record.season === 0)!
        const income = annual.metrics.income.value!
        const cost = annual.metrics.cost.value!
        expect(analysisMeanByVariant(variant, 'income', 'annual', years[0])).toBeCloseTo(income)
        expect(analysisMeanByVariant(variant, 'roi', 'annual', years[0])).toBeCloseTo(income / cost * 100)
      }
    }
  })
})
