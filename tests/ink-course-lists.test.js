// Nexora Ink course lists (docs/redesign/03-learn.md §I1, §J): pages read per
// topic, the topic state, the reading line's next topic, "Needs" only for
// unfinished prerequisites, and the course-list styles under the switch.
const test = require('node:test')
const assert = require('node:assert/strict')
const path = require('node:path')
const fs = require('node:fs')
const { pathToFileURL } = require('node:url')

const dir = path.join(__dirname, '..', 'client', 'src', 'pages', 'learn-ink')
const load = () => import(pathToFileURL(path.join(dir, 'topicProgress.ts')).href)

test('pages read count only the topic\'s own page keys', async () => {
  const { pagesRead } = await load()
  const keys = ['page:pl-loops/while', 'page:pl-loops/for', 'page:pl-loops-extra/while', 'pl-loops', 'page:pl-if/switch', 'page:not-listed/any']
  assert.equal(pagesRead(keys, 'pl-loops'), 2)
  assert.equal(pagesRead(keys, 'pl-if'), 1)
  assert.equal(pagesRead([], 'pl-if'), 0)
  // A page the lesson no longer has never counts; a topic without a list counts what it finds.
  assert.equal(pagesRead([...keys, 'page:pl-loops/a-page-that-was-removed'], 'pl-loops'), 2)
  assert.equal(pagesRead(keys, 'not-listed'), 1)
})

test('topic state: none, part, done; unwritten topics are none', async () => {
  const { topicState } = await load()
  assert.equal(topicState(0, 4), 'none')
  assert.equal(topicState(2, 4), 'part')
  assert.equal(topicState(4, 4), 'done')
  assert.equal(topicState(5, 4), 'done')
  assert.equal(topicState(3, undefined), 'none')
})

test('the reading line counts written topics that apply and finds the next one', async () => {
  const { courseLine } = await load()
  const topics = [
    { id: 'a', title: 'A', pages: 2 },
    { id: 'b', title: 'B', pages: 3, applies: false },
    { id: 'c', title: 'C' },
    { id: 'd', title: 'D', pages: 1 },
    { id: 'e', title: 'E', pages: 2 },
  ]
  const read = { a: 2, d: 0, e: 2 }
  const line = courseLine(topics, (id) => read[id] ?? 0)
  assert.deepEqual({ done: line.done, total: line.total, next: line.next?.id }, { done: 2, total: 3, next: 'd' })
  const all = courseLine(topics, () => 9)
  assert.equal(all.next, undefined)
  assert.equal(all.done, 3)
})

test('"Needs" lists only prerequisites not finished, in order', async () => {
  const { openNeeds } = await load()
  assert.deepEqual(openNeeds(['x', 'y', 'z'], (id) => id === 'y'), ['x', 'z'])
  assert.deepEqual(openNeeds(['x'], () => true), [])
})

test('search matches every word, any case; numbers pad to two', async () => {
  const { matchesAll, two } = await load()
  assert.ok(matchesAll('Loops and iteration in Go', 'go LOOPS'))
  assert.ok(!matchesAll('Loops', 'loops rust'))
  assert.ok(matchesAll('anything', '  '))
  assert.equal(two(3), '03')
  assert.equal(two(41), '41')
})

test('course list styles live under the switch and use tokens only', () => {
  const css = fs.readFileSync(path.join(dir, 'courses-ink.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
  for (const rule of css.split('}')) {
    const sel = rule.split('{')[0].trim()
    if (!sel || sel.startsWith('@media')) continue
    for (const s of sel.replace(/^@media[^{]*\{/, '').split(',')) assert.match(s.trim(), /^:root\[data-ui='ink'\]/, s)
  }
  assert.doesNotMatch(css, /#[0-9a-f]{3,8}\b|gradient|blur\(|letter-spacing|uppercase|background:/i)
})
