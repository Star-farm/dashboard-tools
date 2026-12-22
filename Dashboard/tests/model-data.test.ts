import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { mapConfiguration } from '../src/features/map/mapConfiguration'
import type { ModelSeasonsMapManifest, ModelSeasonsProvinceData } from '../src/features/map/modelSeasonsMapData'
import { isBaseLayer, layerIds, layers, layerScale, layerValue } from '../src/features/map/plotLayers'
import { seasonalNumber, seasonalUnit } from '../src/shared/seasonalFormatting'
import { modelIndicators } from '../src/shared/modelSeasonMetrics'
import { compareMetric } from '../src/features/map/scenario1Analysis'

const root = 'public/map-data/'
const manifest: ModelSeasonsMapManifest = JSON.parse(readFileSync(root + 'model-seasons/map-manifest.json', 'utf8'))
const scenarios = ['scenario-1', 'scenario-2', 'scenario-3', 'scenario-4'] as const

describe('published model data', () => {
  it.each([
    ['an-giang', [4, 0, 4, 4]],
    ['dong-thap', [4, 2, 0, 4]],
    ['vinh-long', [4, 0, 4, 4]],
  ] as const)('offers the available setups and layers for %s', (province, counts) => {
    const variants = manifest.provinces[province]
    const data: ModelSeasonsProvinceData = JSON.parse(readFileSync(root + 'model-seasons/' + province + '.json', 'utf8'))
    expect(data.variants.map(v => v.id).sort()).toEqual(variants.map(v => v.id).sort())
    expect(layerIds).toHaveLength(21)
    for (const [index, scenario] of scenarios.entries()) {
      const ids = variants.filter(v => v.scenarioId === scenario).map(v => v.variantId)
      expect(new Set(ids).size).toBe(counts[index])
      for (const id of ids) {
        const config = mapConfiguration(scenario, 'en', ids, id)
        expect(config.selected.variantId).toBe(id)
        if (scenario === 'scenario-2') expect(config.conditions.map(c => c.condition)).toEqual(['baseline'])
      }
    }
    for (const variant of variants) {
      const base = root + variant.plotDataFile
      expect(existsSync(base), base).toBe(true)
      for (const layer of layerIds.filter(id => !isBaseLayer(id))) {
        const file = base.replace(/\.json$/, '.' + layer + '.json')
        expect(existsSync(file), file).toBe(true)
      }
    }
    for (const variant of data.variants) {
      expect(variant.analysisRecords.length).toBeGreaterThan(0)
      for (const { metrics } of variant.analysisRecords) {
        expect(Object.keys(metrics), variant.id).toHaveLength(26)
        expect(Object.keys(metrics)).toEqual(expect.arrayContaining(Object.keys(modelIndicators)))
      }
    }
  })

  it('shows localized index scales and preserves small differences', () => {
    expect(seasonalNumber(12, 'income', 'en')).toBe('12.00')
    expect(compareMetric(12, 0, 'income', 'en', 'USD')).toBe('+12 USD')
    expect(seasonalNumber(12.4, 'income', 'vi')).toBe('12')
    expect(seasonalNumber(12.4, 'yield', 'vi')).toBe('12,40')
    expect(seasonalNumber(12.4, 'income', 'en')).toBe('12.40')
    expect(seasonalUnit('soilHealth', 'vi')).toBe('thang 0,6–1')
    expect(layers.soil_health.units.en).toBe('0.6–1 scale')
    expect(seasonalUnit('waterPollution', 'en')).toBe('0–1 scale')
    expect(layers.pollution_level.units.vi).toBe('thang 0–1')
    expect(seasonalNumber(0.9981, 'soilHealth', 'vi')).toBe('0,9981')
    expect(seasonalNumber(0.06241, 'waterPollution', 'en')).toBe('0.0624')
    expect(seasonalUnit('n2o', 'en')).toBe('kg CO₂e/ha')
    expect(seasonalUnit('totalGhg', 'vi')).toBe('kg CO₂e/ha')
  })

  it('distinguishes category zero, numeric zero and missing observations', () => {
    expect(layerValue('cropping_system', 0, 'vi', ['Pure_Rice'])).toBe('Chuyên lúa')
    expect(layerValue('pesticide_type', 0, 'en', ['None'])).toBe('None')
    expect(layerValue('pollution_level', 0, 'vi')).toBe('0')
    expect(layerValue('pollution_level', null, 'vi')).toBe('Không có dữ liệu')
  })

  it('rounds emission legend bounds to multiples of 500 and ignores missing values', () => {
    const records = [{ year: 2029, season: 0, values: [7079, null, 9321] }]
    expect(layerScale('total_ghg_co2e_ha', { records }, 0).breaks).toEqual([7000, 7500, 8000, 8500, 9000, 9500])
  })
})
