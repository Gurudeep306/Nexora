import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import type { PlLang } from '../langs'

/*
 * Booleans and conditions: a question turning into an answer, a range asked
 * with two questions, a condition worked out from the leaves up, the right
 * side that goes dark, and what each language counts as true. The code beside
 * each one is in in/<language>.ts.
 */

const pick = <T,>(xs: T[]): T => xs[rint(0, xs.length - 1)]
const num = (v: unknown, d: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, Math.trunc(typeof v === 'number' && Number.isFinite(v) ? v : d)))

/** How the reader's language writes the operators and prints the answers. */
const words = (lang: PlLang = 'python') => ({
  and: lang === 'python' ? 'and' : '&&',
  or: lang === 'python' ? 'or' : '||',
  not: (s: string) => (lang === 'python' ? `not ${s}` : `!${s}`),
  ne: lang === 'js' ? '!==' : '!=',
  bool: (b: boolean) => (lang === 'c' ? (b ? '1' : '0') : lang === 'python' ? (b ? 'True' : 'False') : String(b)),
})

/* ───────────── A question becomes a value ───────────── */

export const question: Algorithm = {
  id: 'pl-cond-question',
  title: 'A question becomes a value',
  blurb: 'A comparison is a question. Its answer is a value, stored like any other.',
  legend: { active: 'being worked out', found: 'true', removed: 'false' },
  inputs: [{ name: 'marks', label: 'marks', type: 'number', default: '72', min: 0, max: 100 }],
  random: () => ({ marks: String(pick([72, 40, 39, 12, 95])) }),
  code: {},
  run: (inp, lang) => {
    const w = words(lang)
    const marks = num(inp.marks, 72, 0, 100)
    const passed = marks >= 40
    return trace((t) => {
      const g = t.graph(
        'q',
        [
          { id: 'marks', label: String(marks), x: 50, y: 12 },
          { id: 'ask', label: 'marks >= 40', x: 50, y: 50 },
          { id: 'passed', label: '?', x: 50, y: 88 },
        ],
        [
          { from: 'marks', to: 'ask' },
          { from: 'ask', to: 'passed' },
        ],
        { label: 'marks, the question, and its answer', directed: true },
      )
      g.role('marks', 'active')
      t.step('start', `marks is ${marks}.`, { marks })
      g.clear()
      g.role('ask', 'active')
      t.step('ask', `The question: is ${marks} at least 40?`, { marks })
      g.clear()
      g.role('ask', passed ? 'found' : 'removed')
      t.step('answer', `${passed ? 'Yes' : 'No'}. The whole question turns into one value: ${w.bool(passed)}.`, { marks })
      g.clear()
      const box = g.nodes.find((n) => n.id === 'passed')
      if (box) box.label = w.bool(passed)
      g.role('passed', passed ? 'found' : 'removed')
      t.step('store', `passed keeps the answer, ${w.bool(passed)}, not the question. If marks changes later, passed does not.`, { marks, passed: w.bool(passed) })
    })
  },
}

/* ───────────── A range is two questions ───────────── */

export const range: Algorithm = {
  id: 'pl-cond-range',
  title: 'Is x from 3 to 9?',
  blurb: 'A range needs two questions, one for each end. Only numbers that pass both are inside.',
  legend: { found: 'inside so far', dim: 'ruled out', active: 'x' },
  inputs: [{ name: 'x', label: 'x', type: 'number', default: '9', min: 0, max: 12 }],
  random: () => ({ x: String(pick([2, 3, 6, 9, 10])) }),
  code: {},
  run: (inp, lang) => {
    const w = words(lang)
    const x = num(inp.x, 9, 0, 12)
    return trace((t) => {
      const a = t.array('line', Array.from({ length: 13 }, (_, i) => i), { label: 'The numbers 0 to 12', dense: true })
      a.ptr('x', x)
      const paint = (inside: (i: number) => boolean) => {
        a.clear()
        for (let i = 0; i <= 12; i++) a.role(i, inside(i) ? 'found' : 'dim')
      }
      t.step('start', `x is ${x}. Is it from 3 to 9, both ends included?`, { x })
      const low = 3 <= x
      paint((i) => i >= 3)
      t.step('low', `First question, 3 <= x: everything from 3 up passes. x is ${low ? 'in' : 'out'}.`, { x, '3 <= x': w.bool(low) })
      const high = x <= 9
      if (!low) {
        t.step('high', `The first answer is ${w.bool(false)}, so x is outside already. The second question can't change that.`, { x, '3 <= x': w.bool(false), ok: w.bool(false) })
        return
      }
      paint((i) => i <= 9)
      t.step('high', `Second question, x <= 9: everything up to 9 passes. x is ${high ? 'in' : 'out'}.`, { x, '3 <= x': w.bool(low), 'x <= 9': w.bool(high) })
      paint((i) => i >= 3 && i <= 9)
      t.step('both', `${w.and} keeps what passed both: 3 to 9. So the answer for ${x} is ${w.bool(high)}.`, { x, ok: w.bool(high) })
    })
  },
}

/* ───────────── A condition worked out from its parts ───────────── */

export const leap: Algorithm = {
  id: 'pl-cond-leap',
  title: 'A leap year, worked out piece by piece',
  blurb: 'Small questions are answered first; and, or join their answers until one is left.',
  legend: { active: 'being worked out', found: 'true', removed: 'false', dim: 'not needed' },
  inputs: [{ name: 'y', label: 'year', type: 'number', default: '1900', min: 1, max: 9999 }],
  random: () => ({ y: String(pick([1900, 2000, 2024, 2023, 2100])) }),
  code: {},
  run: (inp, lang) => {
    const w = words(lang)
    const y = num(inp.y, 1900, 1, 9999)
    return trace((t) => {
      const T = t.tree('expr', { label: `Is ${y} a leap year?` })
      const or = T.node(w.or)
      const and = T.node(w.and)
      const d4 = T.node('÷ 4')
      const d100 = T.node('not ÷ 100')
      const d400 = T.node('÷ 400')
      T.setRoot(or)
      T.setChild(or, 0, and)
      T.setChild(or, 1, d400)
      T.setChild(and, 0, d4)
      T.setChild(and, 1, d100)
      const settle = (id: string, v: boolean) => {
        T.role(id, v ? 'found' : 'removed')
        T.note(id, w.bool(v))
      }
      T.role(d4, 'active')
      t.step('start', `Three small questions, joined by ${w.and} and ${w.or}. ÷ 4 asks whether 4 divides ${y} with nothing left over.`, { y })
      const a = y % 4 === 0
      settle(d4, a)
      t.step('d4', `${y} ${a ? 'divides' : 'does not divide'} by 4: ${w.bool(a)}.`, { y })
      let both = false
      if (a) {
        const b = y % 100 !== 0
        settle(d100, b)
        t.step('d100', `Is it not a century? ${y} ${b ? 'does not divide' : 'divides'} by 100, so ${w.bool(b)}.`, { y })
        both = b
        settle(and, both)
        t.step('and', `${w.and} needs both: ${w.bool(a)} ${w.and} ${w.bool(b)} is ${w.bool(both)}.`, { y })
      } else {
        T.role(d100, 'dim')
        settle(and, false)
        t.step('skip100', `One side of ${w.and} is ${w.bool(false)}, so the pair is ${w.bool(false)}. The other side isn't needed.`, { y })
      }
      if (both) {
        T.role(d400, 'dim')
        settle(or, true)
        t.step('skip400', `One side of ${w.or} is ${w.bool(true)}, and one is enough. ${y} is a leap year.`, { y, leap: w.bool(true) })
        return
      }
      const c = y % 400 === 0
      settle(d400, c)
      t.step('d400', `Last chance: ${y} ${c ? 'divides' : 'does not divide'} by 400: ${w.bool(c)}.`, { y })
      settle(or, c)
      t.step('done', `${w.or} needs at least one: ${w.bool(false)} ${w.or} ${w.bool(c)} is ${w.bool(c)}. ${y} is ${c ? '' : 'not '}a leap year.`, { y, leap: w.bool(c) })
    })
  },
}

/* ───────────── The right side goes dark ───────────── */

export const shortCircuit: Algorithm = {
  id: 'pl-cond-short',
  title: 'The side that never runs',
  blurb: 'When the left side settles the answer, the right side is skipped. A guard on the left keeps the right side safe.',
  legend: { active: 'being worked out', found: 'true', removed: 'false', dim: 'never runs' },
  inputs: [{ name: 'x', label: 'x', type: 'number', default: '0', min: -20, max: 20 }],
  random: () => ({ x: String(pick([0, 0, 2, 4, 5, -3])) }),
  code: {},
  run: (inp, lang) => {
    const w = words(lang)
    const x = num(inp.x, 0, -20, 20)
    // Whole-number division drops the fraction, except in Python and JavaScript.
    const whole = lang !== 'python' && lang !== 'js'
    return trace((t) => {
      const T = t.tree('expr', { label: `x is ${x}` })
      const and = T.node(w.and)
      const l = T.node(`x ${w.ne} 0`)
      const r = T.node('10 / x >= 2')
      T.setRoot(and)
      T.setChild(and, 0, l)
      T.setChild(and, 1, r)
      const settle = (id: string, v: boolean) => {
        T.role(id, v ? 'found' : 'removed')
        T.note(id, w.bool(v))
      }
      T.role(l, 'active')
      t.step('start', 'The left side goes first, always.', { x })
      const left = x !== 0
      settle(l, left)
      t.step('left', `Is ${x} different from 0? ${w.bool(left)}.`, { x })
      if (!left) {
        T.role(r, 'dim')
        t.step('skip', `The answer is settled: nothing on the right can make it true. So the right side never runs, and nothing is divided by 0.`, { x })
        settle(and, false)
        t.step('done', `The whole condition is ${w.bool(false)}, and the program carries on.`, { x, big: w.bool(false) })
        return
      }
      T.role(r, 'active')
      const q = whole ? Math.trunc(10 / x) : 10 / x
      const right = q >= 2
      t.step('right', `Not settled yet, so the right side runs. Dividing by ${x} is safe: 10 / ${x} is ${Number.isInteger(q) ? q : `about ${q.toFixed(2)}`}.`, { x })
      settle(r, right)
      settle(and, right)
      t.step('done', `The right side is ${w.bool(right)}, so the whole condition is ${w.bool(right)}.`, { x, big: w.bool(right) })
    })
  },
}

/* ───────────── De Morgan, row by row ───────────── */

export const deMorgan: Algorithm = {
  id: 'pl-cond-demorgan',
  title: 'Moving a not inside brackets',
  blurb: 'Two yes-or-no values have only four combinations, so trying all four proves the rule.',
  legend: { active: 'the row being worked out', found: 'the two sides agree' },
  inputs: [{ name: 'law', label: 'Which: and / or', type: 'string', default: 'and' }],
  random: () => ({ law: pick(['and', 'or']) }),
  code: {},
  run: (inp, lang) => {
    const w = words(lang)
    const isOr = typeof inp.law === 'string' && inp.law.trim().toLowerCase().startsWith('o')
    const op = isOr ? w.or : w.and
    const flip = isOr ? w.and : w.or
    const tf = (b: boolean) => (b ? 'T' : 'F')
    return trace((t) => {
      const rows: [boolean, boolean][] = [
        [false, false],
        [false, true],
        [true, false],
        [true, true],
      ]
      const g = t.grid('tt', rows.map(() => ['', '', '', '']), { label: 'T is true, F is false', colLabels: ['a', 'b', 'left', 'right'] })
      t.step('start', `left is ${w.not(`(a ${op} b)`)}. right is ${w.not('a')} ${flip} ${w.not('b')}. Do they always agree?`)
      rows.forEach(([a, b], i) => {
        const left = !(isOr ? a || b : a && b)
        const right = isOr ? !a && !b : !a || !b
        g.clear()
        ;[tf(a), tf(b), tf(left), tf(right)].forEach((v, c) => g.set(i, c, v))
        g.role(i, 2, 'found')
        g.role(i, 3, 'found')
        t.step('row', `a is ${w.bool(a)}, b is ${w.bool(b)}: both sides give ${w.bool(left)}.`, { a: w.bool(a), b: w.bool(b) })
      })
      g.clear()
      for (let i = 0; i < 4; i++) {
        g.role(i, 2, 'found')
        g.role(i, 3, 'found')
      }
      t.step('same', `They agree in all four rows, so they are the same condition. ${isOr ? '"Not either" means "neither".' : '"Not both" means "at least one is not".'}`)
    })
  },
}

/* ───────────── What counts as true ───────────── */

type Verdict = { v: string; is: boolean | null; why: string; ask?: string }
/** Each language's own list: `is` null means the compiler refuses the value, and `ask` is the question to write. */
const VALUES: Record<'c' | 'cpp' | 'python' | 'js' | 'java' | 'go' | 'rust', Verdict[]> = {
  c: [
    { v: '3', is: true, why: 'Any number except zero is true.' },
    { v: '0', is: false, why: 'Zero is false.' },
    { v: '-1', is: true, why: 'Negative numbers are not zero, so they are true.' },
    { v: '0.0', is: false, why: 'Zero with a decimal point is still zero.' },
    { v: '""', is: true, why: 'Text is held by its address, and a real address is never zero. Even empty text is true.' },
  ],
  cpp: [
    { v: '3', is: true, why: 'Any number except zero is true.' },
    { v: '0', is: false, why: 'Zero is false.' },
    { v: '-1', is: true, why: 'Negative numbers are not zero, so they are true.' },
    { v: '0.0', is: false, why: 'Zero with a decimal point is still zero.' },
    { v: 'nullptr', is: false, why: 'A pointer to nothing is false.' },
  ],
  python: [
    { v: '3', is: true, why: 'Any number except zero is true.' },
    { v: '0', is: false, why: 'Zero is false.' },
    { v: '""', is: false, why: 'Empty text is false.' },
    { v: '"0"', is: true, why: 'This text has one character in it, so it is not empty.' },
    { v: '[]', is: false, why: 'An empty list is false.' },
    { v: 'None', is: false, why: 'None means "no value", and it is false.' },
  ],
  js: [
    { v: '3', is: true, why: 'Any number except zero and NaN is true.' },
    { v: '0', is: false, why: 'Zero is false.' },
    { v: '""', is: false, why: 'Empty text is false.' },
    { v: '"0"', is: true, why: 'This text has one character in it, so it is not empty.' },
    { v: '[]', is: true, why: 'Every array is true, even an empty one.' },
    { v: 'null', is: false, why: 'null means "no value", and it is false.' },
  ],
  java: [
    { v: 'true', is: true, why: 'A boolean is the only thing Java accepts.' },
    { v: '3', is: null, ask: 'count != 0', why: 'A number is refused. Ask a question about it: count != 0.' },
    { v: '""', is: null, ask: '!name.isEmpty()', why: 'Text is refused. Ask: !name.isEmpty().' },
    { v: 'null', is: null, ask: 'name != null', why: 'null is refused. Ask: name != null.' },
  ],
  go: [
    { v: 'true', is: true, why: 'A bool is the only thing Go accepts.' },
    { v: '3', is: null, ask: 'count != 0', why: 'A number is refused. Ask a question about it: count != 0.' },
    { v: '""', is: null, ask: 'name != ""', why: 'Text is refused. Ask: name != "".' },
    { v: 'nil', is: null, ask: 'err != nil', why: 'nil is refused. Ask: err != nil.' },
  ],
  rust: [
    { v: 'true', is: true, why: 'A bool is the only thing Rust accepts.' },
    { v: '3', is: null, ask: 'count != 0', why: 'A number is refused. Ask a question about it: count != 0.' },
    { v: '""', is: null, ask: '!name.is_empty()', why: 'Text is refused. Ask: !name.is_empty().' },
    { v: 'None', is: null, ask: 'found.is_some()', why: 'None is refused. Ask: found.is_some().' },
  ],
}

export const truthy: Algorithm = {
  id: 'pl-cond-truthy',
  title: 'What counts as true?',
  blurb: 'Some languages turn any value into true or false. Others accept only a real true or false.',
  legend: { found: 'true', removed: 'false', compare: 'refused by the compiler', active: 'being tried' },
  inputs: [],
  code: {},
  run: (_, lang = 'python') => {
    const w = words(lang)
    const list = VALUES[lang as keyof typeof VALUES] ?? VALUES.python
    const strict = list.some((x) => x.is === null)
    return trace((t) => {
      const g = t.grid('v', list.map((x) => [x.v, '']), { label: strict ? 'Used as a condition' : 'Turned into true or false', colLabels: ['value', strict ? 'result' : 'counts as'] })
      t.step('start', strict ? 'Can these values be used as a condition?' : 'Every value here can be used as a condition. Which count as true?')
      list.forEach((x, i) => {
        g.clear()
        for (let j = 0; j < i; j++) if (list[j].is !== null) g.role(j, 1, list[j].is ? 'found' : 'removed')
        g.set(i, 1, x.is === null ? 'refused' : w.bool(x.is))
        g.role(i, 1, x.is === null ? 'compare' : x.is ? 'found' : 'removed')
        t.step('test', x.why, { value: x.v })
      })
      g.clear()
      list.forEach((x, i) => {
        if (x.ask) g.set(i, 1, x.ask)
        else g.role(i, 1, x.is ? 'found' : 'removed')
      })
      t.step('done', strict ? 'So write the question out. The reader sees what you meant, and the compiler checks it.' : 'Zero and "nothing" are false, the rest is true. When in doubt, write the question out.')
    })
  },
}

export const algorithms: Algorithm[] = [question, range, leap, shortCircuit, deMorgan, truthy]
