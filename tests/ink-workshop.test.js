// Workshop under Nexora Ink (docs/redesign/04-practice-gate.md §2.6): the five
// checks of a problem and their sentence, the status word, what is saved,
// readable limits, test files paired by name, and the styles stay under the
// switch with no zero tiles or dashed lines.
const test = require('node:test')
const assert = require('node:assert/strict')
const path = require('node:path')
const fs = require('node:fs')
const { pathToFileURL } = require('node:url')

const dir = path.join(__dirname, '..', 'client', 'src', 'pages', 'workshop')
const load = () => import(pathToFileURL(path.join(dir, 'workshopLogic.ts')).href)

const full = (over = {}) => ({
  title: 'Two pointers on a ring',
  statement: 'Given n numbers around a circle, find the longest run whose sum stays under k.',
  input_spec: 'n and k, then n numbers.',
  output_spec: 'One number.',
  difficulty: 1400,
  tags: 'two pointers, greedy',
  samples: [{ input: '3 5\n1 2 3', output: '2' }],
  testcases: [{ input: '1 1\n1', expected_output: '0' }, { input: '2 9\n4 4', expected_output: '2' }],
  time_limit: '2 seconds',
  memory_limit: '256 MB',
  editorial: 'Slide a window twice around.',
  ...over,
})

test('a finished problem passes all five checks and is Ready', async () => {
  const { checksOf, checksLine, statusWord } = await load()
  const c = checksOf(full())
  assert.deepEqual(c.map((x) => [x.id, x.state]), [['statement', 'ok'], ['samples', 'ok'], ['tests', 'ok'], ['limits', 'ok'], ['editorial', 'ok']])
  assert.equal(checksLine(c), '5 of 5 checks pass')
  assert.equal(statusWord(c), 'Ready')
})

test('gaps are named: missing, half-written, out of range', async () => {
  const { checksOf, checksLine, statusWord } = await load()
  let c = checksOf(full({ editorial: '' }))
  assert.equal(checksLine(c), '4 of 5 checks pass; editorial missing')
  assert.equal(statusWord(c), 'Ready', 'an editorial is not needed to use it in a contest')
  c = checksOf(full({ statement: 'Too short.', samples: [{ input: '1', output: '' }], testcases: [{ input: '1', expected_output: '1' }] }))
  assert.deepEqual(c.map((x) => x.state), ['bad', 'bad', 'bad', 'ok', 'ok'])
  assert.equal(checksLine(c), '2 of 5 checks pass; statement too short, a sample has no output, only one test')
  assert.equal(statusWord(c), 'Draft')
  c = checksOf(full({ statement: '', samples: [], testcases: [{ input: '', expected_output: '' }], time_limit: 'fast', editorial: '' }))
  assert.deepEqual(c.map((x) => x.state), ['none', 'none', 'none', 'bad', 'none'])
  assert.equal(checksOf(full({ time_limit: '40 s' }))[3].why, 'time limit out of range')
  assert.equal(checksOf(full({ memory_limit: '4 GB' }))[3].why, 'memory limit out of range')
  // Someone else's problem: their hidden tests are counted, not read.
  assert.equal(checksOf(full({ testcases: [] }), 12)[2].state, 'ok')
})

test('limits are read in the ways people write them', async () => {
  const { seconds, megabytes } = await load()
  assert.equal(seconds('2 seconds'), 2)
  assert.equal(seconds('1.5 s'), 1.5)
  assert.equal(seconds('1500 ms'), 1.5)
  assert.equal(seconds('2'), 2)
  assert.equal(seconds('soon'), null)
  assert.equal(megabytes('256 MB'), 256)
  assert.equal(megabytes('1 GB'), 1024)
  assert.equal(megabytes('lots'), null)
})

test('what is saved: empty rows dropped, tags split, rating kept in range', async () => {
  const { payloadOf, formOf, saveBlocker, emptyForm } = await load()
  const p = payloadOf(full({ title: '  Ring  ', tags: ' a, ,b ', difficulty: 9000, samples: [{ input: '', output: '' }, { input: '1', output: '1' }] }))
  assert.equal(p.title, 'Ring')
  assert.deepEqual(p.tags, ['a', 'b'])
  assert.equal(p.difficulty, 4000)
  assert.equal(p.samples.length, 1)
  assert.equal(saveBlocker(emptyForm()), 'Give the problem a title first')
  assert.equal(saveBlocker(full()), null)
  // A server row round-trips into the form.
  const row = { id: 3, title: 'X', tags: '["dp","greedy"]', samples: '[{"input":"1","output":"2"}]', testcases: 'not json', difficulty: 1200 }
  const f = formOf(row)
  assert.equal(f.tags, 'dp, greedy')
  assert.deepEqual(f.samples, [{ input: '1', output: '2' }])
  assert.deepEqual(f.testcases, [])
})

test('test files pair by name; inputs without an answer are listed', async () => {
  const { pairFiles, sizeText, preview, pickSection } = await load()
  const r = pairFiles([
    { name: '10.in', text: 'ten' },
    { name: '2.in', text: 'two' },
    { name: '2.out', text: '2' },
    { name: '10.ans', text: '10' },
    { name: '3.in', text: 'three' },
    { name: 'notes.txt', text: '?' },
  ])
  assert.deepEqual(r.tests, [{ input: 'two', expected_output: '2' }, { input: 'ten', expected_output: '10' }])
  assert.deepEqual(r.alone, ['3'])
  assert.equal(sizeText('12345678901'), '11 B')
  assert.equal(sizeText('x'.repeat(4200)), '4.2 kB')
  assert.equal(preview('5\n1 2 3 4 5'), '5 ↵')
  assert.equal(preview('a'.repeat(40)), `${'a'.repeat(27)}…`)
  assert.equal(pickSection('tests'), 'tests')
  assert.equal(pickSection('nope'), 'statement')
})

test('the styles live under the switch: tokens, no dashed lines, no tiles', () => {
  const css = fs.readFileSync(path.join(dir, 'workshop-ink.css'), 'utf8')
  const rules = css.replace(/\/\*[\s\S]*?\*\//g, '').split('}').map((r) => r.trim()).filter((r) => r.includes('{'))
  for (const r of rules) {
    const sel = r.slice(0, r.indexOf('{')).trim()
    if (sel.startsWith('@media')) continue
    for (const s of sel.split(',')) assert.match(s.trim(), /^:root\[data-ui='ink'\]/, s)
  }
  const code = css.replace(/\/\*[\s\S]*?\*\//g, '')
  assert.doesNotMatch(code, /#[0-9a-f]{3,8}\b/i)
  assert.doesNotMatch(code, /dashed|letter-spacing|text-transform|gradient|background:/)
  const page = fs.readFileSync(path.join(dir, 'WorkshopInk.tsx'), 'utf8')
  assert.doesNotMatch(page, /StatCard|font-mono/)
})
