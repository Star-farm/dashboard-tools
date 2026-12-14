export const mapColors = ['#f1ecc4', '#e0e7b7', '#c6d6a4', '#a9c793', '#8eb886', '#6ca174', '#508a62', '#254f3d']

export const incomeMapColors = ['#c7443e', '#e8efdb', '#d2e2c1', '#bcd5aa', '#a5c796', '#83b184', '#60976e', '#284f3c']

export function colorFor(value: number | null, breaks: readonly number[]): string {
  if (value === null || !Number.isFinite(value) || breaks.length !== 6) return '#dce1d8'
  const index = breaks.slice(1, 5).filter((limit) => value > limit).length
  return mapColors[index]
}
