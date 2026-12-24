// The practice sets of the programming languages course (docs/languages/PLAN.md §10):
// that every one is complete, and how Lesson health names them. Their programs
// are run by scripts/languages/verify.mjs.
const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')

const DIR = path.join(__dirname, '../client/src/learn/content/languages/practice')
const LANGS = ['c', 'cpp', 'go', 'java', 'js', 'python', 'rust']
const SETS = fs.readdirSync(DIR).filter((f) => fs.existsSync(path.join(DIR, f, 'index.ts')))
const shape = () => import('../client/src/learn/content/languages/practice/shape.ts')
const load = async (topic) => (await import(`../client/src/learn/content/languages/practice/${topic}/index.ts`)).default

test('every stop of the shared path has a set, in every language', () => {
  const stops = ['first-program', 'variables', 'numbers', 'bits', 'text', 'input-output', 'conditions', 'if', 'loops', 'patterns', 'functions', 'scope', 'passing', 'recursion', 'closures', 'arrays', 'grids', 'strings', 'maps-sets', 'iteration', 'memory', 'structs', 'debugging', 'errors', 'files', 'modules', 'testing']
  for (const s of stops) assert.ok(SETS.includes(`pl-${s}`), `pl-${s}`)
  for (const s of SETS) for (const part of ['in', 'solutions', 'slips']) assert.deepEqual(fs.readdirSync(path.join(DIR, s, part)).sort(), LANGS.map((l) => `${l}.ts`), `${s}/${part}`)
})

test('a set is two like the lesson, one mixed and one hard, and no two problems share a title', async () => {
  const { KINDS } = await shape()
  const titles = new Set()
  for (const s of SETS) {
    const set = await load(s)
    assert.equal(set.topic, s)
    assert.deepEqual(set.problems.map((p) => p.kind), [...KINDS])
    for (const p of set.problems) {
      assert.ok(!titles.has(p.title), `"${p.title}" is there twice`)
      titles.add(p.title)
    }
  }
})

test('printing the example does not pass, once a program can read', async () => {
  for (const s of SETS) for (const p of (await load(s)).problems) if (p.tests[0].input) assert.ok(p.tests.some((t) => t.output.trim() !== p.tests[0].output.trim()), `${s}/${p.id}`)
})

test('the later stops say what to keep and where it is used, in a few words', async () => {
  const LATER = ['arrays', 'grids', 'strings', 'maps-sets', 'iteration', 'memory', 'structs', 'debugging', 'errors', 'files', 'modules', 'testing'].map((s) => `pl-${s}`)
  const words = (md) => md.replace(/[*#>_`|-]/g, ' ').split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length
  for (const s of SETS) for (const p of (await load(s)).problems) {
    if (LATER.includes(s)) assert.ok(p.after, `${s}/${p.id}`)
    for (const line of p.after ? [p.after.idea, p.after.use] : []) assert.ok(line.trim() && words(line) <= 27, `${s}/${p.id}: ${words(line)} words`)
  }
})

test('the server takes the progress and the answers of every problem', async () => {
  const { PRACTICE_PAGE } = await shape()
  const ITEM = /^(q|code|page):[a-z0-9_./-]{1,100}$/i // src/routes/learn.js
  const NAME = /^[a-z0-9][a-z0-9_.-]{0,79}$/i // src/learn/keep.js
  assert.match(PRACTICE_PAGE, NAME)
  for (const s of SETS) for (const p of (await load(s)).problems) {
    assert.match(`q:${s}/${p.id}`, ITEM)
    for (const id of [p.id, ...p.slips.map((x) => x.id)]) assert.match(id, NAME)
  }
})

test('Lesson health names a set and its problems, and links to it on the last page', async () => {
  const { withPractice, pageHref, titleOf } = await import('../client/src/components/admin/console/ink/lessons.ts')
  const { PRACTICE_PAGE } = await shape()
  const lesson = { id: 'pl-loops', pages: [{ id: 'while', title: 'A', blocks: [] }, { id: 'invariants', title: 'B', blocks: [] }], questions: [] }
  const topic = withPractice(lesson, await load('pl-loops'))
  assert.equal(titleOf(topic, PRACTICE_PAGE, 'make', 'rain'), 'A week of rain')
  assert.equal(pageHref(topic, { topic: 'pl-loops', page: PRACTICE_PAGE }), '/learn/languages/pl-loops/invariants#practice-set')
  assert.equal(pageHref(topic, { topic: 'pl-loops', page: 'while' }), '/learn/languages/pl-loops/while')
  assert.equal(withPractice(lesson, null), lesson)
})
