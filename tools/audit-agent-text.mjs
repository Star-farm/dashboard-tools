#!/usr/bin/env node
/** Inventory Markdown and produce lexical claim-classification triage. */

import { existsSync, readdirSync, readFileSync, statSync, mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const excludedDirs = new Set([
  '.git', '.venv', 'node_modules', 'dist', 'build', 'coverage',
  'test-results', 'playwright-report',
])
const excludedPrefixes = ['harness/context', 'harness/instruction-audit']
const docExtensions = new Set(['.md', '.mdx', '.mdc'])
const inaccessibleDirs = []
const instruction = /\b(must|should|do not|don't|never|always|use|run|keep|preserve|avoid|prefer|ensure|verify|update|read|check)\b/i
const codeReference = /`[^`]+`|\b(?:src|tests|scripts|docs|Dashboard|Web App)\/[\w./ -]+|\b(?:npm|node|python|pytest|vitest|eslint|tsc)\b/i
const factualVerb = /\b(is|are|lives|owns|contains|uses|returns|imports|stores|renders|produces|generates|runs|composes|maps|loads|calls)\b/i
const localReference = /`([^`]*[/\\][^`]+\.(?:md|mdx|mdc|tsx?|jsx?|py|json|css))`/gi

function walkMarkdown(root, current = root) {
  const results = []
  const relativeDir = relative(root, current).split(sep).join('/')
  if (excludedPrefixes.includes(relativeDir)) return results
  let entries
  try {
    entries = readdirSync(current, { withFileTypes: true })
  } catch (error) {
    if (error.code === 'EPERM' || error.code === 'EACCES') {
      inaccessibleDirs.push(relative(root, current).split(sep).join('/'))
      return results
    }
    throw error
  }
  for (const entry of entries) {
    const path = join(current, entry.name)
    if (entry.isDirectory()) {
      if (!excludedDirs.has(entry.name)) results.push(...walkMarkdown(root, path))
    } else if (entry.isFile() && docExtensions.has(entry.name.slice(entry.name.lastIndexOf('.')).toLowerCase())) {
      results.push(path)
    }
  }
  return results
}

function proseBlocks(content) {
  const blocks = []
  let paragraph = []
  let inFence = false
  const flush = () => {
    if (paragraph.length) blocks.push(paragraph.join(' '))
    paragraph = []
  }
  for (const raw of content.split(/\r?\n/)) {
    const line = raw.trim()
    if (line.startsWith('```') || line.startsWith('~~~')) {
      flush()
      inFence = !inFence
      continue
    }
    if (inFence || !line) {
      flush()
      continue
    }
    if (line.startsWith('#')) {
      flush()
      blocks.push(line)
    } else if (/^(?:[-*+] |\d+[.)] )/.test(line)) {
      flush()
      blocks.push(line)
    } else {
      paragraph.push(line)
    }
  }
  flush()
  return blocks
}

function classify(block) {
  if (instruction.test(block)) return codeReference.test(block)
    ? 'mechanically enforceable candidate'
    : 'irreducible judgment candidate'
  if (codeReference.test(block) && factualVerb.test(block)) return 'restates code or types candidate'
  return 'irreducible judgment candidate'
}

function csvCell(value) {
  const text = String(value ?? '')
  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text
}

function csvRow(values) {
  return `${values.map(csvCell).join(',')}\r\n`
}

export function checkInstructionReferences(root) {
  const rootGuidance = join(root, 'AGENTS.md')
  const skillDir = join(root, '.agents', 'skills')
  const files = [rootGuidance, ...(existsSync(skillDir) ? walkMarkdown(root, skillDir) : [])]
  const problems = []
  for (const source of files) {
    let content
    try { content = readFileSync(source, 'utf8') } catch { continue }
    for (const match of content.matchAll(localReference)) {
      const ref = match[1].replaceAll('\\', '/')
      if (ref.startsWith('skills/')) continue
      const candidates = [resolve(root, ref), resolve(dirname(source), ref)]
      if (!candidates.some((candidate) => {
        try { return statSync(candidate).isFile() } catch { return false }
      })) {
        problems.push(`${relative(root, source).split(sep).join('/')}: missing \`${ref}\`; replace it with a path that exists in the repository.`)
      }
    }
  }
  return problems
}

function main() {
  const rootArg = process.argv.find((arg) => arg.startsWith('--root='))?.slice('--root='.length)
  const root = resolve(rootArg ?? dirname(fileURLToPath(import.meta.url)), rootArg ? '' : '..')
  if (process.argv.includes('--verify')) {
    const problems = checkInstructionReferences(root)
    if (problems.length) {
      process.stderr.write(`${problems.join('\n')}\n`)
      process.exitCode = 1
    } else {
      process.stdout.write('Instruction file references are valid.\n')
    }
    return
  }

  const outputArg = process.argv.find((arg) => arg.startsWith('--output-dir='))?.slice('--output-dir='.length)
  const outputDir = resolve(root, outputArg ?? 'harness/instruction-audit')
  mkdirSync(outputDir, { recursive: true })
  const files = walkMarkdown(root).sort((a, b) => relative(root, a).localeCompare(relative(root, b), 'en'))
  let inventory = csvRow(['path', 'bytes', 'prose_blocks', 'classifications', 'review_status'])
  let claims = csvRow(['path', 'block', 'classification', 'classification_basis', 'text'])
  for (const file of files) {
    const content = readFileSync(file, 'utf8')
    const blocks = proseBlocks(content)
    const labels = blocks.map(classify)
    const counts = [...new Set(labels)].sort().map((label) =>
      `${label}: ${labels.filter((item) => item === label).length}`).join('; ')
    const path = relative(root, file).split(sep).join('/')
    inventory += csvRow([path, statSync(file).size, blocks.length, counts, 'heuristic; review required'])
    blocks.forEach((block, index) => {
      claims += csvRow([path, index + 1, labels[index], 'lexical triage; not verified', block])
    })
  }
  writeFileSync(join(outputDir, 'inventory.csv'), inventory, 'utf8')
  writeFileSync(join(outputDir, 'claims.csv'), claims, 'utf8')
  process.stdout.write(`Markdown files: ${files.length}\nInventory: ${join(outputDir, 'inventory.csv')}\nClaim triage: ${join(outputDir, 'claims.csv')}\n`)
  if (inaccessibleDirs.length) process.stdout.write(`Inaccessible directories skipped: ${inaccessibleDirs.join(', ')}\n`)
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main()
