import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { oneOf, typed, whole, wholes } from '../own'
import { stories } from './stories'

/*
 * Special methods: which one print asks for, how a set finds an object, who
 * answers a + b, and how a for loop talks to an object.
 */

/* ───────────── str or repr? ───────────── */

export const show: Algorithm = {
  id: 'pl-py-dun-show',
  title: 'How an object becomes text',
  blurb: 'print asks __str__. Lists and the console ask __repr__. If __str__ is missing, __repr__ steps in.',
  legend: { active: 'answers', dim: 'missing' },
  inputs: [
    { name: 'r', label: 'Rupees', type: 'number', default: '50', min: 1, max: 999 },
    { name: 's', label: 'Second method', type: 'string', default: 'text', hint: '__str__ or text' },
  ],
  random: () => ({ r: String(rint(1, 99) * 10), s: ['__str__', 'text'][rint(0, 1)] }),
  code: {},
  run: (inp) => {
    const r = whole(inp.r, 1, 999)
    const has = oneOf(inp.s, ['__str__', 'text']) === '__str__'
    return trace((t) => {
      const G = t.grid('g', [['–', '–'], ['–', '–'], ['–', '–']], { rowLabels: ['print', 'repr', 'in a list'], colLabels: ['__str__', '__repr__'] })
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
      t.step('start', `m = Money(${r}). ${has ? 'The class has __str__ and __repr__.' : 'It has __repr__, but no __str__: text is only a name like any other.'}`)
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
  legend: { window: 'the drawer', compare: 'compared', active: 'put in', pick: 'found' },
  inputs: [
    { name: 'a', label: 'In the set', type: 'array', default: '12 7 9', maxLen: 3 },
    { name: 'x', label: 'Looked for', type: 'number', default: '9', min: 0, max: 99 },
  ],
  random: () => {
    const a = [rint(1, 9), rint(10, 40), rint(41, 90)]
    return { a: a.join(' '), x: String(a[rint(0, 2)]) }
  },
  code: {},
  run: (inp) => {
    const a = wholes(inp.a, 2, 3, 0, 99)
    if (new Set(a).size < a.length) throw new Error('Type different numbers: a set keeps each one only once.')
    const x = whole(inp.x, 0, 99)
    const M = 3
    return trace((t) => {
      const G = t.grid('g', Array.from({ length: M }, () => ['', '', '']), { rowLabels: Array.from({ length: M }, (_, i) => `drawer ${i}`), label: 'inside the set' })
      const len = Array(M).fill(0) as number[]
      t.step('start', 'A set has drawers. This small one has three.')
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
        G.clear().role(d, c, hit ? 'pick' : 'compare')
        t.step('eq', `P(${v}) == P(${x})? __eq__ says ${hit ? 'True. Found.' : 'False.'}`)
      }
      t.print(hit ? 'True' : 'False')
      t.step('after', hit ? 'With __eq__ alone, Python takes __hash__ away, and s.add would be a TypeError.' : `Nothing equal in drawer ${d}, so it is not in the set. No other drawer is opened.`)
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
    { name: 'm', label: 'Rs', type: 'number', default: '30', min: 0, max: 999 },
    { name: 'n', label: 'Plain number', type: 'number', default: '5', min: 0, max: 999 },
  ],
  random: () => ({ m: String(rint(10, 99)), n: String(rint(1, 20)) }),
  code: {},
  run: (inp) => {
    const m = whole(inp.m, 0, 999)
    const n = whole(inp.n, 0, 999)
    return trace((t) => {
      const G = t.grid('e', [[`Rs(${m})`, '+', String(n)], ['', '', '']], { rowLabels: ['ask', 'result'] })
      G.role(0, 0, 'active')
      G.role(0, 2, 'compare')
      t.step('left', 'Python asks the left side: Rs has __add__, and it knows numbers.')
      G.clear()
      G.set(1, 0, `Rs(${m + n})`)
      G.role(1, 0, 'done')
      t.step('sum', `__add__ gives back a new Rs(${m + n}). The old one does not change.`)
      G.clear()
      G.set(1, 0, '')
      G.set(0, 0, String(n))
      G.set(0, 2, `Rs(${m})`)
      G.role(0, 0, 'active')
      G.role(0, 2, 'compare')
      t.step('int', `The other way round: ${n} is asked first. int does not know Rs.`)
      G.clear()
      G.role(0, 0, 'dim')
      t.ask({ q: 'int says NotImplemented. What now?', answer: 'Rs is asked', wrong: ['A TypeError at once', 'The number is made Rs'], why: 'Only if both sides do not know is there a TypeError.' })
      G.role(0, 2, 'active')
      t.step('right', `So the right side is asked: Rs.__radd__(${n}).`)
      G.clear()
      G.set(1, 0, `Rs(${n + m})`)
      G.role(1, 0, 'done')
      t.step('answer', `It says Rs(${n + m}).`)
      G.clear()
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
  inputs: [{ name: 'a', label: 'Songs', type: 'string', default: 'Lahar Safar Umeed', hint: '2 to 4 words' }],
  random: () => ({ a: ['Lahar Safar Umeed', 'Roja Kajra', 'Dil Dhun Raat Megh'][rint(0, 2)] }),
  code: {},
  run: (inp) => {
    const a = typed(inp.a, /^[a-z]{1,7}(\s+[a-z]{1,7}){1,3}$/i, 'Type 2 to 4 words of up to 7 English letters.').split(/\s+/)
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

export const algorithms: Algorithm[] = [...stories, show, hash, plus, seq]
