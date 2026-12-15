import { startTransition, useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { getScrollBehavior } from './scrollBehavior'

export type Page = 'home' | 'modelScenario1Map' | 'modelScenario2Map' | 'modelScenario3Map' | 'modelScenario4Map' | 'scenario1Data' | 'scenario1Information' | 'scenario1Comparison' | 'scenario2Data' | 'scenario2Information' | 'scenario2Comparison' | 'scenario3Data' | 'scenario3Information' | 'scenario3Comparison' | 'scenario4Data' | 'scenario4Information' | 'scenario4Comparison' | 'scenario1Description' | 'scenario2Description' | 'scenario3Description' | 'scenario4Description' | 'glossary' | 'provinceKpis' | 'notFound'

function pageForHash(hash: string, previous: Page = 'home'): Page {
  hash = hash.split('?')[0]
  if (hash === '#map-scenario-1') return 'modelScenario1Map'
  if (hash === '#map-scenario-2') return 'modelScenario2Map'
  if (hash === '#map-scenario-3') return 'modelScenario3Map'
  if (hash === '#map-scenario-4') return 'modelScenario4Map'
  if (hash === '#scenario-1-description') return 'scenario1Description'
  if (hash === '#scenario-2-description') return 'scenario2Description'
  if (hash === '#scenario-3-description') return 'scenario3Description'
  if (hash === '#scenario-4-description') return 'scenario4Description'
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
  if (hash === '#province-details') return 'provinceKpis'
  if (['#glossary', '#search-panel', '#definitions'].includes(hash)) return 'glossary'
  if (['', '#home', '#home-about'].includes(hash)) return 'home'
  if (hash === '#main-content') return previous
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
