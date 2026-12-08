import { readdir, readFile, mkdir, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { join, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const sourceRoot = join(root, 'src', 'data', 'model-seasons')
const outputRoot = join(root, 'public', 'map-data', 'model-seasons')
const plotValuesRoot = join(outputRoot, 'plot-values')
const provinces = new Map([
  ['An Giang', 'an-giang'],
  ['Dong Thap', 'dong-thap'],
  ['Vinh Long', 'vinh-long'],
])
const analysisMetrics = {
  income: 'Net Income',
  straw: 'Straw Value',
  cost: 'Production Cost',
  labor: 'Labor Intensity',
  yield: 'Avg Yield',
  margin: 'Profit Margin',
  water: 'Water Usage',
  fertilizer: 'Fertilizer Usage',
  pesticides: 'Pesticide Usage',
  methane: 'Methane Emissions',
  intensity: 'Emission Intensity',
}

async function listFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true })
  const nested = await Promise.all(entries.map(async (entry) => {
    const path = join(directory, entry.name)
    return entry.isDirectory() ? listFiles(path) : [path]
  }))
  return nested.flat()
}

function metricRowsFromCsv(source, rows) {
  const header = rows[0].split(',')
  const plotColumns = header.slice(6).map(Number)
  if (!plotColumns.length || plotColumns.some((plot, index) => plot !== index)) {
    throw new Error(`${source} must contain sequential plot columns starting at zero`)
  }

  const harvestsByRun = new Map()
  for (const line of rows.slice(1)) {
    if (!line) continue
    const fields = line.split(',')
    const type = fields[0]
    if (type !== 'yield' && type !== 'income') continue
    const year = Number(fields[2]), month = Number(fields[3]), day = Number(fields[4])
    const id = `${year}|${fields[1]}|${fields[5]}`
    const date = `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
    const key = `${id}|${date}`
    let harvest = harvestsByRun.get(id)
    if (!harvest) {
      harvest = new Map()
      harvestsByRun.set(id, harvest)
    }
    let record = harvest.get(key)
    if (!record) {
      record = {
        year,
        date,
        sums: { yield: 0, income: 0 },
        counts: { yield: 0, income: 0 },
        plotSums: { yield: Array(plotColumns.length).fill(0), income: Array(plotColumns.length).fill(0) },
        plotCounts: { yield: Array(plotColumns.length).fill(0), income: Array(plotColumns.length).fill(0) },
      }
      harvest.set(key, record)
    }
    for (const [plot, raw] of fields.slice(6).entries()) {
      if (raw === '') continue
      const value = Number(raw)
      if (!Number.isFinite(value)) continue
      record.sums[type] += value
      record.counts[type]++
      record.plotSums[type][plot] += value
      record.plotCounts[type][plot]++
    }
  }

  const byYearSeason = new Map()
  const add = (year, season, record) => {
    const key = `${year}|${season}`
    let group = byYearSeason.get(key)
    if (!group) {
      group = {
        year,
        season,
        sums: { yield: 0, income: 0 },
        counts: { yield: 0, income: 0 },
        plotSums: { yield: Array(plotColumns.length).fill(0), income: Array(plotColumns.length).fill(0) },
        plotCounts: { yield: Array(plotColumns.length).fill(0), income: Array(plotColumns.length).fill(0) },
      }
      byYearSeason.set(key, group)
    }
    for (const type of ['yield', 'income']) {
      group.sums[type] += record.sums[type]
      group.counts[type] += record.counts[type]
      for (let plot = 0; plot < plotColumns.length; plot++) {
        group.plotSums[type][plot] += record.plotSums[type][plot]
        group.plotCounts[type][plot] += record.plotCounts[type][plot]
      }
    }
  }

  for (const harvests of harvestsByRun.values()) {
    const ordered = [...harvests.values()].sort((a, b) => a.date.localeCompare(b.date))
    const byYear = new Map()
    for (const record of ordered) {
      const rank = (byYear.get(record.year) ?? 0) + 1
      byYear.set(record.year, rank)
      add(record.year, rank, record)
      add(record.year, 0, record)
    }
  }

  return { plotCount: plotColumns.length, records: [...byYearSeason.values()]
    .sort((a, b) => a.year - b.year || a.season - b.season)
    .map(({ year, season, sums, counts, plotSums, plotCounts }) => ({
      year,
      season,
      yield: counts.yield ? { value: sums.yield / counts.yield, count: counts.yield } : { value: null, count: 0 },
      income: counts.income ? { value: sums.income / counts.income, count: counts.income } : { value: null, count: 0 },
      plotValues: Object.fromEntries(['yield', 'income'].map((type) => [type, plotSums[type].map((sum, plot) => plotCounts[type][plot] ? sum / plotCounts[type][plot] : null)])),
    })) }
}

function analysisRecordsFromCsv(source, rows) {
  const header = rows[0].split(',')
  const required = Object.values(analysisMetrics).concat('AWD Adoption')
  const missing = required.filter((column) => !header.includes(column))
  if (missing.length) throw new Error(`${source} is missing analysis columns: ${missing.join(', ')}`)
  const indexes = Object.fromEntries(header.map((column, index) => [column, index]))
  const columns = [...Object.keys(analysisMetrics), 'awd']
  const byRun = new Map()

  for (const line of rows.slice(1)) {
    if (!line) continue
    const fields = line.split(',')
    const year = Number(fields[indexes.year]), month = Number(fields[indexes.month]), day = Number(fields[indexes.day])
    const id = `${year}|${fields[indexes.id_sim]}|${fields[indexes.seed]}`
    const date = `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
    let run = byRun.get(id)
    if (!run) {
      run = new Map()
      byRun.set(id, run)
    }
    const sums = Object.fromEntries(columns.map((metric) => [metric, 0]))
    const counts = Object.fromEntries(columns.map((metric) => [metric, 0]))
    for (const [metric, column] of Object.entries({ ...analysisMetrics, awd: 'AWD Adoption' })) {
      const raw = fields[indexes[column]]
      if (raw === '') continue
      const value = Number(raw)
      if (!Number.isFinite(value)) continue
      sums[metric] += value
      counts[metric]++
    }
    const key = `${id}|${date}`
    const current = run.get(key)
    if (current) {
      for (const metric of columns) {
        current.sums[metric] += sums[metric]
        current.counts[metric] += counts[metric]
      }
    } else run.set(key, { year, date, sums, counts })
  }

  const byYearSeason = new Map()
  const add = (year, season, record) => {
    const key = `${year}|${season}`
    let group = byYearSeason.get(key)
    if (!group) {
      group = { year, season, sums: Object.fromEntries(columns.map((metric) => [metric, 0])), counts: Object.fromEntries(columns.map((metric) => [metric, 0])) }
      byYearSeason.set(key, group)
    }
    for (const metric of columns) {
      group.sums[metric] += record.sums[metric]
      group.counts[metric] += record.counts[metric]
    }
  }

  for (const runs of byRun.values()) {
    const ordered = [...runs.values()].sort((a, b) => a.date.localeCompare(b.date))
    const ranks = new Map()
    for (const record of ordered) {
      const rank = (ranks.get(record.year) ?? 0) + 1
      ranks.set(record.year, rank)
      add(record.year, rank, record)
      add(record.year, 0, record)
    }
  }

  return [...byYearSeason.values()].sort((a, b) => a.year - b.year || a.season - b.season).map((group) => {
    const metrics = Object.fromEntries(columns.map((metric) => [metric, {
      value: group.counts[metric] ? group.sums[metric] / group.counts[metric] : null,
      count: group.counts[metric],
    }]))
    metrics.roi = metrics.income.count && metrics.cost.count && metrics.cost.value > 0
      ? { value: metrics.income.value / metrics.cost.value * 100, count: Math.min(metrics.income.count, metrics.cost.count) }
      : { value: null, count: 0 }
    return { year: group.year, season: group.season, metrics }
  })
}

function parseSourcePath(path) {
  const parts = relative(sourceRoot, path).split(sep)
  const [scenarioName, provinceName, , , fileName] = parts
  const province = provinces.get(provinceName)
  if (!province || !/^scenario [1-4]$/.test(scenarioName) || !fileName.startsWith(`plot_yield_data_${provinceName}_`)) return null
  const variantId = fileName
    .slice(`plot_yield_data_${provinceName}_`.length)
    .replace(/\.csv$/i, '')
  return { scenarioId: scenarioName.replace(' ', '-'), province, variantId }
}

const sources = (await listFiles(sourceRoot)).filter((path) => /plot_yield_data_.*\.csv$/i.test(path)).sort()
const dataByProvince = new Map([...provinces.values()].map((province) => [province, []]))

for (const path of sources) {
  const parsed = parseSourcePath(path)
  if (!parsed) continue
  const raw = await readFile(path, 'utf8')
  const { plotCount, records: recordsWithPlotValues } = metricRowsFromCsv(relative(sourceRoot, path), raw.trimEnd().split(/\r?\n/))
  const analysisPath = path.replace('plot_yield_data_', 'seasonal_data_')
  const analysisRaw = await readFile(analysisPath, 'utf8')
  const analysisRecords = analysisRecordsFromCsv(relative(sourceRoot, analysisPath), analysisRaw.trimEnd().split(/\r?\n/))
  const sourceName = relative(sourceRoot, path).split(sep).join('/')
  const plotDataFile = `model-seasons/plot-values/${parsed.province}/${createHash('sha256').update(sourceName).digest('hex').slice(0, 16)}.json`
  const plotValueRecords = recordsWithPlotValues.map(({ year, season, plotValues }) => ({ year, season, plotValues }))
  const plotValuePath = join(root, 'public', 'map-data', plotDataFile)
  await mkdir(join(plotValuesRoot, parsed.province), { recursive: true })
  await writeFile(plotValuePath, `${JSON.stringify({ version: 1, province: parsed.province, variantId: parsed.variantId, plotCount, records: plotValueRecords })}\n`)
  const records = recordsWithPlotValues.map(({ plotValues, ...record }) => record)
  const harvests = records.filter((record) => record.season > 0)
  const runIds = new Set(raw.split(/\r?\n/).slice(1).map((line) => line.split(',')[1]).filter(Boolean))
  const years = harvests.map((record) => record.year)
  dataByProvince.get(parsed.province).push({
    id: `${parsed.scenarioId}|${parsed.variantId}`,
    scenarioId: parsed.scenarioId,
    variantId: parsed.variantId,
    source: sourceName,
    plotDataFile,
    plotCount,
    simulationCount: runIds.size,
    yearStart: Math.min(...years),
    yearEnd: Math.max(...years),
    maxHarvests: Math.max(...harvests.map((record) => record.season)),
    records,
    analysisRecords,
  })
}

await mkdir(outputRoot, { recursive: true })
for (const [province, variants] of dataByProvince) {
  variants.sort((a, b) => a.scenarioId.localeCompare(b.scenarioId) || a.variantId.localeCompare(b.variantId))
  const payload = { version: 1, province, aggregation: 'unweighted-plot-observation-mean', variants }
  await writeFile(join(outputRoot, `${province}.json`), `${JSON.stringify(payload)}\n`)
  console.log(`${province}: ${variants.length} variants`)
}

const mapManifest = {
  version: 1,
  provinces: Object.fromEntries([...dataByProvince].map(([province, variants]) => [
    province,
    variants.map(({ id, scenarioId, variantId, plotDataFile, yearStart, yearEnd, maxHarvests, records }) => ({
      id, scenarioId, variantId, plotDataFile, yearStart, yearEnd, maxHarvests, records,
    })),
  ])),
}
await writeFile(join(outputRoot, 'map-manifest.json'), `${JSON.stringify(mapManifest)}\n`)
