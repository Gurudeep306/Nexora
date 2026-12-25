import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rarr, rint } from '../../../algorithms/util'
import { typed, wholes } from '../own'
import { stories } from './stories'

/*
 * Threads: a list that moves into a thread and a result that comes back, a
 * lock with the value inside, a channel, and which types may go where.
 */

/* ───────────── Give the work away ───────────── */

export const spawn: Algorithm = {
  id: 'pl-rust-thr-spawn',
  title: 'Give the work away',
  blurb: 'A second thread adds up the list. main can do something else meanwhile.',
  legend: { active: 'now' },
  inputs: [{ name: 'a', label: 'v', type: 'array', default: '3 8 5', maxLen: 5 }],
  random: () => ({ a: rarr(rint(2, 5), 1, 9).join(' ') }),
  code: {},
  run: (inp) => {
    const a = wholes(inp.a, 1, 5, 0, 99)
    const sum = a.reduce((x, y) => x + y, 0)
    return trace((t) => {
      const F = t.files('f', [{ id: 'main', name: 'main has' }, { id: 'thr', name: 'the new thread has' }])
      F.put('v', `v = [${a.join(', ')}]`, 'main', 'active')
      t.step('make', 'main owns v.')
      F.clear().put('t', 't, a handle', 'main').move('v', 'thr').role('v', 'active')
      t.step('spawn', 'move takes v along. Now the thread owns it, and main has a handle.')
      t.ask({ q: 'May main still print v now?', answer: 'No, v has moved', wrong: ['Yes, both can read it', 'Yes, but only after join'], why: 'main does not know when the thread is done with it. So the compiler refuses.' })
      F.clear().put('s', `sum = ${sum}`, 'thr', 'active')
      t.step('work', 'The thread adds up. At the same moment, main may go on with other work.')
      F.clear().role('t', 'active')
      t.step('join', 'join waits until the thread has ended.')
      F.clear().remove('v').remove('t').move('s', 'main').role('s', 'active')
      t.print(String(sum))
      t.step('after', 'Then it hands over what the thread gave back. v has ended with the thread.')
    }, { snug: true })
  },
}

/* ───────────── The value lives inside the lock ───────────── */

export const mutex: Algorithm = {
  id: 'pl-rust-thr-mutex',
  title: 'One key for the counter',
  blurb: 'Two threads add 1 to the same number. The number is locked in.',
  legend: { active: 'now', compare: 'waits', done: 'finished' },
  inputs: [{ name: 's', label: 'Who gets there first', type: 'string', default: 'A', hint: 'A or B' }],
  random: () => ({ s: ['A', 'B'][rint(0, 1)] }),
  code: {},
  run: (inp) => {
    const first = typed(inp.s, /^[ab]$/i, 'Type A or B.').toUpperCase() === 'A' ? 0 : 1
    const other = 1 - first
    const me = 'AB'[first]
    const you = 'AB'[other]
    return trace((t) => {
      const M = t.array('m', ['free', 0], { label: 'the Mutex, and n in it', index: false })
      const G = t.grid('g', [[' ', ' ', ' '], [' ', ' ', ' ']], { rowLabels: ['A', 'B'], colLabels: ['lock', '+= 1', 'unlock'] })
      const past: [number, number][] = []
      const go = (r: number, c: number, text: string) => {
        G.clear()
        M.clear()
        for (const [i, j] of past) G.role(i, j, 'done')
        past.push([r, c])
        G.set(r, c, text)
        G.role(r, c, 'active')
      }
      t.step('make', 'n is inside the Mutex. The only way to it is through lock().')
      go(first, 0, '✓')
      M.set(0, me)
      t.step('lock', `${me} locks it, and gets a guard: the key to n.`)
      t.ask({ q: `${you} calls lock() now. What happens?`, answer: `${you} waits`, wrong: [`${you} gets n as well`, 'The program stops'], why: 'There is one key. The thread sleeps until it is back.' })
      G.set(other, 0, '…')
      G.clear()
      G.role(first, 0, 'done')
      G.role(other, 0, 'compare')
      t.step('wait', `${me} has the key, so ${you} waits. That costs no computing time.`)
      go(first, 1, '✓')
      G.role(other, 0, 'compare')
      M.set(1, 1)
      t.step('add', `${me} adds 1. Nobody can come between.`)
      go(first, 2, '✓')
      G.role(other, 0, 'compare')
      M.set(0, 'free')
      t.step('free', `The guard of ${me} goes out of scope, and that unlocks. No one can forget it.`)
      go(other, 0, '✓')
      M.set(0, you)
      t.step('lock', `Now ${you} gets the key.`)
      go(other, 1, '✓')
      M.set(1, 2)
      t.step('add', `${you} adds 1 to the 1 that it finds.`)
      go(other, 2, '✓')
      M.set(0, 'free')
      t.step('free', `${you} is done, too.`)
      G.clear()
      M.clear()
      t.print('2')
      t.step('after', 'It is always 2, whoever comes first.')
    }, { snug: true })
  },
}

/* ───────────── Send it over ───────────── */

export const channel: Algorithm = {
  id: 'pl-rust-thr-channel',
  title: 'Send it over',
  blurb: 'One thread makes values, main uses them. A channel lies between.',
  legend: { active: 'on the way' },
  inputs: [{ name: 'a', label: 'Three numbers', type: 'array', default: '4 7 1', maxLen: 3 }],
  random: () => ({ a: rarr(3, 1, 99).join(' ') }),
  code: {},
  run: (inp) => {
    const a = wholes(inp.a, 3, 3, 0, 99)
    return trace((t) => {
      const F = t.files('f', [{ id: 'thr', name: 'the thread' }, { id: 'ch', name: 'in the channel' }, { id: 'main', name: 'main' }])
      a.forEach((x, i) => F.put(`x${i}`, String(x), 'thr'))
      F.put('tx', 'tx', 'thr').put('q', 'queue', 'ch').put('rx', 'rx', 'main').clear()
      t.step('make', 'tx is the end for sending, rx the one for receiving.')
      const send = (i: number) => {
        F.clear().move(`x${i}`, 'ch').role(`x${i}`, 'active')
        t.step('send', i ? `${a[i]} is sent, too. The thread does not wait for anybody.` : `send moves the ${a[i]} into the channel. The thread has it no longer.`)
      }
      const take = (i: number, say: string) => {
        F.clear().move(`x${i}`, 'main').role(`x${i}`, 'active')
        t.step('recv', say)
      }
      send(0)
      send(1)
      take(0, `main takes out what came first: ${a[0]}.`)
      send(2)
      F.clear().text('tx', 'ended')
      t.step('end', 'The thread ends, and tx with it. Nothing new can come now.')
      t.ask({ q: 'Two values are still in the channel. What does the loop in main do?', answer: 'Takes both', wrong: ['Ends at once', 'Waits for ever'], why: 'What has been sent is not lost. When it is empty and no tx is left, the loop ends.' })
      take(1, `Out comes the ${a[1]}.`)
      take(2, `And the ${a[2]}. Now the channel is empty, and all senders are gone.`)
      F.clear()
      t.print(a.join(' '))
      t.step('after', 'Nothing was shared, so nothing had to be locked. Each value had one owner all the time.')
    }, { snug: true })
  },
}

/* ───────────── Who may go where? ───────────── */

const TYPES: Record<string, [string, string, string]> = {
  i32: ['yes', 'yes', 'A plain number. Threads may each have one, or all read the same.'],
  Rc: ['no', 'no', 'Two threads could change the count at the same moment, and one change would be lost.'],
  RefCell: ['yes', 'no', 'It may move to one thread. But its check at the door is not made for several.'],
  Mutex: ['yes', 'yes', 'Its lock is made for threads. This is how a value gets changed by many.'],
  Arc: ['yes', 'yes', 'Like Rc, but its count is safe for threads. If what is in it is safe, too.'],
}

export const safe: Algorithm = {
  id: 'pl-rust-thr-safe',
  title: 'Who may go where?',
  blurb: 'Two traits say it. The compiler looks at them for every thread.',
  legend: { active: 'the answer' },
  inputs: [{ name: 's', label: 'Types', type: 'string', default: 'i32 Rc RefCell Mutex', hint: 'two to four of i32, Rc, RefCell, Mutex, Arc' }],
  random: () => ({ s: Object.keys(TYPES).filter(() => rint(0, 4) > 0).concat(['Mutex', 'Rc']).slice(0, 4).join(' ') }),
  code: {},
  run: (inp) => {
    const s = [...new Set(typed(inp.s, /^(i32|Rc|RefCell|Mutex|Arc)( +(i32|Rc|RefCell|Mutex|Arc)){1,3}$/, 'Type two to four of i32, Rc, RefCell, Mutex and Arc.').split(/ +/))]
    const risky = s.findIndex((k) => TYPES[k].includes('no'))
    const ask = risky < 0 ? 0 : risky
    return trace((t) => {
      const G = t.grid('g', s.map(() => [' ', ' ']), { rowLabels: s, colLabels: ['Send', 'Sync'] })
      t.step('start', 'Send: may move to another thread. Sync: several threads may have a & to it.')
      s.forEach((k, r) => {
        const [send, sync, say] = TYPES[k]
        G.clear()
        if (r === ask) t.ask({ q: `May ${/^[aeiouR]/.test(k) ? 'an' : 'a'} ${k} move to another thread?`, answer: send === 'yes' ? 'Yes, it may' : 'No, never', wrong: [send === 'yes' ? 'No, never' : 'Yes, it may'], why: send === 'yes' ? 'The old thread lets go of it, and the new one has it alone.' : 'The other pointers would stay behind, and share its count.' })
        G.set(r, 0, send)
        G.set(r, 1, sync)
        G.role(r, 0, 'active')
        t.step('send', `${k}: ${send === 'yes' ? 'it may move.' : 'it has to stay in its thread.'}`)
        G.clear()
        G.role(r, 1, 'active')
        t.step('sync', say)
      })
      G.clear()
      t.step('after', 'You write neither of them. The compiler works them out from the fields.')
    }, { snug: true })
  },
}

export const algorithms: Algorithm[] = [...stories, spawn, mutex, channel, safe]
