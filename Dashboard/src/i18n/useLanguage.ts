import { useEffect, useState } from 'react'
import { getInitialLanguage, LANGUAGE_STORAGE_KEY, translations } from './index'
import type { Language } from './index'
import type { Page } from '../app/usePageNavigation'
import { isResourcePage, resourcePageTitle } from '../features/resources/resourceRoutes'
import { resourceText } from '../features/resources/resourceText'
import { isEnvironmentPage, environmentPageTitle } from '../features/environment/environmentRoutes'
import { environmentText } from '../features/environment/environmentText'
import { modelSeasonsMapText } from '../features/map/modelSeasonsMapText'
import { scenario1DataText } from '../features/map/scenario1DataText'
import { scenario2DataText } from '../features/map/scenario2DataText'
import { scenario3DataText } from '../features/map/scenario3DataText'
import { scenario4DataText } from '../features/map/scenario4DataText'

export function useLanguage(page: Page = 'glossary') {
  const [language, setLanguage] = useState(getInitialLanguage)
  const t = translations[language]

  useEffect(() => {
    document.documentElement.lang = language === 'en' ? 'en-US' : 'vi'
    if (isEnvironmentPage(page)) {
      document.title = `${environmentPageTitle(page, language)} | STAR FARM`
      document.querySelector('meta[name="description"]')?.setAttribute('content', environmentText[language].description)
      return
    }
    if (isResourcePage(page)) {
      document.title = `${resourcePageTitle(page, language)} | STAR FARM`
      document.querySelector('meta[name="description"]')?.setAttribute('content', resourceText[language].description)
      return
    }
    const modelScenarioPages = {
      modelScenario1Map: 'scenario-1',
      modelScenario2Map: 'scenario-2',
      modelScenario3Map: 'scenario-3',
      modelScenario4Map: 'scenario-4',
    } as const
    if (page === 'modelScenario1Map' || page === 'modelScenario2Map' || page === 'modelScenario3Map' || page === 'modelScenario4Map') {
      const modelScenario = modelScenarioPages[page]
      document.title = `${modelSeasonsMapText.scenario(modelScenario, language)} | STAR FARM`
      document.querySelector('meta[name="description"]')?.setAttribute('content', modelSeasonsMapText.scenarioDescription(modelScenario, language))
      return
    }
    const titles = {
      scenario1Data: `${t.navScenario1Data} | STAR FARM`,
      scenario1Information: `${scenario1DataText(language).informationTitle} | STAR FARM`,
      scenario1Comparison: `${scenario1DataText(language).comparisonTitle} | STAR FARM`,
      scenario2Data: `${t.navScenario2Data} | STAR FARM`,
      scenario3Data: `${t.navScenario3Data} | STAR FARM`,
      scenario3Information: `${scenario3DataText(language).informationTitle} | STAR FARM`,
      scenario3Comparison: `${scenario3DataText(language).comparisonTitle} | STAR FARM`,
      scenario4Data: `${t.navScenario4Data} | STAR FARM`,
      scenario4Information: `${scenario4DataText(language).informationTitle} | STAR FARM`,
      scenario4Comparison: `${scenario4DataText(language).comparisonTitle} | STAR FARM`,
      scenario2Information: `${scenario2DataText(language).informationTitle} | STAR FARM`,
      scenario2Comparison: `${scenario2DataText(language).comparisonTitle} | STAR FARM`,
      soilMap: language === 'vi' ? 'Bản đồ đất và ngập | STAR FARM' : 'Soil and flooding map | STAR FARM',
      map: language === 'vi' ? 'Bản đồ vùng canh tác | STAR FARM' : 'Farming area map | STAR FARM',
      home: t.homePageTitle, future: t.futurePageTitle, scenario: t.scenarioPageTitle,
      economics: t.economicsPageTitle, economicComparison: t.economicComparisonPageTitle,
      bau3Comparison: t.bau3ComparisonPageTitle, bau2Comparison: t.bau2ComparisonPageTitle, baussComparison: t.baussComparisonPageTitle,
      bau3Farming: t.bau3FarmingPageTitle, bau2Farming: t.bau2FarmingPageTitle, baussFarming: t.baussFarmingPageTitle, oneMhaFarming: t.oneMhaFarmingPageTitle,
      glossary: t.pageTitle, notFound: '404 | STAR FARM',
    }
    const descriptions = {
      scenario1Data: scenario1DataText(language).description,
      scenario1Information: scenario1DataText(language).description,
      scenario1Comparison: scenario1DataText(language).description,
      scenario2Data: scenario2DataText(language).description,
      scenario2Information: scenario2DataText(language).description,
      scenario2Comparison: scenario2DataText(language).description,
      scenario3Data: scenario3DataText(language).description,
      scenario3Information: scenario3DataText(language).description,
      scenario3Comparison: scenario3DataText(language).description,
      scenario4Data: scenario4DataText(language).description,
      scenario4Information: scenario4DataText(language).description,
      scenario4Comparison: scenario4DataText(language).description,
      soilMap: language === 'vi' ? 'Xem thông tin đất, độ sâu ngập và sử dụng đất trên ranh giới vùng canh tác.' : 'View soil, flood depth and land use on farming area boundaries.',
      map: language === 'vi' ? 'Bản đồ năng suất và thu nhập theo mùa vụ tại 992 vùng canh tác mô phỏng ở Đồng Tháp.' : 'Explore yield and income by crop season across 992 simulated farming areas in Dong Thap.',
      home: t.homePageDescription, future: t.futurePageDescription, scenario: t.scenarioPageDescription,
      economics: t.economicsPageDescription, economicComparison: t.economicComparisonPageDescription,
      bau3Comparison: t.bau3ComparisonPageDescription, bau2Comparison: t.bau2ComparisonPageDescription, baussComparison: t.baussComparisonPageDescription,
      bau3Farming: t.bau3FarmingPageDescription, bau2Farming: t.bau2FarmingPageDescription, baussFarming: t.baussFarmingPageDescription, oneMhaFarming: t.oneMhaFarmingPageDescription,
      glossary: t.pageDescription, notFound: t.notFoundDescription,
    }
    document.title = titles[page]
    document.querySelector('meta[name="description"]')?.setAttribute('content', descriptions[page])
  }, [language, t, page])

  function changeLanguage(next: Language) {
    setLanguage(next)
    try {
      window.localStorage.setItem(LANGUAGE_STORAGE_KEY, next)
    } catch {
      return
    }
  }

  return { language, changeLanguage, t }
}
