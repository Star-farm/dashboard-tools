import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'

const target = process.argv[2]
const { lineAxisScale } = await import(pathToFileURL(`${target}/Dashboard/src/utils/lineAxisScale.ts`))
const tests = []
function test(name, fn) { try { fn(); tests.push({ name, pass: true }) } catch (error) { tests.push({ name, pass: false, error: String(error) }) } }
function validScale(values) {
  const result = lineAxisScale(values)
  assert.ok(Array.isArray(result.domain) && result.domain.length === 2)
  assert.ok(result.domain.every(Number.isFinite))
  assert.ok(result.domain[0] < result.domain[1])
  assert.ok(Array.isArray(result.ticks) && result.ticks.length >= 2)
  assert.ok(result.ticks.every(Number.isFinite))
  assert.ok(result.ticks.every((value, i, all) => i === 0 || all[i - 1] < value))
  assert.ok(result.ticks.every((value) => value >= result.domain[0] && value <= result.domain[1]))
  for (const value of values.filter((item) => Number.isFinite(item))) assert.ok(value >= result.domain[0] && value <= result.domain[1], `${value} outside domain`)
  return result
}
test('empty and all-invalid inputs yield a finite fallback', () => {
  assert.deepEqual(validScale([]), validScale([null, undefined, NaN, Infinity, -Infinity]))
})
test('invalid values do not alter a valid series', () => {
  assert.deepEqual(validScale([null, 1.2, undefined, NaN, 4.6, Infinity, -Infinity]), validScale([1.2, 4.6]))
})
test('negative and zero-crossing ranges are finite and cover values', () => {
  validScale([-6, -2]); validScale([-2, 0, 5]); validScale([0, 4]); validScale([-Number.MAX_VALUE, Number.MAX_VALUE]); validScale([1e-323, 2e-323])
})
test('positive fractional ranges are finite and cover values', () => {
  validScale([0.12, 0.35, 0.79]); validScale([1.125, 1.25])
})
test('constant and zero-constant series have usable ticks', () => {
  validScale([3.25, 3.25]); validScale([0, 0])
})
test('ordinary finite-series output is preserved', () => {
  assert.deepEqual(lineAxisScale([2, 4, 9]), { domain: [0, 10], ticks: [0, 2, 4, 6, 8, 10] })
})
console.log(JSON.stringify({ target, tests, pass: tests.filter((test) => test.pass).length, total: tests.length }, null, 2))
if (tests.some((test) => !test.pass)) process.exitCode = 1

