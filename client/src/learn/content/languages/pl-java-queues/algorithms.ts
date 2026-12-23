import { trace } from '../../../engine/tracer'
import type { Algorithm, Inputs } from '../../../engine/types'
import { rarr, rint } from '../../../algorithms/util'

/*
 * ArrayDeque and PriorityQueue: a row of slots used as a ring, two ways to put
 * something in, a heap that repairs itself after poll, and the k largest with
 * a heap of k.
 */

const num = (v: unknown, d: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, Math.trunc(typeof v === 'number' && Number.isFinite(v) ? v : d)))
const list = (v: unknown, d: number[], max: number) => (Array.isArray(v) && v.length ? (v as number[]).slice(0, max) : d)

/* ───────────── The ring ───────────── */

export const ring: Algorithm = {
  id: 'pl-java-q-ring',
  title: 'A row of slots, used as a ring',
  blurb: 'Nothing moves when someone leaves. Only head goes one on, and the free slots are used again.',
  legend: { active: 'just came', removed: 'served' },
  inputs: [
    { name: 'a', label: 'First these come', type: 'array', default: '10 20 30 40', maxLen: 4 },
    { name: 'k', label: 'Then we serve', type: 'number', default: '2', min: 1, max: 4 },
    { name: 'b', label: 'Then these come', type: 'array', default: '50 60 70', maxLen: 3 },
  ],
  random: () => {
    const n = rint(3, 4)
    return { a: rarr(n, 10, 99).join(' '), k: String(rint(1, 3)), b: rarr(rint(2, 3), 10, 99).join(' ') }
  },
  code: {},
  run: (inp: Inputs) => {
    const a = list(inp.a, [10, 20, 30, 40], 4)
    const k = Math.min(num(inp.k, 2, 1, 4), a.length)
    const m = 6
    const b = list(inp.b, [50, 60, 70], 3).slice(0, m - 1 - (a.length - k))
    return trace((t) => {
      const A = t.array('es', Array.from({ length: m }, () => ''), { label: 'inside the ArrayDeque' })
      let head = 0
      let tail = 0
      // One question a run: about the turn round, if there is one.
      const wraps = a.length + b.length >= m
      A.ptr('head', 0)
      t.step('start', 'Six empty slots. head is where the next one leaves.')
      a.forEach((x, i) => A.set(i, x))
      tail = a.length
      A.ptr('tail', tail)
      t.step('offer', `${a.length} come in. tail is where the next one goes.`)
      for (let i = 0; i < k; i++) {
        A.clear().role(head, 'removed')
        const x = A.get(head)
        t.print(String(x))
        head++
        A.ptr('head', head)
        t.step('poll', `poll gives ${x}. head goes one on. Nobody else moves.`)
        A.set(head - 1, '')
      }
      b.forEach((x, i) => {
        A.clear()
        if (tail === m - 1) t.ask({ q: `${x} goes into slot ${tail}. Where does tail go then?`, answer: 'Back to slot 0', wrong: [`On to slot ${m}`, 'The array grows'], why: `Slot 0 is free again. (${tail} + 1) % ${m} is 0.` })
        else if (i === 0 && !wraps) t.ask({ q: `Where will ${x} go?`, answer: `Slot ${tail}`, wrong: ['Slot 0', `Slot ${tail + 1}`], why: 'At the end of the line, which is where tail is.' })
        A.set(tail, x)
        A.role(tail, 'active')
        const from = tail
        tail = (tail + 1) % m
        A.ptr('tail', tail)
        t.step('offer', `${x} goes into slot ${from}.${tail === 0 ? ' After the last slot comes the first.' : ''}`)
      })
      A.clear()
      t.step('after', 'Both ends cost one step. Only a full ring has to grow.')
    })
  },
}

/* ───────────── Two ends ───────────── */

export const ends: Algorithm = {
  id: 'pl-java-q-ends',
  title: 'Which end?',
  blurb: 'offer puts in at the back, push at the front. poll and pop both take from the front.',
  legend: { active: 'just put in' },
  inputs: [{ name: 's', label: 'Calls', type: 'string', default: 'offer offer push poll', hint: 'offer, push, poll, pop' }],
  random: () => ({ s: ['offer', 'push', ...Array.from({ length: 2 }, () => ['offer', 'push'][rint(0, 1)]), ['poll', 'pop'][rint(0, 1)]].join(' ') }),
  code: {},
  run: (inp: Inputs) => {
    const known = ['offer', 'push', 'poll', 'pop']
    let ops = String(inp.s ?? '').toLowerCase().split(/\s+/).filter((x) => known.includes(x)).slice(0, 7)
    if (!ops.length) ops = ['offer', 'offer', 'push', 'poll']
    return trace((t) => {
      const Q = t.array('d', [], { label: 'front … back', index: false })
      let n = 0
      let asked = false
      t.step('start', 'An empty deque. The items are 1, 2, 3 and so on, as they come.')
      for (const op of ops) {
        Q.clear()
        if (op === 'offer' || op === 'push') {
          n++
          Q.insert(op === 'offer' ? Q.length : 0, n)
          Q.role(op === 'offer' ? Q.length - 1 : 0, 'active')
          t.step(op, op === 'offer' ? `offer(${n}): at the back, as in a queue.` : `push(${n}): at the front, as on a stack.`)
        } else if (!Q.length) {
          t.print(op === 'poll' ? 'null' : 'NoSuchElementException')
          t.step(op, op === 'poll' ? 'Nothing there: poll gives null.' : 'Nothing there: pop throws a NoSuchElementException.')
          if (op === 'pop') return
        } else {
          const x = Q.get(0) as number
          if (!asked) t.ask({ q: `Which one does ${op}() take?`, answer: String(x), wrong: Q.values().slice(1).reverse().slice(0, 2).map(String).concat(Q.length < 2 ? ['none'] : []), why: 'Both pop and poll take the front one. What is there depends on how they were put in.' })
          asked = true
          Q.remove(0)
          t.print(String(x))
          t.step(op, `${op}(): the front one, ${x}.`)
        }
      }
      Q.clear()
      t.step('after', 'offer with poll is a queue. push with pop is a stack. Don’t mix them.')
    })
  },
}

/* ───────────── The heap ───────────── */

const heapOf = (a: number[]) => {
  const h: number[] = []
  for (const x of a) {
    h.push(x)
    for (let i = h.length - 1; i > 0; ) {
      const p = (i - 1) >> 1
      if (h[p] <= h[i]) break
      ;[h[p], h[i]] = [h[i], h[p]]
      i = p
    }
  }
  return h
}

export const heap: Algorithm = {
  id: 'pl-java-q-heap',
  title: 'poll takes the top, then the heap heals',
  blurb: 'Only one thing is sure: nobody is smaller than the one above. So the smallest is always on top.',
  legend: { active: 'sinks', compare: 'the smaller child', done: 'in place' },
  inputs: [{ name: 'a', label: 'Added, in this order', type: 'array', default: '5 2 8 1 9', maxLen: 7 }],
  random: () => ({ a: [...new Set(rarr(6, 1, 40))].join(' ') }),
  code: {},
  run: (inp: Inputs) => {
    const h = heapOf(list(inp.a, [5, 2, 8, 1, 9, 3], 7))
    return trace((t) => {
      const T = t.tree('pq', { binary: true })
      // Drawn without its array places: those come in the fold at the foot of the page.
      const grow = (i: number): string | null => {
        if (i >= h.length) return null
        const id = T.node(h[i])
        T.setChild(id, 0, grow(2 * i + 1))
        T.setChild(id, 1, grow(2 * i + 2))
        return id
      }
      T.setRoot(grow(0))
      /** The node at place i of the heap's array. */
      const at = (i: number): string => {
        const path: number[] = []
        for (let j = i; j > 0; j = (j - 1) >> 1) path.unshift((j + 1) % 2)
        return path.reduce<string>((n, side) => T.children(n)[side] as string, T.root as string)
      }
      t.step('start', `The smallest, ${h[0]}, is on top. The rest is not sorted.`)
      const top = h[0]
      t.print(String(top))
      const last = h.pop() as number
      if (!h.length) {
        T.remove(T.root as string)
        t.step('after', 'It was the only one. Now the queue is empty.')
        return
      }
      t.ask({ q: `poll() gives ${top}. Who is on top afterwards?`, answer: String(Math.min(...h.slice(1), last)), wrong: [...new Set([last, Math.max(...h.slice(1), last), ...h.slice(1)])].filter((x) => x !== Math.min(...h.slice(1), last)).slice(0, 2).map(String).concat(h.length < 2 ? ['nobody'] : []), why: 'The top is always the smallest of those that are left.' })
      T.remove(at(h.length))
      h[0] = last
      T.set(T.root as string, last)
      T.role(T.root, 'active')
      t.step('move', `${top} leaves. The last one, ${last}, takes its place.`)
      let i = 0
      for (;;) {
        const l = 2 * i + 1
        if (l >= h.length) break
        const c = l + 1 < h.length && h[l + 1] < h[l] ? l + 1 : l
        T.clear().role(at(i), 'active').role(at(c), 'compare')
        if (h[c] >= h[i]) {
          t.step('look', `The smaller child is ${h[c]}. ${h[i]} is not above it: stay here.`)
          break
        }
        t.step('look', `The smaller child is ${h[c]}. ${h[i]} is larger, so they swap.`)
        ;[h[i], h[c]] = [h[c], h[i]]
        T.set(at(i), h[i])
        T.set(at(c), h[c])
        T.clear().role(at(c), 'active')
        i = c
        t.step('swap', `${h[i]} is one level lower.`)
      }
      T.clear().role(T.root, 'done')
      t.step('after', `${h[0]} is on top. One path was walked, not the whole tree.`)
    })
  },
}

/* ───────────── The k largest ───────────── */

export const topk: Algorithm = {
  id: 'pl-java-q-topk',
  title: 'The k largest, with a heap of k',
  blurb: 'Keep k numbers. The smallest of them stands at the door, and leaves when a larger one comes.',
  legend: { active: 'comes now', best: 'kept', removed: 'thrown out' },
  inputs: [
    { name: 'a', label: 'Numbers', type: 'array', default: '4 9 2 7 8', maxLen: 6 },
    { name: 'k', label: 'k', type: 'number', default: '2', min: 1, max: 3 },
  ],
  random: () => ({ a: [...new Set(rarr(7, 1, 60))].slice(0, 5).join(' '), k: String(rint(2, 3)) }),
  code: {},
  run: (inp: Inputs) => {
    const a = list(inp.a, [4, 9, 2, 7, 8], 6)
    const k = num(inp.k, 2, 1, 3)
    return trace((t) => {
      const cols = Math.max(a.length, k + 1)
      // Above, the numbers as they come; below, the queue, with the one that peek gives on the left.
      const G = t.grid('g', [Array.from({ length: cols }, (_, i) => a[i] ?? ''), Array.from({ length: cols }, () => '')], { rowLabels: ['all', 'pq'] })
      let kept: number[] = []
      let asked = false
      const show = () => {
        for (let i = 0; i <= k; i++) G.set(1, i, kept[i] ?? '')
      }
      t.step('start', `The ${k} largest, please. The queue may hold ${k}, plus one for a moment.`)
      a.forEach((x, i) => {
        G.clear()
        for (let j = 0; j < i; j++) G.role(0, j, 'dim')
        G.role(0, i, 'active')
        kept = heapOf([...kept, x])
        if (kept.length > k && !asked) {
          asked = true
          t.ask({ q: `${x} comes in. Now there are ${k + 1}. Who has to leave?`, answer: String(kept[0]), wrong: [...new Set([Math.max(...kept), x, a[0]])].filter((y) => y !== kept[0]).slice(0, 2).map(String).concat(new Set(kept).size < 2 ? ['nobody'] : []), why: 'The smallest of them can’t be among the largest.' })
        }
        show()
        if (kept.length <= k) {
          t.step('add', `${x} comes in. There is still room.`)
          return
        }
        G.role(1, 0, 'removed')
        t.step('add', `${x} comes in. One too many: ${kept[0]} is the smallest.`)
        const rest = [...kept]
        rest.shift()
        kept = heapOf([...rest].sort((p, q) => p - q))
        G.clear()
        for (let j = 0; j <= i; j++) G.role(0, j, 'dim')
        show()
        t.step('poll', `It leaves. The smallest of the best is now ${kept[0]}.`)
      })
      G.clear()
      kept.forEach((_, i) => G.role(1, i, 'best'))
      t.step('after', `The ${kept.length} largest. The queue never held more than ${k + 1}, however long the list is.`)
    })
  },
}

export const algorithms: Algorithm[] = [ring, ends, heap, topk]
