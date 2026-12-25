import type { Algorithm } from '../../../engine/types'
import { rarr, rint } from '../../../algorithms/util'
import { num, story, whole, wholes } from '../../dsa/story'
import { words } from '../javaInput'

/* Threads, before any code: cooks and orders, two shop assistants with one note, and a waiter. */

/** Pool: whoever is free takes the next order. */
const kitchen = story({
  id: 'pl-java-th-story-kitchen',
  title: 'Orders on the rail',
  blurb: 'Each order needs some minutes. Whoever is free takes the next one from the rail.',
  legend: { active: 'taken now', done: 'taken' },
  inputs: [{ name: 'a', label: 'Minutes for each order (2 to 5 numbers, 1 to 3)', type: 'array', default: '3 1 2 1', maxLen: 5 }, num('c', 'Cooks', 2, 1, 3)],
  random: () => ({ a: rarr(rint(3, 5), 1, 3).join(' '), c: String(rint(1, 3)) }),
  plain: [
    ['start', 'the orders hang on the rail'],
    ['take', 'a cook is free: take the next order'],
    ['done', 'the rail is empty'],
  ],
  play: (t, v) => {
    const a = wholes(v.a, 1, 3, 2, 5)
    const c = whole(v.c, 1, 3, 'a number of cooks')
    const free = Array(c).fill(0) as number[]
    const R = t.array('rail', a, { label: 'the rail: minutes for each order', index: false, dense: true })
    const W = t.array('busy', [...free], { label: 'minutes of work, for each cook', index: false, dense: true })
    const paint = (upTo: number) => {
      R.clear()
      W.clear()
      for (let k = 0; k < upTo; k++) R.role(k, 'done')
    }
    t.step('start', `${a.length} orders, ${c} cook${c === 1 ? '' : 's'}. Nobody has been told who cooks what.`)
    a.forEach((min, i) => {
      const who = free.indexOf(Math.min(...free))
      const from = free[who]
      free[who] += min
      paint(i)
      R.role(i, 'active')
      W.set(who, free[who])
      W.role(who, 'write')
      t.step('take', `Minute ${from}: cook ${who + 1} is free, takes order ${i + 1}, and is busy up to minute ${free[who]}.`)
    })
    paint(a.length)
    const all = a.reduce((x, y) => x + y, 0)
    t.step('done', `All is ready at minute ${Math.max(...free)}. One cook alone would need ${all}.`)
  },
})

/** Race: read the note, then write it. Someone may come in between. */
const note = story({
  id: 'pl-java-th-story-note',
  title: 'One note, two assistants',
  blurb: 'To sell one, each reads the note first, and then writes one less.',
  legend: { active: 'moves now', write: 'written now' },
  inputs: [{ name: 's', label: 'Who moves (two moves each)', type: 'string', default: 'A B A B', hint: 'try A A B B' }],
  random: () => ({ s: ['A B A B', 'A A B B', 'B A A B', 'B B A A'][rint(0, 3)] }),
  plain: [
    ['start', 'the note says 5'],
    ['read', 'first move: read the note'],
    ['write', 'second move: write one less'],
    ['done', 'two were sold: is the note right?'],
  ],
  play: (t, v) => {
    const s = words(v.s, 4, 4, 1).map((x) => x.toUpperCase())
    if (s.filter((x) => x === 'A').length !== 2 || s.filter((x) => x === 'B').length !== 2) throw new Error('Type A twice and B twice, in any order.')
    const N = t.array('note', [5], { label: 'the note on the shelf', index: false })
    const H = t.array('head', ['?', '?'], { label: 'in the head of A, and of B', index: false })
    const seen: Record<string, number | undefined> = {}
    let now = 5
    t.step('start', '5 are left. A and B each sell one at about the same time.')
    for (const x of s) {
      const i = x === 'A' ? 0 : 1
      N.clear()
      H.clear()
      const had = seen[x]
      if (had === undefined) {
        seen[x] = now
        H.set(i, now)
        H.role(i, 'active')
        t.step('read', `${x} reads the note: ${now}.`)
      } else {
        const stale = had !== now
        now = had - 1
        N.set(0, now)
        N.role(0, 'write')
        t.step('write', `${x} read ${had}, so ${x} writes ${now}.${stale ? ' The other one has written in between, and that is lost.' : ''}`)
      }
    }
    N.clear()
    H.clear()
    t.step('done', now === 3 ? 'The note says 3, and that is right. Each one finished before the other began.' : 'Two were sold, but the note says 4. Both did everything right. Only the order was unlucky.')
  },
})

/** Virtual threads: the waiter does not stand beside a table that eats. */
const waiter = story({
  id: 'pl-java-th-story-waiter',
  title: 'One waiter, many tables',
  blurb: 'At each table there is one minute of work: taking the order. Then the guests wait 5 minutes for the food.',
  legend: { active: 'the waiter is here', done: 'waits on its own' },
  inputs: [num('n', 'Tables', 4, 1, 5)],
  random: () => ({ n: String(rint(2, 5)) }),
  plain: [
    ['start', 'all tables want to order'],
    ['order', 'take the order: one minute of work'],
    ['done', 'nobody had to stand and wait'],
  ],
  play: (t, v) => {
    const n = whole(v.n, 1, 5, 'a number of tables')
    const T = t.array('tables', Array.from({ length: n }, (_, i) => i + 1), { label: 'the tables', index: false })
    t.step('start', `${n} table${n === 1 ? '' : 's'}, and one waiter.`)
    for (let i = 0; i < n; i++) {
      T.clear()
      for (let k = 0; k < i; k++) T.role(k, 'done')
      T.role(i, 'active')
      t.step('order', `Minute ${i + 1}: the order of table ${i + 1}.${i ? ` Table${i === 1 ? ' 1 waits' : `s 1 to ${i} wait`} for the food, and need${i === 1 ? 's' : ''} nobody for that.` : ''}`)
    }
    T.clear()
    for (let k = 0; k < n; k++) T.role(k, 'done')
    t.step('done', `The last table has its food at minute ${n + 5}. A waiter who stands beside each table until it eats would need ${n * 6}.`)
  },
})

export const stories: Algorithm[] = [kitchen, note, waiter]
