import type { Language } from '../i18n'

const formats = new Map<string, Intl.NumberFormat>()

export function formatDecimal(value: number, language: Language, maximumFractionDigits: number, minimumFractionDigits = 0) {
  const key = `${language}:${minimumFractionDigits}:${maximumFractionDigits}`
  let formatter = formats.get(key)
  if (!formatter) {
    formatter = new Intl.NumberFormat(language, { minimumFractionDigits, maximumFractionDigits })
    formats.set(key, formatter)
  }
  return formatter.format(value)
}

export function formatQuantity(value: number | string, unit: string): string {
  return unit === '%'
    ? `${value}%`
    : unit
      ? [value, unit].join(' ')
      : String(value)
}
