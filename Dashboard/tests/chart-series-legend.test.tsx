import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import ChartSeriesLegend from '../src/components/ChartSeriesLegend'
import { scenario1DataText } from '../src/features/map/scenario1DataText'

describe('shared chart series legend', () => {
  it.each([
    ['vi', 'Chú giải:'],
    ['en', 'Legend:'],
  ] as const)('shows a localized legend with line and bar symbols in %s', (language, label) => {
    const { container } = render(<ChartSeriesLegend language={language} items={[
      { key: 'line', label: 'Series A', color: '#217348' },
      { key: 'bar', label: 'Series B', color: '#b8322b', kind: 'bar' },
    ]} />)

    expect(screen.getByRole('group', { name: label })).toBeInTheDocument()
    const entries = container.querySelectorAll('li')
    expect(entries[0]).toHaveTextContent('Series A')
    expect(entries[1]).toHaveTextContent('Series B')
    expect(container.querySelectorAll('.chart-legend-swatch')).toHaveLength(2)
    expect(container.querySelector('.chart-legend-swatch--bar')).toBeInTheDocument()
  })

  it.each(['vi', 'en'] as const)('shortens only the Scenario 1 baseline on mobile in %s', (language) => {
    const t = scenario1DataText(language)
    const { container } = render(<ChartSeriesLegend language={language} items={[
      { key: 'bau', label: t.bauScenarioGroup, color: '#b8322b', kind: 'bar' },
      { key: 'calendarShift', label: t.calendarShiftScenarioGroup, color: '#217348', kind: 'bar' },
    ]} />)

    expect(container.querySelector('abbr')).toHaveTextContent(t.bauScenarioGroup)
    const mobile = container.querySelectorAll('.chart-series-legend-mobile-label')
    expect(Array.from(mobile, item => item.textContent)).toEqual(['BAU', t.calendarShiftScenarioGroup])
  })
})
