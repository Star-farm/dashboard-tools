export type Bau3Condition = 'severeShortage' | 'severeNormal' | 'mildShortage' | 'mildNormal'

export const SCENARIO_COLORS = { bau: '#b8322b', oneMha: '#217348' } as const
export const CHART_TICK = { fill: '#30452e', fontSize: 'var(--chart-axis-size)', fontWeight: 500 } as const
export const BAR_CURSOR = { fill: '#254f3d0a' } as const
export const LINE_CURSOR = { stroke: '#829074', strokeDasharray: '3 3' } as const
export const CONDITION_COLORS: Record<Bau3Condition, string> = {
  severeShortage: '#2868b2', severeNormal: '#8650a8', mildShortage: '#b65b15', mildNormal: '#287447',
}

export function scenarioColor(family: string) {
  return family === 'oneMha' ? SCENARIO_COLORS.oneMha : SCENARIO_COLORS.bau
}
