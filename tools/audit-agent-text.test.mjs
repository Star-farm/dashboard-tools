import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { basename, join, resolve, sep } from 'node:path'
import { tmpdir } from 'node:os'
import { checkInstructionReferences } from './audit-agent-text.mjs'

function cleanupFixture(root) {
  const absoluteRoot = resolve(root)
  const absoluteTemp = resolve(tmpdir())
  assert.ok(absoluteRoot.startsWith(`${absoluteTemp}${sep}`))
  assert.ok(basename(absoluteRoot).startsWith('agent-text-'))
  rmSync(absoluteRoot, { recursive: true, force: true })
}

test('reports missing skill references with actionable guidance', () => {
  const root = mkdtempSync(join(tmpdir(), 'agent-text-'))
  try {
    const skill = join(root, '.agents', 'skills', 'example')
    mkdirSync(skill, { recursive: true })
    writeFileSync(join(skill, 'SKILL.md'), 'Read `Dashboard/AGENTS.md` before editing.')
    const problems = checkInstructionReferences(root)
    assert.equal(problems.length, 1)
    assert.match(problems[0], /Dashboard\/AGENTS\.md/)
    assert.match(problems[0], /replace it with a path that exists/)
  } finally {
    cleanupFixture(root)
  }
})

test('accepts valid root and sibling skill references', () => {
  const root = mkdtempSync(join(tmpdir(), 'agent-text-'))
  try {
    const first = join(root, '.agents', 'skills', 'first')
    const second = join(root, '.agents', 'skills', 'second')
    mkdirSync(first, { recursive: true })
    mkdirSync(second, { recursive: true })
    writeFileSync(join(root, 'AGENTS.md'), 'Workspace guidance.')
    writeFileSync(join(first, 'SKILL.md'), 'Read `AGENTS.md`.')
    writeFileSync(join(second, 'SKILL.md'), 'Read `../first/SKILL.md`.')
    assert.deepEqual(checkInstructionReferences(root), [])
  } finally {
    cleanupFixture(root)
  }
})

test('accepts a repository without a local skills directory', () => {
  const root = mkdtempSync(join(tmpdir(), 'agent-text-'))
  try {
    writeFileSync(join(root, 'AGENTS.md'), 'Workspace guidance.')
    assert.deepEqual(checkInstructionReferences(root), [])
  } finally {
    cleanupFixture(root)
  }
})

test('does not treat installed plugin paths as repository-local references', () => {
  const root = mkdtempSync(join(tmpdir(), 'agent-text-'))
  try {
    writeFileSync(join(root, 'AGENTS.md'), 'Read `skills/poteto-mode/playbooks/investigation.md`.')
    assert.deepEqual(checkInstructionReferences(root), [])
  } finally {
    cleanupFixture(root)
  }
})
