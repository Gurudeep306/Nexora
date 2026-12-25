import { trace } from '../../../engine/tracer'
import type { Algorithm, Inputs, Role } from '../../../engine/types'
import { rarr, rint } from '../../../algorithms/util'
import { stories } from './stories'

/*
 * The sequence containers: a vector that moves to a bigger block, the shift an
 * insert costs, a deque's blocks, a list's arrows, and the same four jobs
 * counted for all three.
 */

const num = (v: unknown, d: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, Math.trunc(typeof v === 'number' && Number.isFinite(v) ? v : d)))
const list = (inp: Inputs, d: number[], max: number) => (Array.isArray(inp.a) && inp.a.length ? (inp.a as number[]).slice(0, max) : d)
const items = (n: number) => `${n} item${n === 1 ? '' : 's'}`

/* ───────────── vector: a full block doubles ───────────── */

export const grow: Algorithm = {
  id: 'pl-cpp-seq-grow',
  title: 'A full vector moves house',
  blurb: 'One block, and some free room at its end. When the room is used up, everything moves to a block twice as big.',
  legend: { active: 'just added', done: 'moved', dim: 'given back next' },
  inputs: [{ name: 'n', label: 'How many push_backs', type: 'number', default: '5', min: 1, max: 9 }],
  random: () => ({ n: String(rint(3, 9)) }),
  code: {},
  run: (inp) => {
    const n = num(inp.n, 5, 1, 9)
    return trace((t) => {
      const block = (id: string, values: number[], cap: number) => t.array(id, values, { label: `block with room for ${cap}`, capacity: cap, index: false, dense: true })
      let id = 'a'
      let asked = false
      let cap = 1
      let moved = 0
      let A = block(id, [], cap)
      const M = t.meter('moved', 'Items moved so far', [{ label: 'pushes', value: n }])
      M.role = 'done'
      const v: number[] = []
      const vars = () => ({ size: v.length, capacity: cap })
      t.step('start', 'size counts items, capacity counts places.', vars())
      for (let i = 0; i < n; i++) {
        const x = (i + 1) * 10
        A.clear()
        if (v.length === cap) {
          if (cap > 1 && !asked) {
            asked = true
            t.ask({ q: `It is full. How many items move now?`, answer: String(v.length), wrong: ['1', String(v.length * 2)], why: 'Everything has to go to the new block before the new item can join.' })
          }
          for (let k = 0; k < cap; k++) A.role(k, 'dim')
          cap *= 2
          id = id === 'a' ? 'b' : 'a'
          const B = block(id, v, cap)
          t.last(M)
          v.forEach((_, k) => B.role(k, 'done'))
          moved += v.length
          M.add(v.length)
          t.step('push', `No room for ${x}. Get a block twice as big and move ${items(v.length)} over.`, { size: v.length, capacity: cap })
          t.drop(A)
          A = B
          A.clear()
        }
        v.push(x)
        A.push(x)
        A.role(v.length - 1, 'active')
        t.step('push', `${x} goes into the free place at the end. Nothing else is touched.`, vars())
      }
      A.clear()
      t.print(`${v.length} ${cap}`)
      t.step('after', `${n} push${n === 1 ? '' : 'es'}, and only ${moved} move${moved === 1 ? '' : 's'}. Doubling keeps the moves below 2 for each push.`, vars())
    }, { snug: true })
  },
}

/* ───────────── insert in the middle ───────────── */

export const shift: Algorithm = {
  id: 'pl-cpp-seq-shift',
  title: 'Making room in the middle',
  blurb: 'A vector has no gaps, so an insert pushes every later item one place along.',
  legend: { active: 'moving, or new', done: 'moved' },
  inputs: [
    { name: 'a', label: 'v', type: 'array', default: '10 20 30 40 50', maxLen: 6 },
    { name: 'k', label: 'Insert at', type: 'number', default: '1', min: 0, max: 6 },
  ],
  random: () => ({ a: rarr(rint(3, 6), 10, 99).join(' '), k: String(rint(0, 3)) }),
  code: {},
  run: (inp) => {
    const a = list(inp, [10, 20, 30, 40, 50], 6)
    const k = num(inp.k, 1, 0, a.length)
    return trace((t) => {
      const A = t.array('v', a, { label: 'v', capacity: a.length + 1 })
      const M = t.meter('m', 'Items moved', [{ label: 'all', value: a.length }])
      M.role = 'done'
      t.step('start', `Put 99 at position ${k}. ${k === a.length ? 'That is the end.' : 'The place is taken.'}`)
      t.ask({ q: 'How many items have to move?', answer: String(a.length - k), wrong: ['1', String(a.length)], why: 'Every item from this position to the end goes one place along.' })
      if (k < a.length) A.push(null)
      for (let i = a.length - 1; i >= k; i--) {
        A.move(i + 1, i)
        A.clear()
        for (let j = i + 2; j <= a.length; j++) A.role(j, 'done')
        A.role(i + 1, 'active')
        M.add()
        t.step('insert', i === a.length - 1 ? `Start at the back: ${a[i]} moves one place along.` : `Then ${a[i]}.`)
      }
      A.clear()
      A.set(k, 99)
      A.role(k, 'active')
      t.step('insert', a.length - k ? `Now position ${k} is free for 99.` : 'Nothing is in the way. 99 goes at the end.')
      A.clear()
      t.step('after', a.length - k ? `One insert, ${items(a.length - k)} moved. At the front it is always all of them.` : 'No moves at all. That is why push_back is the fast one.')
    }, { snug: true })
  },
}

/* ───────────── deque: blocks that grow both ways ───────────── */

export const blocks: Algorithm = {
  id: 'pl-cpp-seq-deque',
  title: 'A deque grows at both ends',
  blurb: 'Many small blocks instead of one big one. A new block can go before the first or after the last.',
  legend: { active: 'just added', found: 'read', dim: 'the block it is in' },
  inputs: [{ name: 'i', label: 'Then read d[i]', type: 'number', default: '4', min: 0, max: 6 }],
  random: () => ({ i: String(rint(0, 6)) }),
  code: {},
  run: (inp) => {
    const i = num(inp.i, 4, 0, 6)
    return trace((t) => {
      const D = t.grid('d', [[null, null, null, null], [10, 20, 30, null], [null, null, null, null]], { label: 'd, in blocks of 4', rowLabels: ['block 0', 'block 1', 'block 2'], colLabels: ['', '', '', ''] })
      const put = (r: number, c: number, v: number, note: string, at: string) => {
        D.clear()
        D.set(r, c, v)
        D.role(r, c, 'active')
        t.step(at, note)
      }
      t.step('start', 'Three items sit in one small block.')
      put(1, 3, 40, '40 goes at the back. The block is full now.', 'back')
      put(2, 0, 50, 'No room for 50, so a new block starts. Nobody moves.', 'back')
      t.ask({ q: 'No room before the 10. What does push_front do?', answer: 'A new block', wrong: ['Shifts all', 'Refuses'], why: 'Blocks can be added on both sides, so nobody has to move.' })
      put(0, 3, 5, 'At the front there is no room either. A new block, filled from its end.', 'front')
      put(0, 2, 1, '1 goes before it. Still nobody has moved.', 'front')
      D.clear()
      const slot = i + 2
      const r = Math.floor(slot / 4)
      const c = slot % 4
      for (let k = 0; k < 4; k++) if (D.rows[r][k] !== null) D.role(r, k, 'dim')
      t.step('read', `d[${i}]: first find the block. It is block ${r}.`)
      D.clear().role(r, c, 'found')
      t.print(String(D.rows[r][c]))
      t.step('read', `Then the place inside it: ${D.rows[r][c]}. Two steps, however long the deque is.`)
    }, { snug: true })
  },
}

/* ───────────── list: change two arrows ───────────── */

export const link: Algorithm = {
  id: 'pl-cpp-seq-list',
  title: 'A list changes arrows, not places',
  blurb: 'Every item has its own box, with an arrow to the next and one back.',
  legend: { active: 'here now', new: 'the new box' },
  inputs: [
    { name: 'a', label: 'l', type: 'array', default: '10 20 40', maxLen: 4 },
    { name: 'x', label: 'Insert', type: 'number', default: '30', min: 0, max: 99 },
  ],
  random: () => ({ a: [10, 20, 40].map((v) => v + rint(0, 9)).join(' '), x: String(rint(1, 99)) }),
  code: {},
  run: (inp) => {
    const a = list(inp, [10, 20, 40], 4)
    const x = num(inp.x, 30, 0, 99)
    return trace((t) => {
      const L = t.list('l', a, { label: 'l', showHead: false, doubly: true })
      const ids = L.ids()
      t.step('start', `${items(a.length)}, each in its own box.`)
      let at = 0
      L.ptr('it', ids[0])
      t.step('walk', 'There is no l[2]. Start at begin.')
      while (at < ids.length - 1) {
        at++
        L.clear().role(ids[at], 'active').ptr('it', ids[at])
        t.step('walk', `Follow the arrow to ${a[at]}.`)
      }
      t.ask({ q: `${x} goes in. How many items move in memory?`, answer: '0', wrong: ['1', String(a.length)], why: 'Only the arrows of the neighbours change.' })
      const n = L.add(x, at)
      if (at) L.link(ids[at - 1], n)
      L.link(n, ids[at])
      L.clear().role(n, 'new')
      t.step('insert', `A new box for ${x}. ${at ? 'Its two neighbours now point to it' : 'Its neighbour now points to it'}. Nobody else notices.`)
      L.clear()
      t.step('after', 'The insert was cheap. Walking to the place was not.')
    }, { snug: true })
  },
}

/* ───────────── The same jobs, counted ───────────── */

export const cost: Algorithm = {
  id: 'pl-cpp-seq-cost',
  title: 'The same four jobs, three containers',
  blurb: 'How many items each one touches: moved, or walked past.',
  legend: { done: 'cheap', window: 'grows with the container' },
  inputs: [{ name: 'n', label: 'Items', type: 'number', default: '1000', min: 10, max: 100000 }],
  random: () => ({ n: String([100, 1000, 5000, 20000][rint(0, 3)]) }),
  code: {},
  run: (inp) => {
    const n = num(inp.n, 1000, 10, 100000)
    const half = Math.floor(n / 2)
    const rows: { name: string; step: string; cells: [number, number, number]; note: string }[] = [
      { name: 'add at back', step: 'back', cells: [1, 1, 1], note: 'Adding at the back is cheap everywhere. The vector sometimes moves house, but rarely.' },
      { name: 'add at front', step: 'front', cells: [n + 1, 1, 1], note: `At the front the vector shifts all ${n} items.` },
      { name: 'read middle', step: 'read', cells: [1, 1, half + 1], note: `The list has to walk ${half} boxes to get there.` },
      { name: 'insert middle', step: 'insert', cells: [half + 1, half + 1, half + 1], note: 'In the middle nobody wins: two of them shift, and the list walks.' },
    ]
    return trace((t) => {
      const G = t.grid('g', rows.map(() => [null, null, null]), { label: `Items touched, with ${n} in the container`, rowLabels: rows.map((r) => r.name), colLabels: ['vector', 'deque', 'list'] })
      t.step('start', 'Four jobs. Count the items each container has to touch.')
      rows.forEach((r, i) => {
        if (r.step === 'front') t.ask({ q: 'Add at the front. Who touches every item?', answer: 'vector', wrong: ['deque', 'list'], why: 'The vector has no room before its first item, so everyone shifts.' })
        G.clear()
        r.cells.forEach((v, c) => {
          G.set(i, c, v)
          G.role(i, c, (v > 1 ? 'window' : 'done') as Role)
        })
        if (r.cells.every((v) => v > 1)) G.clear().role(i, 0, 'window').role(i, 1, 'window')
        t.step(r.step, r.note)
      })
      G.clear()
      t.step('after', 'The vector is good at what programs do most: add at the back, read anywhere. Start with it.')
    }, { snug: true })
  },
}

export const algorithms: Algorithm[] = [...stories, grow, shift, blocks, link, cost]
