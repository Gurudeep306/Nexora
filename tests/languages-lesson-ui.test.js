// The lesson screens of the programming languages course (client/src/learn/ui/pl).
const test = require('node:test')
const assert = require('node:assert/strict')
const { readFileSync } = require('node:fs')
const { join } = require('node:path')

const css = readFileSync(join(__dirname, '../client/src/learn/ui/pl/pl-ink.css'), 'utf8')

test('the "leave the editor" hint keeps its space, so the first click on Run lands', () => {
  // Pressing the mouse on Run takes focus from the editor. If the hint then left the layout,
  // the button moved up before the mouse came up, and the click hit nothing.
  const rules = [...css.matchAll(/[^{}]*\.plb-leave[^{}]*\{([^}]*)\}/g)].map((m) => m[1])
  assert.ok(rules.length >= 2, 'the hint has a hidden and a shown state')
  for (const r of rules) assert.doesNotMatch(r, /(^|[;\s])display\s*:/)
})

test('an ask in an animation always has its right answer among the options', async () => {
  const { askOptions } = await import('../client/src/learn/engine/tracer.ts')
  const at = (a) => {
    const r = askOptions(a)
    return { ...r, said: r.options[r.answer] }
  }
  // Numbers go from small to large, so their order says nothing about the answer.
  assert.deepEqual(at({ q: 'n?', answer: '10', wrong: ['9', '2'] }).options, ['2', '9', '10'])
  assert.equal(at({ q: 'n?', answer: '10', wrong: ['9', '2'] }).said, '10')
  // The reader changed the input and a wrong option became right: it is there once.
  assert.deepEqual(at({ q: 'n?', answer: '3', wrong: ['3', '4'] }).options, ['3', '4'])
  // Words turn by the question: the right one is not always in the same place.
  const places = new Set(['a', 'b', 'c', 'd', 'e', 'f'].map((q) => at({ q, answer: 'yes', wrong: ['no', 'maybe'] }).answer))
  assert.equal(places.size, 3)
})

test('a trace asks once, on the step that shows the answer', async () => {
  const { trace } = await import('../client/src/learn/engine/tracer.ts')
  const frames = trace((t) => {
    t.step('a', 'one')
    t.ask({ q: 'next?', answer: 'two', wrong: ['three'] })
    t.step('b', 'two')
    t.step('c', 'three')
  })
  assert.deepEqual(frames.map((f) => !!f.ask), [false, true, false])
})
