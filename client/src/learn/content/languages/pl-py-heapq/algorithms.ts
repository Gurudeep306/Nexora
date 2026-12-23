import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rarr, rint } from '../../../algorithms/util'

/*
 * heapq and bisect: a list that keeps its smallest in front, tasks that leave
 * by priority, halving a sorted list, and a number that finds its drawer.
 */

const num = (v: unknown, d: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, Math.trunc(typeof v === 'number' && Number.isFinite(v) ? v : d)))
const list = (v: unknown, d: number[], max: number) => (Array.isArray(v) && v.length ? (v as number[]).slice(0, max) : d)

/* ───────────── Pushing into a heap ───────────── */

const heapOf = (a: number[]) => {
  const h: number[] = []
  for (const x of a) {
    h.push(x)
    for (let i = h.length - 1; i && h[(i - 1) >> 1] > h[i]; i = (i - 1) >> 1) [h[i], h[(i - 1) >> 1]] = [h[(i - 1) >> 1], h[i]]
  }
  return h
}

export const push: Algorithm = {
  id: 'pl-py-heap-push',
  title: 'The newcomer climbs',
  blurb: 'A heap is a plain list. Item i stands above items 2i + 1 and 2i + 2, and is never larger than they are.',
  legend: { active: 'the newcomer', compare: 'its parent', found: 'the smallest' },
  inputs: [
    { name: 'a', label: 'In the heap', type: 'array', default: '3 7 5 9', maxLen: 6 },
    { name: 'x', label: 'Push', type: 'number', default: '2', min: 0, max: 99 },
  ],
  random: () => ({ a: rarr(rint(3, 6), 1, 60).join(' '), x: String(rint(1, 60)) }),
  code: {},
  run: (inp) => {
    const h = heapOf(list(inp.a, [3, 7, 5, 9], 6))
    const x = num(inp.x, 2, 0, 99)
    return trace((t) => {
      const T = t.tree('t', { binary: true })
      const id = h.map((v, k) => T.node(v, `[${k}]`))
      id.forEach((n, k) => {
        if (k === 0) T.setRoot(n)
        else T.setChild(id[(k - 1) >> 1], (k - 1) % 2, n)
      })
      t.step('start', `The list [${h.join(', ')}], drawn as a tree. The smallest, ${h[0]}, is on top.`)
      let i = h.length
      h.push(x)
      id.push(T.node(x, `[${i}]`))
      T.setChild(id[(i - 1) >> 1], (i - 1) % 2, id[i])
      T.role(id[i], 'active')
      t.step('push', `${x} is appended: position ${i}, below ${h[(i - 1) >> 1]}.`)
      let climbs = 0
      for (let k = i; k && h[(k - 1) >> 1] > x; k = (k - 1) >> 1) climbs++
      t.ask({ q: `How far up does ${x} climb?`, answer: climbs === 1 ? '1 step' : `${climbs} steps`, wrong: ['0 steps', '1 step', '2 steps', '3 steps'].filter((w) => w !== (climbs === 1 ? '1 step' : `${climbs} steps`)).slice(0, 2), why: 'It climbs while its parent is larger.' })
      while (i) {
        const p = (i - 1) >> 1
        T.clear().role(id[i], 'active').role(id[p], 'compare')
        if (h[p] <= x) {
          t.step('stop', `${h[p]} above it is not larger. ${x} stays here.`)
          break
        }
        t.step('look', `${h[p]} above it is larger than ${x}.`)
        h[i] = h[p]
        h[p] = x
        T.set(id[i], h[i]).set(id[p], x)
        T.clear().role(id[p], 'active')
        t.step('swap', `They change places. ${x} is at position ${p} now.`)
        i = p
      }
      T.clear().role(id[0], 'found')
      t.step('after', `a[0] is ${h[0]}, the smallest. The rest is only roughly in order: [${h.join(', ')}].`)
    })
  },
}

/* ───────────── Tasks with priorities ───────────── */

const TASKS = ['tea', 'exam', 'game', 'bus']

export const tasks: Algorithm = {
  id: 'pl-py-heap-tasks',
  title: 'The most urgent leaves first',
  blurb: 'A tuple of priority, number and name. Tuples are compared from the left.',
  legend: { found: 'on top', dim: 'has left' },
  inputs: [{ name: 'p', label: 'Priorities of tea, exam, game, bus', type: 'array', default: '2 1 3 1', maxLen: 4 }],
  random: () => ({ p: Array.from({ length: 4 }, () => rint(1, 3)).join(' ') }),
  code: {},
  run: (inp) => {
    const p = list(inp.p, [2, 1, 3, 1], 4).map((x) => num(x, 1, 0, 9))
    const all = p.map((x, i) => ({ x, i, name: TASKS[i] }))
    const order = [...all].sort((a, b) => a.x - b.x || a.i - b.i)
    return trace((t) => {
      const G = t.grid('g', all.map(() => ['', '', '']), { colLabels: ['priority', 'number', 'task'] })
      all.forEach((e) => {
        G.set(e.i, 0, e.x)
        G.set(e.i, 1, e.i)
        G.set(e.i, 2, e.name)
        if (e.i === all.length - 1) t.step('push', 'Each task goes in with its priority and a running number.')
      })
      const tie = order.findIndex((e, k) => k + 1 < order.length && order[k + 1].x === e.x)
      const at = Math.max(0, tie)
      order.forEach((e, k) => {
        if (k === at && order.length > 1) {
          const other = order.filter((o, j) => j > k).slice(0, 2).map((o) => o.name)
          t.ask({ q: tie >= 0 ? `Two tasks have priority ${e.x}. Which one leaves now?` : 'Which task leaves now?', answer: e.name, wrong: other, why: tie >= 0 ? 'The priorities are equal, so the running number decides.' : 'The smallest priority number is on top.' })
        }
        G.keep('dim')
        for (let c = 0; c < 3; c++) G.role(e.i, c, 'found')
        t.print(e.name)
        t.step('pop', k + 1 < order.length && order[k + 1].x === e.x ? `${e.name} leaves. The next one is just as urgent, but came later.` : `${e.name} leaves: ${k + 1 < order.length ? 'nothing in the heap is smaller' : 'it is the last one'}.`)
        for (let c = 0; c < 3; c++) G.role(e.i, c, 'dim')
      })
      t.step('after', 'The names were never compared. The number before them always decides.')
    })
  },
}

/* ───────────── Halving ───────────── */

export const halve: Algorithm = {
  id: 'pl-py-heap-bisect',
  title: 'Where does it belong?',
  blurb: 'bisect_left finds the first place where x fits, and halves what is left with each look.',
  legend: { active: 'looked at', dim: 'ruled out', found: 'x goes in front of it' },
  inputs: [
    { name: 'a', label: 'Sorted list', type: 'array', default: '10 20 20 30 40 50 70', maxLen: 8 },
    { name: 'x', label: 'x', type: 'number', default: '20', min: 0, max: 99 },
  ],
  random: () => {
    const a = rarr(rint(5, 8), 1, 60).sort((p, q) => p - q)
    return { a: a.join(' '), x: String(rint(0, 1) ? a[rint(0, a.length - 1)] : rint(1, 60)) }
  },
  code: {},
  run: (inp) => {
    const a = [...list(inp.a, [10, 20, 20, 30, 40, 50, 70], 8)].sort((p, q) => p - q)
    const x = num(inp.x, 20, 0, 99)
    const n = a.length
    const ans = a.filter((v) => v < x).length
    return trace((t) => {
      const A = t.array('a', a, { label: 'a, sorted' })
      let lo = 0
      let hi = n
      const shade = () => {
        A.clear()
        for (let i = 0; i < n; i++) if (i < lo || i >= hi) A.role(i, 'dim')
      }
      t.step('start', `Where would ${x} go, so that a stays sorted? Any place from 0 to ${n}.`, { lo, hi })
      let looks = 0
      while (lo < hi) {
        const mid = (lo + hi) >> 1
        shade()
        A.role(mid, 'active')
        looks++
        t.step('look', `The middle is position ${mid}: ${a[mid]}.`, { lo, hi, mid })
        if (looks === 1) t.ask({ q: `${a[mid]} < ${x}?`, answer: a[mid] < x ? 'Yes, go right' : 'No, go left', wrong: [a[mid] < x ? 'No, go left' : 'Yes, go right'], why: a[mid] < x ? 'Everything up to here is smaller than x.' : 'x fits here or further left.' })
        if (a[mid] < x) lo = mid + 1
        else hi = mid
        shade()
        t.step(a[mid] < x ? 'right' : 'left', a[mid] < x ? `${a[mid]} is smaller. Everything up to it is out.` : `${a[mid]} is not smaller. ${x} goes here or further left.`, { lo, hi })
      }
      A.clear()
      if (ans < n) A.role(ans, 'found')
      t.step('after', `The answer is ${lo}, after ${looks} look${looks === 1 ? '' : 's'}. ${ans === n ? 'It goes to the very end.' : a[ans] === x ? `There ${a.filter((v) => v === x).length > 1 ? `is the first ${x}` : `is ${x}`}.` : `${x} is not in the list, but this is its place.`}`, { lo, hi })
    })
  },
}

/* ───────────── Which drawer? ───────────── */

export const drawers: Algorithm = {
  id: 'pl-py-heap-grade',
  title: 'From a mark to a grade',
  blurb: 'Four limits make five drawers. bisect says how many limits the mark has reached.',
  legend: { compare: 'reached', found: 'the grade' },
  inputs: [{ name: 'm', label: 'Marks', type: 'array', default: '72 60 95', maxLen: 4 }],
  random: () => ({ m: [rint(20, 99), [40, 60, 75, 90][rint(0, 3)], rint(20, 99)].join(' ') }),
  code: {},
  run: (inp) => {
    const ms = list(inp.m, [72, 60, 95], 4).map((x) => num(x, 50, 0, 100))
    const cuts = [40, 60, 75, 90]
    const names = ['F', 'D', 'C', 'B', 'A']
    return trace((t) => {
      const C = t.array('c', cuts, { label: 'limits', index: false })
      const N = t.array('n', names, { label: 'grades' })
      t.step('start', 'The limits are sorted, and there is one grade more than there are limits.')
      const edge = Math.max(0, ms.findIndex((m) => cuts.includes(m)))
      ms.forEach((m, k) => {
        const i = cuts.filter((c) => c <= m).length
        if (k === edge) t.ask({ q: `The mark is ${m}. Which grade?`, answer: names[i], wrong: [names[i - 1] ?? 'D', names[i + 1] ?? 'C'], why: cuts.includes(m) ? `${m} is exactly on a limit. bisect_right counts it as reached.` : `${i} limit${i === 1 ? ' is' : 's are'} reached.` })
        C.clear()
        N.clear()
        C.range(i ? [{ from: 0, to: i - 1, role: 'compare', label: `reached: ${i}` }] : [])
        N.role(i, 'found')
        t.print(names[i])
        t.step('mark', `${m} has reached ${i} of the limits. grades[${i}] is ${names[i]}.`, { mark: m, i })
      })
      t.step('after', 'No chain of if and elif. New grades need no new code, only new limits.')
    })
  },
}

export const algorithms: Algorithm[] = [push, tasks, halve, drawers]
