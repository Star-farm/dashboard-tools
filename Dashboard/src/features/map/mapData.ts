export const mapColors = ['#f1ecc4', '#c6d6a4', '#8eb886', '#508a62', '#254f3d']

export const incomeMapColors = [
  '#c7443e',
  '#dce9c8',
  '#a5c796',
  '#60976e',
  '#284f3c',
]

export function colorFor(value: number | null, breaks: readonly number[]): string {
  if (value === null || !Number.isFinite(value) || breaks.length !== 6) return '#dce1d8'
  const index = breaks.slice(1, 5).filter((limit) => value > limit).length
  return mapColors[index]
}
