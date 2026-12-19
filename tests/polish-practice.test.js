// Practice (lane P-B, docs/redesign/polish/research/practice.md): visible filters, at-a-glance
// numbers, the solve timer, and one Solve layout.
const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')

const read = (p) => fs.readFileSync(path.join(__dirname, '..', 'client', 'src', p), 'utf8')

test('Problems shows how far you are per difficulty and its quick filters, which write the same address', () => {
  const page = read('pages/problems/ProblemsInk.tsx')
  assert.match(page, /<BandStrip s=\{summary\.data\} \/>/)
  assert.match(page, /<QuickFilters f=\{f\}[^\n]*onApply=\{\(n\) => apply\(n\)\} \/>/)
  const q = read('pages/problems/QuickFilters.tsx')
  // Bands follow 04 §2.1: easy below 1200, medium 1200–1899, hard 1900 and up.
  assert.match(q, /easy: \{ min: null, max: 1100/)
  assert.match(q, /medium: \{ min: 1200, max: 1800/)
  assert.match(q, /hard: \{ min: 1900, max: null/)
  assert.match(q, /aria-pressed=\{f\.status === x\.id\}/)
})

test('Submissions: numbers at a glance and verdicts coloured by meaning beside their words', () => {
  const s = read('pages/submissions/SubmissionsInk.tsx')
  assert.match(s, /<AtAGlance s=\{list\.data\.summary\}/)
  assert.match(s, /data-tone=\{toneOf\(c\.row\.original\.verdict\)\}>\{c\.getValue\(\)\}</)
})

test('Solve: a timer beside Run and Submit, and one layout (the full-screen arena keeps it)', () => {
  assert.match(read('components/solve/ink/SolveInk.tsx'), /\{!p\.phone && <SolveTimer id=\{location\.pathname\} \/>\}/)
  const t = read('components/solve/ink/SolveTimer.tsx')
  assert.match(t, /localStorage\.setItem\(KEY\(id\)/)
  const page = read('pages/SolvePage.tsx')
  assert.doesNotMatch(page, /if \(ink && !arena\)/)
  assert.doesNotMatch(page, /<Arena\b/)
})
