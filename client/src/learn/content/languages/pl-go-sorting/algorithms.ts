import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rarr, rint } from '../../../algorithms/util'
import { typed, whole, wholes } from '../own'
import { stories } from './stories'

/*
 * Sorting: in place, with your own comparison, with a second key for ties, and
 * a binary search that says where a value would go. Short slices are sorted by
 * insertion, as slices.Sort does it for up to 12 items.
 */

const pick = <T,>(xs: T[]): T => xs[rint(0, xs.length - 1)]

/* ───────────── In place ───────────── */

export const sort: Algorithm = {
  id: 'pl-go-so-sort',
  title: 'Sorted where it stands',
  blurb: 'slices.Sort makes no new slice. For up to 12 items it moves each one left until it fits.',
  legend: { active: 'moves left', done: 'in order so far' },
  inputs: [{ name: 'xs', label: 'Items', type: 'array', default: '7, 2, 9, 4', maxLen: 4, hint: '3 or 4 numbers' }],
  random: () => ({ xs: rarr(4, 1, 20).join(', ') }),
  code: {},
  run: (inp) => {
    const xs = wholes(inp.xs, 3, 4, -99, 99)
    const first = xs[0]
    return trace((t) => {
      const A = t.array('a', xs, { label: 'one array: a and b both see it', index: false })
      const small = Math.min(...xs)
      const done = (n: number) => { A.clear(); for (let k = 0; k < n; k++) A.role(k, 'done') }
      t.step('start', 'b := a copies the slice, not the items. Both see this array.')
      for (let i = 1; i < xs.length; i++) {
        let j = i
        done(i)
        A.role(i, 'active')
        while (j > 0 && Number(A.get(j)) < Number(A.get(j - 1))) {
          A.swap(j, j - 1)
          j--
        }
        done(i + 1)
        A.role(j, 'active')
        const v = A.get(j)
        t.step('sort', j === i ? `${v} is not smaller than its left neighbour. It stays.` : j === 0 ? `${v} moves left, past every larger item, to the front.` : `${v} moves left, past ${i - j} larger item${i - j === 1 ? '' : 's'}.`)
      }
      A.clear()
      t.step('sorted', 'a is sorted. No new array was made.')
      t.ask({ q: 'The code sorted a, not b. What is b[0]?', answer: String(small), wrong: first === small ? ['0', String(Math.max(...xs))] : [String(first), '0'], why: 'b looks into the same array, so it sees the new order.' })
      A.role(0, 'active')
      t.print(String(small))
      t.step('after', first === small ? 'The smallest stood in front already. Try another first number.' : `b[0] was ${first} before. If you need the old order, sort a clone.`)
    }, { snug: true })
  },
}

/* ───────────── Your own order ───────────── */

export const compare: Algorithm = {
  id: 'pl-go-so-compare',
  title: 'A function that decides who is first',
  blurb: 'SortFunc hands two items to your function. A number below zero means: a comes first.',
  legend: { compare: 'being compared', write: 'swapped' },
  inputs: [{ name: 'w', label: 'Three words', type: 'string', default: 'plum fig kiwi', hint: 'up to 6 letters each' }],
  random: () => ({ w: pick(['plum fig kiwi', 'go java c', 'cat dog ant', 'a bb ccc', 'orange egg nut']) }),
  code: {},
  run: (inp) => {
    const w = typed(inp.w, /^[a-z]{1,6}( [a-z]{1,6}){2}$/i, 'Type three words with one space between, up to 6 letters each.').split(' ')
    return trace((t) => {
      const A = t.array('ws', w, { label: 'ws', index: false })
      const G = t.grid('g', [['–', '–', '–']], { colLabels: ['len(a)', 'len(b)', 'result'] })
      t.step('start', 'The shortest word should stand first.')
      let asked = false
      for (let i = 1; i < w.length; i++) {
        for (let j = i; j > 0; j--) {
          const a = String(A.get(j))
          const b = String(A.get(j - 1))
          const r = Math.sign(a.length - b.length)
          A.clear().ptr('a', j).ptr('b', j - 1)
          A.role(j, 'compare').role(j - 1, 'compare')
          G.set(0, 0, a.length)
          G.set(0, 1, b.length)
          G.set(0, 2, r)
          t.step('call', r < 0 ? `${a} is shorter than ${b}: the result is −1, so a goes first.` : r > 0 ? `${a} is longer than ${b}: the result is 1. They stay.` : `Both have ${a.length} letter${a.length === 1 ? '' : 's'}: the result is 0. They stay.`)
          if (!asked) {
            asked = true
            t.ask({ q: `${r}: do ${b} and ${a} change places?`, answer: r < 0 ? 'yes' : 'no', wrong: [r < 0 ? 'no' : 'yes', 'only if ws is a copy'], why: r < 0 ? 'Below zero means that a belongs before b.' : 'Only a result below zero puts a before b.' })
          }
          if (r >= 0) break
          A.swap(j, j - 1)
          A.clear().ptr('a', null).ptr('b', null)
          A.role(j - 1, 'write')
          t.step('call', `${a} moves in front of ${b}.`)
        }
      }
      A.clear().ptr('a', null).ptr('b', null)
      t.print(`[${A.values().join(' ')}]`)
      t.step('after', 'You wrote only the comparison. The sorting is the library’s work.')
    }, { snug: true })
  },
}

/* ───────────── Ties ───────────── */

export const ties: Algorithm = {
  id: 'pl-go-so-ties',
  title: 'The second question decides a tie',
  blurb: 'Most points first. With equal points, the name decides. cmp.Or takes the first result that is not 0.',
  legend: { compare: 'a and b', active: 'decides' },
  inputs: [{ name: 'p', label: 'Points of mina, asha, ravi', type: 'array', default: '7, 7, 9', maxLen: 3, hint: 'three numbers from 0 to 99' }],
  random: () => ({ p: [rint(1, 4), rint(1, 4), rint(1, 4)].join(', ') }),
  code: {},
  run: (inp) => {
    const p = wholes(inp.p, 3, 3, 0, 99)
    const names = ['mina', 'asha', 'ravi']
    return trace((t) => {
      const A = t.array('xs', names.map((n, i) => `${n} ${p[i]}`), { label: 'xs', index: false })
      const G = t.grid('g', [['–'], ['–'], ['–']], { rowLabels: ['points', 'name', 'cmp.Or'] })
      const read = (i: number) => { const [n, q] = String(A.get(i)).split(' '); return { n, q: Number(q) } }
      t.step('start', 'The most points should come first.')
      let asked = false
      for (let i = 1; i < 3; i++) {
        for (let j = i; j > 0; j--) {
          const a = read(j)
          const b = read(j - 1)
          const r1 = Math.sign(b.q - a.q)
          const r2 = a.n < b.n ? -1 : a.n > b.n ? 1 : 0
          const r = r1 || r2
          A.clear().ptr('a', j).ptr('b', j - 1)
          A.role(j, 'compare').role(j - 1, 'compare')
          G.clear().set(0, 0, r1)
          G.set(1, 0, '–')
          G.set(2, 0, '–')
          t.step('points', r1 === 0 ? `Both have ${a.q} points: 0. No decision yet.` : `${a.n} has ${r1 < 0 ? 'more' : 'fewer'} points than ${b.n}: ${r1}.`)
          if (!asked) {
            asked = true
            t.ask({ q: `Who stands first, ${a.n} or ${b.n}?`, answer: r < 0 ? a.n : b.n, wrong: [r < 0 ? b.n : a.n, 'it is random'], why: r1 ? 'The points differ, so the name is not needed.' : 'The points are equal, so the alphabet decides.' })
          }
          G.set(1, 0, r2)
          G.set(2, 0, r)
          G.role(r1 ? 0 : 1, 0, 'active')
          t.step('name', r1 ? `The first result is not 0, so it counts: ${r}.` : `The first is 0, so the second counts: ${a.n} is ${r2 < 0 ? 'before' : 'after'} ${b.n} in the alphabet.`)
          if (r >= 0) break
          A.swap(j, j - 1)
        }
      }
      A.clear().ptr('a', null).ptr('b', null)
      G.clear()
      t.print(A.values().join(', '))
      t.step('after', 'No tie is left open, so the order is the same on every run.')
    }, { snug: true })
  },
}

/* ───────────── Binary search ───────────── */

export const search: Algorithm = {
  id: 'pl-go-so-search',
  title: 'Found, or where it would go',
  blurb: 'BinarySearch looks at the middle and drops one half, again and again.',
  legend: { window: 'still possible', active: 'the middle', dim: 'ruled out' },
  inputs: [{ name: 'x', label: 'Look for', type: 'number', default: '20', min: 0, max: 99 }],
  random: () => ({ x: String(pick([3, 8, 12, 17, 20, 25, 31, 40, 1])) }),
  code: {},
  run: (inp) => {
    const x = whole(inp.x, 0, 99)
    const xs = [3, 8, 12, 17, 25, 31, 40]
    return trace((t) => {
      const A = t.array('xs', xs, { label: 'xs, sorted', dense: true })
      const paint = (lo: number, hi: number) => {
        A.clear()
        for (let k = 0; k < xs.length; k++) if (k < lo || k >= hi) A.role(k, 'dim')
        if (hi > lo) A.range([{ from: lo, to: hi - 1, role: 'window' }])
      }
      t.step('start', `Is ${x} in there, and where?`)
      let lo = 0
      let hi = xs.length
      while (lo < hi) {
        const m = (lo + hi) >> 1
        paint(lo, hi)
        A.role(m, 'active')
        const small = xs[m] < x
        t.step('look', small ? `The middle is ${xs[m]}, smaller than ${x}. Go on to the right of it.` : `The middle is ${xs[m]}, not smaller than ${x}. Go on to the left, and keep place ${m} in mind.`)
        if (small) lo = m + 1
        else hi = m
      }
      paint(lo, hi)
      const found = xs[lo] === x
      t.ask({ q: `Nothing is left to look at. What are i and found?`, answer: `${lo} and ${found}`, wrong: found ? [`${lo} and false`, `${lo + 1} and true`] : ['-1 and false', `${lo ? lo - 1 : 1} and false`], why: found ? `xs[${lo}] is ${x}.` : `${lo} is the place where ${x} would keep the order.` })
      if (lo < xs.length) A.role(lo, 'active')
      t.print(`${lo} ${found}`)
      t.step('after', found ? `xs[${lo}] is ${x}. Three looks were enough for seven items.` : lo < xs.length ? `${x} is not there. It belongs in place ${lo}, before the ${xs[lo]}.` : `${x} is not there. It belongs at the end, in place ${lo}.`)
    }, { snug: true })
  },
}

export const algorithms: Algorithm[] = [...stories, sort, compare, ties, search]
