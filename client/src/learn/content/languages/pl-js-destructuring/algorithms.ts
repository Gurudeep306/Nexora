import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rarr, rint } from '../../../algorithms/util'
import { typed, whole, wholes } from '../own'

/*
 * Taking values apart and putting them together: by place, by name, a later
 * object over an earlier one, and a list packed for a call and unpacked in it.
 */

const shown = (a: unknown[]) => (a.length ? `[ ${a.join(', ')} ]` : '[]')

/* ───────────── By place ───────────── */

export const byPlace: Algorithm = {
  id: 'pl-js-des-array',
  title: 'Each name gets its place',
  blurb: 'The brackets on the left are a mould: the first name gets the first item.',
  legend: { compare: 'read now', active: 'filled now', window: 'the rest' },
  inputs: [{ name: 'xs', label: 'xs', type: 'array', default: '9 4 7 2', maxLen: 5 }],
  random: () => ({ xs: rarr(rint(1, 5), 1, 50).join(' ') }),
  code: {},
  run: (inp) => {
    const xs = wholes(inp.xs, 1, 5)
    const rest = xs.slice(2)
    return trace((t) => {
      const A = t.array('xs', xs, { label: 'xs' })
      const V = t.grid('v', [['', '', '']], { colLabels: ['first', 'second', 'rest'], label: 'names' })
      t.step('start', `Three names wait on the left. xs has ${xs.length} item${xs.length === 1 ? '' : 's'}.`)
      A.role(0, 'compare')
      V.set(0, 0, xs[0])
      V.role(0, 0, 'active')
      t.step('take', `first stands at place 0, so it gets ${xs[0]}.`)
      A.clear()
      V.clear()
      if (xs.length > 1) {
        A.role(1, 'compare')
        V.set(0, 1, xs[1])
        V.role(0, 1, 'active')
        t.step('take', `second gets what stands at place 1: ${xs[1]}.`)
      } else {
        V.set(0, 1, 0)
        V.role(0, 1, 'active')
        t.step('take', 'There is no place 1. So second gets the value after its =, which is 0.')
      }
      t.ask({ q: 'What does ...rest get?', answer: shown(rest), wrong: [rest.length ? String(rest[0]) : 'undefined', shown(xs), '0'].filter((x) => x !== shown(rest)).slice(0, 2), why: rest.length ? 'All that is left, always as an array.' : 'Nothing is left. Then it is an empty array.' })
      A.clear()
      V.clear()
      if (rest.length) A.range([{ from: 2, to: xs.length - 1, role: 'window' }])
      V.set(0, 2, rest.length ? `[${rest.join(', ')}]` : '[]')
      V.role(0, 2, 'active')
      t.step('rest', rest.length ? `...rest gathers all the others in a new array.` : 'Nobody is left, so rest is an empty array. It is never undefined.')
      A.range([])
      V.clear()
      t.print(`${xs[0]} ${xs[1] ?? 0} ${shown(rest)}`)
      t.step('after', 'Three names from one line. xs itself has not changed.')
    })
  },
}

/* ───────────── By name ───────────── */

export const byName: Algorithm = {
  id: 'pl-js-des-object',
  title: 'Each name looks for its field',
  blurb: 'In curly brackets the order does not matter. The names do.',
  legend: { compare: 'read now', active: 'filled now' },
  inputs: [
    { name: 'c', label: 'city is', type: 'string', default: 'undefined', hint: 'undefined, null or "Goa"' },
    { name: 'a', label: 'age is', type: 'number', default: '21', min: 1, max: 99 },
  ],
  random: () => ({ c: ['undefined', 'null', '"Goa"', '""'][rint(0, 3)], a: String(rint(18, 60)) }),
  code: {},
  run: (inp) => {
    const c = typed(inp.c, /^(undefined|null|"[A-Za-z]{0,6}")$/, 'Type undefined, null, or a word in quotes: "Goa".')
    const a = whole(inp.a, 1, 99)
    const city = c === 'undefined' ? 'Pune' : c.startsWith('"') ? c.slice(1, -1) : c
    const cell = c === 'undefined' ? '"Pune"' : c
    return trace((t) => {
      const O = t.grid('o', [['"Om"', a, c]], { colLabels: ['name', 'age', 'city'], label: 'user' })
      const V = t.grid('v', [['', '', '']], { colLabels: ['name', 'years', 'city'], label: 'new names' })
      const take = (from: number, to: number, v: string | number) => {
        O.clear().role(0, from, 'compare')
        V.clear()
        V.set(0, to, v)
        V.role(0, to, 'active')
      }
      t.step('start', 'An object with three fields. On the left of the =, a pattern in curly brackets.')
      take(0, 0, '"Om"')
      t.step('name', 'name looks for the field name, wherever it stands: "Om".')
      take(1, 1, a)
      t.step('years', `age: years means: read the field age, but call it years. That is ${a}.`)
      t.ask({ q: `city = "Pune" is next. What does the new name city get?`, answer: cell, wrong: [c === 'undefined' ? 'undefined' : '"Pune"', c === '""' ? 'undefined' : '""'].filter((x) => x !== cell), why: c === 'undefined' ? 'The value after the = jumps in for undefined.' : `The value after the = jumps in only for undefined, and ${c} is something else.` })
      take(2, 2, cell)
      t.step('city', c === 'undefined' ? 'The field is undefined, so the default, "Pune", is taken.' : `${c} is a value like any other. The default is not needed.`)
      O.clear()
      V.clear()
      t.print(`Om ${a} ${city}`)
      t.step('after', 'There is no name age now. It is called years.')
    })
  },
}

/* ───────────── The later one wins ───────────── */

export const merge: Algorithm = {
  id: 'pl-js-des-spread',
  title: 'Poured in, one after the other',
  blurb: 'Three dots pour all fields into the new object. A field that comes again is replaced.',
  legend: { compare: 'poured in now', active: 'written' },
  inputs: [
    { name: 'o', label: 'Last', type: 'string', default: 'mine', hint: 'mine or base' },
    { name: 's', label: 'My size', type: 'number', default: '18', min: 8, max: 40 },
  ],
  random: () => ({ o: ['mine', 'base'][rint(0, 1)], s: String(rint(10, 30)) }),
  code: {},
  run: (inp) => {
    const last = typed(inp.o, /^(mine|base)$/, 'Type mine or base.')
    const s = whole(inp.s, 8, 40)
    const base: [string, string | number][] = [['size', 14], ['dark', 'false']]
    const mine: [string, string | number][] = [['size', s], ['font', "'Inter'"]]
    const order = last === 'mine' ? (['base', 'mine'] as const) : (['mine', 'base'] as const)
    const out = new Map<string, string | number>([...(last === 'mine' ? base : mine), ...(last === 'mine' ? mine : base)])
    return trace((t) => {
      const cells = (a: [string, string | number][]) => a.map(([k, v]) => `${k}: ${v}`)
      const G = { base: t.array('b', cells(base), { label: 'base', index: false }), mine: t.array('m', cells(mine), { label: 'mine', index: false }) }
      const R = t.array('r', [], { label: 'all', index: false, capacity: 3 })
      const keys: string[] = []
      t.step('start', 'The settings everybody gets, and my own. size is in both.')
      order.forEach((who, n) => {
        ;(who === 'base' ? base : mine).forEach(([k, v], i) => {
          G.base.clear()
          G.mine.clear()
          R.clear()
          G[who].role(i, 'compare')
          const at = keys.indexOf(k)
          if (at >= 0) {
            const old = who === 'mine' ? 14 : s
            t.ask({ q: `size is there already: ${old}. Now ${who} pours in ${v}?`, answer: `size becomes ${v}`, wrong: old === v ? ['size is there twice'] : [`size stays ${old}`, 'size is there twice'], why: 'Whoever comes later wins.' })
            R.set(at, `${k}: ${v}`)
            R.role(at, 'active')
            t.step(n ? 'second' : 'first', 'A key can be there only once. The later value replaces the old one, in the old place.')
          } else {
            keys.push(k)
            R.push(`${k}: ${v}`)
            R.role(R.length - 1, 'active')
            t.step(n ? 'second' : 'first', `${k} comes from ${who}. It is new in all.`)
          }
        })
      })
      G.base.clear()
      G.mine.clear()
      R.clear()
      t.print(`{ ${[...out].map(([k, v]) => `${k}: ${v}`).join(', ')} }`)
      t.step('after', `all is a new object. ${last} came last, so its size counts.`)
    })
  },
}

/* ───────────── Packed and unpacked ───────────── */

export const packed: Algorithm = {
  id: 'pl-js-des-rest',
  title: 'Unpacked at the call, packed inside',
  blurb: 'The same three dots, twice: in a call they spread a list out, in a parameter they gather.',
  legend: { active: 'filled now' },
  inputs: [{ name: 'xs', label: 'Prices', type: 'array', default: '20 50 10', maxLen: 4 }],
  random: () => ({ xs: rarr(rint(1, 4), 1, 90).join(' ') }),
  code: {},
  run: (inp) => {
    const xs = wholes(inp.xs, 1, 4, 0, 99)
    const sum = xs.reduce((a, b) => a + b, 0)
    return trace(
      (t) => {
        const S = t.calls('s')
        S.push('main').object('xs', 'xs', xs).ref('xs', 'xs')
        t.step('start', `One array with ${xs.length} price${xs.length === 1 ? '' : 's'}.`)
        S.push('bill', { shop: "'Om'" }).role('shop', 'active')
        t.step('shop', `The dots spread xs out: bill gets ${xs.length + 1} arguments. The first one is for shop.`)
        S.clear()
        t.ask({ q: '...prices is the last parameter. What does it hold?', answer: 'A new array', wrong: [`The number ${xs[0]}`, 'The very same array, xs'], why: 'It gathers all the arguments that are left, in an array made for this call.' })
        S.object('ps', 'prices', xs).ref('prices', 'ps').role('prices', 'active')
        t.step('gather', `prices gathers the other ${xs.length}. Its array is a new one.`)
        S.clear()
        S.gives(sum)
        t.step('sum', `${xs.join(' + ')} is ${sum}.`)
        S.pop().clear().drop('ps')
        t.print(`Om ${sum}`)
        t.step('after', 'The function takes any number of prices, and the caller may keep them in a list.')
      },
      { snug: true },
    )
  },
}

export const algorithms: Algorithm[] = [byPlace, byName, merge, packed]
