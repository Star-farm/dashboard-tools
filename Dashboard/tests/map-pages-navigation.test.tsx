import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import HeaderNavigation from '../src/app/HeaderNavigation'
import App from '../src/app/App'

vi.mock('../src/features/map/Scenario2DataPage', () => ({ default: () => <h1>Scenario 2 information page</h1> }))
vi.mock('../src/features/map/Scenario2ComparisonPage', () => ({ default: () => <h1>Scenario 2 comparison page</h1> }))
describe('Scenario 2 data destinations', () => {
  it('shows the information, comparison, and map links in the data menu', () => {
    render(<HeaderNavigation language="en" page="scenario2Information" />)
    const trigger = screen.getByRole('button', { name: 'Sustainable farming' })
    expect(trigger).toHaveAttribute('aria-current', 'location')
    fireEvent.click(trigger)
    fireEvent.click(screen.getByRole('button', { name: 'Overview' }))
    expect(screen.getByRole('link', { name: 'Information dashboard' })).toHaveAttribute('href', '#scenario-2-data-overview')
    expect(screen.getByRole('link', { name: 'Comparison dashboard' })).toHaveAttribute('href', '#scenario-2-data-comparison')
    expect(screen.getByRole('link', { name: 'Map' })).toHaveAttribute('href', '#map-scenario-2')
  })

  it('routes the Scenario 2 comparison hash to its page', async () => {
    window.history.replaceState(null, '', '#scenario-2-data-comparison')
    render(<App />)
    expect(await screen.findByRole('heading', { level: 1, name: 'Scenario 2 comparison page' })).toBeInTheDocument()
  })
})
