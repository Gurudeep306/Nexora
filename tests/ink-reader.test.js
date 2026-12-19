// Nexora Ink reader rules (docs/redesign/03-learn.md §E): the outline cut,
// the meta line, time-left helpers and the difficulty meter.
const test = require('node:test')
const assert = require('node:assert/strict')
const path = require('node:path')
const fs = require('node:fs')
const { pathToFileURL } = require('node:url')

const load = () => import(pathToFileURL(path.join(__dirname, '..', 'client', 'src', 'components', 'reader', 'ink', 'readerLogic.ts')).href)

const outline = [
  { id: 'a', text: 'A', level: 2 },
  { id: 'a1', text: 'A.1', level: 3 },
  { id: 'b', text: 'B', level: 2 },
  { id: 'b1', text: 'B.1', level: 3 },
  { id: 'b2', text: 'B.2', level: 3 },
  { id: 'c', text: 'C', level: 2 },
]

test('On this page: h2 only, h3s under the section being read (§E4)', async () => {
  const { visibleOutline } = await load()
  assert.deepEqual(visibleOutline(outline, null).map((i) => i.id), ['a', 'b', 'c'])
  assert.deepEqual(visibleOutline(outline, 'b').map((i) => i.id), ['a', 'b', 'b1', 'b2', 'c'])
  assert.deepEqual(visibleOutline(outline, 'b2').map((i) => i.id), ['a', 'b', 'b1', 'b2', 'c'])
  assert.deepEqual(visibleOutline(outline, 'a1').map((i) => i.id), ['a', 'a1', 'b', 'c'])
})

test('On this page: never more than ten sections; hidden under three', async () => {
  const { visibleOutline, hasOutline, OUTLINE_MAX } = await load()
  const many = Array.from({ length: 14 }, (_, i) => ({ id: `s${i}`, text: `S${i}`, level: 2 }))
  assert.equal(visibleOutline(many, null).length, OUTLINE_MAX)
  assert.equal(hasOutline(outline), true)
  assert.equal(hasOutline(outline.slice(0, 4)), false)
})

test('Section place and read share', async () => {
  const { sectionPlace, readShare } = await load()
  assert.deepEqual(sectionPlace(outline, 'b1'), { n: 2, of: 3 })
  assert.deepEqual(sectionPlace(outline, null), { n: 1, of: 3 })
  assert.equal(sectionPlace([], null), null)
  assert.equal(readShare(0, 2000, 800), 0)
  assert.equal(readShare(-600, 2000, 800), 0.5)
  assert.equal(readShare(-5000, 2000, 800), 1)
  assert.equal(readShare(0, 500, 800), 1)
})

test('Meta line: computed counts, no empties, Part n of m (§E3)', async () => {
  const { metaParts, fmtMin, difficultyBars, wordsAhead, wordCount } = await load()
  assert.deepEqual(metaParts({ minutes: 22, checks: 5, figures: 2 }), ['22 min', '5 checks', '2 animations'])
  assert.deepEqual(metaParts({ minutes: 90, checks: 1, figures: 0, past: 9, part: { n: 2, of: 4 } }), ['Part 2 of 4', '1 h 30 min', '1 check', '9 past questions'])
  assert.equal(fmtMin(60), '1 h')
  assert.deepEqual(difficultyBars(1), { bars: 1, word: 'Easy' })
  assert.deepEqual(difficultyBars(3), { bars: 2, word: 'Medium' })
  assert.deepEqual(difficultyBars(5), { bars: 3, word: 'Hard' })
  assert.equal(wordCount('  one two\nthree '), 3)
  assert.equal(wordsAhead(1000, 0.25), 750)
})

test('Reader styles stay under the Ink switch and use no banned values', () => {
  const css = fs.readFileSync(path.join(__dirname, '..', 'client', 'src', 'components', 'reader', 'ink', 'reader-ink.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
  for (const m of css.matchAll(/(?:^|[{}])\s*([^{}@]+?)\s*\{/g)) {
    const sel = m[1].trim()
    if (!sel || /^(from|to|\d+%)$/.test(sel)) continue
    for (const part of sel.split(/,(?![^()]*\))/)) assert.match(part.trim(), /^:root\[data-ui='ink'\]/, `not under the switch: ${part.trim()}`)
  }
  assert.doesNotMatch(css, /#[0-9a-f]{3,8}\b/i, 'no raw colours')
  assert.doesNotMatch(css, /gradient\(|letter-spacing|text-transform:\s*uppercase|\bbackground:/, 'nothing banned')
})
