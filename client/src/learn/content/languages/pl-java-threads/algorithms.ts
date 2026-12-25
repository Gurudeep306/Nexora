import { trace } from '../../../engine/tracer'
import type { Algorithm, Inputs } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { oneOf, wholes } from '../own'
import { stories } from './stories'

/*
 * Threads in Java: a pool that shares out work, an update that gets lost, a
 * lock that lets one in at a time, and virtual threads that give way while
 * they wait.
 */

/* ───────────── A pool ───────────── */

export const pool: Algorithm = {
  id: 'pl-java-th-pool',
  title: 'Two threads share the work',
  blurb: 'Each column is a moment. Whoever is free takes the next task.',
  legend: { active: 'taken now' },
  inputs: [{ name: 's', label: 'Task lengths', type: 'array', default: '3 1 2', maxLen: 4, hint: 'up to four numbers from 1 to 3' }],
  random: () => ({ s: ['1 3 1 2', '3 1 1 2', '2 1 3', '1 1 1 2'][rint(0, 3)] }),
  code: {},
  run: (inp: Inputs) => {
    const w = wholes(inp.s, 1, 4, 1, 3)
    const plan: { who: number; at: number }[] = []
    const plans = () => {
      const free = [0, 0]
      plan.length = 0
      for (const n of w) {
        const who = free[0] <= free[1] ? 0 : 1
        plan.push({ who, at: free[who] })
        free[who] += n
      }
      return Math.max(...free)
    }
    const total = plans()
    if (total > 5) throw new Error(`These need ${total} moments, and there is room for five. Type shorter tasks.`)
    const name = (i: number) => 'ABCD'[i]
    return trace((t) => {
      const G = t.grid('g', [['', '', '', '', ''], ['', '', '', '', '']], { rowLabels: ['T1', 'T2'], colLabels: ['1', '2', '3', '4', '5'] })
      t.step('start', 'A pool with two threads. They are made once, and used again and again.')
      w.forEach((n, i) => {
        const { who, at } = plan[i]
        if (i === Math.min(2, w.length - 1)) t.ask({ q: `Which thread takes task ${name(i)}?`, answer: `T${who + 1}`, wrong: [`T${2 - who}`], why: `T${who + 1} is free ${at ? 'first' : 'at once'}.` })
        G.clear()
        for (let k = 0; k < n; k++) G.set(who, at + k, name(i))
        G.role(who, at, 'active')
        t.step('submit', `T${who + 1} ${at ? `is free after ${at}, and` : ''} takes ${name(i)}, which needs ${n}.`.replace('  ', ' '))
      })
      G.clear()
      const sum = w.reduce((a, b) => a + b, 0)
      t.step('close', `close() waits for all. Done after ${total}${sum > total ? `; one thread alone needs ${sum}` : ''}.`)
    })
  },
}

/* ───────────── The lost update ───────────── */

export const race: Algorithm = {
  id: 'pl-java-th-race',
  title: 'Two add one. It grows by one.',
  blurb: 'count++ is three steps. Another thread can get in between.',
  legend: { active: 'changed now' },
  inputs: [{ name: 's', label: 'Who moves', type: 'string', default: 'A B A B A B', hint: 'three moves each, in any order' }],
  random: () => ({ s: ['A A A B B B', 'A B A B A B', 'A A B B A B', 'B A A A B B', 'B B B A A A'][rint(0, 4)] }),
  code: {},
  run: (inp: Inputs) => {
    const order = String(inp.s ?? '').toUpperCase().replace(/\s+/g, '').split('')
    if ([...order].sort().join('') !== 'AAABBB') throw new Error('Type three times A and three times B, in any order.')
    const play = () => {
      const has = [0, 0]
      const n = [0, 0]
      let c = 0
      for (const x of order) {
        const i = x === 'A' ? 0 : 1
        if (n[i] === 0) has[i] = c
        else if (n[i] === 1) has[i]++
        else c = has[i]
        n[i]++
      }
      return c
    }
    const end = play()
    return trace((t) => {
      const G = t.grid('g', [[0], ['–'], ['–']], { rowLabels: ['count', 'A has', 'B has'] })
      const has = [0, 0]
      const n = [0, 0]
      let c = 0
      t.step('start', 'Both threads want to run count++ once.')
      order.forEach((x, k) => {
        const i = x === 'A' ? 0 : 1
        const stage = n[i]++
        if (k === order.length - 1) t.ask({ q: 'What is count in the end?', answer: String(end), wrong: ['1', '2', '0'].filter((v) => v !== String(end)).slice(0, 2), why: end === 1 ? 'Both read 0, so both write 1.' : 'The second one read after the first had written.' })
        G.clear()
        if (stage === 0) {
          has[i] = c
          G.set(i + 1, 0, c)
          G.role(i + 1, 0, 'active')
          t.step('read', `${x} reads count: ${c}.`)
        } else if (stage === 1) {
          has[i]++
          G.set(i + 1, 0, has[i])
          G.role(i + 1, 0, 'active')
          t.step('add', `${x} adds one, for itself: ${has[i]}.`)
        } else {
          c = has[i]
          G.set(0, 0, c)
          G.role(0, 0, 'active')
          t.step('write', `${x} writes ${c} back.`)
        }
      })
      G.clear()
      t.print(String(c))
      t.step('after', c === 1 ? 'One update is lost. No error, no message.' : 'This time it went well. Next time, who knows?')
    })
  },
}

/* ───────────── One at a time ───────────── */

export const lock: Algorithm = {
  id: 'pl-java-th-lock',
  title: 'One key, one at a time',
  blurb: 'synchronized takes the key of an object. Who comes second has to wait for it.',
  legend: { active: 'moves now', removed: 'waits' },
  inputs: [{ name: 's', label: 'B locks', type: 'string', default: 'the same object', hint: 'the same object, or another object' }],
  random: () => ({ s: rint(0, 1) ? 'the same object' : 'another object' }),
  code: {},
  run: (inp: Inputs) => {
    const same = oneOf(inp.s, ['the same object', 'another object']) === 'the same object'
    return trace((t) => {
      const G = t.grid('g', [[0], ['outside'], ['outside']], { rowLabels: ['count', 'A', 'B'] })
      const go = (r: number, v: string | number, role: 'active' | 'removed' = 'active') => {
        G.clear().set(r, 0, v)
        G.role(r, 0, role)
      }
      go(1, 'has a key')
      t.step('lock', 'A comes first, takes the key and goes in. It reads 0.')
      t.ask({ q: 'B comes to its synchronized. What now?', answer: same ? 'B waits' : 'B goes in', wrong: [same ? 'B goes in' : 'B waits', 'An exception'], why: same ? 'There is one key, and A has it.' : 'It is the key of another object, and that one is free.' })
      if (same) {
        go(2, 'waits', 'removed')
        t.step('lock', 'The key is gone. B waits at the door.')
        go(0, 1)
        t.step('count', 'A writes 1, undisturbed.')
        go(1, 'done')
        t.step('unlock', 'A gives the key back.')
        go(2, 'has a key')
        t.step('lock', 'Now B goes in. It reads 1.')
        go(0, 2)
        t.step('count', 'B writes 2.')
        go(2, 'done')
        t.step('unlock', 'Both are counted. Every time.')
      } else {
        go(2, 'has a key')
        t.step('lock', 'B takes another key and goes in as well. It reads 0.')
        go(0, 1)
        t.step('count', 'A writes 1.')
        go(1, 'done')
        t.step('unlock', 'A gives its key back.')
        go(0, 1)
        t.step('count', 'B writes 1, too. One is lost.')
        go(2, 'done')
        t.step('unlock', 'Two different keys protect nothing.')
      }
    })
  },
}

/* ───────────── Virtual threads ───────────── */

export const virtual: Algorithm = {
  id: 'pl-java-th-virtual',
  title: 'Don’t sit there while you wait',
  blurb: 'Each column is a moment. A capital is running, a small letter is waiting.',
  legend: { active: 'on the real thread' },
  inputs: [{ name: 's', label: 'Tasks run on', type: 'string', default: 'virtual threads', hint: 'virtual threads, or a pool of 1' }],
  random: () => ({ s: rint(0, 1) ? 'virtual threads' : 'a pool of 1' }),
  code: {},
  run: (inp: Inputs) => {
    const v = oneOf(inp.s, ['virtual threads', 'a pool of 1']) === 'virtual threads'
    return trace((t) => {
      const T = v ? 4 : 6
      const G = t.grid('g', [0, 1, 2].map(() => ['', '', '', '', '', '']))
      const names = 'ABC'
      t.step('start', 'Three tasks, one real thread. Each task runs for a moment, then waits for an answer.')
      for (let c = 0; c < T; c++) {
        G.clear()
        const run = v ? c : c % 2 === 0 ? c / 2 : -1
        const wait = v ? c - 1 : c % 2 === 1 ? (c - 1) / 2 : -1
        if (c === 1) t.ask({ q: 'A waits. What does the real thread do?', answer: v ? 'It runs B' : 'It waits, too', wrong: [v ? 'It waits, too' : 'It runs B'], why: v ? 'A virtual thread steps aside while it waits.' : 'It belongs to A until A is done.' })
        if (wait >= 0) G.set(wait, c, names[wait].toLowerCase())
        if (run >= 0 && run < 3) {
          G.set(run, c, names[run])
          G.role(run, c, 'active')
        }
        t.step('task', run >= 0 && run < 3 ? (wait >= 0 ? `${names[wait]} waits, and ${names[run]} gets the thread.` : `${names[run]} runs.`) : v ? 'C waits. Nobody needs the thread.' : `${names[wait]} waits, and blocks the thread.`)
      }
      G.clear()
      t.step('after', v ? 'Done after 4, not 6. With a million tasks, that is the whole difference.' : 'Done after 6. For half of the time, the thread did nothing.')
    })
  },
}

export const algorithms: Algorithm[] = [...stories, pool, race, lock, virtual]
