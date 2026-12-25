// The checkpoints of the programming languages course (docs/languages/PLAN.md §10):
// how answers are marked, and what "known" does on the course home. Their
// programs and answers are run by scripts/languages/verify.mjs.
const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')

const DIR = path.join(__dirname, '../client/src/learn/content/languages/checkpoints')
const STAGES = fs.readdirSync(DIR).filter((f) => fs.existsSync(path.join(DIR, f, 'meta.ts')))
const shape = () => import('../client/src/learn/content/languages/checkpoints/shape.ts')
const load = async (stage) => (await import(`../client/src/learn/content/languages/checkpoints/${stage}/index.ts`)).default

const question = {
  id: 'copy',
  stop: 'pl-variables',
  kind: 'type',
  q: 'What does it print for {=a}?',
  forms: [
    { with: { a: 5 }, out: '5 8', wrong: { '8 8': '`b` stays {=a}.' }, why: 'b keeps {=a}.' },
    { with: { a: 7 }, out: '7 10', wrong: { '10 10': 'no' }, why: 'b keeps {=a}.' },
  ],
}

test('a question fills its gaps, in both forms', async () => {
  const { ask } = await shape()
  const own = { top: 'def f(): pass\n', code: 'a = {=a}\n' }
  const [one, two] = [ask(question, own, 0), ask(question, own, 1)]
  assert.equal(one.code, 'def f(): pass\n\na = 5')
  assert.equal(two.code, 'def f(): pass\n\na = 7')
  assert.equal(two.why, 'b keeps 7.')
  assert.equal(one.q, 'What does it print for 5?')
  assert.equal(one.wrong['8 8'], '`b` stays 5.')
})

test('a typed answer may differ in spaces only, and a known wrong one gets its reply', async () => {
  const { ask, markAnswer } = await shape()
  const a = ask(question, { code: '' }, 0)
  assert.equal(markAnswer(a, ' 5   8 ').ok, true)
  assert.equal(markAnswer(a, '58').ok, false)
  assert.equal(markAnswer(a, undefined).ok, false)
  assert.equal(markAnswer(a, '').ok, false)
  assert.match(markAnswer(a, '8  8').reply, /stays/)
  assert.equal(markAnswer(a, '1 2').reply, undefined)
})

test('a pick at place 0 and a tapped line are answers too', async () => {
  const { markAnswer } = await shape()
  const pick = { kind: 'pick', answer: 0, miss: ['', 'because'] }
  assert.equal(markAnswer(pick, 0).ok, true)
  assert.deepEqual(markAnswer(pick, 1), { ok: false, reply: 'because' })
  const line = { kind: 'line', lines: [2, 3] }
  assert.equal(markAnswer(line, 3).ok, true)
  assert.equal(markAnswer(line, 1).ok, false)
})

test('every progress item of a checkpoint is one the server takes', async () => {
  const { itemOf, proveItem, knownItem } = await shape()
  const src = fs.readFileSync(path.join(__dirname, '../client/src/pages/learn-ink/languages/parts.ts'), 'utf8')
  const ITEM = /^(q|code|page):[a-z0-9_./-]{1,100}$/i // src/routes/learn.js
  assert.ok(STAGES.length >= 4)
  for (const stage of STAGES) {
    const c = await load(stage)
    assert.equal(c.stage, stage)
    for (const item of [proveItem(stage), knownItem(stage), ...[...c.steps, ...c.tasks].map((t) => itemOf(stage, t.id))]) assert.match(item, ITEM)
    // The home reads the same item the page writes.
    assert.ok(src.includes('`q:checkpoint/${stage}/known`'))
    assert.equal(knownItem(stage), `q:checkpoint/${stage}/known`)
  }
})

test('neighbours in Prove it come from different stops', async () => {
  for (const stage of STAGES) {
    const stops = (await load(stage)).questions.map((q) => q.stop)
    const twins = stops.filter((s, i) => s === stops[i + 1]).length
    assert.equal(twins, 0, `${stage}: ${stops.join(', ')}`)
  }
})
