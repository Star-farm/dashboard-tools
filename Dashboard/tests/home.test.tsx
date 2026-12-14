import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import App from '../src/app/App'
import HomePage from '../src/features/home/HomePage'
import catalog from '../src/data/catalog.json'
import { translations } from '../src/i18n'
import { modelSeasonsMapText } from '../src/features/map/modelSeasonsMapText'
import { parseCsv } from '../src/utils/csv'

describe('home page', () => {
  it('links every scenario section to its information, comparison and map pages', () => {
    const { container } = render(<HomePage language="en" />)
    for (const number of [1, 2, 3, 4]) {
      const section = container.querySelector<HTMLElement>(`#home-scenario${number}-data`)!
      const scenarioId = `scenario-${number}` as `scenario-${1 | 2 | 3 | 4}`
      expect(within(section).getByRole('heading', { name: modelSeasonsMapText.scenario(scenarioId, 'en') })).toBeInTheDocument()
      expect(section.querySelector('a[href$="-data-overview"]')).toBeInTheDocument()
      expect(section.querySelector('a[href$="-data-comparison"]')).toBeInTheDocument()
      expect(section.querySelector(`a[href="#map-${scenarioId}"]`)).toBeInTheDocument()
    }
  })

  it('clears browser-restored focus on the mobile explore button while preserving intentional focus', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true }))
    const app = render(<HomePage language="vi" />)
    try {
      const explore = screen.getByRole('link', { name: translations.vi.heroExplore })
      expect(explore).not.toHaveFocus()
      explore.focus()
      fireEvent(window, new Event('pageshow'))
      expect(explore).not.toHaveFocus()
      explore.focus()
      expect(explore).toHaveFocus()
    } finally {
      app.unmount()
      vi.unstubAllGlobals()
    }
  })

  it('opens the homepage by default and switches the hero and metadata language', () => {
    window.history.replaceState(null, '', window.location.pathname)
    render(<App />)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(translations.vi.heroTitle)
    expect(document.title).toBe(translations.vi.homePageTitle)
    fireEvent.click(screen.getByRole('button', { name: 'English' }))
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(translations.en.heroTitle)
    expect(document.title).toBe(translations.en.homePageTitle)
    expect(document.documentElement.lang).toBe('en-US')
  })

  it('keeps the selected language while navigating between supported pages', async () => {
    window.history.replaceState(null, '', '#home')
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'English' }))
    window.history.replaceState(null, '', '#glossary')
    fireEvent(window, new HashChangeEvent('hashchange'))
    expect(await screen.findByRole('heading', { name: 'Glossary' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'English' })).toHaveAttribute('aria-pressed', 'true')
    fireEvent.click(screen.getByRole('link', { name: 'Home' }))
    await waitFor(() => expect(window.location.hash).toBe('#home'))
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(translations.en.heroTitle)
  })
})

describe('original source datasets', () => {
  for (const dataset of catalog) {
    it(`matches the catalog to ${dataset.id} CSV`, () => {
      const source = readFileSync(resolve(process.cwd(), 'src/data', dataset.filename))
      const [headers, ...records] = parseCsv(source.toString('utf8'))
      expect(source.byteLength).toBe(dataset.bytes)
      expect(headers).toHaveLength(dataset.columns)
      expect(records).toHaveLength(dataset.rows)
      const years = records.map((row) => Number(row[headers.indexOf('datetime')].slice(0, 4)))
      expect(Math.min(...years)).toBe(dataset.yearStart)
      expect(Math.max(...years)).toBe(dataset.yearEnd)
      expect(new Set(records.map((row) => row[headers.indexOf('Scenario Code')])).size).toBe(dataset.scenarios)
      expect(headers.includes('seed')).toBe(dataset.id === 'master')
    })
  }
})
