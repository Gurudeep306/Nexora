import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { oneOf, typed } from '../own'
import { stories } from './stories'

/*
 * Generics: how Go finds T, which types a constraint lets in, a stack for any
 * type, and a function that turns every item into something else.
 */

const pick = <T,>(xs: T[]): T => xs[rint(0, xs.length - 1)]
const kindOf = (v: string) => (v.startsWith('"') ? 'string' : v === 'true' || v === 'false' ? 'bool' : v.includes('.') ? 'float64' : 'int')
const ZERO: Record<string, string> = { string: '""', bool: 'false', float64: '0', int: '0' }

/* ───────────── Who is T? ───────────── */

export const func: Algorithm = {
  id: 'pl-go-ge-func',
  title: 'T gets its type from the call',
  blurb: 'last works for every slice. In each call, Go looks at the argument and puts its type in the place of T.',
  legend: { active: 'filled in now' },
  inputs: [{ name: 'b', label: 'b :=', type: 'string', default: '[]string{"tea", "egg"}', hint: 'or []float64{2.5, 4.5}, []bool{true, false}' }],
  random: () => ({ b: pick(['[]string{"tea", "egg"}', '[]float64{2.5, 4.5}', '[]bool{true, false}', '[]int{1, 2}']) }),
  code: {},
  run: (inp) => {
    const s = typed(inp.b, /^\[\](string|float64|bool|int)\{[^{}]+, ?[^{}]+\}$/, 'Type a slice with two values, such as []string{"tea", "egg"}.')
    const T = s.slice(2, s.indexOf('{'))
    const vs = s.slice(s.indexOf('{') + 1, -1).split(',').map((x) => x.trim())
    const shape = { string: /^"[a-z]{1,5}"$/i, float64: /^\d{1,2}(\.\d)?$/, bool: /^(true|false)$/, int: /^\d{1,2}$/ }[T]!
    if (vs.length !== 2 || !vs.every((v) => shape.test(v))) throw new Error(`Type two short values that are a ${T}.`)
    const out = vs[1].replaceAll('"', '')
    return trace((t) => {
      const A = t.array('a', [3, 8], { label: 'a, a []int', index: false })
      const B = t.array('b', vs, { label: `b, a []${T}`, index: false })
      const G = t.grid('g', [['?', '?'], ['?', '?']], { rowLabels: ['last(a)', 'last(b)'], colLabels: ['T', 'gives'] })
      t.step('start', 'One function, two slices. In last, T stands for a type that is not known yet.')
      G.set(0, 0, 'int')
      G.role(0, 0, 'active')
      t.step('calla', 'last wants a []T and gets a []int. So T is int, in this call.')
      G.clear().set(0, 1, '8')
      A.role(1, 'active')
      t.print('8')
      t.step('runa', 'It gives back a T, so an int: 8.')
      A.clear()
      t.ask({ q: `b is a []${T}. What is T in last(b)?`, answer: T, wrong: [T === 'int' ? 'string' : 'int', 'any'], why: 'Each call finds its own T. The first one does not matter.' })
      G.set(1, 0, T)
      G.role(1, 0, 'active')
      t.step('callb', `A []${T} fits []T if T is ${T}.`)
      G.clear().set(1, 1, vs[1])
      B.role(1, 'active')
      t.print(out)
      t.step('runb', `This time it gives back a ${T}: ${vs[1]}.`)
      B.clear()
      t.step('after', 'You wrote last once. The compiler checked it for both types.')
    }, { snug: true })
  },
}

/* ───────────── Which types may come in? ───────────── */

export const constraints: Algorithm = {
  id: 'pl-go-ge-constraints',
  title: 'The guest list',
  blurb: 'A constraint is a list of types. With ~ it also lets in the types that are made from them.',
  legend: { active: 'compared now', done: 'compared' },
  inputs: [{ name: 't', label: 'T', type: 'string', default: 'day', hint: 'int, float64, day or string' }],
  random: () => ({ t: pick(['int', 'float64', 'day', 'string']) }),
  code: {},
  run: (inp) => {
    const T = oneOf(inp.t, ['int', 'float64', 'day', 'string'] as const)
    const base = T === 'day' ? 'int' : T
    return trace((t) => {
      const N = t.grid('n', [[T, '–']], { rowLabels: [''], colLabels: ['T', 'made from'] })
      const G = t.grid('g', [['–'], ['–']], { rowLabels: ['~int', '~float64'], colLabels: ['fits?'] })
      t.step('start', `sum is called with a []${T}. May T be ${T}?`)
      N.set(0, 1, base)
      t.step('base', T === 'day' ? 'day is made from int. The ~ says: look at what it is made from.' : `${T} is not made from another type. It is compared as it is.`)
      const rows = ['int', 'float64']
      const at = rows.indexOf(base)
      const n = at < 0 ? 2 : at + 1
      for (let i = 0; i < n; i++) {
        if (i === n - 1) t.ask({ q: `Does ${T} fit ~${rows[i]}?`, answer: rows[i] === base ? 'yes' : 'no', wrong: [rows[i] === base ? 'no' : 'yes', 'only after a conversion'], why: rows[i] === base ? (T === 'day' ? 'day is made from int.' : 'It is this very type.') : `A ${T} has nothing to do with ${rows[i]}.` })
        G.clear()
        if (i) G.role(0, 0, 'done')
        G.set(i, 0, rows[i] === base ? 'yes' : 'no')
        G.role(i, 0, 'active')
        t.step('check', rows[i] === base ? `It fits ~${rows[i]}. One entry is enough.` : `It is not ~${rows[i]}.`)
      }
      G.clear()
      if (at < 0) t.step('err', 'No entry fits: string does not satisfy number. The call does not compile.')
      else t.step('after', `T may be ${T}. Every type on the list has +, so s += x is allowed inside.`)
    }, { snug: true })
  },
}

/* ───────────── A stack of T ───────────── */

export const types: Algorithm = {
  id: 'pl-go-ge-types',
  title: 'A stack for any type',
  blurb: 'stack[T] is a plan. stack[int] and stack[string] are two real types.',
  legend: { active: 'on top', write: 'just came' },
  inputs: [{ name: 'v', label: 'Two values', type: 'string', default: '"tea", "egg"', hint: 'two of the same kind: 3, 8 or true, false' }],
  random: () => ({ v: pick(['"tea", "egg"', '3, 8', '2.5, 4.5', 'true, false']) }),
  code: {},
  run: (inp) => {
    const s = typed(inp.v, /^("[a-z]{1,5}"|\d{1,2}(\.\d)?|true|false), ?("[a-z]{1,5}"|\d{1,2}(\.\d)?|true|false)$/, 'Type two values, such as "tea", "egg" or 3, 8.')
    const vs = s.split(',').map((x) => x.trim())
    const T = kindOf(vs[0])
    if (kindOf(vs[1]) !== T) throw new Error('Both values must be of the same type.')
    return trace((t) => {
      const S = t.stack('s', 's.items')
      const R = t.grid('r', [['–', '–']], { rowLabels: ['pop()'], colLabels: ['top', 'ok'] })
      t.step('start', `These are of type ${T}. s will be a stack[${T}]: in its plan, every T becomes ${T}.`)
      for (const v of vs) {
        S.clear()
        S.push(v)
        S.role(S.snap().items.length - 1, 'write')
        t.step('push', `push takes a T, so only a ${T}. ${v} goes on top.`)
      }
      for (const v of [...vs].reverse()) {
        S.clear()
        S.pop()
        R.set(0, 0, v)
        R.set(0, 1, 'true')
        t.step('pop', `pop gives back a T: ${v}, already a ${T}. No type question is needed.`)
      }
      t.ask({ q: `Nothing is left. Which ${T} does pop give now?`, answer: ZERO[T], wrong: ['nil', T === 'string' ? '0' : vs[0] === ZERO[T] ? vs[1] : vs[0]], why: `var zero T is the zero value of whatever T is. For ${T} it is ${ZERO[T]}.` })
      R.set(0, 0, ZERO[T])
      R.set(0, 1, 'false')
      R.role(0, 0, 'active')
      t.step('empty', `The zero value of ${T}, and false. nil would not fit every T.`)
      R.clear()
      t.step('after', 'Without generics, you would write this stack anew for each type.')
    }, { snug: true })
  },
}

/* ───────────── From A to B ───────────── */

export const convert: Algorithm = {
  id: 'pl-go-ge-convert',
  title: 'Every item becomes something else',
  blurb: 'convert takes a slice and a function. The items may change their type on the way, so it has two type parameters.',
  legend: { active: 'taken now', write: 'made now', done: 'finished' },
  inputs: [{ name: 'w', label: 'Three words', type: 'string', default: 'tea plum go', hint: 'up to 6 letters each' }],
  random: () => ({ w: pick(['tea plum go', 'a bb ccc', 'one two three', 'go java c']) }),
  code: {},
  run: (inp) => {
    const ws = typed(inp.w, /^[a-z]{1,6}( [a-z]{1,6}){2}$/i, 'Type three words with one space between, up to 6 letters each.').split(' ')
    return trace((t) => {
      const X = t.array('xs', ws, { label: 'xs, a []string: A is string', index: false })
      const O = t.array('out', [], { label: 'out', index: false, capacity: 3 })
      t.step('start', 'The function length takes a string and gives an int. So A is string.')
      t.ask({ q: 'What will out be a slice of?', answer: 'int', wrong: ['string', 'any'], why: 'f gives back a B, and length gives an int. So B is int.' })
      t.step('make', 'B is int, because length gives an int. out is an empty []int.')
      ws.forEach((w, i) => {
        X.clear()
        for (let k = 0; k < i; k++) X.role(k, 'done')
        O.clear()
        X.role(i, 'done')
        O.push(w.length)
        O.role(i, 'write')
        t.step('loop', `f("${w}") is ${w.length}. It goes to the end of out.`)
      })
      X.clear()
      O.clear()
      t.print(`[${ws.map((w) => w.length).join(' ')}]`)
      t.step('after', 'The loop is written once. What happens to an item is up to f.')
    }, { snug: true })
  },
}

export const algorithms: Algorithm[] = [...stories, func, constraints, types, convert]
