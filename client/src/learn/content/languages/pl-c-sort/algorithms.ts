import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rarr, rint, sorted } from '../../../algorithms/util'
import { stories } from './stories'

/*
 * Sorting in C: a function kept in a variable, what a compare function
 * answers, qsort calling it, records with a second key, and bsearch.
 */

const num = (v: unknown, d: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, Math.trunc(typeof v === 'number' && Number.isFinite(v) ? v : d)))
const nums = (v: unknown, d: number[], max: number) => (Array.isArray(v) && v.length ? (v as number[]).slice(0, max).map((x) => Math.trunc(x)) : d)
const cmp = (x: number, y: number) => (x > y ? 1 : 0) - (x < y ? 1 : 0)
const sign = (n: number) => (n < 0 ? '−1' : String(n))

/* ───────────── A function in a variable ───────────── */

export const fp: Algorithm = {
  id: 'pl-c-srt-fp',
  title: 'One call, two functions',
  blurb: 'op holds the address of a function. Which one runs is decided by what is in op.',
  legend: { active: 'now', done: 'handed back' },
  inputs: [
    { name: 'a', label: 'a', type: 'number', default: '3', min: 0, max: 20 },
    { name: 'b', label: 'b', type: 'number', default: '4', min: 0, max: 20 },
  ],
  random: () => ({ a: String(rint(2, 9)), b: String(rint(2, 9)) }),
  code: {},
  run: (inp) => {
    const a = num(inp.a, 3, 0, 20)
    const b = num(inp.b, 4, 0, 20)
    return trace((t) => {
      const S = t.calls('s')
      S.push('main').object('add', 'function add', ['a + b']).object('mul', 'function mul', ['a * b'])
      t.step('start', 'The code of a function lies in memory too. So it has an address.')
      S.ref('op', 'add').role('op', 'active')
      t.step('add', 'op points to add. No brackets, so nothing is called yet.')
      S.clear().gives(a + b)
      t.print(String(a + b))
      t.step('call', `op(${a}, ${b}) follows the pointer and runs add: ${a + b}.`)
      S.clear().gives(a + b, 'done').ref('op', 'mul').role('op', 'active')
      t.step('mul', 'Now op points to mul. The call below is the same as before.')
      t.ask({ q: `What does op(${a}, ${b}) give this time?`, answer: String(a * b), wrong: [a + b, a * b + 1, a * b + b].filter((x, i, all) => x !== a * b && all.indexOf(x) === i).slice(0, 2).map(String), why: 'op points to mul now.' })
      S.clear().gives(a * b)
      t.print(String(a * b))
      t.step('again', `Same line, other function: ${a * b}.`)
      S.clear().gives(a * b, 'done')
      t.step('after', 'So a function can be handed to another function. qsort needs just that.')
    }, { snug: true })
  },
}

/* ───────────── What a compare function answers ───────────── */

export const compare: Algorithm = {
  id: 'pl-c-srt-cmp',
  title: 'Who comes first?',
  blurb: 'A compare function gets two addresses and answers with a sign.',
  legend: { compare: 'the two it looks at', active: 'its answer' },
  inputs: [{ name: 'a', label: 'xs', type: 'array', default: '7 3 3 9', maxLen: 6 }],
  random: () => ({ a: rarr(rint(3, 5), 1, 9).join(' ') }),
  code: {},
  run: (inp) => {
    const a = nums(inp.a, [7, 3, 3, 9], 6)
    if (a.length < 2) a.push(a[0])
    return trace((t) => {
      const A = t.array('xs', a, { label: 'xs' })
      const R = t.array('r', [''], { label: 'the answer', index: false })
      t.step('start', 'cmp gets two addresses, a and b. It looks at one pair at a time.')
      for (let i = 0; i + 1 < a.length; i++) {
        const c = cmp(a[i], a[i + 1])
        A.clear().ptr('a', i).ptr('b', i + 1).role(i, 'compare').role(i + 1, 'compare')
        R.clear()
        R.set(0, '')
        t.step('look', `x is ${a[i]}, y is ${a[i + 1]}.`)
        if (i === 0) t.ask({ q: `Which sign says how ${a[0]} and ${a[1]} stand?`, answer: c < 0 ? 'minus' : c > 0 ? 'plus' : 'none, it is 0', wrong: ['minus', 'plus', 'none, it is 0'].filter((x) => x !== (c < 0 ? 'minus' : c > 0 ? 'plus' : 'none, it is 0')), why: 'Minus: a comes first. Plus: b comes first. 0: they are equal.' })
        A.clear()
        R.set(0, sign(c))
        R.role(0, 'active')
        t.step('say', c < 0 ? `${a[i]} is smaller, so −1: a comes first.` : c > 0 ? `${a[i]} is bigger, so 1: b comes first.` : 'Neither is bigger, so 0: they are equal.')
      }
      A.clear().ptr('a', null).ptr('b', null)
      R.clear()
      t.step('after', 'That is all it does. It moves nothing.')
    }, { snug: true })
  },
}

/* ───────────── qsort calls it ───────────── */

export const qs: Algorithm = {
  id: 'pl-c-srt-qsort',
  title: 'qsort asks, your function answers',
  blurb: 'qsort knows how to sort. It does not know what is in the array.',
  legend: { compare: 'asked about now', active: 'swapped', done: 'sorted' },
  inputs: [{ name: 'a', label: 'xs', type: 'array', default: '5 2 4', maxLen: 4 }],
  random: () => ({ a: rarr(rint(3, 4), 1, 9).join(' ') }),
  code: {},
  run: (inp) => {
    const a = [...nums(inp.a, [5, 2, 4], 4)]
    return trace((t) => {
      const A = t.array('xs', a, { label: 'xs' })
      let calls = 0
      t.step('start', 'qsort gets the start, how many items, the bytes of one, and your function.', { calls })
      for (let i = 1; i < a.length; i++) {
        for (let j = i; j > 0; j--) {
          calls++
          const x = Number(A.get(j - 1))
          const y = Number(A.get(j))
          const c = cmp(x, y)
          A.clear().role(j - 1, 'compare').role(j, 'compare')
          if (calls === 2) t.ask({ q: `It asks cmp about ${x} and ${y}. What next?`, answer: c > 0 ? 'they swap' : 'they stay', wrong: [c > 0 ? 'they stay' : 'they swap'], why: c > 0 ? 'The answer is plus: the second one belongs in front.' : 'The answer is not plus, so the order is right.' })
          t.step('ask', `cmp says ${sign(c)} for ${x} and ${y}.`, { calls })
          if (c <= 0) break
          A.clear()
          A.swap(j - 1, j)
          A.role(j - 1, 'active').role(j, 'active')
          t.step('move', `Plus means wrong order, so qsort swaps them.`, { calls })
        }
      }
      A.clear()
      for (let k = 0; k < a.length; k++) A.role(k, 'done')
      t.step('end', `Sorted. main never called cmp, and yet it ran ${calls === 1 ? 'once' : `${calls} times`}.`, { calls })
      A.clear()
      t.step('after', 'The real qsort asks in a cleverer order. For you it makes no difference.', { calls })
    }, { snug: true })
  },
}

/* ───────────── Two keys ───────────── */

type Rec = [string, number]
const recs = (v: unknown): Rec[] => {
  const w = String(v ?? '').split(/[\s,]+/).filter(Boolean)
  const out: Rec[] = []
  for (let i = 0; i + 1 < w.length && out.length < 4; i += 2) out.push([w[i].replace(/["\\]/g, '').slice(0, 5) || 'x', num(Number(w[i + 1]), 0, 0, 100)])
  return out.length > 1 ? out : [['ravi', 85], ['asha', 85], ['meena', 91]]
}

export const keys: Algorithm = {
  id: 'pl-c-srt-keys',
  title: 'Highest marks first, then by name',
  blurb: 'The second question is only asked when the first one ends in a tie.',
  legend: { compare: 'looked at now', done: 'in place' },
  inputs: [{ name: 's', label: 'Name and marks', type: 'string', default: 'ravi 85 asha 85 meena 91', hint: 'two to four, like asha 85' }],
  random: () => ({ s: ['ravi 85 asha 85 meena 91', 'tara 70 kabir 92 zoya 70', 'om 60 ira 60', 'dev 88 anu 90 bina 88'][rint(0, 3)] }),
  code: {},
  run: (inp) => {
    const r = recs(inp.s)
    return trace((t) => {
      const G = t.grid('g', r.map((x) => [...x]), { colLabels: ['name', 'marks'] })
      const put = () => r.forEach((x, i) => x.forEach((v, c) => G.set(i, c, v)))
      t.step('start', 'Each row is a struct. qsort moves whole structs, never half of one.')
      let asked = false
      for (let i = 1; i < r.length; i++)
        for (let j = i; j > 0; j--) {
          const [p, q] = [r[j - 1], r[j]]
          G.clear().role(j - 1, 1, 'compare').role(j, 1, 'compare')
          const tie = p[1] === q[1]
          if (!asked && tie) {
            asked = true
            t.ask({ q: `${p[0]} and ${q[0]} both have ${p[1]}. Who comes first?`, answer: p[0] <= q[0] ? p[0] : q[0], wrong: [p[0] <= q[0] ? q[0] : p[0]].filter((x) => x !== (p[0] <= q[0] ? p[0] : q[0])).concat('no one knows').slice(0, 2), why: 'A tie, so the names decide, by the alphabet.' })
          }
          t.step('marks', tie ? `${p[1]} and ${q[1]}: a tie. Look at the names.` : `${p[1]} and ${q[1]} differ, so the marks decide. The names are not looked at.`)
          let wrong = p[1] < q[1]
          if (tie) {
            wrong = p[0] > q[0]
            G.clear().role(j - 1, 0, 'compare').role(j, 0, 'compare')
            t.step('names', wrong ? `${q[0]} comes before ${p[0]}.` : `${p[0]} comes before ${q[0]}, as they stand.`)
          }
          if (!wrong) break
          ;[r[j - 1], r[j]] = [q, p]
          put()
          G.clear()
          t.step('move', `${q[0]} moves up, with name and marks.`)
        }
      G.clear()
      for (let i = 0; i < r.length; i++) G.role(i, 0, 'done').role(i, 1, 'done')
      t.step('after', 'The most important question first, the next one only on a tie.')
    }, { snug: true })
  },
}

/* ───────────── bsearch ───────────── */

export const bs: Algorithm = {
  id: 'pl-c-srt-bsearch',
  title: 'Half of it goes, every time',
  blurb: 'bsearch asks about the middle one, and drops the half that cannot hold it.',
  legend: { compare: 'the middle', dim: 'ruled out', active: 'found' },
  inputs: [
    { name: 'a', label: 'xs (gets sorted)', type: 'array', default: '3 8 12 20 31 44 57', maxLen: 8 },
    { name: 'key', label: 'key', type: 'number', default: '31', min: 0, max: 99 },
  ],
  random: () => {
    const a = sorted([...new Set(rarr(rint(5, 8), 1, 60))])
    return { a: a.join(' '), key: String(rint(0, 2) ? a[rint(0, a.length - 1)] : rint(1, 60)) }
  },
  code: {},
  run: (inp) => {
    const a = sorted([...new Set(nums(inp.a, [3, 8, 12, 20, 31, 44, 57], 8))])
    const key = num(inp.key, 31, 0, 99)
    return trace((t) => {
      const A = t.array('xs', a, { label: 'xs' })
      let lo = 0
      let hi = a.length
      let calls = 0
      const dim = () => {
        A.clear()
        for (let k = 0; k < a.length; k++) if (k < lo || k >= hi) A.role(k, 'dim')
      }
      t.step('start', `Where is ${key}? The array must be sorted already.`, { calls })
      while (lo < hi) {
        const m = (lo + hi) >> 1
        calls++
        const c = cmp(key, a[m])
        dim()
        A.role(m, c ? 'compare' : 'active')
        if (calls === 1 && c) t.ask({ q: `The middle one is ${a[m]}. Where can ${key} still be?`, answer: c < 0 ? 'on the left' : 'on the right', wrong: [c < 0 ? 'on the right' : 'on the left', 'on both sides'], why: `It is sorted, and ${key} is ${c < 0 ? 'smaller' : 'bigger'}.` })
        t.step('ask', `cmp(${key}, ${a[m]}) says ${sign(c)}${c ? `: go ${c < 0 ? 'left' : 'right'}.` : ': found.'}`, { calls })
        if (!c) {
          dim()
          A.role(m, 'active').ptr('p', m)
          t.print(`at ${m}`)
          t.step('found', `p is the address of that item. p − xs gives its place: ${m}.`, { calls })
          return
        }
        if (c < 0) hi = m
        else lo = m + 1
      }
      dim()
      t.print('not there')
      t.step('none', `Nothing is left, so ${key} is not there. bsearch gives NULL.`, { calls })
    }, { snug: true })
  },
}

export const algorithms: Algorithm[] = [...stories, fp, compare, qs, keys, bs]
