import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { oneOf, typed, whole } from '../own'
import { stories } from './stories'

/*
 * Interfaces: the check that a type has the methods, the two words inside an
 * interface value, an error made at home, a type switch, and the nil that is
 * not nil.
 */

const pick = <T,>(xs: T[]): T => xs[rint(0, xs.length - 1)]

/* ───────────── Does it fit? ───────────── */

export const satisfy: Algorithm = {
  id: 'pl-go-if-satisfy',
  title: 'Does it have the methods?',
  blurb: 'An interface is a list of methods. Go checks the list. The type never says which interfaces it fits.',
  legend: { active: 'checked now', removed: 'not there', done: 'there' },
  inputs: [{ name: 'x', label: 's =', type: 'string', default: 'square{3}', hint: 'square{3} or circle{2}' }],
  random: () => ({ x: pick(['square{3}', 'circle{2}']) }),
  code: {},
  run: (inp) => {
    const sq = oneOf(inp.x, ['square{3}', 'circle{2}'] as const) === 'square{3}'
    const kind = sq ? 'square' : 'circle'
    return trace((t) => {
      const G = t.grid('g', [['needed', '–'], ['needed', '–']], { rowLabels: ['area()', 'sides()'], colLabels: ['shape', kind] })
      t.step('start', 'A shape is anything that has these two methods.')
      G.set(0, 1, 'yes')
      G.role(0, 1, 'active')
      t.step('area', `Does ${kind} have area()? Yes, it stands below.`)
      t.ask({ q: `And sides()? Look at the methods of ${kind}.`, answer: sq ? 'yes' : 'no', wrong: [sq ? 'no' : 'yes', 'Go asks while it runs'], why: sq ? 'func (s square) sides() is there.' : 'Only square has a method with this name.' })
      G.clear().role(0, 1, 'done').set(1, 1, sq ? 'yes' : 'no')
      G.role(1, 1, sq ? 'active' : 'removed')
      t.step('sides', sq ? 'Yes. That is the whole list.' : 'No. So a circle is not a shape, and the program does not compile.')
      if (sq) {
        G.clear()
        t.print('9 4')
        t.step('after', 'square fits, though it never mentions shape. Now s can be used.')
      } else {
        t.step('err', 'Go says which method it did not find. Nothing has run yet.')
      }
    }, { snug: true })
  },
}

/* ───────────── What is inside ───────────── */

export const inside: Algorithm = {
  id: 'pl-go-if-inside',
  title: 'Two things in one box',
  blurb: 'An interface value holds a type and a value. The type decides which method runs.',
  legend: { active: 'runs now' },
  inputs: [
    { name: 'a', label: 'Side of the square', type: 'number', default: '3', min: 0, max: 20 },
    { name: 'b', label: 'Radius of the circle', type: 'number', default: '2', min: 0, max: 20 },
  ],
  random: () => ({ a: String(rint(1, 9)), b: String(rint(1, 9)) }),
  code: {},
  run: (inp) => {
    const a = whole(inp.a, 0, 20)
    const b = whole(inp.b, 0, 20)
    return trace((t) => {
      const S = t.grid('s', [['nil'], ['nil']], { rowLabels: ['type', 'value'], colLabels: ['s'] })
      const M = t.grid('m', [['–'], ['–']], { rowLabels: ['square', 'circle'], colLabels: ['area()'] })
      t.step('start', 's is a shape with nothing in it: no type and no value.')
      S.set(0, 0, 'square')
      S.set(1, 0, `{${a}}`)
      t.step('loop', 'The first shape goes in. s remembers its type and its value.')
      M.set(0, 0, a * a)
      M.role(0, 0, 'active')
      t.step('call', `s.area() looks at the type: square. So it runs that one: ${a} · ${a} = ${a * a}.`)
      M.clear()
      S.set(0, 0, 'circle')
      S.set(1, 0, `{${b}}`)
      t.step('loop', 'Now a circle goes in. s is the same variable.')
      t.ask({ q: 'The line s.area() is the same. Which area runs now?', answer: 'that of circle', wrong: ['that of square', 'both'], why: 'The type inside s is now circle.' })
      M.set(1, 0, 3 * b * b)
      M.role(1, 0, 'active')
      t.step('call', `The one of circle: 3 · ${b} · ${b} = ${3 * b * b}.`)
      M.clear()
      t.print(String(a * a + 3 * b * b))
      t.step('after', 'One line of code, two methods. A new shape needs no change here.')
    }, { snug: true })
  },
}

/* ───────────── An error of your own ───────────── */

export const errors: Algorithm = {
  id: 'pl-go-if-errors',
  title: 'An error is just a value',
  blurb: 'error is an interface with one method: Error() string. Any type that has it can be an error.',
  legend: { active: 'now' },
  inputs: [{ name: 'n', label: 'Eggs you want', type: 'number', default: '5', min: 1, max: 9 }],
  random: () => ({ n: String(rint(1, 9)) }),
  code: {},
  run: (inp) => {
    const n = whole(inp.n, 1, 9)
    const bad = n > 3
    return trace((t) => {
      const S = t.calls('c')
      S.push('main')
      t.step('start', 'There are 3 eggs left.')
      S.push('buy', { n })
      t.step('check', `buy asks: is ${n} more than 3?`)
      t.ask({ q: 'What does buy give back?', answer: bad ? `noStock{${n - 3}}` : 'nil', wrong: [bad ? 'nil' : `noStock{${n}}`, `the number ${n}`], why: bad ? `${n} is more than 3. ${n - 3} are too many.` : 'There are enough. No error is nil.' })
      S.gives(bad ? `noStock{${n - 3}}` : 'nil')
      t.step(bad ? 'bad' : 'good', bad ? `Yes. It returns a noStock. That type has Error(), so it may be returned as an error.` : 'No. nil means: no error.')
      S.pop('err')
      t.step('test', bad ? 'err is not nil: something is inside.' : 'err is nil: nothing is inside.')
      S.clear()
      t.print(bad ? `${n - 3} too many` : 'thank you')
      t.step(bad ? 'print' : 'fine', bad ? 'Println sees an error and calls its Error(). You get the text it makes.' : 'The good way goes on. Try 5 eggs.')
    }, { snug: true })
  },
}

/* ───────────── Type switch ───────────── */

export const typeSwitch: Algorithm = {
  id: 'pl-go-if-switch',
  title: 'What is inside this time?',
  blurb: 'any holds every value. A type switch asks for the type, and x has that type in its case.',
  legend: { active: 'fits' },
  inputs: [{ name: 'v', label: 'Three values', type: 'string', default: '7, "tea", true', hint: 'numbers, texts in quotes, true or false' }],
  random: () => ({ v: pick(['7, "tea", true', '"a", "bcd", 5', 'false, 2.5, 10', '1, 2, "three"']) }),
  code: {},
  run: (inp) => {
    const s = typed(inp.v, /^("[a-z]{0,6}"|\d{1,3}(\.\d)?|true|false)(, ?("[a-z]{0,6}"|\d{1,3}(\.\d)?|true|false)){2}$/i, 'Type three values with commas, like 7, "tea", true.')
    const vs = s.split(',').map((x) => x.trim())
    return trace((t) => {
      const A = t.array('vs', vs, { label: 'values', index: false })
      const G = t.grid('g', [['n += x'], ['n += len(x)'], ['nothing']], { rowLabels: ['int', 'string', 'default'], colLabels: ['case'] })
      const N = t.array('n', [0], { label: 'n', index: false })
      let n = 0
      t.step('start', 'Three values, each of its own type.')
      vs.forEach((v, i) => {
        const kind = v.startsWith('"') ? 1 : /^\d+$/.test(v) ? 0 : 2
        const type = kind === 1 ? 'string' : kind === 0 ? 'int' : /^\d/.test(v) ? 'float64' : 'bool'
        A.clear().ptr('v', i)
        G.clear()
        if (i === 1) t.ask({ q: `Next is ${v}. Which case fits?`, answer: ['int', 'string', 'default'][kind], wrong: ['int', 'string', 'default'].filter((_, k) => k !== kind), why: `${v} is a ${type}.` })
        G.role(kind, 0, 'active')
        n += kind === 0 ? Number(v) : kind === 1 ? v.length - 2 : 0
        N.set(0, n)
        t.step(['int', 'str', 'def'][kind], kind === 0 ? `${v} is an int. In this case x is an int, so it can be added.` : kind === 1 ? `${v} is a string. In this case x is a string, so len works: ${v.length - 2}.` : `${v} is a ${type}. No case names it, so default takes it.`)
      })
      A.clear().ptr('v', null)
      G.clear()
      t.print(String(n))
      t.step('after', `n is ${n}. Each case knew its type, with no conversion.`)
    }, { snug: true })
  },
}

/* ───────────── The nil that is not nil ───────────── */

export const nil: Algorithm = {
  id: 'pl-go-if-nil',
  title: 'A box with an empty pointer',
  blurb: 'An interface is nil only if both its type and its value are nil.',
  legend: { active: 'filled in', compare: 'both are asked' },
  inputs: [{ name: 'n', label: 'n', type: 'number', default: '4', min: -9, max: 9, hint: 'below 0 is a real problem' }],
  random: () => ({ n: String(pick([4, 0, -2, 7])) }),
  code: {},
  run: (inp) => {
    const n = whole(inp.n, -9, 9)
    const bad = n < 0
    return trace((t) => {
      const P = t.array('p', ['nil'], { label: 'p, a *oops', index: false })
      const E = t.grid('e', [['nil'], ['nil']], { rowLabels: ['type', 'value'], colLabels: ['err'] })
      t.step('start', 'p is a pointer to an oops. It points at nothing: nil.')
      if (bad) P.set(0, '&oops{}')
      t.step('check', bad ? `${n} is below 0, so p points at a new oops.` : `${n} is not below 0, so p stays nil.`)
      E.set(0, 0, '*oops')
      E.set(1, 0, bad ? '&oops{}' : 'nil')
      E.role(0, 0, 'active')
      t.step('ret', 'check returns an error, so p is packed into an interface, together with its type.')
      t.ask({ q: 'Is err == nil?', answer: 'no', wrong: ['yes', 'it does not compile'], why: bad ? 'There is an oops inside.' : 'The value is nil, but the type is not. Both would have to be nil.' })
      E.clear().role(0, 0, 'compare').role(1, 0, 'compare')
      t.print('failed')
      t.step('test', bad ? 'Type and value are both there: a real error.' : 'The type is *oops, so err is not nil. “failed” is printed for a good number.')
      E.clear()
      t.step('after', bad ? 'Now try a good number, such as 4.' : 'The way out: write return nil, and never return a pointer that may be nil as an error.')
    }, { snug: true })
  },
}

export const algorithms: Algorithm[] = [...stories, satisfy, inside, errors, typeSwitch, nil]
