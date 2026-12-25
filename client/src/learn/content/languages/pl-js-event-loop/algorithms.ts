import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { typed, whole } from '../own'
import { stories } from './stories'

/*
 * The event loop: one thread, a queue for timers and one for promises, what a
 * long loop does to both, and jobs that wait outside, side by side.
 */

/* ───────────── After all this ───────────── */

export const later: Algorithm = {
  id: 'pl-js-loop-later',
  title: 'Even 0 milliseconds is later',
  blurb: 'A timer hands its function over. It runs when the thread has nothing else to do.',
  legend: { active: 'now' },
  inputs: [{ name: 'ms', label: 'Milliseconds', type: 'number', default: '0', min: 0, max: 50 }],
  random: () => ({ ms: String(rint(0, 5) * 10) }),
  code: {},
  run: (inp) => {
    const ms = whole(inp.ms, 0, 50)
    return trace((t) => {
      const G = t.grid('g', [['program', ''], ['', ''], ['', '']], { rowLabels: ['thread', 'clock', 'queue'], dense: true })
      const at = (r: number, v: string) => {
        G.clear()
        G.set(r, 0, v)
        if (v) G.role(r, 0, 'active')
      }
      G.role(0, 0, 'active')
      t.print('A')
      t.step('a', 'JavaScript has one thread. It does one thing at a time, and now it runs your program.')
      at(1, 'print B')
      G.set(1, 1, `${ms} ms`)
      t.step('timer', 'setTimeout calls nothing. It hands the function to a clock and goes on at once.')
      t.ask({ q: `${ms} ms: what is printed next?`, answer: 'C', wrong: ['B'], why: 'The program is still running, and nothing interrupts it.' })
      at(0, 'program')
      t.print('C')
      t.step('c', 'The program goes on to its last line.')
      G.set(1, 0, '')
      G.set(1, 1, '')
      G.set(0, 0, '')
      at(2, 'print B')
      t.step('timer', 'The time is up, and the function stands in the queue. Now the program has ended, too.')
      G.set(2, 0, '')
      at(0, 'print B')
      t.print('B')
      t.step('b', 'The thread is free. The event loop takes the first one from the queue and runs it.')
    })
  },
}

/* ───────────── Two queues ───────────── */

export const queues: Algorithm = {
  id: 'pl-js-loop-queues',
  title: 'Two queues, and one goes first',
  blurb: 'S runs at once, P waits like a promise, T waits like a timer.',
  legend: { active: 'now', compare: 'read now' },
  inputs: [{ name: 'o', label: 'Lines', type: 'string', default: 'TPSP', hint: '2 to 5 letters: S, P or T' }],
  random: () => ({ o: ['TPS', 'PTSP', 'TTPS', 'SPT', 'TPTP'][rint(0, 4)] }),
  code: {},
  run: (inp) => {
    const o = typed(inp.o, /^[SPT]{2,5}$/, 'Type 2 to 5 of the letters S, P and T.')
    const names = [...o].map((k, i) => `${k}${i + 1}`)
    const of = (k: string) => names.filter((x) => x[0] === k)
    const order = [...of('S'), ...of('P'), ...of('T')]
    return trace((t) => {
      const n = names.length
      const G = t.grid('g', [names, names.map(() => ''), names.map(() => '')], { rowLabels: ['lines', 'promises', 'timers'], dense: true })
      const wait: Record<string, string[]> = { P: [], T: [] }
      const show = () => [...Array(n)].forEach((_, i) => (G.set(1, i, wait.P[i] ?? ''), G.set(2, i, wait.T[i] ?? '')))
      const last = order[order.length - 1]
      t.step('start', `${n} lines. S prints at once. P and T print later.`)
      t.ask({ q: 'Which one is printed last?', answer: last, wrong: [...new Set([names[n - 1], order[0], ...names])].filter((x) => x !== last).slice(0, 2), why: 'First the program, then all promises, then the timers.' })
      names.forEach((x, i) => {
        G.clear()
        if (x[0] === 'S') {
          G.role(0, i, 'active')
          t.print(x)
          t.step('line', `${x} runs at once.`)
        } else {
          wait[x[0]].push(x)
          show()
          G.role(0, i, 'compare')
          G.role(x[0] === 'P' ? 1 : 2, wait[x[0]].length - 1, 'active')
          t.step('line', `${x} waits in the queue of the ${x[0] === 'P' ? 'promises' : 'timers'}.`)
        }
      })
      for (const k of ['P', 'T'])
        while (wait[k].length) {
          const x = wait[k].shift()!
          G.clear()
          show()
          G.role(0, names.indexOf(x), 'active')
          t.print(x)
          t.step('out', k === 'P' ? `The program has ended. The promises come first: ${x}.` : `No promise is waiting. Now one timer: ${x}.`)
        }
    })
  },
}

/* ───────────── The thread is busy ───────────── */

export const busy: Algorithm = {
  id: 'pl-js-loop-busy',
  title: 'Who keeps the thread busy?',
  blurb: 'A timer says when a function may run at the earliest, not when it will.',
  legend: { active: 'now' },
  inputs: [{ name: 'n', label: 'Loop, in ms', type: 'number', default: '50', min: 10, max: 50 }],
  random: () => ({ n: String(rint(1, 5) * 10) }),
  code: {},
  run: (inp) => {
    const n = whole(inp.n, 10, 50)
    if (n % 10) throw new Error('Type 10, 20, 30, 40 or 50.')
    const runs = Math.max(20, n)
    return trace((t) => {
      const cols = [0, 10, 20, 30, 40, 50]
      const G = t.grid('g', [cols.map(() => ''), cols.map(() => '')], { rowLabels: ['thread', 'timer'], colLabels: cols.map(String), dense: true })
      G.set(1, 2, 'T')
      G.role(1, 2, 'active')
      t.step('timer', 'T is a timer for 20 ms. Each box is 10 ms of time.')
      G.clear()
      t.ask({ q: `Now a loop runs for ${n} ms. When does the timer run?`, answer: `After ${runs} ms`, wrong: [n > 20 ? 'After 20 ms' : `After ${n === 20 ? 40 : n} ms`, 'Never'], why: n > 20 ? 'The thread is busy, and nobody can interrupt the loop.' : 'The loop has ended by then, so the thread is free.' })
      cols.forEach((c, i) => {
        if (c < n) G.set(0, i, '··')
      })
      G.role(0, n / 10 - 1, 'active')
      t.step('busy', n > 20 ? 'The loop does not let go. At 20 ms the function is ready, but it has to wait.' : 'The loop is short. When it ends, the timer is not late.')
      G.clear()
      t.print('loop done')
      t.step('done', 'The loop has ended, and with it the program. The thread is free.')
      if (runs !== 20) G.set(1, 2, '')
      G.set(0, runs / 10, 'T')
      G.role(0, runs / 10, 'active')
      t.print('timer')
      t.step('run', n > 20 ? `Only now, ${n - 20} ms late. In a browser, no click would have worked all this time.` : 'Right on time.')
    })
  },
}

/* ───────────── Waiting side by side ───────────── */

export const side: Algorithm = {
  id: 'pl-js-loop-side',
  title: 'Many can wait at the same time',
  blurb: 'The waiting happens outside the thread. Only the functions need it, for a moment.',
  legend: { active: 'now' },
  inputs: [
    { name: 'a', label: 'a, in ms', type: 'number', default: '50', min: 10, max: 50 },
    { name: 'b', label: 'b, in ms', type: 'number', default: '30', min: 10, max: 50 },
  ],
  random: () => ({ a: String(rint(1, 5) * 10), b: String(rint(1, 5) * 10) }),
  code: {},
  run: (inp) => {
    const a = whole(inp.a, 10, 50)
    const b = whole(inp.b, 10, 50)
    if (a % 10 || b % 10) throw new Error('Type 10, 20, 30, 40 or 50.')
    const end = Math.max(a, b)
    return trace((t) => {
      const cols = [0, 10, 20, 30, 40, 50]
      const G = t.grid('g', [cols.map(() => ''), cols.map(() => ''), cols.map(() => '')], { rowLabels: ['a', 'b', 'thread'], colLabels: cols.map(String), dense: true })
      const fill = (r: number, ms: number) => cols.forEach((c, i) => c < ms && G.set(r, i, '··'))
      fill(0, a)
      G.set(2, 0, 'go')
      t.step('a', `a waits ${a} ms. The clock outside does the waiting, not the thread.`)
      fill(1, b)
      t.step('b', `b waits ${b} ms, and begins at the same moment.`)
      t.ask({ q: 'After how many ms is all done?', answer: String(end), wrong: [...new Set([a + b, Math.min(a, b), end + 10])].filter((x) => x !== end).slice(0, 2).map(String), why: 'Both wait at the same time, so the longer one decides.' })
      G.role(2, 0, 'active')
      t.print('go')
      t.step('go', 'The thread was busy for a moment only. It is free already.')
      const first = b < a ? 'b' : 'a'
      const done = (who: string, ms: number, both = false) => {
        G.clear()
        G.set(2, ms / 10, both ? 'a,b' : who)
        G.role(2, ms / 10, 'active')
      }
      if (a === b) {
        done('a', a, true)
        t.print('a')
        t.print('b')
        t.step('run', 'Both are ready together. a was set first, so it runs first.')
      } else {
        const [x, y] = first === 'a' ? [a, b] : [b, a]
        done(first, x)
        t.print(first)
        t.step('run', `${x} ms: ${first} is ready, and its function runs.`)
        const second = first === 'a' ? 'b' : 'a'
        done(second, y)
        t.print(second)
        t.step('run', `${y} ms: ${second} runs. All done after ${end} ms, not after ${a + b}.`)
      }
    })
  },
}

export const algorithms: Algorithm[] = [...stories, later, queues, busy, side]
