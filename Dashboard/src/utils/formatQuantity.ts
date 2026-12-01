export function formatQuantity(value: number | string, unit: string): string {
  return unit === '%'
    ? `${value}%`
    : unit
      ? [value, unit].join(' ')
      : String(value)
}
