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
  activeRice: 'Active Rice Area',
  activeShrimp: 'Active Shrimp Area',
  pureRice: 'Pure Rice Area',
  fertilizerBulk: 'Fertilizer Bulk Quantity',
  pesticideQuantity: 'Pesticide Quantity',
  pesticideActive: 'Pesticide Active Ingredient',
  eiq: 'Pesticide Ecotoxicity EIQ',
  n2o: 'N2O Emissions',
  totalGhg: 'Total GHG Emissions',
  nitrogenLeaching: 'Nitrogen Leaching',
  peakSalinity: 'Peak Salinity Exposure',
  soilHealth: 'Soil Health Index',
  waterPollution: 'Water Pollution Index',
}

async function listFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true })
  const nested = await Promise.all(entries.map(async (entry) => {
    const path = join(directory, entry.name)
    return entry.isDirectory() ? listFiles(path) : [path]
  }))
  return nested.flat()
}

const categoryLayers = new Set(['cropping_system', 'fertilizer_type', 'pesticide_type'])
const plotLayers = [
  ...categoryLayers, 'profit_margin', 'fertilizer_n_kg_ha', 'fertilizer_product_kg_ha',
  'pesticide_count', 'pesticide_kg_ha', 'pesticide_ai_kg_ha', 'pesticide_eiq_ha',
  'nitrogen_leaching_kg_ha', 'methane_kg_ha', 'total_ghg_co2e_ha', 'water_pumped_mm',
  'max_salinity_g_l', 'salinity_stress_days', 'heat_sterility_pct', 'pollution_level', 'soil_health',
]
const plotMetrics = ['yield', 'income', ...plotLayers]

function indexPlotRows(source, rows) {
  const columns = rows[0].split(',').slice(6)
  if (!columns.length || columns.some((plot, index) => Number(plot) !== index)) {
    throw new Error(`${source} must contain sequential plot columns starting at zero`)
  }
  const byRun = new Map()
  const runIds = new Set()
  let rejected = 0
  for (const line of rows.slice(1)) {
    if (!line) continue
    const [type, run, year, month, day, seed] = line.split(',', 6)
    if (type === 'practice' || type === 'prod_type') continue
    if (!plotMetrics.includes(type) || !run || !seed || !Number.isInteger(+year) || !(+month >= 1 && +month <= 12 && +day >= 1 && +day <= 31)) {
      rejected++
      continue
    }
    runIds.add(run)
    const id = `${year}|${run}|${seed}`
    if (!byRun.has(id)) byRun.set(id, new Map())
    const dates = byRun.get(id)
    const date = +month * 100 + +day
    if (!dates.has(date)) dates.set(date, { year: +year, date, lines: new Map() })
    const lines = dates.get(date).lines
    if (!lines.has(type)) lines.set(type, [])
    lines.get(type).push(line)
  }
  const harvests = []
  for (const dates of byRun.values()) {
    const ordered = [...dates.values()].sort((a, b) => a.date - b.date)
    ordered.forEach((record, index) => harvests.push({ ...record, season: index + 1 }))
  }
  if (!harvests.length) throw new Error(`No plot harvests in ${source}`)
  return { harvests, plotCount: columns.length, simulationCount: runIds.size, rejected, invalidLabels: 0 }
}

function aggregateLayer(index, type) {
  const { harvests, plotCount } = index
  const categories = categoryLayers.has(type) ? [] : undefined
  const groups = new Map()
  function groupFor(year, season) {
    const key = `${year}|${season}`
    if (!groups.has(key)) {
      groups.set(key, {
        year, season, sum: 0, count: 0,
        sums: new Float64Array(plotCount), counts: new Uint32Array(plotCount), votes: [],
      })
    }
    return groups.get(key)
  }
  let accepted = 0
  for (const { year, season, lines } of harvests) {
    const annual = groupFor(year, 0)
    const seasonal = groupFor(year, season)
    for (const line of lines.get(type) ?? []) {
      const fields = line.split(',')
      if (fields.length !== plotCount + 6) {
        index.rejected++
        continue
      }
      accepted++
      let sum = 0, count = 0
      for (let i = 0; i < plotCount; i++) {
        const raw = fields[i + 6]
        if (!raw) continue
        if (categories) {
          if (raw === 'BROAD_SPD_SPECTRUM_CHEMICAL') {
            index.invalidLabels++
            continue
          }
          let category = categories.indexOf(raw)
          if (category === -1) category = categories.push(raw) - 1
          annual.votes[category] ??= new Uint32Array(plotCount)
          seasonal.votes[category] ??= new Uint32Array(plotCount)
          annual.votes[category][i]++
          seasonal.votes[category][i]++
        } else {
          const value = Number(raw)
          if (!Number.isFinite(value)) continue
          sum += value
          count++
          annual.sums[i] += value
          seasonal.sums[i] += value
          annual.counts[i]++
          seasonal.counts[i]++
        }
      }
      annual.sum += sum
      seasonal.sum += sum
      annual.count += count
      seasonal.count += count
    }
  }
  if (!accepted) throw new Error(`Missing plot metric ${type}`)
  const summary = type === 'yield' || type === 'income'
  const records = [...groups.values()].sort((a, b) => a.year - b.year || a.season - b.season)
    .map(({ year, season, sums, counts, votes, sum, count }) => {
      const values = Array.from({ length: plotCount }, (_, i) => {
        if (categories) {
          let mode = null, best = 0
          votes.forEach((group, category) => {
            if (group[i] > best) {
              best = group[i]
              mode = category
            }
          })
          return mode
        }
        if (!counts[i]) return null
        const mean = sums[i] / counts[i]
        return summary ? mean : Math.round(mean * 10000) / 10000
      })
      const measure = summary ? { value: count ? sum / count : null, count } : undefined
      return { year, season, values, measure }
    })
  return { records, categories }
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
  const index = indexPlotRows(relative(sourceRoot, path), raw.trimEnd().split(/\r?\n/))
  const { plotCount, simulationCount } = index
  const yields = aggregateLayer(index, 'yield').records
  const incomes = aggregateLayer(index, 'income').records
  const records = yields.map(({ year, season, measure }, i) => ({
    year, season, yield: measure, income: incomes[i].measure,
  }))
  const analysisPath = path.replace('plot_yield_data_', 'seasonal_data_')
  const analysisRaw = await readFile(analysisPath, 'utf8')
  const analysisRecords = analysisRecordsFromCsv(relative(sourceRoot, analysisPath), analysisRaw.trimEnd().split(/\r?\n/))
  const sourceName = relative(sourceRoot, path).split(sep).join('/')
  const plotDataFile = `model-seasons/plot-values/${parsed.province}/${createHash('sha256').update(sourceName).digest('hex').slice(0, 16)}.json`
  const plotValueRecords = yields.map(({ year, season, values }, i) => ({ year, season, plotValues: { yield: values, income: incomes[i].values } }))
  const plotValuePath = join(root, 'public', 'map-data', plotDataFile)
  await mkdir(join(plotValuesRoot, parsed.province), { recursive: true })
  await writeFile(plotValuePath, `${JSON.stringify({ version: 1, province: parsed.province, variantId: parsed.variantId, plotCount, records: plotValueRecords })}\n`)
  for (const type of plotLayers) {
    const layer = aggregateLayer(index, type)
    await writeFile(plotValuePath.replace(/\.json$/, `.${type}.json`), `${JSON.stringify(layer)}\n`)
  }
  if (index.rejected || index.invalidLabels) {
    console.warn(`${sourceName}: excluded ${index.rejected} malformed rows and ${index.invalidLabels} malformed labels`)
  }
  const harvests = records.filter((record) => record.season > 0)
  const years = harvests.map((record) => record.year)
  dataByProvince.get(parsed.province).push({
    id: `${parsed.scenarioId}|${parsed.variantId}`,
    scenarioId: parsed.scenarioId,
    variantId: parsed.variantId,
    source: sourceName,
    plotDataFile,
    plotCount,
    simulationCount,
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
