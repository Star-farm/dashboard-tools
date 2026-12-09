import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import { translations } from '../i18n'
import type { Language } from '../i18n'
import type { Page } from './usePageNavigation'
import { navigationTopics as topics } from './navigationTopics'
import type { Topic } from './navigationTopics'
import { exploreBranches as branches } from './exploreNavigation'
import type { ExploreBranch as Branch } from './exploreNavigation'
import { resourceDestination } from '../features/resources/resourceRoutes'
import { environmentDestination } from '../features/environment/environmentRoutes'
import { modelSeasonsMapText } from '../features/map/modelSeasonsMapText'
import type { ModelSeasonsScenario } from '../features/map/modelSeasonsMapData'
import '../styles/topic-navigation.css'

function leafDestination(topic: Topic, branch: Branch, index: number): { href: string; page: Page } | undefined {
  if (topic === 'sustainability') return environmentDestination(branch, index)
  if (topic === 'resources') return resourceDestination(branch, index)
  if (topic !== 'economics') return undefined
  if (branch === 'bau') {
    const destinations: { href: string; page: Page }[] = [
      { href: '#economics-bau3', page: 'bau3Farming' },
      { href: '#economics-bau2', page: 'bau2Farming' },
      { href: '#economics-bauss', page: 'baussFarming' },
    ]
    return destinations[index]
  }
  if (branch === 'overview') return index === 0 ? { href: '#economics-overview', page: 'economics' } : { href: '#economics-comparison', page: 'economicComparison' }
  if (branch === 'comparison') {
    const destinations: { href: string; page: Page }[] = [
      { href: '#economics-bau3-vs-1mha', page: 'bau3Comparison' },
      { href: '#economics-bau2-vs-1mha', page: 'bau2Comparison' },
      { href: '#economics-bauss-vs-1mha', page: 'baussComparison' },
    ]
    return destinations[index]
  }
}

export default function HeaderNavigation({ language, page, mobile = false, onNavigate, onTopicOpen }: {
  language: Language
  page: Page
  mobile?: boolean
  onNavigate?: () => void
  onTopicOpen?: () => void
}) {
  const t = translations[language]
  const [openTopic, setOpenTopic] = useState<Topic | 'map' | 'scenario1Data' | 'scenario2Data' | 'scenario3Data' | 'scenario4Data' | null>(null)
  const [openBranch, setOpenBranch] = useState<Branch | null>(null)
  const navigationRef = useRef<HTMLElement>(null)
  const focusTimer = useRef<number | undefined>(undefined)

  function open(topic: Topic | 'map' | 'scenario1Data' | 'scenario2Data' | 'scenario3Data' | 'scenario4Data') {
    setOpenTopic(topic)
    setOpenBranch(null)
    onTopicOpen?.()
  }

  function close() {
    setOpenTopic(null)
    setOpenBranch(null)
  }

  function navigate() {
    close()
    onNavigate?.()
  }

  function focusFirst(id: string, last = false) {
    window.clearTimeout(focusTimer.current)
    focusTimer.current = window.setTimeout(() => {
      const buttons = document.getElementById(id)?.querySelectorAll<HTMLElement>('.topic-branch-toggle, .topic-leaf')
      if (buttons?.length) buttons[last ? buttons.length - 1 : 0].focus()
    }, 0)
  }

  useEffect(() => () => window.clearTimeout(focusTimer.current), [])

  useLayoutEffect(() => {
    if (mobile) return
    const header = navigationRef.current?.closest<HTMLElement>('.desktop-header')
    if (!header) return
    const panel = navigationRef.current?.querySelector<HTMLElement>(':scope > .topic-dropdown')
    if (!panel) {
      header.style.removeProperty('--submenu-height')
      return
    }
    const measure = () => {
      const panelBounds = panel.getBoundingClientRect()
      const flyoutBounds = panel.querySelector<HTMLElement>('.topic-flyout')?.getBoundingClientRect()
      const height = Math.max(panelBounds.height, flyoutBounds ? flyoutBounds.bottom - panelBounds.top + 8 : 0)
      if (height > 0) header.style.setProperty('--submenu-height', `${height}px`)
      const navigationBounds = navigationRef.current?.getBoundingClientRect()
      const triggerBounds = document.getElementById(`topic-${openTopic}-trigger`)?.closest('.topic-control')?.getBoundingClientRect()
      if (panelBounds.width > 0 && navigationBounds && triggerBounds) {
        const inner = header.querySelector<HTMLElement>('.header-inner')
        const gutter = inner ? parseFloat(window.getComputedStyle(inner).paddingRight) || 16 : 16
        const left = Math.max(gutter, Math.min(triggerBounds.left, window.innerWidth - gutter - panelBounds.width))
        panel.style.left = `${left - navigationBounds.left}px`
        panel.style.right = 'auto'
        const flyout = panel.querySelector<HTMLElement>('.topic-flyout')
        if (flyout) {
          const bounds = panel.getBoundingClientRect()
          flyout.dataset.side = bounds.right + flyout.offsetWidth + 6 > window.innerWidth - gutter ? 'left' : 'right'
        }
      }
    }
    measure()
    const observer = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(measure)
    observer?.observe(panel)
    const flyout = panel.querySelector<HTMLElement>('.topic-flyout')
    if (flyout) observer?.observe(flyout)
    window.addEventListener('resize', measure)
    return () => {
      observer?.disconnect()
      window.removeEventListener('resize', measure)
      header.style.removeProperty('--submenu-height')
    }
  }, [mobile, openTopic, openBranch, language])

  useEffect(() => {
    if (!openTopic || mobile) return
    const outside = (event: Event) => {
      if (event.target instanceof Node && !navigationRef.current?.contains(event.target)) {
        setOpenTopic(null)
        setOpenBranch(null)
      }
    }
    window.addEventListener('pointerdown', outside)
    window.addEventListener('focusin', outside)
    return () => {
      window.removeEventListener('pointerdown', outside)
      window.removeEventListener('focusin', outside)
    }
  }, [openTopic, mobile])

  function handleKeys(event: KeyboardEvent<HTMLElement>) {
    const target = event.target as HTMLElement
    if (event.key === 'Escape' && openTopic) {
      event.preventDefault()
      event.stopPropagation()
      if (openBranch) {
        document.getElementById(`topic-${openTopic}-${openBranch}-trigger`)?.focus()
        setOpenBranch(null)
      } else {
        document.getElementById(`topic-${openTopic}-trigger`)?.focus()
        close()
      }
      return
    }
    if (event.key === 'ArrowLeft' && openTopic && openBranch) {
      event.preventDefault()
      document.getElementById(`topic-${openTopic}-${openBranch}-trigger`)?.focus()
      setOpenBranch(null)
      return
    }
    const branch = target.dataset.branch as Branch | undefined
    if (event.key === 'ArrowRight' && openTopic && branch) {
      event.preventDefault()
      setOpenBranch(branch)
      focusFirst(`topic-${openTopic}-${branch}-panel`)
      return
    }
    const list = target.closest('ul')
    if (!list || list.classList.contains('topic-list')) return
    if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) {
      event.preventDefault()
      const buttons = Array.from(list.children).map((item) => item.querySelector<HTMLElement>(':scope > .topic-branch-row > .topic-branch-toggle, :scope > button, :scope > a[href]')).filter((button): button is HTMLElement => button !== null)
      const focused = target.closest('.topic-branch-row')?.querySelector<HTMLElement>('.topic-branch-toggle') ?? target
      const current = buttons.indexOf(focused)
      const next = event.key === 'Home' ? 0 : event.key === 'End' ? buttons.length - 1 : (current + (event.key === 'ArrowDown' ? 1 : -1) + buttons.length) % buttons.length
      buttons[next]?.focus()
    }
  }

  const children: Record<Branch, string[]> = {
    overview: [t.menuInformation, t.menuComparisonTable],
    comparison: ['BAU3S vs 1Mha', 'BAU2S vs 1Mha', 'BAUSS vs 1Mha'],
    bau: [t.menuThreeSeasons, t.menuTwoSeasons, t.menuSustainable],
  }

  function renderPanel(topic: typeof topics[number]) {
    const oneMha = {
      economics: { href: '#economics-1mha', page: 'oneMhaFarming' },
      resources: { href: '#resources-1mha', page: 'resourceOneMha' },
      sustainability: { href: '#environment-1mha', page: 'environmentOneMha' },
    }[topic.id]
    return (
      <div className={`topic-dropdown topic-dropdown-${topic.id}`} id={`topic-${topic.id}-panel`}>
        <ul className="topic-panel" aria-label={t[topic.label]}>
          {branches.map((branch) => (
            <li className="topic-branch" key={branch.id} onMouseEnter={mobile ? undefined : () => setOpenBranch(branch.id)}>
              <div className="topic-branch-row">
                <button className="topic-menu-button topic-branch-link topic-branch-toggle" type="button" id={`topic-${topic.id}-${branch.id}-trigger`} data-branch={branch.id} title={`${language === 'vi' ? 'Mở menu con' : 'Open submenu'}: ${t[branch.label]}`} aria-expanded={openBranch === branch.id} aria-controls={`topic-${topic.id}-${branch.id}-panel`} onClick={() => setOpenBranch(mobile && openBranch === branch.id ? null : branch.id)}>
                  {t[branch.label]}
                  <span className={`topic-chevron ${mobile ? 'down' : 'right'}`} aria-hidden="true">{mobile ? null : '>'}</span>
                </button>
              </div>
              {openBranch === branch.id && (
                <div className="topic-flyout" id={`topic-${topic.id}-${branch.id}-panel`}>
                  <ul className="topic-panel" aria-label={`${t[topic.label]} · ${t[branch.label]}`}>
                    {children[branch.id].map((label, index) => {
                      const destination = leafDestination(topic.id, branch.id, index)
                      return <li key={label}>{destination ? <a className="topic-menu-button topic-leaf" href={destination.href} aria-current={page === destination.page ? 'page' : undefined} onClick={navigate}>{label}</a> : <button className="topic-menu-button topic-leaf" type="button" aria-disabled="true">{label}</button>}</li>
                    })}
                  </ul>
                </div>
              )}
            </li>
          ))}
          <li onMouseEnter={mobile ? undefined : () => setOpenBranch(null)}><a className="topic-menu-button topic-leaf" href={oneMha.href} aria-current={page === oneMha.page ? 'page' : undefined} onClick={navigate}>{t.menuOneMha}</a></li>
        </ul>
      </div>
    )
  }

  const mapLabel = language === 'vi' ? 'Bản đồ' : 'Map'
  const mapPages = [
    { href: '#map', page: 'map', label: language === 'vi' ? 'Bản đồ vùng canh tác' : 'Farming area map' },
    { href: '#soil-map', page: 'soilMap', label: language === 'vi' ? 'Bản đồ đất và ngập' : 'Soil and flooding map' },
    ...([
      { scenario: 'scenario-2', page: 'modelScenario2Map', href: '#map-scenario-2' },
      { scenario: 'scenario-3', page: 'modelScenario3Map', href: '#map-scenario-3' },
      { scenario: 'scenario-4', page: 'modelScenario4Map', href: '#map-scenario-4' },
    ] as const).map(({ scenario, page, href }) => ({ href, page, label: modelSeasonsMapText.menuScenario(scenario as ModelSeasonsScenario, language) })),
  ]
  const mapCurrent = ['map', 'soilMap', 'modelScenario2Map', 'modelScenario3Map', 'modelScenario4Map'].includes(page)
  function renderMapPanel() {
    return <div className="topic-dropdown topic-dropdown-map" id="topic-map-panel"><ul className="topic-panel" aria-label={mapLabel}>
      {mapPages.map((destination) => <li key={destination.href}><a className="topic-menu-button topic-leaf" href={destination.href} aria-current={page === destination.page ? 'page' : undefined} onClick={navigate}>{destination.label}</a></li>)}
    </ul></div>
  }

  function renderScenario1DataPanel() {
    return <div className="topic-dropdown topic-dropdown-scenario1-data" id="topic-scenario1Data-panel"><ul className="topic-panel" aria-label={t.navScenario1}>
      <li className="topic-branch" onMouseEnter={mobile ? undefined : () => setOpenBranch('overview')}>
        <div className="topic-branch-row"><button className="topic-menu-button topic-branch-link topic-branch-toggle" type="button" id="topic-scenario1Data-overview-trigger" data-branch="overview" title={`${language === 'vi' ? 'Mở menu con' : 'Open submenu'}: ${t.menuOverview}`} aria-expanded={openBranch === 'overview'} aria-controls="topic-scenario1Data-overview-panel" onClick={() => setOpenBranch(mobile && openBranch === 'overview' ? null : 'overview')}>
          {t.menuOverview}<span className={`topic-chevron ${mobile ? 'down' : 'right'}`} aria-hidden="true">{mobile ? null : '>'}</span>
        </button></div>
        {openBranch === 'overview' && <div className="topic-flyout" id="topic-scenario1Data-overview-panel"><ul className="topic-panel" aria-label={`${t.navScenario1} · ${t.menuOverview}`}>
          <li><a className="topic-menu-button topic-leaf" href="#scenario-1-data-overview" aria-current={page === 'scenario1Information' || page === 'scenario1Data' ? 'page' : undefined} onClick={navigate}>{t.menuInformation}</a></li>
          <li><a className="topic-menu-button topic-leaf" href="#scenario-1-data-comparison" aria-current={page === 'scenario1Comparison' ? 'page' : undefined} onClick={navigate}>{t.menuComparisonTable}</a></li>
        </ul></div>}
      </li>
      <li onMouseEnter={mobile ? undefined : () => setOpenBranch(null)}><a className="topic-menu-button topic-leaf" href="#map-scenario-1" aria-current={page === 'modelScenario1Map' ? 'page' : undefined} onClick={navigate}>{language === 'vi' ? 'Bản đồ' : 'Map'}</a></li>
    </ul></div>
  }

  function renderScenario2DataPanel() {
    return <div className="topic-dropdown topic-dropdown-scenario1-data" id="topic-scenario2Data-panel"><ul className="topic-panel" aria-label={t.navScenario2}>
      <li className="topic-branch" onMouseEnter={mobile ? undefined : () => setOpenBranch('overview')}>
        <div className="topic-branch-row"><button className="topic-menu-button topic-branch-link topic-branch-toggle" type="button" id="topic-scenario2Data-overview-trigger" data-branch="overview" title={`${language === 'vi' ? 'Mở menu con' : 'Open submenu'}: ${t.menuOverview}`} aria-expanded={openBranch === 'overview'} aria-controls="topic-scenario2Data-overview-panel" onClick={() => setOpenBranch(mobile && openBranch === 'overview' ? null : 'overview')}>
          {t.menuOverview}<span className={`topic-chevron ${mobile ? 'down' : 'right'}`} aria-hidden="true">{mobile ? null : '>'}</span>
        </button></div>
        {openBranch === 'overview' && <div className="topic-flyout" id="topic-scenario2Data-overview-panel"><ul className="topic-panel" aria-label={`${t.navScenario2} · ${t.menuOverview}`}>
          <li><a className="topic-menu-button topic-leaf" href="#scenario-2-data-overview" aria-current={page === 'scenario2Information' || page === 'scenario2Data' ? 'page' : undefined} onClick={navigate}>{t.menuInformation}</a></li>
          <li><a className="topic-menu-button topic-leaf" href="#scenario-2-data-comparison" aria-current={page === 'scenario2Comparison' ? 'page' : undefined} onClick={navigate}>{t.menuComparisonTable}</a></li>
        </ul></div>}
      </li>
      <li onMouseEnter={mobile ? undefined : () => setOpenBranch(null)}><a className="topic-menu-button topic-leaf" href="#map-scenario-2" aria-current={page === 'modelScenario2Map' ? 'page' : undefined} onClick={navigate}>{language === 'vi' ? 'Bản đồ' : 'Map'}</a></li>
    </ul></div>
  }

  function renderScenario3DataPanel() {
    return <div className="topic-dropdown topic-dropdown-scenario1-data" id="topic-scenario3Data-panel"><ul className="topic-panel" aria-label={t.navScenario3}>
      <li className="topic-branch" onMouseEnter={mobile ? undefined : () => setOpenBranch('overview')}>
        <div className="topic-branch-row"><button className="topic-menu-button topic-branch-link topic-branch-toggle" type="button" id="topic-scenario3Data-overview-trigger" data-branch="overview" title={`${language === 'vi' ? 'Mở menu con' : 'Open submenu'}: ${t.menuOverview}`} aria-expanded={openBranch === 'overview'} aria-controls="topic-scenario3Data-overview-panel" onClick={() => setOpenBranch(mobile && openBranch === 'overview' ? null : 'overview')}>
          {t.menuOverview}<span className={`topic-chevron ${mobile ? 'down' : 'right'}`} aria-hidden="true">{mobile ? null : '>'}</span>
        </button></div>
        {openBranch === 'overview' && <div className="topic-flyout" id="topic-scenario3Data-overview-panel"><ul className="topic-panel" aria-label={`${t.navScenario3} · ${t.menuOverview}`}>
          <li><a className="topic-menu-button topic-leaf" href="#scenario-3-data-overview" aria-current={page === 'scenario3Information' || page === 'scenario3Data' ? 'page' : undefined} onClick={navigate}>{t.menuInformation}</a></li>
          <li><a className="topic-menu-button topic-leaf" href="#scenario-3-data-comparison" aria-current={page === 'scenario3Comparison' ? 'page' : undefined} onClick={navigate}>{t.menuComparisonTable}</a></li>
        </ul></div>}
      </li>
      <li onMouseEnter={mobile ? undefined : () => setOpenBranch(null)}><a className="topic-menu-button topic-leaf" href="#map-scenario-3" aria-current={page === 'modelScenario3Map' ? 'page' : undefined} onClick={navigate}>{language === 'vi' ? 'Bản đồ' : 'Map'}</a></li>
    </ul></div>
  }

  function renderScenario4DataPanel() {
    return <div className="topic-dropdown topic-dropdown-scenario1-data" id="topic-scenario4Data-panel"><ul className="topic-panel" aria-label={t.navScenario4}>
      <li className="topic-branch" onMouseEnter={mobile ? undefined : () => setOpenBranch('overview')}>
        <div className="topic-branch-row"><button className="topic-menu-button topic-branch-link topic-branch-toggle" type="button" id="topic-scenario4Data-overview-trigger" data-branch="overview" title={`${language === 'vi' ? 'Mở menu con' : 'Open submenu'}: ${t.menuOverview}`} aria-expanded={openBranch === 'overview'} aria-controls="topic-scenario4Data-overview-panel" onClick={() => setOpenBranch(mobile && openBranch === 'overview' ? null : 'overview')}>
          {t.menuOverview}<span className={`topic-chevron ${mobile ? 'down' : 'right'}`} aria-hidden="true">{mobile ? null : '>'}</span>
        </button></div>
        {openBranch === 'overview' && <div className="topic-flyout" id="topic-scenario4Data-overview-panel"><ul className="topic-panel" aria-label={`${t.navScenario4} · ${t.menuOverview}`}>
          <li><a className="topic-menu-button topic-leaf" href="#scenario-4-data-overview" aria-current={page === 'scenario4Information' || page === 'scenario4Data' ? 'page' : undefined} onClick={navigate}>{t.menuInformation}</a></li>
          <li><a className="topic-menu-button topic-leaf" href="#scenario-4-data-comparison" aria-current={page === 'scenario4Comparison' ? 'page' : undefined} onClick={navigate}>{t.menuComparisonTable}</a></li>
        </ul></div>}
      </li>
      <li onMouseEnter={mobile ? undefined : () => setOpenBranch(null)}><a className="topic-menu-button topic-leaf" href="#map-scenario-4" aria-current={page === 'modelScenario4Map' ? 'page' : undefined} onClick={navigate}>{language === 'vi' ? 'Bản đồ' : 'Map'}</a></li>
    </ul></div>
  }

  const activeTopic = topics.find((topic) => topic.id === openTopic)
  const currentTopic: Topic | undefined = page.startsWith('environment') ? 'sustainability' : page.startsWith('resource') ? 'resources' : ['economics', 'economicComparison', 'bau3Comparison', 'bau2Comparison', 'baussComparison', 'bau3Farming', 'bau2Farming', 'baussFarming', 'oneMhaFarming'].includes(page) ? 'economics' : undefined
  const scenario1DataCurrent = ['scenario1Data', 'scenario1Information', 'scenario1Comparison', 'modelScenario1Map'].includes(page)
  const scenario2DataCurrent = ['scenario2Data', 'scenario2Information', 'scenario2Comparison', 'modelScenario2Map'].includes(page)
  const scenario3DataCurrent = ['scenario3Data', 'scenario3Information', 'scenario3Comparison', 'modelScenario3Map'].includes(page)
  const scenario4DataCurrent = ['scenario4Data', 'scenario4Information', 'scenario4Comparison', 'modelScenario4Map'].includes(page)

  return (
    <nav className={`top-navigation${mobile ? ' mobile-navigation' : ''}`} aria-label={t.mainNavigation} ref={navigationRef} onKeyDown={handleKeys} onMouseLeave={mobile ? undefined : close}>
      <ul className="topic-list" onScroll={mobile ? undefined : close}>
        <li className="header-page-item" onMouseEnter={mobile ? undefined : close}><a href="#home" aria-current={page === 'home' ? 'page' : undefined} onFocus={close} onClick={navigate}>{t.navHome}</a></li>
        <li className="header-page-item" onMouseEnter={mobile ? undefined : close}><a href="#future" aria-current={page === 'future' ? 'page' : undefined} onFocus={close} onClick={navigate}>{t.navFuture}</a></li>
        <li className="topic-item" onMouseEnter={mobile ? undefined : () => open('scenario1Data')}>
          <div className="topic-control" data-current={scenario1DataCurrent} onKeyDown={(event) => {
            if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
              event.preventDefault(); event.stopPropagation(); open('scenario1Data'); focusFirst('topic-scenario1Data-panel', event.key === 'ArrowUp')
            }
          }}>
            <button className="topic-trigger topic-link" id="topic-scenario1Data-trigger" type="button" aria-current={scenario1DataCurrent ? 'location' : undefined} aria-expanded={openTopic === 'scenario1Data'} aria-controls="topic-scenario1Data-panel" onClick={() => mobile && openTopic === 'scenario1Data' ? close() : open('scenario1Data')}>{t.navScenario1}<span className="topic-chevron down" aria-hidden="true" /></button>
          </div>
          {mobile && openTopic === 'scenario1Data' && renderScenario1DataPanel()}
        </li>
        <li className="topic-item" onMouseEnter={mobile ? undefined : () => open('scenario2Data')}>
          <div className="topic-control" data-current={scenario2DataCurrent} onKeyDown={(event) => {
            if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
              event.preventDefault(); event.stopPropagation(); open('scenario2Data'); focusFirst('topic-scenario2Data-panel', event.key === 'ArrowUp')
            }
          }}>
            <button className="topic-trigger topic-link" id="topic-scenario2Data-trigger" type="button" aria-current={scenario2DataCurrent ? 'location' : undefined} aria-expanded={openTopic === 'scenario2Data'} aria-controls="topic-scenario2Data-panel" onClick={() => mobile && openTopic === 'scenario2Data' ? close() : open('scenario2Data')}>{t.navScenario2}<span className="topic-chevron down" aria-hidden="true" /></button>
          </div>
          {mobile && openTopic === 'scenario2Data' && renderScenario2DataPanel()}
        </li>
        <li className="topic-item" onMouseEnter={mobile ? undefined : () => open('scenario3Data')}>
          <div className="topic-control" data-current={scenario3DataCurrent} onKeyDown={(event) => {
            if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
              event.preventDefault(); event.stopPropagation(); open('scenario3Data'); focusFirst('topic-scenario3Data-panel', event.key === 'ArrowUp')
            }
          }}>
            <button className="topic-trigger topic-link" id="topic-scenario3Data-trigger" type="button" aria-current={scenario3DataCurrent ? 'location' : undefined} aria-expanded={openTopic === 'scenario3Data'} aria-controls="topic-scenario3Data-panel" onClick={() => mobile && openTopic === 'scenario3Data' ? close() : open('scenario3Data')}>{t.navScenario3}<span className="topic-chevron down" aria-hidden="true" /></button>
          </div>
          {mobile && openTopic === 'scenario3Data' && renderScenario3DataPanel()}
        </li>
        <li className="topic-item" onMouseEnter={mobile ? undefined : () => open('scenario4Data')}>
          <div className="topic-control" data-current={scenario4DataCurrent} onKeyDown={(event) => {
            if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
              event.preventDefault(); event.stopPropagation(); open('scenario4Data'); focusFirst('topic-scenario4Data-panel', event.key === 'ArrowUp')
            }
          }}>
            <button className="topic-trigger topic-link" id="topic-scenario4Data-trigger" type="button" aria-current={scenario4DataCurrent ? 'location' : undefined} aria-expanded={openTopic === 'scenario4Data'} aria-controls="topic-scenario4Data-panel" onClick={() => mobile && openTopic === 'scenario4Data' ? close() : open('scenario4Data')}>{t.navScenario4}<span className="topic-chevron down" aria-hidden="true" /></button>
          </div>
          {mobile && openTopic === 'scenario4Data' && renderScenario4DataPanel()}
        </li>
        <li className="topic-item" onMouseEnter={mobile ? undefined : () => open('map')}>
          <div className="topic-control" data-current={mapCurrent} onKeyDown={(event) => {
            if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
              event.preventDefault(); event.stopPropagation(); open('map'); focusFirst('topic-map-panel', event.key === 'ArrowUp')
            }
          }}>
            <button className="topic-trigger topic-link" id="topic-map-trigger" type="button" aria-current={mapCurrent ? 'location' : undefined} aria-expanded={openTopic === 'map'} aria-controls="topic-map-panel" onClick={() => mobile && openTopic === 'map' ? close() : open('map')}>{mapLabel}<span className="topic-chevron down" aria-hidden="true" /></button>
          </div>
          {mobile && openTopic === 'map' && renderMapPanel()}
        </li>
        {topics.map((topic) => (
          <li className="topic-item" key={topic.id} onMouseEnter={mobile ? undefined : () => open(topic.id)}>
            <div className="topic-control" data-current={currentTopic === topic.id} onKeyDown={(event) => {
              if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
                event.preventDefault()
                event.stopPropagation()
                open(topic.id)
                focusFirst(`topic-${topic.id}-panel`, event.key === 'ArrowUp')
              }
            }}>
              <button className="topic-trigger topic-link" id={`topic-${topic.id}-trigger`} type="button" aria-current={currentTopic === topic.id ? 'location' : undefined} aria-expanded={openTopic === topic.id} aria-controls={`topic-${topic.id}-panel`} onClick={() => mobile && openTopic === topic.id ? close() : open(topic.id)}>
                {t[topic.label]}<span className="topic-chevron down" aria-hidden="true" />
              </button>
            </div>
            {mobile && openTopic === topic.id && renderPanel(topic)}
          </li>
        ))}
        <li className="header-page-item" onMouseEnter={mobile ? undefined : close}><a href="#scenario-details" aria-current={page === 'scenario' ? 'page' : undefined} onFocus={close} onClick={navigate}>{t.navScenarioDetails}</a></li>
      </ul>
      {!mobile && activeTopic && renderPanel(activeTopic)}
      {!mobile && openTopic === 'map' && renderMapPanel()}
      {!mobile && openTopic === 'scenario1Data' && renderScenario1DataPanel()}
      {!mobile && openTopic === 'scenario2Data' && renderScenario2DataPanel()}
      {!mobile && openTopic === 'scenario3Data' && renderScenario3DataPanel()}
      {!mobile && openTopic === 'scenario4Data' && renderScenario4DataPanel()}
    </nav>
  )
}
