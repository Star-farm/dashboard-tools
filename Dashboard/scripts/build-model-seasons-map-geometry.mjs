import { createHash } from 'node:crypto'
import { readFile, mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const sourceRoot = join(root, 'src', 'data', 'model-seasons')
const geometryRoot = join(sourceRoot, 'geometry-source')
const outputRoot = join(root, 'public', 'map-data', 'model-seasons')
const provinces = new Map([
  ['an-giang', 'An Giang'],
  ['dong-thap', 'Dong Thap'],
  ['vinh-long', 'Vinh Long'],
])
const sourceManifest = JSON.parse(await readFile(join(sourceRoot, 'source-manifest.json'), 'utf8'))

function sha256(bytes) {
  return createHash('sha256').update(bytes).digest('hex')
}

function simplify(points, tolerance = 100) {
  if (points.length < 4) return points
  const keep = new Set([0, points.length - 1])
  const stack = [[0, points.length - 1]]
  while (stack.length) {
    const [start, end] = stack.pop()
    const [ax, ay] = points[start], [bx, by] = points[end]
    const dx = bx - ax, dy = by - ay
    const length = dx * dx + dy * dy
    let largest = tolerance * tolerance, chosen
    for (let index = start + 1; index < end; index++) {
      const [x, y] = points[index]
      const ratio = length ? Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / length)) : 0
      const distance = (x - ax - ratio * dx) ** 2 + (y - ay - ratio * dy) ** 2
      if (distance > largest) { largest = distance; chosen = index }
    }
    if (chosen !== undefined) {
      keep.add(chosen)
      stack.push([start, chosen], [chosen, end])
    }
  }
  const result = [...keep].sort((a, b) => a - b).map((index) => points[index])
  return result.length >= 4 ? result : points
}

function readShapes(bytes, sourceSha256) {
  if (bytes.readInt32BE(0) !== 9994) throw new Error('Invalid shapefile header')
  const [xmin, ymin, xmax, ymax] = [36, 44, 52, 60].map((offset) => bytes.readDoubleLE(offset))
  const scale = 1000 / (xmax - xmin)
  const height = (ymax - ymin) * scale
  const project = ([x, y], precision = 100) => [Math.round((x - xmin) * scale * precision) / precision, Math.round((ymax - y) * scale * precision) / precision]
  const plots = []
  let offset = 100
  while (offset < bytes.length) {
    const record = bytes.readInt32BE(offset)
    const contentLength = bytes.readInt32BE(offset + 4) * 2
    offset += 8
    const start = offset
    const type = bytes.readInt32LE(start)
    if (![5, 15, 25].includes(type)) throw new Error(`Unsupported polygon shape type ${type}`)
    const [recordXMin, recordYMin, recordXMax, recordYMax] = [4, 12, 20, 28].map((position) => bytes.readDoubleLE(start + position))
    const partCount = bytes.readInt32LE(start + 36)
    const pointCount = bytes.readInt32LE(start + 40)
    const starts = Array.from({ length: partCount + 1 }, (_, index) => index < partCount ? bytes.readInt32LE(start + 44 + index * 4) : pointCount)
    const pointStart = start + 44 + partCount * 4
    const points = Array.from({ length: pointCount }, (_, index) => [bytes.readDoubleLE(pointStart + index * 16), bytes.readDoubleLE(pointStart + index * 16 + 8)])
    const rings = starts.slice(0, -1).map((ringStart, index) => points.slice(ringStart, starts[index + 1]))
    const area = Math.abs(rings.reduce((total, ring) => total + ring.slice(0, -1).reduce((sum, point, index) => {
      const next = ring[index + 1]
      return sum + point[0] * next[1] - next[0] * point[1]
    }, 0), 0)) / 20000
    const path = rings.map((ring) => {
      const reduced = simplify(ring).map((point) => project(point, 10))
      return `M${reduced.map(([x, y]) => `${x},${y}`).join('L')}Z`
    }).join('')
    plots.push({
      id: plots.length,
      record,
      areaHa: Math.round(area * 100) / 100,
      path,
      bounds: [
        project([recordXMin, recordYMax], 10)[0],
        project([recordXMin, recordYMax], 10)[1],
        project([recordXMax, recordYMin], 10)[0],
        project([recordXMax, recordYMin], 10)[1],
      ],
      center: project([(recordXMin + recordXMax) / 2, (recordYMin + recordYMax) / 2]),
    })
    offset = start + contentLength
  }
  if (offset !== bytes.length) throw new Error('Shapefile ends inside a polygon record')
  return {
    width: 1000,
    height: Math.round(height * 1000) / 1000,
    metersPerUnit: 1 / scale,
    crs: 'EPSG:32648',
    bounds: [xmin, ymin, xmax, ymax],
    plots,
    sourceSha256,
  }
}

async function csvPlotCounts(provinceName) {
  const files = sourceManifest.files.filter((item) => item.kind === 'plot-yield' && item.path.includes(`/${provinceName}/`))
  const counts = new Set()
  for (const file of files) {
    const content = await readFile(join(sourceRoot, file.path), 'utf8')
    counts.add(content.slice(0, content.indexOf('\n')).replace(/\r$/, '').split(',').length - 6)
  }
  if (!counts.size || counts.size !== 1) throw new Error(`Plot column count is missing or inconsistent for ${provinceName}`)
  return counts.values().next().value
}

await mkdir(join(outputRoot, 'geometry'), { recursive: true })
const manifest = {
  repository: 'Star-farm/Star-farm-models',
  sourceTreeSha: sourceManifest.sourceTreeSha,
  provinces: {},
}

for (const [province, folder] of provinces) {
  const inputRoot = join(geometryRoot, province)
  const inputs = Object.fromEntries(await Promise.all(['shp', 'shx', 'dbf', 'prj'].map(async (extension) => {
    const file = join(inputRoot, `plot_shapefile.${extension}`)
    const bytes = await readFile(file)
    return [extension, { file, bytes }]
  })))
  const { shp, shx, dbf, prj } = inputs
  const geometry = readShapes(shp.bytes, sha256(shp.bytes))
  const shpCount = geometry.plots.length
  const dbfCount = dbf.bytes.readUInt32LE(4)
  const shxCount = (shx.bytes.length - 100) / 8
  const csvCount = await csvPlotCounts(folder)
  if (!Number.isInteger(shxCount) || shpCount !== dbfCount || shpCount !== shxCount || shpCount !== csvCount) {
    throw new Error(`${province} count mismatch: SHP=${shpCount}, SHX=${shxCount}, DBF=${dbfCount}, CSV=${csvCount}`)
  }
  const projection = prj.bytes.toString('utf8')
  if (!projection.includes('WGS_1984_UTM_Zone_48N')) throw new Error(`Unexpected coordinate system for ${province}`)
  geometry.province = province
  geometry.sourceRepository = manifest.repository
  geometry.sourceTreeSha = manifest.sourceTreeSha
  geometry.sourcePath = `STAR FARM/includes/${folder}/plot_shapefile.shp`
  await writeFile(join(outputRoot, 'geometry', `${province}.json`), `${JSON.stringify(geometry)}\n`)
  manifest.provinces[province] = {
    plotCount: shpCount,
    csvPlotColumns: csvCount,
    crs: geometry.crs,
    sourceHashes: Object.fromEntries(Object.entries(inputs).map(([extension, item]) => [`plot_shapefile.${extension}`, sha256(item.bytes)])),
    geometryFile: `geometry/${province}.json`,
  }
  console.log(`${province}: ${shpCount} polygon features match the CSV column count`)
}

await writeFile(join(outputRoot, 'geometry-manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`)
