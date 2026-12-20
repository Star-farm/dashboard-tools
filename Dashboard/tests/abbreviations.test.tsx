import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import EmphasizedNumbers from '../src/components/EmphasizedNumbers'
import ScenarioAbbreviations from '../src/components/ScenarioAbbreviations'
import { scenario1DataText } from '../src/features/map/scenario1DataText'
import { translations } from '../src/i18n'

describe.each(['vi', 'en'] as const)('Scenario 1 comparison in %s', (language) => {
  const t = scenario1DataText(language)

  it('emphasizes the El Niño adaptation and income change in the summary', () => {
    const summary = t.comparisonSummary('economy',
      { favorable: 1, unfavorable: 0, unchanged: 0, total: 1 },
      [{ metric: 'income', label: language === 'vi' ? 'Thu nhập' : 'Income', adaptation: 110, baseline: 100 }],
      '2030', t.calendarShiftScenarioGroup, t.bauScenarioGroup)
    const { container } = render(<EmphasizedNumbers text={summary} emphasisTerms={[t.calendarShiftScenarioGroup]} />)
    expect(screen.getAllByText(t.calendarShiftScenarioGroup, { selector: 'strong' })).toHaveLength(2)
    expect(screen.getByText('10%', { selector: 'strong' })).toBeInTheDocument()
    expect(container.querySelector('abbr')).not.toBeInTheDocument()
  })

  it('opens the localized baseline definition on focus and dismisses it on blur', () => {
    render(<ScenarioAbbreviations text={t.bauScenarioGroup} language={language} />)
    const baseline = screen.getByText(t.bauScenarioGroup, { selector: 'abbr' })
    expect(baseline).not.toHaveAttribute('title')
    fireEvent.focus(baseline)
    const tooltip = screen.getByRole('tooltip')
    expect(tooltip).toHaveTextContent(translations[language].abbrBauHeading)
    expect(baseline).toHaveAttribute('aria-label', `${t.bauScenarioGroup}: ${tooltip.textContent}`)
    fireEvent.blur(baseline)
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument()
  })
})
