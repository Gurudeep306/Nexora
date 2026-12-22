import { trace } from '../../../engine/tracer'
import type { Algorithm, Inputs } from '../../../engine/types'
import type { PlLang } from '../langs'
import { rint } from '../../../algorithms/util'

/*
 * Numbers and arithmetic: five pictures. What happens past the largest number
 * differs by language, so the first one follows the reader's. The code beside
 * them is in in/<language>.ts.
 */

const num = (inp: Inputs, k: string, d: number) => (typeof inp[k] === 'number' && Number.isFinite(inp[k]) ? Math.trunc(inp[k]) : d)

/* ── Page 1: one more than the largest ── */

type Limit = { values: [string, string, string]; wrong: string[]; top: string; past: string; bad: boolean }
const signed = (type: string): Limit => ({
  values: ['2147483646', '2147483647', '-2147483648'],
  wrong: ['2147483648', '0'],
  top: `The largest ${type}. There is no room above it.`,
  past: 'One more, and it rolls over to the smallest. No message.',
  bad: true,
})
const unsigned: Limit = {
  values: ['4294967294', '4294967295', '0'],
  wrong: ['4294967296', '-1'],
  top: 'The largest unsigned int. All 32 bits are used.',
  past: 'One more, and it rolls over to 0, like the counter in a car.',
  bad: true,
}
const LIMIT: Partial<Record<PlLang, Limit>> = {
  c: unsigned,
  cpp: unsigned,
  java: signed('int'),
  go: signed('int32'),
  rust: { ...signed('i32'), past: 'wrapping_add rolls over on purpose. A plain + would stop a debug build.' },
  python: { values: ['2147483646', '2147483647', '2147483648'], wrong: ['-2147483648', '0'], top: 'Many languages stop here: it is the largest 32-bit number.', past: 'Python just goes on. Its whole numbers have no limit.', bad: false },
  js: { values: ['9007199254740991', '9007199254740992', '9007199254740992'], wrong: ['9007199254740993', '0'], top: 'Still right. But we are past the largest number it counts safely.', past: 'Nothing changed! From here on, not every whole number exists.', bad: true },
}

export const limit: Algorithm = {
  id: 'pl-num-limit',
  title: 'Counting past the limit',
  legend: { active: 'now', done: 'before', pivot: 'past the limit', found: 'correct' },
  inputs: [],
  code: {},
  run: (_, lang = 'python') =>
    trace((t) => {
      const { values, wrong, top, past, bad } = LIMIT[lang] ?? LIMIT.python!
      const g = t.grid('n', [[''], [''], ['']], { rowLabels: ['start', '+ 1', '+ 1'], colLabels: ['n'] })
      const put = (i: number, role: 'active' | 'pivot' | 'found', step: string, note: string) => {
        g.clear()
        for (let k = 0; k < i; k++) g.role(k, 0, 'done')
        g.set(i, 0, values[i])
        g.role(i, 0, role)
        t.step(step, note)
      }
      put(0, 'active', 'start', 'A large number, one step from the edge.')
      put(1, 'active', 'one', top)
      t.ask({ q: '1 is added once more. What is n now?', answer: values[2], wrong })
      put(2, bad ? 'pivot' : 'found', 'two', past)
      t.print(values[2])
      t.step('print', bad ? 'Your program carries on with this value. You have to know the limit.' : 'Large numbers only take more memory.')
    }),
}

/* ── Page 2: bags and leftovers ── */

export const share: Algorithm = {
  id: 'pl-num-share',
  title: 'Whole division and what is left',
  legend: { active: 'this bag', done: 'full bags', pivot: 'left over' },
  inputs: [
    { name: 'sweets', label: 'Sweets', type: 'number', default: '17', min: 1, max: 30 },
    { name: 'bag', label: 'In a bag', type: 'number', default: '5', min: 2, max: 6 },
  ],
  random: () => ({ sweets: String(rint(7, 29)), bag: String(rint(3, 6)) }),
  code: {},
  run: (inp) => {
    const n = Math.max(1, num(inp, 'sweets', 17))
    const size = Math.max(2, num(inp, 'bag', 5))
    const bags = Math.floor(n / size)
    const left = n % size
    return trace((t) => {
      const cells = (k: number) => Array.from({ length: size }, (_, i) => (i < k ? '●' : ''))
      const g = t.grid('bags', Array.from({ length: bags + 1 }, () => cells(0)), { rowLabels: [...Array.from({ length: bags }, (_, i) => `bag ${i + 1}`), 'left'] })
      t.step('start', `${n} sweets, ${size} to a bag.`)
      t.ask({ q: `${n} sweets, ${size} to a bag. How many full bags?`, answer: String(bags), wrong: [String(bags + 1), String(n)] })
      const doneTo = (r: number) => {
        g.clear()
        for (let y = 0; y < r; y++) for (let c = 0; c < size; c++) g.role(y, c, 'done')
      }
      for (let b = 0; b < bags; b++) {
        doneTo(b)
        for (let c = 0; c < size; c++) g.set(b, c, '●')
        g.role(b, 0, 'active')
        t.step('group', `Bag ${b + 1} is full. ${n - (b + 1) * size} left.`)
      }
      doneTo(bags)
      t.step('bags', bags ? `${bags} full ${bags === 1 ? 'bag' : 'bags'}: that is the whole division.` : 'Not even one full bag: the whole division gives 0.')
      for (let c = 0; c < left; c++) g.set(bags, c, '●')
      if (left) g.role(bags, 0, 'pivot')
      t.step('left', left ? `${left} can't fill a bag: that is the remainder.` : 'Nothing is left: the remainder is 0.')
      t.print(`${bags} ${left}`)
      t.step('print', `${bags} × ${size} + ${left} = ${n}. The two answers always fit together.`)
    })
  },
}

/* ── Page 3: what is really stored ── */

export const stored: Algorithm = {
  id: 'pl-num-stored',
  title: 'What 0.1 really is',
  legend: { active: 'just stored', done: 'stored', compare: 'not equal' },
  inputs: [],
  code: {},
  run: (_, lang = 'python') =>
    trace((t) => {
      const g = t.grid('stored', [[''], [''], [''], ['']], { rowLabels: ['0.1', '0.2', 'total', '0.3'], colLabels: ['stored as'] })
      const put = (r: number, v: string, step: string, note: string) => {
        g.clear()
        for (let k = 0; k < r; k++) g.role(k, 0, 'done')
        g.set(r, 0, v)
        g.role(r, 0, 'active')
        t.step(step, note)
      }
      put(0, '0.10000000000000000555', 'a', 'Stored in binary, 0.1 never ends, like 1/3 in decimals. The nearest value is kept.')
      put(1, '0.20000000000000001110', 'b', '0.2 is a tiny bit off too.')
      put(2, '0.30000000000000004441', 'sum', 'The two errors add up.')
      put(3, '0.29999999999999998890', 'want', 'And 0.3, written directly, is stored just below.')
      t.ask({ q: 'Is the total equal to 0.3?', answer: 'No', wrong: ['Yes', 'Only on some computers'] })
      g.clear().role(2, 0, 'compare').role(3, 0, 'compare')
      t.print({ python: 'False', c: '0', cpp: '0' }[lang as string] ?? 'false')
      t.step('compare', 'Almost the same, but not the same. So they are not equal.')
    }),
}

/* ── Page 4: which operator goes first ── */

export const order: Algorithm = {
  id: 'pl-num-order',
  title: 'Which part goes first?',
  legend: { active: 'worked out now', done: 'the result so far', found: 'the answer' },
  inputs: [],
  code: {},
  run: () =>
    trace((t) => {
      const solve = (id: string, first: string[], at: number, mid: string[], end: number, steps: [string, string][]) => {
        const g = t.grid(id, [first, ['', '', '', '', ''], ['', '', '', '', '']])
        t.step(steps[0][0], steps[0][1])
        if (id === 'plain') t.ask({ q: 'Which sign goes first in 2 + 3 * 4?', answer: '*', wrong: ['+', 'The one on the left'] })
        g.role(0, at, 'active')
        g.rows[1] = mid
        t.step(steps[1][0], steps[1][1])
        g.clear().role(1, mid.findIndex((v) => v === '+' || v === '*'), 'active')
        g.set(2, 2, end)
        t.step(steps[2][0], steps[2][1])
        g.clear().role(2, 2, 'found')
        t.print(String(end))
        t.step(steps[2][0], `The answer is ${end}.`)
        t.drop(g)
      }
      solve('plain', ['2', '+', '3', '*', '4'], 3, ['2', '+', '', '12', ''], 14, [
        ['plain', 'No brackets. Which sign goes first?'],
        ['times', '* goes before +. 3 * 4 is 12.'],
        ['plus', 'Then 2 + 12.'],
      ])
      solve('brackets', ['(2', '+', '3)', '*', '4'], 1, ['', '5', '', '*', '4'], 20, [
        ['brackets', 'The same numbers, with brackets.'],
        ['inside', 'Brackets go first. 2 + 3 is 5.'],
        ['then', 'Then 5 * 4.'],
      ])
    }),
}

/* ── Page 5: from one kind of number to another ── */

export const convert: Algorithm = {
  id: 'pl-num-convert',
  title: 'Three ways to a whole number',
  legend: { active: 'converted now', done: 'converted' },
  inputs: [],
  code: {},
  run: () =>
    trace((t) => {
      const g = t.grid('convert', [['3.99', ''], ['3.99', ''], ['"42"', '']], { rowLabels: ['cut', 'round', 'read'], colLabels: ['before', 'after'] })
      t.step('start', 'A decimal number, and a number written as text.')
      const put = (r: number, v: string, step: string, note: string) => {
        g.clear()
        for (let k = 0; k < r; k++) g.role(k, 1, 'done')
        g.set(r, 1, v)
        g.role(r, 1, 'active').arrow([r, 0], [r, 1])
        t.step(step, note)
      }
      t.ask({ q: '3.99 is turned into a whole number. What comes out?', answer: '3', wrong: ['4', '399'] })
      put(0, '3', 'cut', 'Converting cuts. The .99 is dropped, not rounded.')
      put(1, '4', 'round', 'Rounding goes to the nearest whole number.')
      put(2, '42', 'text', 'Text has to be read as a number before you can count with it.')
    }),
}

export const algorithms: Algorithm[] = [limit, share, stored, order, convert]
