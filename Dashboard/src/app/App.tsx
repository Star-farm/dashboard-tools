import { lazy, Suspense } from 'react'
import type { ReactElement } from 'react'
import Glossary from '../features/glossary/Glossary'
import NotFoundPage from '../features/NotFoundPage'
import HomePage from '../features/home/HomePage'
import SiteFooter from './SiteFooter'
import SiteHeader from './SiteHeader'
import BackToTop from './BackToTop'
import { SoilPageLoading } from '../features/map/SoilMapShell'
import { useLanguage } from '../i18n/useLanguage'
import { usePageNavigation } from './usePageNavigation'
import { isResourcePage, resourceRoutes } from '../features/resources/resourceRoutes'
import type { ResourceContentPage } from '../features/resources/resourceRoutes'
import { resourceText } from '../features/resources/resourceText'
import { environmentRoutes, isEnvironmentPage } from '../features/environment/environmentRoutes'
import type { EnvironmentContentPage } from '../features/environment/environmentRoutes'
import { environmentText } from '../features/environment/environmentText'
import '../styles/motion.css'
import '../styles/filter-buttons.css'
import { ChartSelectionProvider } from '../components/ChartSelection'

const FuturePage = lazy(() => import('../features/future/FuturePage'))
const MapPage = lazy(() => import('../features/map/MapPage'))
const SoilMapPage = lazy(() => import('../features/map/SoilMapPage'))
const ModelSeasonsMapPage = lazy(() => import('../features/map/ModelSeasonsMapPage'))
const Scenario1DataPage = lazy(() => import('../features/map/Scenario1DataPage'))
const Scenario1ComparisonPage = lazy(() => import('../features/map/Scenario1ComparisonPage'))
const Scenario2DataPage = lazy(() => import('../features/map/Scenario2DataPage'))
const Scenario2ComparisonPage = lazy(() => import('../features/map/Scenario2ComparisonPage'))
const Scenario3DataPage = lazy(() => import('../features/map/Scenario3DataPage'))
const Scenario3ComparisonPage = lazy(() => import('../features/map/Scenario3ComparisonPage'))
const Scenario4DataPage = lazy(() => import('../features/map/Scenario4DataPage'))
const Scenario4ComparisonPage = lazy(() => import('../features/map/Scenario4ComparisonPage'))
const ScenarioDetailsPage = lazy(() => import('../features/scenarios/ScenarioDetailsPage'))
const EconomicOverviewPage = lazy(() => import('../features/economics/EconomicOverviewPage'))
const EconomicComparisonPage = lazy(() => import('../features/economics/EconomicComparisonPage'))
const Bau3ComparisonPage = lazy(() => import('../features/economics/Bau3ComparisonPage'))
const Bau2ComparisonPage = lazy(() => import('../features/economics/Bau2ComparisonPage'))
const BauSustainableComparisonPage = lazy(() => import('../features/economics/BauSustainableComparisonPage'))
const Bau3FarmingPage = lazy(() => import('../features/economics/Bau3FarmingPage'))
const Bau2FarmingPage = lazy(() => import('../features/economics/Bau2FarmingPage'))
const BauSustainableFarmingPage = lazy(() => import('../features/economics/BauSustainableFarmingPage'))
const OneMhaFarmingPage = lazy(() => import('../features/economics/OneMhaFarmingPage'))
const ResourcesPage = lazy(() => import('../features/resources/ResourcesPage'))
const EnvironmentPage = lazy(() => import('../features/environment/EnvironmentPage'))

export default function App() {
  const { page, hash } = usePageNavigation()
  const { language, changeLanguage, t } = useLanguage(page)
  const resourcePages = Object.fromEntries((Object.keys(resourceRoutes) as ResourceContentPage[]).map((key) => [key, <ResourcesPage key={key} page={key} language={language} />])) as Record<ResourceContentPage, ReactElement>
  const environmentPages = Object.fromEntries((Object.keys(environmentRoutes) as EnvironmentContentPage[]).map((key) => [key, <EnvironmentPage key={key} page={key} language={language} />])) as Record<EnvironmentContentPage, ReactElement>
  const pages = {
    ...resourcePages,
    ...environmentPages,
    home: <HomePage language={language} />,
    map: <MapPage language={language} />,
    soilMap: <SoilMapPage language={language} />,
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
    notFound: <NotFoundPage language={language} />,
    glossary: <Glossary language={language} />,
    future: <FuturePage language={language} />,
    scenario: <ScenarioDetailsPage language={language} />,
    economics: <EconomicOverviewPage language={language} />,
    economicComparison: <EconomicComparisonPage language={language} />,
    bau3Comparison: <Bau3ComparisonPage language={language} />,
    bau2Comparison: <Bau2ComparisonPage language={language} />,
    baussComparison: <BauSustainableComparisonPage language={language} />,
    bau3Farming: <Bau3FarmingPage language={language} />,
    bau2Farming: <Bau2FarmingPage language={language} />,
    baussFarming: <BauSustainableFarmingPage language={language} />,
    oneMhaFarming: <OneMhaFarmingPage language={language} />,
  }
  const loadingText = isEnvironmentPage(page) ? environmentText[language].loading : isResourcePage(page) ? resourceText[language].loading : {
    soilMap: language === 'vi' ? 'Đang tải bản đồ đất và ngập…' : 'Loading soil and flooding map…',
    modelScenario1Map: language === 'vi' ? 'Đang tải bản đồ mô hình mùa vụ…' : 'Loading model seasons map…',
    modelScenario2Map: language === 'vi' ? 'Đang tải bản đồ mô hình mùa vụ…' : 'Loading model seasons map…',
    modelScenario3Map: language === 'vi' ? 'Đang tải bản đồ mô hình mùa vụ…' : 'Loading model seasons map…',
    modelScenario4Map: language === 'vi' ? 'Đang tải bản đồ mô hình mùa vụ…' : 'Loading model seasons map…',
    scenario1Data: language === 'vi' ? 'Đang tải dữ liệu Scenario 1…' : 'Loading Scenario 1 data…',
    scenario1Information: language === 'vi' ? 'Đang tải bảng thông tin Scenario 1…' : 'Loading Scenario 1 information…',
    scenario1Comparison: language === 'vi' ? 'Đang tải bảng so sánh Scenario 1…' : 'Loading Scenario 1 comparison…',
    scenario2Data: language === 'vi' ? 'Đang tải dữ liệu Scenario 2…' : 'Loading Scenario 2 data…',
    scenario2Information: language === 'vi' ? 'Đang tải bảng thông tin Scenario 2…' : 'Loading Scenario 2 information…',
    scenario2Comparison: language === 'vi' ? 'Đang tải bảng so sánh Scenario 2…' : 'Loading Scenario 2 comparison…',
    scenario3Data: language === 'vi' ? 'Đang tải dữ liệu Scenario 3…' : 'Loading Scenario 3 data…',
    scenario3Information: language === 'vi' ? 'Đang tải bảng thông tin Scenario 3…' : 'Loading Scenario 3 information…',
    scenario3Comparison: language === 'vi' ? 'Đang tải bảng so sánh Scenario 3…' : 'Loading Scenario 3 comparison…',
    scenario4Data: language === 'vi' ? 'Đang tải dữ liệu Scenario 4…' : 'Loading Scenario 4 data…',
    scenario4Information: language === 'vi' ? 'Đang tải bảng thông tin Scenario 4…' : 'Loading Scenario 4 information…',
    scenario4Comparison: language === 'vi' ? 'Đang tải bảng so sánh Scenario 4…' : 'Loading Scenario 4 comparison…',
    home: '', glossary: '', notFound: '', map: language === 'vi' ? 'Đang tải bản đồ…' : 'Loading map…', future: t.futureLoading, scenario: t.scenarioLoading,
    economics: t.economicsLoading, economicComparison: t.economicComparisonLoading,
    bau3Comparison: t.bau3ComparisonLoading, bau2Comparison: t.bau2ComparisonLoading,
    baussComparison: t.baussComparisonLoading,
    bau3Farming: t.bau3FarmingLoading,
    bau2Farming: t.bau2FarmingLoading,
    baussFarming: t.baussFarmingLoading,
    oneMhaFarming: t.oneMhaFarmingLoading,
  }[page]

  return (
    <>
      <a className="skip-link" href="#main-content">{t.skipContent}</a>
      <SiteHeader language={language} page={page} changeLanguage={changeLanguage} />
      <main id="main-content" tabIndex={-1}>
        <div className="page-transition" key={`${page}-${hash.split('?')[1] ?? ''}`}>
          <ChartSelectionProvider><Suspense fallback={page === 'soilMap' ? <SoilPageLoading language={language} /> : <div className="future-loading page-shell" role="status"><p>{loadingText}</p><div />{(page === 'future' || page === 'scenario') && <><div /><div /></>}</div>}>{pages[page]}</Suspense></ChartSelectionProvider>
        </div>
      </main>
      <SiteFooter language={language} />
      <BackToTop language={language} />
    </>
  )
}
