import { startTransition, useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { getScrollBehavior } from './scrollBehavior'
import { exploreRouteForHash } from './exploreNavigation'
import { resourcePageForHash } from '../features/resources/resourceRoutes'
import type { ResourcePage } from '../features/resources/resourceRoutes'
import { environmentPageForHash } from '../features/environment/environmentRoutes'
import type { EnvironmentPage } from '../features/environment/environmentRoutes'

export type Page = 'home' | 'map' | 'soilMap' | 'modelScenario1Map' | 'modelScenario2Map' | 'modelScenario3Map' | 'modelScenario4Map' | 'scenario1Data' | 'scenario1Information' | 'scenario1Comparison' | 'scenario2Data' | 'scenario2Information' | 'scenario2Comparison' | 'scenario3Data' | 'scenario3Information' | 'scenario3Comparison' | 'scenario4Data' | 'scenario4Information' | 'scenario4Comparison' | 'glossary' | 'future' | 'scenario' | 'notFound' | 'economics' | 'economicComparison' | 'bau3Comparison' | 'bau2Comparison' | 'baussComparison' | 'bau3Farming' | 'bau2Farming' | 'baussFarming' | 'oneMhaFarming' | ResourcePage | EnvironmentPage

function pageForHash(hash: string, previous: Page = 'home'): Page {
  hash = hash.split('?')[0]
  if (hash === '#map') return 'map'
  if (hash === '#map-explore') return 'map'
  if (hash === '#soil-map') return 'soilMap'
  if (hash === '#map-scenario-1') return 'modelScenario1Map'
  if (hash === '#map-scenario-2') return 'modelScenario2Map'
  if (hash === '#map-scenario-3') return 'modelScenario3Map'
  if (hash === '#map-scenario-4') return 'modelScenario4Map'
  if (hash === '#scenario-1-data') return 'scenario1Data'
  if (hash === '#scenario-1-data-overview') return 'scenario1Information'
  if (hash === '#scenario-1-data-comparison') return 'scenario1Comparison'
  if (hash === '#scenario-2-data') return 'scenario2Data'
  if (hash === '#scenario-2-data-overview') return 'scenario2Information'
  if (hash === '#scenario-2-data-comparison') return 'scenario2Comparison'
  if (hash === '#scenario-3-data-overview' || hash === '#scenario-3-data') return 'scenario3Information'
  if (hash === '#scenario-3-data-comparison') return 'scenario3Comparison'
  if (hash === '#scenario-4-data' || hash === '#scenario-4-data-overview') return 'scenario4Information'
  if (hash === '#scenario-4-data-comparison') return 'scenario4Comparison'
  const exploreSection = exploreRouteForHash(hash)
  if (exploreSection) {
    const routes = {
      economics: { overview: 'economics', comparison: 'economicComparison', bau: 'bau3Farming' },
      resources: { overview: 'resourceOverview', comparison: 'resourceComparison', bau: 'resourceBau3' },
      environment: { overview: 'environmentOverview', comparison: 'environmentComparison', bau: 'environmentBau3' },
    } as const
    return routes[exploreSection.prefix][exploreSection.branch]
  }
  const environmentPage = environmentPageForHash(hash)
  if (environmentPage) return environmentPage
  const resourcePage = resourcePageForHash(hash)
  if (resourcePage) return resourcePage
  if (hash === '#economics-explore') return 'economics'
  if (hash === '#economics-overview') return 'economics'
  if (hash === '#economics-comparison') return 'economicComparison'
  if (hash === '#economics-bau3-vs-1mha') return 'bau3Comparison'
  if (hash === '#economics-bau2-vs-1mha') return 'bau2Comparison'
  if (hash === '#economics-bauss-vs-1mha') return 'baussComparison'
  if (hash === '#economics-bau3') return 'bau3Farming'
  if (hash === '#economics-bau2') return 'bau2Farming'
  if (hash === '#economics-bauss') return 'baussFarming'
  if (hash === '#economics-1mha') return 'oneMhaFarming'
  if (['#future', '#future-income', '#future-labor', '#future-methane'].includes(hash)) return 'future'
  if (['#scenario-details', '#scenario-economics', '#scenario-resources', '#scenario-sustainability'].includes(hash)) return 'scenario'
  if (['#glossary', '#search-panel', '#definitions'].includes(hash)) return 'glossary'
  if (['', '#home', '#home-about', '#home-explore', '#datasets'].includes(hash)) return 'home'
  if (hash === '#main-content') return previous
  if (hash === '#partners') return 'home'
  return 'notFound'
}

export function usePageNavigation() {
  const [{ hash, page }, setLocation] = useState(() => ({ hash: window.location.hash, page: pageForHash(window.location.hash) }))
  const currentPage = useRef(page)

  useEffect(() => {
    const update = () => {
      const nextHash = window.location.hash
      const nextPage = pageForHash(nextHash, currentPage.current)
      const updateLocation = () => setLocation((previous) => ({ hash: nextHash, page: pageForHash(nextHash, previous.page) }))
      const animate = nextPage !== currentPage.current && 'startViewTransition' in document && !window.matchMedia('(prefers-reduced-motion: reduce)').matches
      currentPage.current = nextPage
      if (animate) document.startViewTransition(() => flushSync(updateLocation))
      else startTransition(updateLocation)
    }
    window.addEventListener('hashchange', update)
    return () => window.removeEventListener('hashchange', update)
  }, [])

  useEffect(() => {
    const target = document.getElementById(hash.split('?')[0].slice(1) || 'home') ?? document.getElementById('main-content')
    target?.scrollIntoView?.({ block: 'start', behavior: getScrollBehavior() })
  }, [hash, page])

  return { page, hash }
}
