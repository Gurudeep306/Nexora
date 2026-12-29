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

test('the ten steps: a sentence for its language, and a worked example whose rows are the run itself', async () => {
  const { rowsOfRun, rowsWritten, saidIn, sentencesOf } = await import('../client/src/learn/ten.ts')
  const say = { any: 'the loop fetches', c: 'count the positions' }
  assert.equal(saidIn(say, 'c'), 'count the positions')
  assert.equal(saidIn(say, 'go'), 'the loop fetches')
  assert.equal(saidIn({ c: 'only C' }, 'go'), '', 'a language nobody wrote for has nothing, so the checker can say so')

  const algo = {
    inputs: [{ name: 'n', label: 'n', type: 'number', default: '3', min: 0, max: 5 }],
    run: ({ n }, _lang, words) => [
      { step: 'a', note: `n is ${n}`, structures: [{ kind: 'vars', id: 'v', vars: { n }, changed: ['n'] }] },
      { step: 'b', note: words.end, structures: [{ kind: 'vars', id: 'v', vars: { n }, changed: [] }, { kind: 'output', id: 'o', lines: ['x', 'y'] }] },
      { step: 'c', note: 'done', structures: [{ kind: 'output', id: 'o', lines: ['x', 'y'] }] },
    ],
  }
  const rows = rowsOfRun(algo, { words: { end: 'up to {=n}' } }, 'go', { n: '2' }, (s, v) => s.replace('{=n}', v.n))
  assert.deepEqual(rows, [
    { text: 'n is 2', now: [{ name: 'n', value: '2', fresh: true }] },
    { text: 'up to 2', now: [{ name: 'n', value: '2', fresh: false }], out: 'x\ny' },
    { text: 'done', now: [] },
  ])
  assert.throws(() => rowsOfRun(algo, { words: {} }, 'go', { n: '9' }, (s) => s), /at most 5/)

  const written = rowsWritten([{ do: 'one', now: { n: '1', k: '0' } }, { do: say, now: { n: '2', k: '0' }, out: 'end' }], 'c')
  assert.deepEqual(written[1], { text: 'count the positions', now: [{ name: 'n', value: '2', fresh: true }, { name: 'k', value: '0', fresh: false }], out: 'end' })
  // "The key" of a drawer is not the key of a map: everyday sentences carry no course words.
  const start = { t: 'start', title: 't', scene: 'Where is the key?', before: 'b', trouble: 'c', idea: 'A map finds the key.', like: [['key', 'The key', 'the place']] }
  const { wordPlan } = await import('../client/src/learn/wordPlan.ts')
  const plan = wordPlan([start], [{ term: 'key', forms: ['the key'], en: '', hi: '' }])
  assert.deepEqual([...plan].filter(([, spots]) => spots.length).map(([s]) => s), ['A map finds the key.'])
  // Nor do the words of the scene's own neighbours, a term's own name, a place where the idea is used, or a page that says so.
  const used = (blocks, plain) => [...wordPlan(blocks, [{ term: 'key', forms: ['the key'], en: '', hi: '' }], plain)].filter(([, spots]) => spots.length).map(([s]) => s)
  assert.deepEqual(used([{ ...start, before: 'Try the key everywhere.', trouble: 'Lose the key.', idea: 'x', terms: [['The key', 'What you look up.']] }]), [])
  assert.deepEqual(used([{ t: 'use', good: [['Under the key', 'It holds the key.']], avoid: [] }]), ['It holds the key.'])
  assert.deepEqual(used([start], ['key']), [])
  // The path to the idea is prose of the course; examples open later, so nothing in them is marked.
  assert.deepEqual(used([{ t: 'reason', steps: [['Where is it?', 'Under the key.']] }]), ['Under the key.'])
  assert.deepEqual(used([{ t: 'tries', items: [{ title: 'a', ask: 'Where is the key?', work: ['b', 'c'], answer: 'd' }] }]), [])
  assert.equal(sentencesOf({ t: 'recap', mistakes: [['a', 'b', 'c']], points: ['d'] }).length, 4)
})

test('a link from one lesson to another opens a page that exists', () => {
  const { readdirSync, existsSync } = require('node:fs')
  const root = join(__dirname, '../client/src/learn/content/languages')
  let links = 0
  for (const file of readdirSync(root, { recursive: true }).filter((f) => f.endsWith('.ts'))) {
    const text = readFileSync(join(root, file), 'utf8')
    assert.doesNotMatch(text, /\/courses\/languages/, `${file}: the languages course lives at /learn/languages`)
    for (const [, topic] of text.matchAll(/\]\(\/learn\/languages\/(pl-[\w-]+)/g)) {
      links++
      assert.ok(existsSync(join(root, topic)), `${file}: no lesson is called ${topic}`)
    }
  }
  assert.ok(links > 0)
})

test('a long line of a lab or a find-the-fault box wraps on a narrow screen, set in under its own start', () => {
  const lab = readFileSync(join(__dirname, '../client/src/learn/ui/lab-ink.css'), 'utf8')
  const code = readFileSync(join(__dirname, '../client/src/learn/ui/pl/Code.tsx'), 'utf8')
  const width = /WRAP_BELOW = (\d+)/.exec(code)?.[1]
  for (const [name, text, line] of [['the lab', lab, '.lab-src'], ['find the fault', css, '.plb-tap-code']]) {
    const narrow = [...text.matchAll(/@container \(max-width: ([\d.]+)px\) \{([\s\S]*?)\n\}/g)].find((m) => m[2].includes(line))
    assert.ok(narrow, `${name} wraps long lines when it is narrow`)
    assert.equal(Math.ceil(Number(narrow[1])), Number(width), `${name} wraps at the width Code.tsx knows`)
    assert.match(narrow[2], /text-indent: calc\(\(var\(--in, 0\) \+ 2\) \* -1ch\)/)
    assert.match(narrow[2], /data-soft='keep'\]::before \{ content: '\\2060'/, `${name} never leaves a line's first row empty`)
    assert.match(narrow[2], /data-soft='cut'\]::before \{ content: '\\200B'/, `${name} breaks a long word at a sign`)
  }
})
