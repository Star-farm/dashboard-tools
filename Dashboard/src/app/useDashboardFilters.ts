import { useState } from 'react'
import { emptyEconomicFilters } from '../shared/economicsData'
import type { EconomicFilters } from '../shared/economicsData'

export function useDashboardFilters() {
  const [filters, update] = useState<EconomicFilters>(emptyEconomicFilters)
  function setFilters(next: EconomicFilters) {
    update(next)
  }
  return { filters, setFilters }
}
