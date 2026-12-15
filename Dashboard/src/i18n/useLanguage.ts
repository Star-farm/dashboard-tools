import { useEffect, useState } from 'react'
import { getInitialLanguage, LANGUAGE_STORAGE_KEY, translations } from './index'
import type { Language } from './index'
import type { Page } from '../app/usePageNavigation'
import { modelSeasonsMapText } from '../features/map/modelSeasonsMapText'
import { scenario1DataText } from '../features/map/scenario1DataText'
import { scenario2DataText } from '../features/map/scenario2DataText'
import { scenario3DataText } from '../features/map/scenario3DataText'
import { scenario4DataText } from '../features/map/scenario4DataText'
import { scenarioDescriptions } from '../features/scenarios/scenarioDescriptions'

export function useLanguage(page: Page = 'glossary') {
  const [language, setLanguage] = useState(getInitialLanguage)
  const t = translations[language]
  useEffect(() => {
    document.documentElement.lang = language === 'en' ? 'en-US' : 'vi'
    const modelScenarioPages = { modelScenario1Map: 'scenario-1', modelScenario2Map: 'scenario-2', modelScenario3Map: 'scenario-3', modelScenario4Map: 'scenario-4' } as const
    if (page === 'modelScenario1Map' || page === 'modelScenario2Map' || page === 'modelScenario3Map' || page === 'modelScenario4Map') {
      const modelScenario = modelScenarioPages[page]
      document.title = `${modelSeasonsMapText.scenario(modelScenario, language)}`
      document.querySelector('meta[name="description"]')?.setAttribute('content', modelSeasonsMapText.scenarioDescription(modelScenario, language))
      return
    }
    const titles: Record<Page, string> = {
      scenario1Data: `${t.navScenario1Data}`, scenario1Information: `${scenario1DataText(language).informationTitle}`, scenario1Comparison: `${scenario1DataText(language).comparisonTitle}`,
      scenario2Data: `${t.navScenario2Data}`, scenario2Information: `${scenario2DataText(language).informationTitle}`, scenario2Comparison: `${scenario2DataText(language).comparisonTitle}`,
      scenario3Data: `${t.navScenario3Data}`, scenario3Information: `${scenario3DataText(language).informationTitle}`, scenario3Comparison: `${scenario3DataText(language).comparisonTitle}`,
      scenario4Data: `${t.navScenario4Data}`, scenario4Information: `${scenario4DataText(language).informationTitle}`, scenario4Comparison: `${scenario4DataText(language).comparisonTitle}`,
      scenario1Description: `${modelSeasonsMapText.scenario('scenario-1', language)} · ${language === 'vi' ? 'Mô tả kịch bản' : 'Scenario description'}`,
      scenario2Description: `${modelSeasonsMapText.scenario('scenario-2', language)} · ${language === 'vi' ? 'Mô tả kịch bản' : 'Scenario description'}`,
      scenario3Description: `${modelSeasonsMapText.scenario('scenario-3', language)} · ${language === 'vi' ? 'Mô tả kịch bản' : 'Scenario description'}`,
      scenario4Description: `${modelSeasonsMapText.scenario('scenario-4', language)} · ${language === 'vi' ? 'Mô tả kịch bản' : 'Scenario description'}`,
      home: t.homePageTitle,
      provinceKpis: language === 'vi' ? 'Chi tiết theo tỉnh' : 'Province details',
      glossary: t.pageTitle, notFound: '404 Not Found',
      modelScenario1Map: '', modelScenario2Map: '', modelScenario3Map: '', modelScenario4Map: '',
    }
    const descriptions: Record<Page, string> = {
      scenario1Data: scenario1DataText(language).description, scenario1Information: scenario1DataText(language).description, scenario1Comparison: scenario1DataText(language).description,
      scenario2Data: scenario2DataText(language).description, scenario2Information: scenario2DataText(language).description, scenario2Comparison: scenario2DataText(language).description,
      scenario3Data: scenario3DataText(language).description, scenario3Information: scenario3DataText(language).description, scenario3Comparison: scenario3DataText(language).description,
      scenario4Data: scenario4DataText(language).description, scenario4Information: scenario4DataText(language).description, scenario4Comparison: scenario4DataText(language).description,
      scenario1Description: scenarioDescriptions['scenario-1'][language].question,
      scenario2Description: scenarioDescriptions['scenario-2'][language].question,
      scenario3Description: scenarioDescriptions['scenario-3'][language].question,
      scenario4Description: scenarioDescriptions['scenario-4'][language].question,
      home: t.homePageDescription,
      provinceKpis: language === 'vi' ? 'Xem các chỉ số kinh tế, tài nguyên và môi trường theo tỉnh, kịch bản và cấu hình mô phỏng.' : 'View economic, resource and environment indicators by province, scenario and simulation setup.',
      glossary: t.pageDescription, notFound: t.notFoundDescription,
      modelScenario1Map: '', modelScenario2Map: '', modelScenario3Map: '', modelScenario4Map: '',
    }
    document.title = titles[page]
    document.querySelector('meta[name="description"]')?.setAttribute('content', descriptions[page])
  }, [language, t, page])
  function changeLanguage(next: Language) {
    setLanguage(next)
    try { window.localStorage.setItem(LANGUAGE_STORAGE_KEY, next) } catch { return }
  }
  return { language, changeLanguage, t }
}
