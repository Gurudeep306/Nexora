import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'

/*
 * Doing several things at once: one worker that never waits, three waits that
 * overlap, two threads that lose a step, and why sums need processes.
 */

const num = (v: unknown, d: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, Math.trunc(typeof v === 'number' && Number.isFinite(v) ? v : d)))
const nums = (v: unknown, d: number[], n: number, lo: number, hi: number) => {
  const a = (Array.isArray(v) ? (v as number[]) : []).map((x) => num(x, 1, lo, hi)).slice(0, n)
  return a.length === n ? a : d
}

/* ───────────── The event loop ───────────── */

export const loop: Algorithm = {
  id: 'pl-py-asy-loop',
  title: 'One worker who never stands still',
  blurb: 'At await a task steps aside. The loop gives the turn to another one that can go on.',
  legend: { active: 'has the turn', dim: 'waits', done: 'finished' },
  inputs: [
    { name: 'a', label: 'Tea takes', type: 'number', default: '3', min: 1, max: 5 },
    { name: 'b', label: 'Toast takes', type: 'number', default: '1', min: 1, max: 5 },
  ],
  random: () => ({ a: String(rint(3, 5)), b: String(rint(1, 2)) }),
  code: {},
  run: (inp) => {
    const a = num(inp.a, 3, 1, 5)
    let b = num(inp.b, 1, 1, 5)
    if (a === b) b = a === 1 ? 2 : a - 1
    const n = ['tea', 'toast']
    const d = [a, b]
    const first = a < b ? 0 : 1
    const second = 1 - first
    return trace((t) => {
      const G = t.grid('g', [['ready', '–'], ['ready', '–']], { rowLabels: n, colLabels: ['state', 'until'], label: 'the tasks' })
      t.step('start', 'Two tasks, and one worker, the event loop. Only one can run at a time.')
      n.forEach((x, i) => {
        G.clear()
        if (i) G.role(0, 0, 'dim')
        G.set(i, 0, 'running')
        G.role(i, 0, 'active')
        t.print(`${x} on`)
        t.step('on', `${x} has the turn. It runs until its await.`)
        G.set(i, 0, 'waits')
        G.set(i, 1, `${d[i]} s`)
        G.clear()
        for (let k = 0; k <= i; k++) G.role(k, 0, 'dim')
        t.step('wait', i ? `${x} waits ${d[i]} s, too. Both wait at the same time.` : `At await, ${x} says: wake me in ${d[i]} s. The turn is free again.`)
      })
      t.ask({ q: 'Which one is finished first?', answer: n[first], wrong: [n[second]], why: `Its wait is over after ${d[first]} s. The order of the start does not matter.` })
      G.clear()
      G.role(second, 0, 'dim')
      G.set(first, 0, 'running')
      G.role(first, 0, 'active')
      t.print(`${n[first]} ready`)
      t.step('done', `After ${d[first]} s, ${n[first]} goes on behind its await, and is ready.`)
      G.set(first, 0, 'done')
      G.clear()
      G.role(first, 0, 'done')
      G.set(second, 0, 'running')
      G.role(second, 0, 'active')
      t.print(`${n[second]} ready`)
      t.step('done', `After ${d[second]} s, ${n[second]} is ready as well.`)
      G.set(second, 0, 'done')
      G.clear()
      G.role(0, 0, 'done')
      G.role(1, 0, 'done')
      t.step('after', `${Math.max(a, b)} s for both, not ${a + b}. Nobody hurried. The waits have overlapped.`)
    })
  },
}

/* ───────────── One after the other, or together ───────────── */

export const gather: Algorithm = {
  id: 'pl-py-asy-gather',
  title: 'The sum, or the longest?',
  blurb: 'One await after the other adds up. gather lets the waits run side by side.',
  legend: { active: 'this second', done: 'waited', dim: 'not started' },
  inputs: [{ name: 'd', label: 'Three waits, in seconds', type: 'array', default: '2 1 3', maxLen: 3 }],
  random: () => ({ d: [[1, 3, 2], [2, 2, 1], [1, 1, 3], [3, 1, 1], [2, 1, 2]][rint(0, 4)].join(' ') }),
  code: {},
  run: (inp) => {
    const d = nums(inp.d, [2, 1, 3], 3, 1, 3)
    const sum = d[0] + d[1] + d[2]
    const max = Math.max(...d)
    return trace((t) => {
      const W = Math.max(sum, max)
      const G = t.grid('g', d.map(() => Array.from({ length: W }, () => '')), { rowLabels: ['A', 'B', 'C'], colLabels: Array.from({ length: W }, (_, i) => String(i + 1)), label: 'seconds' })
      t.step('start', `Three downloads. They wait for ${d.join(', ')} seconds.`)
      let at = 0
      d.forEach((x, i) => {
        G.clear()
        for (let c = at; c < at + x; c++) {
          G.set(i, c, 'wait')
          G.role(i, c, 'done')
        }
        at += x
        t.step('one', i ? `${'ABC'[i]} starts only now, and waits until second ${at}.` : `A first. Everybody else waits for it.`)
      })
      t.print(`${sum} s`)
      t.ask({ q: 'And now all three with gather. How long does it take?', answer: `${max} s`, wrong: [...new Set([sum, d[0] === max ? sum - 1 : d[0]])].filter((x) => x !== max).map((x) => `${x} s`), why: 'All of them wait at the same time. The longest one decides.' })
      G.clear()
      d.forEach((x, i) => {
        for (let c = 0; c < W; c++) {
          G.set(i, c, c < x ? 'wait' : '')
          if (c < x) G.role(i, c, 'done')
        }
      })
      t.print(`${max} s`)
      t.step('all', `gather starts all three at once. After ${max} s everything is there.`)
      t.step('after', `${sum} s became ${max} s. With a hundred downloads the difference is much larger.`)
    })
  },
}

/* ───────────── Two threads, one number ───────────── */

export const race: Algorithm = {
  id: 'pl-py-asy-race',
  title: 'Two add one, and one is lost',
  blurb: 'n += 1 is three steps: read, add, write. The other thread may come in between.',
  legend: { active: 'runs now', dim: 'paused', write: 'written' },
  inputs: [
    { name: 'n', label: 'n is', type: 'number', default: '5', min: 0, max: 99 },
    { name: 'l', label: 'With a lock', type: 'text', default: 'no', hint: 'yes or no' },
  ],
  random: () => ({ n: String(rint(0, 50)), l: ['yes', 'no'][rint(0, 1)] }),
  code: {},
  run: (inp) => {
    const n = num(inp.n, 5, 0, 99)
    const lock = /^\s*y/i.test(String(inp.l ?? ''))
    return trace((t) => {
      const G = t.grid('g', [['', ''], ['', '']], { rowLabels: ['thread 1', 'thread 2'], colLabels: ['has read', 'does'] })
      const N = t.array('n', [n], { label: 'n', index: false })
      const act = (r: number, read: string | null, does: string, other?: string) => {
        G.clear()
        N.clear()
        if (read !== null) G.set(r, 0, read)
        G.set(r, 1, does)
        if (other !== undefined) {
          G.set(1 - r, 1, other)
          G.role(1 - r, 1, 'dim')
        }
        G.role(r, 1, 'active')
      }
      t.step('start', `n is ${n}. Two threads each want to add 1.${lock ? ' There is a lock.' : ''}`)
      act(0, String(n), 'reads')
      t.step('read', `Thread 1 ${lock ? 'takes the lock and ' : ''}reads n: ${n}.`)
      if (lock) {
        act(1, null, 'wants the lock', 'paused')
        t.step('blocked', 'Now the computer switches to thread 2. The lock is taken, so it has to wait.')
        t.ask({ q: 'What will n be at the end?', answer: String(n + 2), wrong: [String(n + 1)], why: 'Thread 2 can read only when thread 1 has written.' })
        act(0, null, 'writes', 'waits')
        N.set(0, n + 1)
        N.clear()
        t.step('write', `Thread 1 writes ${n + 1}, and gives the lock back.`)
        act(1, String(n + 1), 'reads', 'done')
        t.step('read', `Only now thread 2 gets it, and reads ${n + 1}.`)
        act(1, null, 'writes', 'done')
        N.set(0, n + 2)
        N.clear()
        t.step('write', `It writes ${n + 2}.`)
      } else {
        act(1, String(n), 'reads', 'paused')
        t.step('read', `The computer switches just now! Thread 2 reads n as well: still ${n}.`)
        act(1, null, 'writes', 'paused')
        N.set(0, n + 1)
        N.clear()
        t.step('write', `Thread 2 adds 1 and writes ${n + 1}.`)
        t.ask({ q: `Thread 1 goes on. It has read ${n}. What does it write?`, answer: String(n + 1), wrong: [String(n + 2)], why: 'It does not look at n again. It works with what it has read.' })
        act(0, null, 'writes', 'done')
        t.step('write', `Thread 1 goes on with its old ${n}, and also writes ${n + 1}.`)
      }
      G.clear()
      N.clear()
      t.print(String(lock ? n + 2 : n + 1))
      t.step('after', lock ? 'Both steps have counted. With a lock, nobody comes in between.' : `Added twice, and only one arrived. It happens seldom, so it is hard to find.`)
    })
  },
}

/* ───────────── The GIL ───────────── */

export const gil: Algorithm = {
  id: 'pl-py-asy-gil',
  title: 'Two threads, one key',
  blurb: 'To run Python code, a thread needs the one key, the GIL. While waiting, it gives the key away.',
  legend: { active: 'has the key', dim: 'without the key', done: 'waits outside, needs none' },
  inputs: [{ name: 'w', label: 'The work', type: 'text', default: 'sums', hint: 'sums or waiting' }],
  random: () => ({ w: ['sums', 'waiting'][rint(0, 1)] }),
  code: {},
  run: (inp) => {
    const io = /^\s*w/i.test(String(inp.w ?? ''))
    return trace((t) => {
      const W = 4
      const G = t.grid('g', [Array(W).fill(''), Array(W).fill('')] as string[][], { rowLabels: ['thread 1', 'thread 2'], colLabels: ['1', '2', '3', '4'], label: 'seconds' })
      t.step('start', io ? 'Two threads, each waiting 2 s for the network.' : 'Two threads. Each has 2 seconds of sums to do.')
      if (io) {
        t.ask({ q: 'How long do both take together?', answer: '2 s', wrong: ['4 s'], why: 'Whoever waits gives the key away. So both wait at the same time.' })
        for (let c = 0; c < 2; c++) {
          G.clear()
          G.set(0, c, 'wait')
          G.set(1, c, 'wait')
          G.role(0, c, 'done')
          G.role(1, c, 'done')
          t.step('io', c ? 'After 2 s both have their answer.' : 'Both have sent their question and given the key away. They wait side by side.')
        }
        G.clear()
        t.print('2 s')
        t.step('after', 'For waiting, threads help. So does async.')
      } else {
        t.ask({ q: 'The computer has 8 cores. How long do both take?', answer: '4 s', wrong: ['2 s'], why: 'Only the thread with the key runs Python code. They take turns.' })
        for (let c = 0; c < W; c++) {
          G.clear()
          G.set(c % 2, c, 'sums')
          G.set(1 - (c % 2), c, '–')
          G.role(c % 2, c, 'active')
          G.role(1 - (c % 2), c, 'dim')
          t.step('cpu', c ? `The key changes hands. Now thread ${(c % 2) + 1} does its sums.` : 'Thread 1 has the key. Thread 2 stands still, though cores are free.')
        }
        G.clear()
        t.print('4 s')
        t.step('after', 'No gain at all. Two processes have a key each, and need 2 s.')
      }
    })
  },
}

export const algorithms: Algorithm[] = [loop, gather, race, gil]
