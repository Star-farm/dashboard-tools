import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import HeaderNavigation from '../src/app/HeaderNavigation'

describe('scenario navigation', () => {
  it.each([false, true])('opens supported scenario navigation without exposing removed topics (mobile: %s)', (mobile) => {
    const navigate = vi.fn()
    window.history.replaceState(null, '', '#home')
    render(<HeaderNavigation page="home" language="en" mobile={mobile} onNavigate={navigate} />)
    for (const name of ['Scenario 1', 'Scenario 2', 'Scenario 3', 'Scenario 4']) expect(screen.getByRole('button', { name })).toBeInTheDocument()
    for (const name of ['Economics', 'Resources', 'Environment']) expect(screen.queryByRole('button', { name })).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Scenario 1' }))
    expect(screen.getByRole('button', { name: 'Overview' })).toBeInTheDocument()
    expect(window.location.hash).toBe('#home')
    expect(navigate).not.toHaveBeenCalled()
  })
})
