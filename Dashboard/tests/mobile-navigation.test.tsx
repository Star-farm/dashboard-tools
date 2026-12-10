import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, fireEvent, render, screen, within } from '@testing-library/react'
import App from '../src/app/App'

describe('mobile header menu', () => {
  let mobile: boolean
  let viewportChanged: (() => void) | undefined
  beforeEach(() => {
    mobile = true
    vi.spyOn(window, 'scrollY', 'get').mockReturnValue(0)
    viewportChanged = undefined
    vi.stubGlobal('matchMedia', () => ({ matches: mobile, addEventListener: (_event: string, callback: () => void) => { viewportChanged = callback }, removeEventListener: () => {} }))
    HTMLDialogElement.prototype.showModal = vi.fn(function (this: HTMLDialogElement) { this.setAttribute('open', '') })
    HTMLDialogElement.prototype.close = vi.fn(function (this: HTMLDialogElement) { this.removeAttribute('open') })
  })
  afterEach(() => {
    vi.unstubAllGlobals()
    Reflect.deleteProperty(HTMLDialogElement.prototype, 'showModal')
    Reflect.deleteProperty(HTMLDialogElement.prototype, 'close')
  })

  it('keeps the modal menu open while the page scrolls', () => {
    render(<App />)
    const scroll = (y: number) => { vi.spyOn(window, 'scrollY', 'get').mockReturnValue(y); fireEvent.scroll(window) }
    fireEvent.click(screen.getByRole('button', { name: 'Open menu' }))
    scroll(300)
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Close menu' }))
    scroll(340)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('switches language and closes after choosing a supported page', async () => {
    document.body.style.overflow = 'auto'
    render(<App />)
    const trigger = screen.getByRole('button', { name: 'Open menu' })
    fireEvent.click(trigger)
    const dialog = screen.getByRole('dialog', { name: 'Main menu' })
    expect(trigger).toHaveAttribute('aria-expanded', 'true')
    fireEvent.click(within(dialog).getByRole('button', { name: 'English' }))
    expect(screen.getByRole('heading', { name: 'Glossary' })).toBeInTheDocument()
    fireEvent.click(within(dialog).getByRole('link', { name: 'Home' }))
    expect(await screen.findByRole('heading', { name: /The impact of the/ })).toBeInTheDocument()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(document.body.style.overflow).toBe('auto')
    document.body.style.overflow = ''
  })

  it('opens an active scenario submenu before following its information link', async () => {
    window.history.replaceState(null, '', '#home')
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'Open menu' }))
    const dialog = screen.getByRole('dialog')
    fireEvent.click(within(dialog).getByRole('button', { name: 'Scenario 1' }))
    fireEvent.click(within(dialog).getByRole('button', { name: 'Overview' }))
    fireEvent.click(within(dialog).getByRole('link', { name: 'Information dashboard' }))
    expect(await screen.findByRole('heading', { level: 1 })).toBeInTheDocument()
    expect(window.location.hash).toBe('#scenario-1-data-overview')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('does not list the removed topics and still allows scenario menus to expand', () => {
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'Open menu' }))
    const dialog = screen.getByRole('dialog')
    for (const label of ['Economics', 'Resources', 'Environment']) expect(within(dialog).queryByRole('button', { name: label })).not.toBeInTheDocument()
    const scenario = within(dialog).getByRole('button', { name: 'Scenario 1' })
    fireEvent.click(scenario)
    expect(within(dialog).getByRole('button', { name: 'Overview' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Close menu' }))
  })

  it('restores desktop navigation when the viewport changes', () => {
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'Open menu' }))
    act(() => { mobile = false; viewportChanged?.() })
    expect(screen.queryByRole('button', { name: 'Open menu' })).not.toBeInTheDocument()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByRole('navigation', { name: 'Main menu' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'English' })).toBeInTheDocument()
    expect(document.body.style.overflow).not.toBe('hidden')
  })
})
