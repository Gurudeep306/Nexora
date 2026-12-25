import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { typed, whole, wholes } from '../own'
import { stories } from './stories'

/*
 * Goroutines: a start and a wait, two processors with a queue, two that add
 * to one number, and results that each go into their own place.
 */

const pick = <T,>(xs: T[]): T => xs[rint(0, xs.length - 1)]

/* ───────────── Start, and wait ───────────── */

export const start: Algorithm = {
  id: 'pl-go-gr-start',
  title: 'main goes on at once',
  blurb: 'go starts a function and does not wait for it. The WaitGroup counts who is still at work.',
  legend: { active: 'at work', done: 'finished', dim: 'waits' },
  inputs: [{ name: 'n', label: 'Workers', type: 'number', default: '3', min: 1, max: 4 }],
  random: () => ({ n: String(rint(1, 4)) }),
  code: {},
  run: (inp) => {
    const n = whole(inp.n, 1, 4)
    return trace((t) => {
      const G = t.array('g', Array(n).fill('–') as string[], { label: 'workers' })
      const M = t.grid('m', [['starts', 0]], { rowLabels: [''], colLabels: ['main', 'wg'] })
      t.step('start', 'Only main is running. The counter wg stands at 0.')
      for (let i = 0; i < n; i++) {
        M.set(0, 1, i + 1)
        G.clear().set(i, 'works')
        G.role(i, 'active')
        t.step('go', i ? `Worker ${i} starts. wg is ${i + 1}.` : 'wg counts up, and worker 0 starts. main does not wait: it goes on with the loop.')
      }
      M.set(0, 0, 'waits')
      G.clear()
      t.step('wait', `main has no more to do. Wait stops it here, as long as wg is not 0.`)
      t.ask({ q: 'What would happen without wg.Wait()?', answer: 'the program ends too early', wrong: ['Go waits by itself', 'the workers finish alone'], why: 'When main ends, everything ends, whoever is still at work.' })
      const last = n - 1
      for (let i = last; i >= 0; i--) {
        G.clear().set(i, 'done')
        G.role(i, 'active')
        M.set(0, 1, i)
        t.print(String(i))
        t.step('done', i === last && n > 1 ? `Worker ${i} is the first to finish, though it started last. wg is ${i}.` : `Worker ${i} is done. wg is ${i}.`)
      }
      G.clear()
      M.set(0, 0, 'goes on')
      t.print('all done')
      t.step('after', 'wg is 0, so main goes on. In which order the workers finish, nobody promises.')
    }, { snug: true })
  },
}

/* ───────────── Few processors, many goroutines ───────────── */

export const scheduler: Algorithm = {
  id: 'pl-go-gr-scheduler',
  title: 'Who runs, who waits in line',
  blurb: 'Go shares many goroutines between a few processors. Whoever waits for something makes room.',
  legend: { dim: 'waits for the server' },
  inputs: [{ name: 'n', label: 'Goroutines', type: 'number', default: '5', min: 3, max: 6 }],
  random: () => ({ n: String(rint(3, 6)) }),
  code: {},
  run: (inp) => {
    const n = whole(inp.n, 3, 6)
    return trace((t) => {
      const Q = t.array('q', Array.from({ length: n }, (_, i) => `G${i + 1}`), { label: 'ready, in line', index: false, capacity: n })
      const P = t.array('p', ['–', '–'], { label: '2 processors', index: false })
      const W = t.array('w', [], { label: 'asleep', index: false, capacity: 1 })
      const take = (p: number) => {
        const g = String(Q.get(0))
        Q.remove(0)
        P.set(p, g)
        return g
      }
      t.step('start', `${n} goroutines are ready, but there are only 2 processors.`)
      take(0)
      take(1)
      t.step('run', 'G1 and G2 run at the same time. The others stand in line.')
      P.set(0, '–')
      W.push('G1')
      W.role(0, 'dim')
      t.step('block', 'G1 asks a server for something. The answer takes long, so Go puts G1 to sleep.')
      t.ask({ q: 'What does the first processor do meanwhile?', answer: 'it runs G3', wrong: ['it waits with G1', 'it helps with G2'], why: 'It never waits. It takes the next one in line.' })
      take(0)
      t.step('next', 'It takes G3. No time is lost.')
      W.remove(0)
      Q.push('G1')
      t.step('ready', 'The answer for G1 is there. G1 goes to the end of the line.')
      let two = 1
      while (Q.values().length) {
        const was = P.get(two)
        const g = take(two)
        t.step('next', `${was} is finished. ${g} takes its place.`)
        two = 1 - two
      }
      P.set(0, '–')
      P.set(1, '–')
      t.step('after', `All ${n} are done, with 2 processors. With 10,000 it works the same way.`)
    }, { snug: true })
  },
}

/* ───────────── Two of them, one number ───────────── */

export const race: Algorithm = {
  id: 'pl-go-gr-race',
  title: 'Three steps in n++',
  blurb: 'A and B both do n++. That is read, add, write. You decide in which order their steps happen.',
  legend: { active: 'this step', write: 'n is written' },
  inputs: [{ name: 's', label: 'Order of the steps', type: 'string', default: 'ABABAB', hint: 'three A and three B, like AAABBB' }],
  random: () => ({ s: pick(['ABABAB', 'AAABBB', 'AABBAB', 'BBBAAA', 'ABBABA']) }),
  code: {},
  run: (inp) => {
    const s = typed(inp.s, /^[ab]{6}$/i, 'Type three A and three B, like ABABAB.').toUpperCase()
    if ([...s].filter((c) => c === 'A').length !== 3) throw new Error('Type exactly three A and three B.')
    return trace((t) => {
      const N = t.array('n', [0], { label: 'n', index: false })
      const G = t.grid('g', [['–', '–', '–'], ['–', '–', '–']], { rowLabels: ['A', 'B'], colLabels: ['read', 'add', 'write'] })
      let n = 0
      const has = [0, 0]
      const at = [0, 0]
      t.step('start', 'n is 0. Each of the two adds 1, so it should become 2.')
      const lastWrite = s.lastIndexOf(s[5])
      ;[...s].forEach((c, k) => {
        const r = c === 'A' ? 0 : 1
        const step = at[r]++
        if (k === lastWrite) {
          const v = has[r]
          t.ask({ q: `The last step: ${c} writes. What is n in the end?`, answer: String(v), wrong: [String(v === 2 ? 1 : 2), v === 2 ? '3' : '0'], why: v === 2 ? `${c} read n after the other had written.` : `${c} read n before the other had written. It knows nothing of that 1.` })
        }
        G.clear()
        N.clear()
        if (step === 0) {
          has[r] = n
          G.set(r, 0, n)
          G.role(r, 0, 'active')
          t.step('read', `${c} reads n: ${n}.`)
        } else if (step === 1) {
          has[r]++
          G.set(r, 1, has[r])
          G.role(r, 1, 'active')
          t.step('add', `${c} adds 1, on its own: ${has[r]}. n does not know yet.`)
        } else {
          n = has[r]
          G.set(r, 2, n)
          N.set(0, n)
          N.role(0, 'write')
          t.step('write', `${c} writes ${n} into n.`)
        }
      })
      G.clear()
      N.clear()
      t.print(String(n))
      t.step('after', n === 2 ? '2, this time. With another order it goes wrong: try ABABAB.' : 'Two added 1, and n is 1. One of them was lost. This is a data race.')
    }, { snug: true })
  },
}

/* ───────────── A place for each ───────────── */

export const own: Algorithm = {
  id: 'pl-go-gr-own',
  title: 'Everyone has a place',
  blurb: 'Each goroutine writes only into its own place. Then the order in which they finish does not matter.',
  legend: { write: 'written now', done: 'finished' },
  inputs: [{ name: 'ms', label: 'Seconds each one takes', type: 'array', default: '3, 1, 2', maxLen: 3, hint: 'three different numbers, 1 to 9' }],
  random: () => ({ ms: pick(['3, 1, 2', '1, 2, 3', '2, 3, 1', '3, 2, 1']) }),
  code: {},
  run: (inp) => {
    const ms = wholes(inp.ms, 3, 3, 1, 9)
    if (new Set(ms).size < 3) throw new Error('Type three different numbers, so that it is clear who comes first.')
    const urls = ['tea', 'egg', 'oil']
    return trace((t) => {
      const T = t.array('t', ms.map((m) => `${m} s`), { label: 'how long each takes' })
      const O = t.array('o', ['–', '–', '–'], { label: 'out' })
      t.step('start', 'out has three places before anyone starts.')
      t.step('go', 'All three run at once. Goroutine i gets i, and with it the place out[i].')
      const byTime = [0, 1, 2].sort((a, b) => ms[a] - ms[b])
      byTime.forEach((i, k) => {
        if (k === 1) t.ask({ q: 'Who writes next, and where?', answer: `the ${ms[i]} s one, into place ${i}`, wrong: [`the ${ms[i]} s one, into place ${i === 1 ? 0 : 1}`, `the ${ms[byTime[2]]} s one, into place ${byTime[2]}`], why: 'Who finishes is a question of time. The place is a question of i.' })
        O.clear().set(i, urls[i])
        O.role(i, 'write')
        T.role(i, 'done')
        t.step('write', `After ${ms[i]} s, goroutine ${i} is done. It writes ${urls[i]} into place ${i}.`)
      })
      O.clear()
      t.step('wait', `All are done, after ${Math.max(...ms)} s and not after ${ms.reduce((a, b) => a + b)}.`)
      t.print('[tea egg oil]')
      t.step('after', 'The results stand in the order of the input. Nobody shared a place, so there is no race.')
    }, { snug: true })
  },
}

export const algorithms: Algorithm[] = [...stories, start, scheduler, race, own]
