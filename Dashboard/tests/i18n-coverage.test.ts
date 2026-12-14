import { describe, expect, it } from 'vitest'
import { categoryLabels, scenarioMetricLabel, translations } from '../src/i18n'
import type { Language } from '../src/i18n'
import { CATEGORIES } from '../src/features/glossary/glossaryData'
import type { CategoryFilter } from '../src/features/glossary/glossaryData'
import { mapText } from '../src/features/map/mapText'
import { scenarioMetrics } from '../src/shared/scenarioTypes'

const dictionaries: Record<string, { vi: Record<string, string>; en: Record<string, string> }> = {
  common: translations, map: mapText,
}
describe('bilingual translation coverage', () => {
  it.each(Object.entries(dictionaries))('%s has matching nonempty English and Vietnamese keys', (_, dictionary) => {
    const viKeys = Object.keys(dictionary.vi).sort()
    const enKeys = Object.keys(dictionary.en).sort()
    expect(enKeys).toEqual(viKeys)
    for (const key of viKeys) {
      expect(dictionary.vi[key].trim(), `vi.${key}`).not.toBe('')
      expect(dictionary.en[key].trim(), `en.${key}`).not.toBe('')
    }
  })

  it('maps every glossary category to a display label in both languages', () => {
    const categories = ['Tất cả', ...CATEGORIES] as CategoryFilter[]
    for (const language of ['vi', 'en'] satisfies Language[]) {
      expect(Object.keys(categoryLabels[language]).sort()).toEqual([...categories].sort())
      for (const category of categories) expect(categoryLabels[language][category].trim()).not.toBe('')
    }
  })

  it('maps every scenario metric to localized display labels', () => {
    const metrics = scenarioMetrics.map(({ id }) => id)
    for (const language of ['vi', 'en'] satisfies Language[]) {
      for (const metric of metrics) {
        expect(scenarioMetricLabel(language, metric).trim()).not.toBe('')
        expect(scenarioMetricLabel(language, metric)).not.toBe(metric)
      }
    }
  })
})
