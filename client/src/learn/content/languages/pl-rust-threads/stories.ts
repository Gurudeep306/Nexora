import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { num, story, whole } from '../../dsa/story'
import { oneOf } from '../own'

/* Threads, before any code: two in a kitchen, and two at a board. */

/** Two jobs at once: the longer one decides. */
const kitchen = story({
  id: 'pl-rust-thr-story-kitchen',
  title: 'Two in the kitchen',
  blurb: 'You make the sauce. A friend cuts the vegetables at the same time. You serve when both are ready.',
  legend: { active: 'at work now', done: 'work done', dim: 'waiting' },
  inputs: [num('a', 'Your sauce takes', 2, 1, 5), num('b', 'The vegetables take', 4, 1, 5)],
  random: () => ({ a: String(rint(1, 5)), b: String(rint(1, 5)) }),
  plain: [
    ['start', 'hand over the vegetables'],
    ['both', 'both work at the same time'],
    ['wait', 'one is ready, and waits'],
    ['done', 'both are ready: serve'],
  ],
  play: (t, v) => {
    const a = whole(v.a, 1, 5, 'a number of minutes')
    const b = whole(v.b, 1, 5, 'a number of minutes')
    const end = Math.max(a, b)
    const cols = Array.from({ length: end }, (_, i) => String(i + 1))
    const G = t.grid('time', [cols.map(() => ''), cols.map(() => '')], { label: 'minute by minute', rowLabels: ['you', 'friend'], colLabels: cols, dense: true })
    t.step('start', 'You give your friend the vegetables. From now on they are your friend’s job, and the sauce is yours.')
    for (let m = 1; m <= end; m++) {
      G.clear()
      ;[a, b].forEach((need, r) => {
        for (let k = 1; k < m; k++) G.role(r, k - 1, k <= need ? 'done' : 'dim')
        G.set(r, m - 1, m <= need ? 'work' : 'wait')
        G.role(r, m - 1, m <= need ? 'active' : 'dim')
      })
      if (m <= a && m <= b) t.step('both', `Minute ${m}: both are working.`)
      else t.step('wait', `Minute ${m}: ${a < b ? 'your sauce is ready, so you wait for your friend' : 'your friend is ready, and you are still at the sauce'}.`)
    }
    G.clear()
    t.step('done', `Dinner after ${end} minute${end === 1 ? '' : 's'}. Alone it would have been ${a} + ${b} = ${a + b}. The longer job decides.`)
  },
})

/** Read, work out, write: without a key, one of the two gets lost. */
const board = story({
  id: 'pl-rust-thr-story-board',
  title: 'Two people, one number on the board',
  blurb: 'Asha and Om each add 1. To do so, one reads the number, works out the next one, and writes it down.',
  legend: { active: 'at it now', removed: 'one is missing' },
  inputs: [num('n', 'Number on the board', 5, 0, 90), { name: 'key', label: 'One key for the room?', type: 'string', default: 'no', hint: 'yes or no' }],
  random: () => ({ n: String(rint(0, 90)), key: ['yes', 'no'][rint(0, 1)] }),
  plain: [
    ['start', 'a number is on the board'],
    ['key', 'with a key: only one goes in'],
    ['read', 'read the number'],
    ['write', 'write down one more'],
    ['done', 'two came: did it go up by two?'],
  ],
  play: (t, v) => {
    const n = whole(v.n, 0, 90, 'a number')
    const key = oneOf(v.key, ['yes', 'no']) === 'yes'
    const B = t.array('board', [n], { label: 'on the board', index: false })
    const H = t.array('heads', ['–', '–'], { label: 'in the head of Asha, of Om', index: false })
    const WHO = ['Asha', 'Om']
    const read = (i: number) => {
      B.clear()
      H.clear()
      H.set(i, B.get(0) ?? 0)
      H.role(i, 'active')
      t.step('read', `${WHO[i]} reads ${B.get(0)}.`)
    }
    const write = (i: number) => {
      H.clear()
      const next = Number(H.get(i)) + 1
      B.set(0, next)
      B.role(0, 'active')
      t.step('write', `${WHO[i]} works out ${next}, and writes it on the board.`)
    }
    t.step('start', `The board says ${n}. Two people will add 1, so it should say ${n + 2} at the end.`)
    if (key) {
      for (const i of [0, 1]) {
        B.clear()
        H.clear()
        t.step('key', i ? 'Asha comes out and hands over the key. Now Om goes in.' : 'Asha takes the only key and goes in. Om waits at the door.')
        read(i)
        write(i)
      }
    } else {
      read(0)
      read(1)
      write(0)
      write(1)
    }
    B.clear()
    H.clear()
    if (!key) B.role(0, 'removed')
    t.step('done', key ? `${n + 2}: right. Reading and writing belonged together, and nobody could come in between.` : `${n + 1}, not ${n + 2}. Om had read the old number, so the work of Asha was written over. Try it with a key.`)
  },
})

export const stories: Algorithm[] = [kitchen, board]
