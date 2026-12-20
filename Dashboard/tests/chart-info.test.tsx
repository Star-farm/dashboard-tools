import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import ChartInfo from '../src/components/ChartInfo'
import { scenario1DataText } from '../src/features/map/scenario1DataText'

describe('chart tooltip display', () => {
  it.each(['vi', 'en'] as const)('shows the current farming and El Niño adaptation series in %s', (language) => {
    const labels = scenario1DataText(language)
    const { container } = render(<ChartInfo active language={language} label={2030} format={String} payload={[
      { name: labels.bauScenarioGroup, value: 4.99, dataKey: 'bauPlottedValue', color: '#b8322b' },
      { name: labels.calendarShiftScenarioGroup, value: 5.25, dataKey: 'adaptationPlottedValue', color: '#217348' },
    ]} />)

    const [baseline, adaptation] = container.querySelectorAll('dt')
    expect(baseline.querySelector('.chart-tooltip-mobile-label')).toHaveTextContent('BAU')
    expect(baseline.querySelector('.chart-tooltip-desktop-label')).toHaveTextContent(labels.bauScenarioGroup)
    expect(adaptation.querySelector('.chart-tooltip-mobile-label')).toHaveTextContent(labels.calendarShiftScenarioGroup)
    expect(adaptation.querySelector('.chart-tooltip-desktop-label')).toHaveTextContent(labels.calendarShiftScenarioGroup)
    expect(baseline.querySelector('.chart-info-swatch')).toHaveStyle({ backgroundColor: '#b8322b' })
    expect(adaptation.querySelector('.chart-info-swatch')).toHaveStyle({ backgroundColor: '#217348' })
  })

  it('renders the supplied unit with tooltip values', () => {
    render(<ChartInfo active label={2030} yearLabel="Year" format={(value) => value.toFixed(2)} unit="t/ha" payload={[{ name: 'Yield', value: 4.25, color: '#217348' }]} />)

    expect(screen.getByRole('status')).toHaveTextContent('Year 2030')
    expect(screen.getByText('4.25')).toBeInTheDocument()
    expect(screen.getByText('t/ha')).toHaveClass('chart-info-unit')
  })
})
