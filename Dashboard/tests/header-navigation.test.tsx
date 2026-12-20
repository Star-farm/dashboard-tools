import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import HeaderNavigation from '../src/app/HeaderNavigation'

describe('supported header navigation', () => {
  it('shows current site pages and excludes removed topic menus', () => {
    render(<HeaderNavigation language="en" page="home" />)
    const navigation = screen.getByRole('navigation', { name: 'Main menu' })
    for (const name of ['Climate & seasons', 'Sustainable farming', 'Farming diversification', 'Markets & contracts']) expect(within(navigation).getByRole('button', { name })).toBeInTheDocument()
    for (const name of ['Economics', 'Resources', 'Environment']) expect(within(navigation).queryByRole('button', { name })).not.toBeInTheDocument()
    expect(within(navigation).getByRole('link', { name: 'Home' })).toHaveAttribute('href', '#home')
    expect(within(navigation).getByRole('link', { name: 'Province details' })).toHaveAttribute('href', '#province-details')
  })

  it.each([false, true])('opens the menu before navigating to its information page (mobile: %s)', (mobile) => {
    window.history.replaceState(null, '', '#home')
    const onNavigate = vi.fn()
    render(<HeaderNavigation language="en" page="home" mobile={mobile} onNavigate={onNavigate} />)
    fireEvent.click(screen.getByRole('button', { name: 'Climate & seasons' }))
    fireEvent.click(screen.getByRole('button', { name: 'Overview' }))
    const information = screen.getByRole('link', { name: 'Information dashboard' })
    expect(information).toHaveAttribute('href', '#scenario-1-data-overview')
    expect(window.location.hash).toBe('#home')
    expect(onNavigate).not.toHaveBeenCalled()
    fireEvent.click(information)
    expect(onNavigate).toHaveBeenCalledOnce()
  })
})
