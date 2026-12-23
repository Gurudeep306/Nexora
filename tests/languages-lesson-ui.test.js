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

test('the course words: one simple line each in English and Hindi, and no form in two of them', async () => {
  const { WORDS } = await import('../client/src/learn/content/languages/words.ts')
  const forms = new Map()
  for (const w of WORDS) {
    assert.ok(w.en.split(/\s+/).length <= 20, `${w.term}: the English line is over 20 words`)
    assert.ok(w.hi.split(/\s+/).length <= 25, `${w.term}: the Hindi line is over 25 words`)
    assert.match(w.hi, /[\u0900-\u097f]/, `${w.term}: the Hindi line is not in Hindi`)
    assert.ok(w.forms.length, `${w.term} has no form`)
    for (const f of w.forms) {
      assert.equal(f, f.toLowerCase(), `${w.term}: write "${f}" in small letters`)
      assert.ok(!forms.has(f), `"${f}" belongs to ${forms.get(f)} and ${w.term}`)
      forms.set(f, w.term)
    }
  }
})

test('a page underlines each course word once, where it first stands outside code', async () => {
  const { wordPlan } = await import('../client/src/learn/wordPlan.ts')
  const words = [
    { term: 'loop', forms: ['loop', 'loops'], en: 'x', hi: 'x' },
    { term: 'list', forms: ['list'], en: 'x', hi: 'x' },
  ]
  const plan = wordPlan(
    [
      { t: 'viz', algo: 'a', caption: 'A `loop` is code here. Looping, and a do-loop are not it. A **list of loops** is.' },
      { t: 'deeper', title: 'more', blocks: [{ t: 'arrange', id: 'x', title: 'x', goal: 'A list in a fold.' }] },
      { t: 'arrange', id: 'y', title: 'y', goal: 'A list, and the loop again.' },
    ],
    words,
  )
  const found = [...plan].flatMap(([s, spots]) => spots.map((x) => [x.word.term, s.slice(0, 3)]))
  assert.deepEqual(found, [['list', 'lis'], ['loop', 'lis']])
  assert.equal(plan.get('A list, and the loop again.').length, 0)
})

test('a known mistake is told from what the program did: printed, never ended, or stopped with an error', async () => {
  const { slipOf } = await import('../client/src/learn/ui/pl/slips.ts')
  const say = 'x'
  const b = {
    tests: [{ input: '1', output: '1' }, { input: '2', output: '2' }],
    slips: [
      { id: 'printed', out: ['0', '0'], say },
      { id: 'forever', out: ['1', null], say },
      { id: 'undeclared', langs: ['python'], out: [{ stops: 'UnboundLocalError' }, { stops: 'UnboundLocalError' }], say },
      { id: 'deep', out: ['1', { stops: { python: 'RecursionError', js: 'call stack' } }], say },
    ],
  }
  const wa = (actual) => ({ verdict: 'WA', actual })
  const re = (stderr) => ({ verdict: 'RE', actual: '', stderr })
  const told = (lang, ...results) => slipOf(b, lang, { verdict: '', results })?.id
  assert.equal(told('python', wa('0\n'), wa('0\n')), 'printed')
  assert.equal(told('python', wa('1\n'), { verdict: 'TLE', actual: '' }), 'forever')
  const unbound = re("UnboundLocalError: cannot access local variable 'total'")
  assert.equal(told('python', unbound, unbound), 'undeclared')
  assert.equal(told('js', unbound, unbound), undefined, 'only in its own languages')
  assert.equal(told('js', wa('1'), re('RangeError: Maximum call stack size exceeded')), 'deep')
  assert.equal(told('python', wa('1'), re('ZeroDivisionError')), undefined, 'another error is not this mistake')
  assert.equal(told('go', wa('1'), re('stack overflow')), undefined, 'no word for this language, so nothing is said')
})
