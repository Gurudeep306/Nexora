import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'

/*
 * Special methods: which one print asks for, how a set finds an object, who
 * answers a + b, and how a for loop talks to an object.
 */

const num = (v: unknown, d: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, Math.trunc(typeof v === 'number' && Number.isFinite(v) ? v : d)))

/* ───────────── str or repr? ───────────── */

export const show: Algorithm = {
  id: 'pl-py-dun-show',
  title: 'How an object becomes text',
  blurb: 'print asks __str__. Lists and the console ask __repr__. If __str__ is missing, __repr__ steps in.',
  legend: { active: 'answers', dim: 'missing' },
  inputs: [
    { name: 'r', label: 'Rupees', type: 'number', default: '50', min: 1, max: 999 },
    { name: 's', label: 'Has __str__', type: 'string', default: 'no', hint: 'yes or no' },
  ],
  random: () => ({ r: String(rint(1, 99) * 10), s: ['yes', 'no'][rint(0, 1)] }),
  code: {},
  run: (inp) => {
    const r = num(inp.r, 50, 1, 999)
    const has = String(inp.s ?? '').trim().toLowerCase() === 'yes'
    return trace((t) => {
      const G = t.grid('g', [['–', '–'], ['–', '–'], ['–', '–']], { rowLabels: ['print(m)', 'repr(m)', 'print([m])'], colLabels: ['__str__', '__repr__'] })
      const R = `Money(${r})`
      const row = (i: number, str: boolean) => {
        G.clear()
        if (str) {
          G.set(i, 0, has ? `₹${r}` : 'none')
          G.role(i, 0, has ? 'active' : 'dim')
          if (has) return `₹${r}`
        }
        G.set(i, 1, R)
        G.role(i, 1, 'active')
        return R
      }
      t.step('start', `m = Money(${r}). ${has ? 'The class has both methods.' : 'The class has __repr__, but no __str__.'}`)
      t.ask({ q: 'What will print(m) show?', answer: has ? `₹${r}` : R, wrong: [has ? R : `₹${r}`, '<Money object at 0x…>'], why: has ? 'print asks __str__ first.' : 'With no __str__, __repr__ steps in.' })
      t.print(row(0, true))
      t.step('print', has ? 'print asks for __str__, the text for people.' : 'print asks for __str__. There is none, so __repr__ answers.')
      t.print(row(1, false))
      t.step('repr', 'repr, and the console, ask for __repr__: the text for programmers.')
      row(2, false)
      t.print(`[${R}]`)
      t.step('list', 'A list shows what is inside with __repr__, always.')
      G.clear()
      t.step('after', 'So if you write only one of the two, write __repr__.')
    })
  },
}

/* ───────────── Drawer first, then == ───────────── */

export const hash: Algorithm = {
  id: 'pl-py-dun-hash',
  title: 'Two methods that belong together',
  blurb: 'A set uses __hash__ to choose the drawer, and __eq__ to compare inside it.',
  legend: { window: 'the drawer', compare: 'compared', active: 'put in', found: 'found' },
  inputs: [
    { name: 'a', label: 'In the set', type: 'array', default: '12 7 5', maxLen: 3 },
    { name: 'x', label: 'Looked for', type: 'number', default: '12', min: 0, max: 99 },
  ],
  random: () => {
    const a = [rint(1, 9), rint(10, 40), rint(41, 90)]
    return { a: a.join(' '), x: String(a[rint(0, 2)]) }
  },
  code: {},
  run: (inp) => {
    const got = (Array.isArray(inp.a) ? (inp.a as number[]) : []).map((v) => num(v, 1, 0, 99))
    const a = [...new Set(got)].slice(0, 3)
    if (a.length < 2) a.splice(0, 9, 12, 7, 5)
    const x = num(inp.x, 12, 0, 99)
    const M = 5
    return trace((t) => {
      const G = t.grid('g', Array.from({ length: M }, () => ['', '', '']), { rowLabels: Array.from({ length: M }, (_, i) => `drawer ${i}`), label: 'inside the set' })
      const len = Array(M).fill(0) as number[]
      t.step('start', 'A set has drawers. This small one has five.')
      a.forEach((v) => {
        const d = v % M
        G.clear()
        G.set(d, len[d]++, `P(${v})`)
        G.role(d, len[d] - 1, 'active')
        t.step('add', `P(${v}).__hash__() says drawer ${d}. In it goes.`)
      })
      const d = x % M
      G.clear()
      t.ask({ q: `Is a new P(${x}) in s? How many are compared at most?`, answer: `${len[d]}`, wrong: [`${a.length + 1}`, `${len[d] === a.length ? 0 : a.length}`], why: `Only the ones in drawer ${d} are looked at.` })
      for (let c = 0; c < 2; c++) G.role(d, c, 'window')
      t.step('drawer', `The new P(${x}) has the same hash as every other P(${x}): drawer ${d}.`)
      let hit = false
      for (let c = 0; c < len[d] && !hit; c++) {
        const v = a.filter((y) => y % M === d)[c]
        hit = v === x
        G.clear().role(d, c, hit ? 'found' : 'compare')
        t.step('eq', `P(${v}) == P(${x})? __eq__ says ${hit ? 'True. Found.' : 'False.'}`)
      }
      t.print(hit ? 'True' : 'False')
      t.step('after', hit ? 'Without __hash__ it would look in another drawer and never find it.' : `Nothing equal in drawer ${d}, so it is not in the set. No other drawer is opened.`)
    })
  },
}

/* ───────────── Who answers a + b? ───────────── */

export const plus: Algorithm = {
  id: 'pl-py-dun-plus',
  title: 'Who answers a + b?',
  blurb: 'First the left side is asked. If it does not know how, the right side is asked with __radd__.',
  legend: { active: 'asked now', compare: 'the other value', done: 'answer', dim: 'does not know' },
  inputs: [
    { name: 'm', label: 'Money', type: 'number', default: '30', min: 0, max: 999 },
    { name: 'n', label: 'Plain number', type: 'number', default: '5', min: 0, max: 999 },
  ],
  random: () => ({ m: String(rint(10, 99)), n: String(rint(1, 20)) }),
  code: {},
  run: (inp) => {
    const m = num(inp.m, 30, 0, 999)
    const n = num(inp.n, 5, 0, 999)
    return trace((t) => {
      const A = t.array('e', [`Money(${m})`, '+', String(n)], { label: 'the expression', index: false })
      A.role(0, 'active').role(2, 'compare')
      t.step('left', 'Python asks the left side: Money has __add__, and it knows numbers.')
      A.clear()
      const R = t.array('r', [`Money(${m + n})`], { label: 'result', index: false })
      R.role(0, 'done')
      t.step('sum', `__add__ gives back a new Money(${m + n}). The old one does not change.`)
      R.set(0, ' ')
      R.clear()
      A.set(0, String(n))
      A.set(2, `Money(${m})`)
      A.role(0, 'active').role(2, 'compare')
      t.step('int', `Now the other way round. ${n} is asked first: int.__add__ does not know Money.`)
      A.clear().role(0, 'dim')
      t.ask({ q: 'int says NotImplemented. What now?', answer: 'Money is asked', wrong: ['A TypeError at once', 'The number is made Money'], why: 'Only if both sides do not know is there a TypeError.' })
      A.role(2, 'active')
      t.step('right', `So the right side is asked: Money.__radd__(${n}).`)
      A.clear()
      R.set(0, `Money(${n + m})`)
      R.role(0, 'done')
      t.step('answer', `It says Money(${n + m}).`)
      R.clear()
      t.step('after', 'sum starts with 0 + the first one. That is why it needs __radd__.')
    })
  },
}

/* ───────────── What for asks ───────────── */

export const seq: Algorithm = {
  id: 'pl-py-dun-iter',
  title: 'What a for loop asks',
  blurb: 'len, [ ], in and for each ask one special method.',
  legend: { active: 'handed out', done: 'had its turn', compare: 'asked for' },
  inputs: [{ name: 'a', label: 'Songs', type: 'string', default: 'Lahar Safar Umeed', hint: 'up to 4 words' }],
  random: () => ({ a: ['Lahar Safar Umeed', 'Roja Kajra', 'Dil Dhun Raat Megh'][rint(0, 2)] }),
  code: {},
  run: (inp) => {
    let a = String(inp.a ?? '').trim().split(/\s+/).map((w) => w.replace(/[^a-z]/gi, '').slice(0, 7)).filter(Boolean).slice(0, 4)
    if (a.length < 2) a = ['Lahar', 'Safar', 'Umeed']
    return trace((t) => {
      const A = t.array('s', a, { label: 'p._songs' })
      t.step('start', 'p is a Playlist. The list is kept inside of it.')
      t.print(String(a.length))
      t.step('len', `len(p) calls p.__len__(), which gives ${a.length}.`)
      A.role(0, 'compare')
      t.print(a[0])
      t.step('item', `p[0] calls p.__getitem__(0): ${a[0]}.`)
      A.clear()
      t.ask({ q: 'for song in p: which method is called first?', answer: '__iter__', wrong: ['__len__', '__next__'], why: 'for first asks for something that can hand out the values. That is the iterator.' })
      t.step('iter', 'for calls p.__iter__() once. It gives an iterator.')
      a.forEach((x, i) => {
        A.clear()
        for (let k = 0; k < i; k++) A.role(k, 'done')
        A.role(i, 'active')
        t.print(x)
        t.step('next', `__next__ hands out ${x}.`)
      })
      A.clear()
      a.forEach((_, k) => A.role(k, 'done'))
      t.step('stop', 'Nothing left: StopIteration. for understands and ends quietly.')
    })
  },
}

export const algorithms: Algorithm[] = [show, hash, plus, seq]
