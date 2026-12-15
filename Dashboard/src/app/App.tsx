import { lazy, Suspense } from 'react'
import type { ReactElement } from 'react'
import Glossary from '../features/glossary/Glossary'
import NotFoundPage from '../features/NotFoundPage'
import HomePage from '../features/home/HomePage'
import SiteFooter from './SiteFooter'
import SiteHeader from './SiteHeader'
import BackToTop from './BackToTop'
import { useLanguage } from '../i18n/useLanguage'
import { usePageNavigation } from './usePageNavigation'
import type { Page } from './usePageNavigation'
import '../styles/motion.css'
import '../styles/filter-buttons.css'
import { ChartSelectionProvider } from '../components/ChartSelection'

const ModelSeasonsMapPage = lazy(() => import('../features/map/ModelSeasonsMapPage'))
const Scenario1DataPage = lazy(() => import('../features/map/Scenario1DataPage'))
const Scenario1ComparisonPage = lazy(() => import('../features/map/Scenario1ComparisonPage'))
const Scenario2DataPage = lazy(() => import('../features/map/Scenario2DataPage'))
const Scenario2ComparisonPage = lazy(() => import('../features/map/Scenario2ComparisonPage'))
const Scenario3DataPage = lazy(() => import('../features/map/Scenario3DataPage'))
const Scenario3ComparisonPage = lazy(() => import('../features/map/Scenario3ComparisonPage'))
const Scenario4DataPage = lazy(() => import('../features/map/Scenario4DataPage'))
const Scenario4ComparisonPage = lazy(() => import('../features/map/Scenario4ComparisonPage'))
const ScenarioDescriptionPage = lazy(() => import('../features/scenarios/ScenarioDescriptionPage'))
const ProvinceKpiPage = lazy(() => import('../features/scenarios/ProvinceKpiPage'))

export default function App() {
  const { page, hash } = usePageNavigation()
  const { language, changeLanguage, t } = useLanguage(page)
  const pages: Record<Page, ReactElement> = {
    home: <HomePage language={language} />,
    modelScenario1Map: <ModelSeasonsMapPage language={language} scenarioId="scenario-1" />,
    modelScenario2Map: <ModelSeasonsMapPage language={language} scenarioId="scenario-2" />,
    modelScenario3Map: <ModelSeasonsMapPage language={language} scenarioId="scenario-3" />,
    modelScenario4Map: <ModelSeasonsMapPage language={language} scenarioId="scenario-4" />,
    scenario1Data: <Scenario1DataPage language={language} />,
    scenario1Information: <Scenario1DataPage language={language} />,
    scenario1Comparison: <Scenario1ComparisonPage language={language} />,
    scenario2Data: <Scenario2DataPage language={language} />,
    scenario2Information: <Scenario2DataPage language={language} />,
    scenario2Comparison: <Scenario2ComparisonPage language={language} />,
    scenario3Data: <Scenario3DataPage language={language} />,
    scenario3Information: <Scenario3DataPage language={language} />,
    scenario3Comparison: <Scenario3ComparisonPage language={language} />,
    scenario4Data: <Scenario4DataPage language={language} />,
    scenario4Information: <Scenario4DataPage language={language} />,
    scenario4Comparison: <Scenario4ComparisonPage language={language} />,
    scenario1Description: <ScenarioDescriptionPage language={language} scenarioId="scenario-1" />,
    scenario2Description: <ScenarioDescriptionPage language={language} scenarioId="scenario-2" />,
    scenario3Description: <ScenarioDescriptionPage language={language} scenarioId="scenario-3" />,
    scenario4Description: <ScenarioDescriptionPage language={language} scenarioId="scenario-4" />,
    glossary: <Glossary language={language} />,
    provinceKpis: <ProvinceKpiPage language={language} />,
    notFound: <NotFoundPage language={language} />,
  }
  const loadingText: Record<Page, string> = {
    modelScenario1Map: 'Loading model seasons map…', modelScenario2Map: 'Loading model seasons map…', modelScenario3Map: 'Loading model seasons map…', modelScenario4Map: 'Loading model seasons map…',
    scenario1Data: 'Loading Scenario 1 data…', scenario1Information: 'Loading Scenario 1 information…', scenario1Comparison: 'Loading Scenario 1 comparison…',
    scenario2Data: 'Loading Scenario 2 data…', scenario2Information: 'Loading Scenario 2 information…', scenario2Comparison: 'Loading Scenario 2 comparison…',
    scenario3Data: 'Loading Scenario 3 data…', scenario3Information: 'Loading Scenario 3 information…', scenario3Comparison: 'Loading Scenario 3 comparison…',
    scenario4Data: 'Loading Scenario 4 data…', scenario4Information: 'Loading Scenario 4 information…', scenario4Comparison: 'Loading Scenario 4 comparison…',
    scenario1Description: 'Loading Scenario 1 description…', scenario2Description: 'Loading Scenario 2 description…', scenario3Description: 'Loading Scenario 3 description…', scenario4Description: 'Loading Scenario 4 description…',
    home: '', glossary: '', provinceKpis: language === 'vi' ? 'Đang tải KPI theo tỉnh…' : 'Loading provincial KPIs…', notFound: '',
  }
  return <>
    <a className="skip-link" href="#main-content">{t.skipContent}</a>
    <SiteHeader language={language} page={page} changeLanguage={changeLanguage} />
    <main id="main-content" tabIndex={-1}>
      <div className="page-transition" key={`${page}-${hash.split('?')[1] ?? ''}`}>
        <ChartSelectionProvider><Suspense fallback={<div className="page-loading page-shell" role="status"><p>{loadingText[page]}</p>{page === 'provinceKpis' && <><div /><div /><div /></>}</div>}>{pages[page]}</Suspense></ChartSelectionProvider>
      </div>
    </main>
    <SiteFooter language={language} />
    <BackToTop language={language} />
  </>
}
