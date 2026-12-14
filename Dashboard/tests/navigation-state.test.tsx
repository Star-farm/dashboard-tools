import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import App from '../src/app/App'

describe('removed topic routes', () => {
  it.each(['#economics-overview', '#resources-overview', '#environment-overview', '#future', '#map', '#soil-map', '#scenario-details', '#home-explore', '#datasets', '#partners'])('%s is no longer a page', (hash) => {
    window.history.replaceState(null, '', hash)
    render(<App />)
    expect(screen.getByRole('heading', { level: 1, name: '404' })).toBeInTheDocument()
  })
})
