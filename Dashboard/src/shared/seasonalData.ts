import { parseCsv } from '../utils/csv.ts'
import { scenarioMetrics, type ScenarioMetric } from './scenarioTypes.ts'

const cropPeriods = ['early', 'middle', 'late'] as const
type CropPeriod = typeof cropPeriods[number]
const bau3Conditions = ['severeShortage', 'severeNormal', 'mildShortage', 'mildNormal'] as const
type Bau3Condition = typeof bau3Conditions[number]
type SeasonalFamily = 'bau3s' | 'bau2s' | 'bauss' | 'oneMha' | 'bau'
export type SeasonalMetric = ScenarioMetric | 'awd'
const metrics: SeasonalMetric[] = [...scenarioMetrics.map((metric) => metric.id), 'awd']
const cropFamilies: SeasonalFamily[] = ['bau3s', 'bau2s', 'bauss', 'oneMha', 'bau']
interface SeasonalStats { mean: number }
interface SeasonalRow {
  awd: 'with' | 'without' | 'mixed'
  code: string
  family: SeasonalFamily
  condition: Bau3Condition
  year: number
  period: CropPeriod
  USD: Partial<Record<SeasonalMetric, SeasonalStats | null>>
  VND: Partial<Record<SeasonalMetric, SeasonalStats | null>>
}
interface SeasonalData { startYear: number; endYear: number; rows: SeasonalRow[] }
interface PackedSeasonalData {
  startYear: number; endYear: number; metrics: SeasonalMetric[]
  rows: [code: string, family: number, condition: number, year: number, period: number, awd: number, usd: (number | null)[], vnd: (number | null)[]][]
}


function recordingPeriod(month: number): CropPeriod {
  return month <= 4 ? 'early' : month <= 9 ? 'middle' : 'late'
}

function summarize(values: number[]): SeasonalStats | null {
  if (!values.length) return null
  return { mean: values.reduce((sum, value) => sum + value, 0) / values.length }
}

function aggregate(source: string) {
  const [headers, ...records] = parseCsv(source)
  const required = ['datetime', 'Scenario Group', 'Season Type', 'Climate Type', 'Resource Scenario', 'Net Income', 'Avg Yield']
  if (!headers || required.some((column) => !headers.includes(column))) throw new Error('Seasonal CSV is missing required columns.')
  const indexes = Object.fromEntries(headers.map((column, index) => [column, index]))
  const columns = scenarioMetrics.flatMap(({ id, column }) =>
    column && headers.includes(column) ? [{ id, column, index: indexes[column] }] : [])
  const hasAwd = headers.includes('AWD Adoption')
  const buckets = new Map<string, Pick<SeasonalRow, 'family' | 'condition' | 'year' | 'period' | 'code'> & { dates: [string, string]; values: Record<SeasonalMetric, number[]>; count: number }>()
  for (const record of records) {
    if (record.length !== headers.length) throw new Error('Seasonal CSV contains an invalid row.')
    const cell = (column: string) => record[indexes[column]].trim()
    const date = cell('datetime'), year = Number(date.slice(0, 4)), month = Number(date.slice(5, 7))
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || month < 1 || month > 12 || !Number.isFinite(Date.parse(date)) || new Date(date).toISOString().slice(0, 10) !== date) throw new Error('Seasonal CSV contains an invalid date.')
    if (year < 2027 || year > 2050) continue
    const group = cell('Scenario Group')
    const system = cell('Season Type')
    const isBau = ['Business As Usual', 'Thường lệ'].includes(group)
    if (!isBau && group !== '1Mha') continue
    const detail: SeasonalFamily | null = !isBau ? 'oneMha'
      : ['3 Seasons', '3 vụ'].includes(system) ? 'bau3s'
      : ['2 Seasons', '2 vụ'].includes(system) ? 'bau2s'
      : ['Sustainable', 'Bền vững'].includes(system) ? 'bauss' : null
    const climate = cell('Climate Type'), resource = cell('Resource Scenario')
    const mild = ['Mild Climate', 'Khí hậu ôn hòa'].includes(climate)
    if (!mild && !['Serve Climate', 'Severe Climate', 'Khí hậu khắc nghiệt'].includes(climate)) throw new Error('Seasonal CSV contains unknown weather.')
    const shortage = ['Resource Shortage', 'Khan hiếm tài nguyên'].includes(resource)
    if (!shortage && !['Normal Economy', 'Nền kinh tế bình thường'].includes(resource)) throw new Error('Seasonal CSV contains unknown resources.')
    const condition: Bau3Condition = mild ? shortage ? 'mildShortage' : 'mildNormal' : shortage ? 'severeShortage' : 'severeNormal'
    const period = recordingPeriod(month)
    const recordValues = (family: SeasonalFamily) => {
      const key = `${family}:${condition}:${year}:${period}`
      let bucket = buckets.get(key)
      if (!bucket) {
        const code = family !== 'bau' && headers.includes('Scenario Code') ? cell('Scenario Code') : `${family}:${condition}`
        const values = Object.fromEntries(metrics.map((metric) => [metric, [] as number[]])) as Record<SeasonalMetric, number[]>
        bucket = { family, condition, year, period, dates: [date, date], code, values, count: 0 }
        buckets.set(key, bucket)
      }
      bucket.count++
      if (date < bucket.dates[0]) bucket.dates[0] = date
      if (date > bucket.dates[1]) bucket.dates[1] = date
      return bucket.values
    }
    const values = recordValues(detail ?? 'bau')
    const overall = isBau && detail ? recordValues('bau') : null
    for (const { id: metric, column, index } of columns) {
      const raw = record[index].trim()
      if (raw === '') continue
      const value = Number(raw)
      if (!Number.isFinite(value)) throw new Error(`Seasonal CSV contains a non-finite ${column}.`)
      values[metric].push(value)
      overall?.[metric].push(value)
    }
    if (hasAwd) {
      const awd = cell('AWD Adoption')
      if (!['With AWD', 'Without AWD', 'Sử dụng AWD', 'Có AWD', 'Không có AWD', 'Không sử dụng AWD'].includes(awd)) throw new Error('Seasonal CSV contains unknown AWD adoption.')
      const adoption = ['With AWD', 'Sử dụng AWD', 'Có AWD'].includes(awd) ? 100 : 0
      values.awd.push(adoption)
      overall?.awd.push(adoption)
    }
  }
  return buckets
}

export function aggregateSeasonalData(master: string, combined: string): SeasonalData {
  const usd = aggregate(master), vnd = aggregate(combined)
  if (!usd.size || usd.size !== vnd.size) throw new Error('Seasonal sources have different populations.')
  const rows = [...usd.entries()].map(([key, bucket]): SeasonalRow => {
    const other = vnd.get(key)
    if (!other || bucket.count !== other.count || bucket.dates.join() !== other.dates.join()) throw new Error(`Seasonal sources do not match for ${key}.`)
    const values = (source: typeof bucket) => {
      const result = Object.fromEntries(metrics.map((metric) => [metric, summarize(source.values[metric])])) as Record<SeasonalMetric, SeasonalStats | null>
      result.roi = result.income && result.cost && result.cost.mean > 0 ? { mean: result.income.mean / result.cost.mean * 100 } : null
      return result
    }
    const USD = values(bucket), VND = values(other)
    return {
      family: bucket.family, condition: bucket.condition, year: bucket.year, period: bucket.period, code: bucket.code,
      awd: USD.awd?.mean === 100 ? 'with' : USD.awd?.mean === 0 ? 'without' : 'mixed',
      USD, VND,
    }
  })
  rows.sort((a, b) => a.year - b.year || bau3Conditions.indexOf(a.condition) - bau3Conditions.indexOf(b.condition) || cropPeriods.indexOf(a.period) - cropPeriods.indexOf(b.period) || a.family.localeCompare(b.family))
  const details = rows.filter(row => row.family !== 'bau')
  if (!details.length) throw new Error('Seasonal sources have different populations.')
  return { startYear: 2027, endYear: 2050, rows: [...details, ...rows.filter(row => row.family === 'bau')] }
}

const awdLabels = ['without', 'with', 'mixed'] as const
export function packSeasonalData(data: SeasonalData): PackedSeasonalData {
  return { startYear: data.startYear, endYear: data.endYear, metrics, rows: data.rows.map((row) => [row.code, cropFamilies.indexOf(row.family), bau3Conditions.indexOf(row.condition), row.year, cropPeriods.indexOf(row.period), awdLabels.indexOf(row.awd), metrics.map((metric) => row.USD[metric]?.mean ?? null), metrics.map((metric) => row.VND[metric]?.mean ?? null)]) }
}
