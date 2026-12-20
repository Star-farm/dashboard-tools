import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const cwd = fileURLToPath(new URL('../', import.meta.url))
const revision = process.argv[2] ?? 'b3826d4'
const root = mkdtempSync(join(tmpdir(), 'seasonal-'))
const script = 'scripts/build-scenario-data.mjs'
const output = 'src/data/all-seasonal.json'
const expected = readFileSync(join(cwd, output))
const runs = { before: [], after: [] }

function prepare(side) {
  const dir = join(root, side)
  for (const folder of ['scripts', 'src/shared', 'src/utils', 'src/data']) {
    mkdirSync(join(dir, folder), { recursive: true })
  }
  for (const file of [script, 'src/shared/seasonalData.ts', 'src/shared/scenarioTypes.ts', 'src/utils/csv.ts']) {
    const source = side === 'before'
      ? execFileSync('git', ['show', revision + ':Dashboard/' + file], { cwd, encoding: 'utf8' })
      : readFileSync(join(cwd, file), 'utf8')
    writeFileSync(join(dir, file), side === 'after' ? source : source.replaceAll("'./scenarioTypes'", "'./scenarioTypes.ts'"))
  }
  for (const name of ['Master file', 'Dữ liệu tổng']) {
    const file = 'src/data/STAR_FARM CSV - ' + name + '.csv'
    writeFileSync(join(dir, file), readFileSync(join(cwd, file)))
  }
}

function run(side) {
  const dir = join(root, side)
  const path = join(dir, output)
  rmSync(path, { force: true })
  const start = performance.now()
  execFileSync(process.execPath, [script], { cwd: dir })
  const elapsed = performance.now() - start
  if (!readFileSync(path).equals(expected)) throw new Error(side + ' output differs')
  return Math.round(elapsed)
}

try {
  for (const side of Object.keys(runs)) {
    prepare(side)
    run(side)
  }
  for (let i = 0; i < 7; i++) {
    for (const side of Object.keys(runs)) runs[side].push(run(side))
  }
  const median = times => [...times].sort((a, b) => a - b)[3]
  const before = median(runs.before)
  const after = median(runs.after)
  console.log(JSON.stringify({
    revision, node: process.version, rows: JSON.parse(expected).rows.length,
    sha256: createHash('sha256').update(expected).digest('hex'),
    elapsedMs: runs, medianMs: { before, after }, reductionPercent: Math.round(1000 * (1 - after / before)) / 10,
  }, null, 2))
} finally {
  rmSync(root, { recursive: true, force: true })
}
