// Nexora Line icons (docs/redesign/01 §6.5–6.8): 25 masters and their
// "-current" twins, linted as drawings, and the generated data kept in step.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const DIR = join(ROOT, 'client/src/icons/line')
const NAMES = ['home', 'courses', 'gate', 'practice', 'live', 'community', 'explore', 'admin', 'search', 'ask', 'mic', 'inbox',
  'review', 'tests', 'notebook', 'planner', 'dry-run', 'board', 'report', 'profile', 'settings', 'saved', 'messages', 'get-app', 'jobs']
const DOTTED = new Set(['live', 'ask', 'mic'])

const read = (f) => readFileSync(join(DIR, f), 'utf8')
const shapes = (svg) => [...svg.matchAll(/<(path|circle)\b[^>]*\/>/g)].map((m) => m[0])
const numbers = (d) => (d.match(/-?\d*\.?\d+/g) || []).map(Number)
// Absolute end points of every command (A has five flag/radius numbers first).
function points(d) {
  const out = []
  for (const [, cmd, args] of d.matchAll(/([MLHVCSQTAZ])([^MLHVCSQTAZ]*)/gi)) {
    assert.equal(cmd, cmd.toUpperCase(), `relative command ${cmd} in ${d}`)
    const n = numbers(args)
    if (cmd === 'H') n.forEach((x) => out.push([x, null]))
    else if (cmd === 'V') n.forEach((y) => out.push([null, y]))
    else if (cmd === 'A') for (let i = 0; i + 6 < n.length + 1; i += 7) out.push([n[i + 5], n[i + 6]])
    else for (let i = 0; i + 1 < n.length; i += 2) out.push([n[i], n[i + 1]])
  }
  return out
}

test('there are exactly the 25 icons, each with a current twin', () => {
  const files = readdirSync(DIR).filter((f) => f.endsWith('.svg')).sort()
  assert.deepEqual(files, NAMES.flatMap((n) => [`${n}.svg`, `${n}-current.svg`]).sort())
})

for (const name of NAMES) {
  test(`${name}: drawn to the Line rules`, () => {
    for (const file of [`${name}.svg`, `${name}-current.svg`]) {
      const svg = read(file)
      assert.match(svg, /viewBox="0 0 24 24"/, file)
      assert.match(svg, /fill="none"/, file)
      assert.match(svg, /stroke="currentColor"/, file)
      assert.match(svg, /stroke-width="1.5"/, file)
      assert.match(svg, /stroke-linecap="round"/, file)
      assert.match(svg, /stroke-linejoin="round"/, file)
      assert.doesNotMatch(svg, /#[0-9a-f]{3,8}\b|rgb\(|<(rect|line|polyline|polygon|ellipse|g|text|image|use|defs|style)\b|transform=/i, file)
    }
    const base = shapes(read(`${name}.svg`))
    const paths = base.filter((s) => s.startsWith('<path'))
    const circles = base.filter((s) => s.startsWith('<circle'))
    assert.ok(paths.length >= 1 && paths.length <= 2, `${name}: 1–2 stroked paths, got ${paths.length}`)
    if (DOTTED.has(name)) {
      assert.equal(circles.length, 1, `${name} carries the terminal dot`)
      assert.match(circles[0], /r="1.25"/)
      assert.match(circles[0], /fill="currentColor"/)
    } else assert.equal(circles.length, 0, `${name} has no dot`)
    for (const p of paths) {
      assert.doesNotMatch(p, /fill=/, `${name}: stroked paths are not filled`)
      for (const [x, y] of points(p.match(/d="([^"]*)"/)[1])) {
        if (x !== null) assert.ok(x >= 1 && x <= 23, `${name}: x ${x} outside [1, 23]`)
        if (y !== null) assert.ok(y >= 1 && y <= 23, `${name}: y ${y} outside [1, 23]`)
      }
    }
    const cur = shapes(read(`${name}-current.svg`))
    assert.deepEqual(cur.slice(0, base.length), base, `${name}-current keeps the line drawing`)
    assert.equal(cur.length, base.length + 1, `${name}-current adds one counter`)
    assert.match(cur.at(-1), /^<path [^>]*fill="currentColor"/, `${name}-current's counter is filled`)
  })
}

test('the generated data is up to date and the licence notice is kept', () => {
  execFileSync(process.execPath, [join(ROOT, 'client/scripts/icons/build-line.mjs'), '--check'], { stdio: 'pipe' })
  assert.ok(existsSync(join(ROOT, 'client/src/icons/LICENSES.md')))
  assert.match(readFileSync(join(ROOT, 'client/src/icons/LICENSES.md'), 'utf8'), /ISC License/)
})
