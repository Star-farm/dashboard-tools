import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import HeaderNavigation from '../src/app/HeaderNavigation'

describe('supported header navigation', () => {
  it('shows current site pages and excludes removed topic menus', () => {
    render(<HeaderNavigation language="en" page="home" />)
    const navigation = screen.getByRole('navigation', { name: 'Main menu' })
    for (const name of ['Scenario 1', 'Scenario 2', 'Scenario 3', 'Scenario 4']) expect(within(navigation).getByRole('button', { name })).toBeInTheDocument()
    for (const name of ['Economics', 'Resources', 'Environment']) expect(within(navigation).queryByRole('button', { name })).not.toBeInTheDocument()
    expect(within(navigation).getByRole('link', { name: 'Scenario details' })).toHaveAttribute('href', '#scenario-details')
    expect(within(navigation).getByRole('link', { name: 'Province KPIs' })).toHaveAttribute('href', '#province-kpis')
  })

  it('opens an active scenario menu and navigates to its information page', () => {
    const onNavigate = vi.fn()
    render(<HeaderNavigation language="en" page="home" onNavigate={onNavigate} />)
    fireEvent.click(screen.getByRole('button', { name: 'Scenario 1' }))
    fireEvent.click(screen.getByRole('button', { name: 'Overview' }))
    const information = screen.getByRole('link', { name: 'Information dashboard' })
    expect(information).toHaveAttribute('href', '#scenario-1-data-overview')
    fireEvent.click(information)
    expect(onNavigate).toHaveBeenCalledOnce()
  })
})
