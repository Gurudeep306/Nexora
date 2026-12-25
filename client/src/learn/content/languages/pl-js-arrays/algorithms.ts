import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rarr, rint } from '../../../algorithms/util'
import { oneOf, typed, whole, wholes } from '../own'
import { stories } from './stories'

/*
 * Array methods: a copy beside a cut, sorting as text or as numbers, asking
 * until the answer is sure, and many items that become one result.
 */

/** An array of numbers as console.log writes it. */
const shown = (a: unknown[]) => (a.length ? `[ ${a.join(', ')} ]` : '[]')

/* ───────────── slice or splice ───────────── */

export const cut: Algorithm = {
  id: 'pl-js-arr-cut',
  title: 'slice copies, splice cuts',
  blurb: 'One letter more, and the array itself is changed.',
  legend: { window: 'meant by (1, 2)' },
  inputs: [
    { name: 'm', label: 'Method', type: 'string', default: 'slice', hint: 'slice or splice' },
    { name: 'xs', label: 'xs', type: 'array', default: '3 8 5 1', maxLen: 5 },
  ],
  random: () => ({ m: ['slice', 'splice'][rint(0, 1)], xs: rarr(rint(4, 5), 1, 30).join(' ') }),
  code: {},
  run: (inp) => {
    const m = oneOf(inp.m, ['slice', 'splice'])
    const xs = wholes(inp.xs, 3, 5)
    const splice = m === 'splice'
    const out = splice ? xs.slice(1, 3) : xs.slice(1, 2)
    const left = splice ? xs.filter((_, i) => i < 1 || i > 2) : xs
    return trace((t) => {
      const A = t.array('xs', xs, { label: 'xs' })
      t.step('start', `An array with ${xs.length} numbers. The first one stands at place 0.`)
      A.range([{ from: 1, to: splice ? 2 : 1, role: 'window' }])
      t.step('cut', splice ? 'splice(1, 2): begin at place 1 and take out 2 items.' : 'slice(1, 2): from place 1 up to place 2, without place 2.')
      t.ask({ q: `What is in xs after xs.${m}(1, 2)?`, answer: left.join(' '), wrong: [splice ? xs.join(' ') : xs.filter((_, i) => i < 1 || i > 2).join(' '), out.join(' ')], why: splice ? 'splice takes the items away from xs.' : 'slice only copies. xs stays as it is.' })
      const C = t.array('cut', [], { label: 'cut', capacity: 2 })
      out.forEach((v) => C.push(v))
      C.range([{ from: 0, to: out.length - 1, role: 'window' }])
      A.range([])
      if (splice) {
        A.remove(1)
        A.remove(1)
      }
      t.step('cut', splice ? 'The two have left xs. splice hands them over in a new array.' : 'A copy is handed over in a new array. Nothing left xs.')
      C.range([])
      t.print(shown(out))
      t.step('cutout', `cut holds ${out.join(' and ')}.`)
      t.print(shown(left))
      t.step('after', splice ? 'xs is shorter now, for everyone who uses it.' : 'xs is the same as before.')
    })
  },
}

/* ───────────── Sorting ───────────── */

export const sorted: Algorithm = {
  id: 'pl-js-arr-sort',
  title: 'As texts, or as numbers?',
  blurb: 'Without a rule, sort turns every item into a text and compares letter by letter.',
  legend: { compare: 'compared now' },
  inputs: [
    { name: 'by', label: 'Compare as', type: 'string', default: 'text', hint: 'text or number' },
    { name: 'xs', label: 'xs', type: 'array', default: '10 9 1', maxLen: 3 },
  ],
  random: () => ({ by: ['text', 'number'][rint(0, 1)], xs: rarr(3, 1, 120).join(' ') }),
  code: {},
  run: (inp) => {
    const text = oneOf(inp.by, ['text', 'number']) === 'text'
    const xs = wholes(inp.xs, 3, 3)
    const end = [...xs].sort(text ? undefined : (a, b) => a - b)
    return trace((t) => {
      const A = t.array('xs', xs, { label: 'xs', index: false })
      t.step('start', text ? 'sort() got no rule, so it will compare the items as texts.' : 'sort gets a rule: a - b.')
      t.ask({ q: 'Which number stands last when it is sorted?', answer: String(end[2]), wrong: [end[0], end[1]].map(String).filter((x) => x !== String(end[2])), why: text ? 'As texts, the first characters decide, not the size.' : 'The rule puts small numbers first.' })
      const a = [...xs]
      const line = text ? 'text' : 'number'
      const tell = (x: number, y: number) => {
        if (!text) return `${x} - ${y} is ${x - y}. ${x - y > 0 ? `Above 0: ${y} goes first.` : 'Not above 0: they stay.'}`
        const p = String(x)
        const q = String(y)
        let k = 0
        while (k < p.length && p[k] === q[k]) k++
        if (p === q) return `"${p}" and "${q}" are the same. They stay.`
        const first = p < q ? p : q
        if (k === p.length || k === q.length) return `"${p}" and "${q}" begin alike. The shorter text, "${first}", goes first.`
        return `"${p}" and "${q}": "${p[k]}" and "${q[k]}" decide. "${first}" goes first.`
      }
      for (let i = 1; i < 3; i++)
        for (let j = i; j > 0; j--) {
          const [x, y] = [a[j - 1], a[j]]
          const wrong = text ? String(x) > String(y) : x > y
          A.clear().role(j - 1, 'compare').role(j, 'compare')
          t.step(line, tell(x, y))
          if (!wrong) break
          a[j - 1] = y
          a[j] = x
          A.swap(j - 1, j)
          t.step(line, `${y} moves in front of ${x}.`)
        }
      A.clear()
      t.print(shown(a))
      t.step('after', text ? (a.every((x, i) => !i || a[i - 1] <= x) ? 'This time it looks right. With other numbers it would not.' : 'Sorted like words in a dictionary, not like numbers.') : 'From small to large.')
    })
  },
}

/* ───────────── Asking the items ───────────── */

export const asking: Algorithm = {
  id: 'pl-js-arr-ask',
  title: 'Stop as soon as the answer is sure',
  blurb: 'some, every and find ask one item after the other, and stop early.',
  legend: { active: 'asked now', dim: 'asked already', pick: 'decides' },
  inputs: [
    { name: 'm', label: 'Method', type: 'string', default: 'some', hint: 'some, every, find or findIndex' },
    { name: 'xs', label: 'xs', type: 'array', default: '2 3 7 1', maxLen: 5 },
    { name: 'k', label: 'Above', type: 'number', default: '4', min: 0, max: 99 },
  ],
  random: () => ({ m: ['some', 'every', 'find', 'findIndex'][rint(0, 3)], xs: rarr(rint(3, 5), 1, 12).join(' '), k: String(rint(2, 9)) }),
  code: {},
  run: (inp) => {
    const m = oneOf(inp.m, ['some', 'every', 'find', 'findIndex'])
    const xs = wholes(inp.xs, 1, 5)
    const k = whole(inp.k, 0, 99)
    const every = m === 'every'
    const at = xs.findIndex((x) => x > k !== every)
    const asked = at < 0 ? xs.length : at + 1
    const none = { some: 'false', every: 'true', find: 'undefined', findIndex: '-1' }[m]
    const hit = { some: 'true', every: 'false', find: String(xs[at]), findIndex: String(at) }[m]
    return trace((t) => {
      const A = t.array('xs', xs, { label: 'xs' })
      t.step('start', `The question to each item: are you above ${k}?`)
      t.ask({ q: `How many items does ${m} ask?`, answer: String(asked), wrong: [...new Set([xs.length, 1, asked + 1])].filter((x) => x !== asked && x <= xs.length).map(String).concat(xs.length === 1 ? ['0'] : []), why: at < 0 ? 'No answer settles it before the end.' : every ? 'The first no settles it: not every one.' : 'The first yes settles it.' })
      for (let i = 0; i < asked; i++) {
        A.clear()
        for (let j = 0; j < i; j++) A.role(j, 'dim')
        const yes = xs[i] > k
        A.role(i, i === at ? 'pick' : 'active')
        t.step('ask', `${xs[i]}: ${yes ? 'yes' : 'no'}. ${i === at ? `That settles it, and ${m} stops here.` : i === xs.length - 1 ? 'That was the last one.' : 'Not sure yet, so on to the next.'}`)
      }
      t.print(at < 0 ? none : hit)
      t.step('after', at < 0 ? `Nobody stopped it, so ${m} gives ${none}.` : `${m} gives ${hit}${m === 'findIndex' ? ', the place' : m === 'find' ? ', the item itself' : ''}.`)
    })
  },
}

/* ───────────── reduce ───────────── */

export const fold: Algorithm = {
  id: 'pl-js-arr-reduce',
  title: 'One object goes from hand to hand',
  blurb: 'reduce passes a result along. It can be a number, and just as well an object.',
  legend: { compare: 'read now', active: 'changed', dim: 'counted' },
  inputs: [{ name: 's', label: 'Sales', type: 'string', default: 'tea 10 cake 40 tea 15', hint: 'a name and a price, up to 4 times' }],
  random: () => {
    const w = ['tea', 'cake', 'milk']
    return { s: Array.from({ length: rint(3, 4) }, () => `${w[rint(0, 2)]} ${rint(1, 9) * 5}`).join(' ') }
  },
  code: {},
  run: (inp) => {
    const s = typed(inp.s, /^([a-z]{1,5} \d{1,3})( [a-z]{1,5} \d{1,3}){0,3}$/, 'Type names and prices like: tea 10 cake 40')
    const all = [...s.matchAll(/([a-z]+) (\d+)/g)].map((x) => [x[1], Number(x[2])] as const)
    return trace((t) => {
      const A = t.array('a', all.map(([w, p]) => `${w} ${p}`), { label: 'sales', index: false })
      const M = t.map('m', { label: 'sum' })
      t.step('start', `${all.length} sale${all.length === 1 ? '' : 's'}. We want one total for each name.`)
      t.step('begin', 'The {} at the end is what sum is at the start: an empty object.')
      const asked = all.findIndex(([w], i) => all.findIndex(([v]) => v === w) < i)
      all.forEach(([w, p], i) => {
        const before = (M.get(w) as number | undefined) ?? 0
        A.clear()
        for (let j = 0; j < i; j++) A.role(j, 'dim')
        A.role(i, 'compare')
        if (i === (asked < 0 ? 0 : asked)) t.ask({ q: `Next is ${w} ${p}. What is sum.${w} then?`, answer: String(before + p), wrong: [String(p), String(before), `${before}${p}`].filter((x) => Number(x) !== before + p).slice(0, 2).concat(before ? [] : [String(p * 2 + 1)]), why: before ? `It was ${before} already.` : 'A new name begins at 0.' })
        M.clear().set(w, before + p).mark(w, 'active')
        t.step('add', before ? `${w} is there already: ${before} + ${p} is ${before + p}. return hands sum on.` : `${w} is new, so it begins at 0. return hands sum to the next turn.`)
      })
      A.clear()
      M.clear()
      const parts = M.entries.map((e) => `${e.k}: ${e.v}`)
      t.print(`{ ${parts.join(', ')} }`)
      t.step('after', 'The last return is the result of reduce.')
    })
  },
}

export const algorithms: Algorithm[] = [...stories, cut, sorted, asking, fold]
