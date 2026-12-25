import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { stories } from './stories'

/*
 * Threads: two at the same time, a click that gets lost, a lock that lets in
 * one at a time, and two locks taken in the wrong order. The reader decides
 * who runs next.
 */

const num = (v: unknown, d: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, Math.trunc(typeof v === 'number' && Number.isFinite(v) ? v : d)))
/** Whose turn it is: the reader's letters first, then each thread until both are through. */
const turns = (v: unknown) => [...String(v ?? '').toUpperCase()].filter((c) => c === 'A' || c === 'B').map((c) => (c === 'A' ? 0 : 1))
const NAME = ['A', 'B']
const mix = (n: number) => Array.from({ length: n }, () => NAME[rint(0, 1)]).join('')

/* ───────────── Start and join ───────────── */

export const start: Algorithm = {
  id: 'pl-cpp-thr-start',
  title: 'Two at the same time',
  blurb: 'Time goes from left to right. Each row is one thread.',
  legend: { compare: 'both at once', active: 'now', dim: 'only waiting' },
  inputs: [
    { name: 'a', label: 'Work for t', type: 'number', default: '2', min: 1, max: 4 },
    { name: 'b', label: 'Work for main', type: 'number', default: '1', min: 1, max: 4 },
  ],
  random: () => ({ a: String(rint(1, 4)), b: String(rint(1, 4)) }),
  code: {},
  run: (inp) => {
    const a = num(inp.a, 2, 1, 4)
    const b = num(inp.b, 1, 1, 4)
    const end = Math.max(a, b)
    return trace((t) => {
      const cols = end + 2
      const G = t.grid('g', [0, 1].map(() => Array.from({ length: cols }, () => '')), { rowLabels: ['main', 't'], colLabels: Array.from({ length: cols }, (_, i) => String(i + 1)) })
      G.set(0, 0, 'make')
      G.role(0, 0, 'active')
      t.step('start', 'main makes a thread. From now on there are two.')
      for (let k = 1; k <= end; k++) {
        G.clear()
        if (k <= a) G.set(1, k, 'work')
        G.set(0, k, k <= b ? 'work' : 'wait')
        if (k === b + 1) t.ask({ q: 'main reaches join, and t still works.', answer: 'main waits', wrong: ['t is stopped', 'both go on'], why: 'join means: wait here until t is finished.' })
        if (k <= a && k <= b) {
          G.role(0, k, 'compare').role(1, k, 'compare')
          t.step('both', 'Both work in the same moment, each on its own part.')
        } else if (k <= a) {
          G.role(1, k, 'active').role(0, k, 'dim')
          t.step('wait', 'main stands at join and waits for t.')
        } else {
          G.role(0, k, 'active')
          t.step('main', 't is finished. main still has work to do.')
        }
      }
      if (b >= a) t.ask({ q: 'main reaches join, and t is finished.', answer: 'main goes on', wrong: ['main waits', 't starts again'], why: 'There is nothing left to wait for.' })
      G.clear().set(0, end + 1, 'on')
      G.role(0, end + 1, 'active')
      t.step('after', `Joined. ${a + b} pieces of work took the time of ${end}.`)
    }, { snug: true })
  },
}

/* ───────────── A lost click ───────────── */

export const race: Algorithm = {
  id: 'pl-cpp-thr-race',
  title: 'n++ is three steps',
  blurb: 'Two threads add 1 to the same n. You decide who runs next.',
  legend: { active: 'now', write: 'written' },
  inputs: [{ name: 's', label: 'Who runs', type: 'string', default: 'ABABAB', hint: 'A or B for each step, like AAABBB' }],
  random: () => ({ s: mix(6) }),
  code: {},
  run: (inp) => {
    const at = [0, 0]
    const r = [0, 0]
    let n = 0
    const order: number[] = []
    for (const w of [...turns(inp.s), 0, 0, 0, 1, 1, 1]) if (order.filter((x) => x === w).length < 3) order.push(w)
    return trace((t) => {
      const N = t.array('n', [0], { label: 'n, shared by both', index: false })
      const G = t.grid('g', [['', '', ''], ['', '', '']], { rowLabels: ['A', 'B'], colLabels: ['read', 'add', 'write'] })
      t.step('start', 'Two threads, one n++ each. Each step is one small move of the machine.')
      order.forEach((w, i) => {
        const me = NAME[w]
        G.clear()
        N.clear()
        if (at[w] === 0) {
          r[w] = n
          G.set(w, 0, n)
          G.role(w, 0, 'active')
          t.step('read', `${me} reads n: ${n}.`)
        } else if (at[w] === 1) {
          r[w]++
          G.set(w, 1, r[w])
          G.role(w, 1, 'active')
          t.step('add', `${me} adds 1, on its own: ${r[w]}. n does not know about it yet.`)
        } else {
          if (i === order.length - 1) t.ask({ q: `${me} writes last. What is n then?`, answer: String(r[w]), wrong: ['0', '1', '2'].filter((x) => x !== String(r[w])), why: `${me} writes what it worked out, ${r[w]}, whatever n is now.` })
          n = r[w]
          G.set(w, 2, n)
          N.set(0, n)
          N.role(0, 'write')
          t.step('write', `${me} writes ${n} into n.`)
        }
        at[w]++
      })
      G.clear()
      N.clear()
      t.step('after', n === 2 ? 'Two clicks, and n is 2. This time it went well. Try ABABAB.' : 'Two clicks, and n is 1. One is lost, and nobody gets an error.')
    }, { snug: true })
  },
}

/* ───────────── One at a time ───────────── */

export const lock: Algorithm = {
  id: 'pl-cpp-thr-lock',
  title: 'Only one has the key',
  blurb: 'The same two threads, now with a lock around the work. You decide who runs next.',
  legend: { active: 'now', write: 'written', removed: 'has to wait' },
  inputs: [{ name: 's', label: 'Who runs', type: 'string', default: 'ABAB', hint: 'A or B for each step' }],
  random: () => ({ s: mix(4) }),
  code: {},
  run: (inp) => {
    const at = [0, 0]
    let n = 0
    let owner = -1
    let tries = 0
    const queue = [...turns(inp.s).slice(0, 6), 0, 0, 0, 1, 1, 1, 0, 0, 0]
    return trace((t) => {
      const M = t.array('m', ['free', 0], { label: 'the mutex, and n', index: false })
      const G = t.grid('g', [['', '', ''], ['', '', '']], { rowLabels: ['A', 'B'], colLabels: ['lock', 'n++', 'unlock'] })
      t.step('start', 'The mutex is free. Whoever wants to touch n has to lock it first.')
      const waited = [false, false]
      queue.forEach((w) => {
        if (at[w] > 2) return
        const me = NAME[w]
        const other = NAME[1 - w]
        G.clear()
        M.clear()
        if (at[w] === 0) {
          const free = owner < 0
          // Waiting once is enough to see it.
          if (!free && waited[w]) return
          if (tries++ === 1) t.ask({ q: `${other} was here first. ${me} wants the lock now.`, answer: free ? 'It gets it' : 'It waits', wrong: [free ? 'It waits' : 'It gets it', 'An error'], why: free ? `${other} has given it back already.` : 'A mutex has one owner at a time.' })
          if (!free) {
            waited[w] = true
            G.set(w, 0, 'waits')
            G.role(w, 0, 'removed')
            t.step('wait', `${other} has the lock, so ${me} stops here. It sleeps, and costs nothing.`)
            return
          }
          owner = w
          M.set(0, me)
          G.set(w, 0, 'has it')
          G.role(w, 0, 'active')
          t.step('lock', `${me} locks the mutex.`)
        } else if (at[w] === 1) {
          n++
          M.set(1, n)
          M.role(1, 'write')
          G.set(w, 1, n)
          t.step('work', `${me} adds 1: all three small steps, and nobody can come between.`)
        } else {
          owner = -1
          M.set(0, 'free')
          G.set(w, 2, 'done')
          G.role(w, 2, 'active')
          t.step('unlock', `The brace ends the lock of ${me}. The mutex is free again.`)
        }
        at[w]++
      })
      G.clear()
      M.clear()
      t.step('after', 'n is 2, in whatever order you let them run.')
    }, { snug: true })
  },
}

/* ───────────── Two locks ───────────── */

export const dead: Algorithm = {
  id: 'pl-cpp-thr-dead',
  title: 'Each waits for the other',
  blurb: 'To write, a thread needs the pen and the ink. A takes the pen first.',
  legend: { active: 'takes it', removed: 'has to wait', done: 'has it' },
  inputs: [{ name: 's', label: 'B takes', type: 'string', default: 'ink, then pen', hint: 'or: pen, then ink' }],
  random: () => ({ s: ['ink, then pen', 'pen, then ink'][rint(0, 1)] }),
  code: {},
  run: (inp) => {
    const penFirst = String(inp.s ?? '').trim().toLowerCase().startsWith('p')
    return trace((t) => {
      const G = t.grid('g', [['', ''], ['', '']], { rowLabels: ['A', 'B'], colLabels: ['pen', 'ink'] })
      t.step('start', 'Two things, two locks. Each thread needs both.')
      G.set(0, 0, 'has it')
      G.role(0, 0, 'active')
      t.step('a1', 'A locks the pen.')
      G.clear()
      if (penFirst) {
        G.set(1, 0, 'waits')
        G.role(1, 0, 'removed')
        t.step('b1', 'B wants the pen first, too. A has it, so B waits, with empty hands.')
        t.ask({ q: 'A wants the ink now. What happens?', answer: 'A gets it', wrong: ['Both wait', 'B gets it'], why: 'B holds nothing yet, so the ink is free.' })
        G.clear().set(0, 1, 'has it')
        G.role(0, 1, 'active')
        t.step('a2', 'The ink is free. A has both, and writes.')
        G.clear().set(0, 0, 'done')
        G.set(0, 1, 'done')
        G.set(1, 0, 'has it')
        G.set(1, 1, 'has it')
        t.step('b2', 'A gives both back. Now B gets the pen, and then the ink.')
        t.step('after', 'The same order for everyone, and nobody is stuck.')
      } else {
        G.set(1, 1, 'has it')
        G.role(1, 1, 'active')
        t.step('b1', 'B locks the ink.')
        t.ask({ q: 'A wants the ink now, B the pen. What happens?', answer: 'Both wait', wrong: ['A gets it', 'B gets it'], why: 'Each has what the other needs, and nobody lets go.' })
        G.clear().set(0, 1, 'waits')
        G.role(0, 1, 'removed')
        t.step('a2', 'B has the ink. A waits, and keeps the pen.')
        G.clear().set(1, 0, 'waits')
        G.role(1, 0, 'removed')
        t.step('b2', 'A has the pen. B waits, and keeps the ink.')
        G.clear()
        t.step('after', 'A deadlock: they wait for ever. Now let B take the pen first.')
      }
    }, { snug: true })
  },
}

export const algorithms: Algorithm[] = [...stories, start, race, lock, dead]
