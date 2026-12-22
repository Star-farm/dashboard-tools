import { readFileSync } from 'node:fs'
import { dirname, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import ts from 'typescript'

const root = fileURLToPath(new URL('../', import.meta.url))
const local = file => relative(root, file).split(sep).join('/')
const consumers = new Map()

function connect(file, caller) {
  const key = local(file)
  if (!consumers.has(key)) consumers.set(key, new Set())
  consumers.get(key).add(local(caller))
}

function scan(file) {
  const source = readFileSync(file, 'utf8')
  const imports = file.endsWith('.css')
    ? Array.from(source.matchAll(/@import\s+['"]([^'"]+)['"]/g), match => match[1])
    : ts.preProcessFile(source, true, true).importedFiles.map(entry => entry.fileName)

  for (const specifier of imports) {
    if (!specifier.startsWith('.')) continue
    const [path] = specifier.split('?')
    const target = resolve(dirname(file), path)
    const dependency = [target, target + '.ts', target + '.tsx', resolve(target, 'index.ts'), resolve(target, 'index.tsx')]
      .find(candidate => ts.sys.fileExists(candidate))
    if (dependency) connect(dependency, file)
    else console.warn('Could not resolve', specifier, 'in', local(file))
  }
}

const input = process.argv[2]
if (!input || !ts.sys.fileExists(resolve(root, input))) {
  console.error('Try npm run impact -- src/features/map/useMapFile.ts')
  process.exit(1)
}

for (const folder of ['src', 'tests']) {
  for (const file of ts.sys.readDirectory(resolve(root, folder), ['.ts', '.tsx', '.css'])) scan(file)
}

const start = local(resolve(root, input))
const seen = new Set([start])
let level = [start]
for (let depth = 1; level.length; depth++) {
  const next = []
  for (const file of level) {
    for (const caller of consumers.get(file) ?? []) {
      if (seen.has(caller)) continue
      seen.add(caller)
      next.push(caller)
      console.log(depth, file, '→', caller)
    }
  }
  level = next
}
if (seen.size === 1) console.log('No imports found for this file. Check runtime dependencies in docs/IMPACT.md.')
