import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { num, story, whole, wholes } from '../../dsa/story'
import { typed } from '../own'

/* itertools and functools, before any code: a ticket machine, a match plan, a string of beads, notes with answers. */

const machine = story({
  id: 'pl-py-itt-story-machine',
  title: 'A ticket when you press',
  blurb: 'Print a hundred in the morning, or one for each person who comes?',
  legend: { new: 'just printed' },
  inputs: [num('n', 'People who come', 4, 1, 6)],
  random: () => ({ n: String(rint(2, 6)) }),
  plain: [
    ['start', 'the machine knows only the next number'],
    ['press', 'someone presses: print that number'],
    ['done', 'nobody presses: nothing happens'],
  ],
  play: (t, v) => {
    const n = whole(v.n, 1, 6, 'a number of people')
    const T = t.array('tickets', [], { label: 'printed tickets', index: false, capacity: n })
    t.step('start', 'No ticket is printed. The machine remembers one thing: the next number is 1.', { next: 1 })
    for (let i = 1; i <= n; i++) {
      T.clear()
      T.push(i)
      T.role(i - 1, 'new')
      t.step('press', `Someone presses the button: ticket ${i}. Next time it will be ${i + 1}.`, { next: i + 1 })
    }
    T.clear()
    t.step('done', `${n} came, ${n} printed. Printing 100 in the morning would have wasted ${100 - n}. And the machine could go on for ever.`, { next: n + 1 })
  },
})

const matches = story({
  id: 'pl-py-itt-story-matches',
  title: 'Each team against each other',
  blurb: 'A square for every pairing. Most squares are not needed.',
  legend: { active: 'this match', done: 'on the plan', dim: 'left out' },
  inputs: [num('n', 'Teams', 4, 2, 4)],
  random: () => ({ n: String(rint(2, 4)) }),
  plain: [
    ['start', 'a square for every two teams'],
    ['self', 'nobody plays against themselves'],
    ['twice', 'A with B is the same as B with A'],
    ['match', 'write down the next match'],
    ['done', 'the plan is complete'],
  ],
  play: (t, v) => {
    const n = whole(v.n, 2, 4, 'a number of teams')
    const T = [...'ABCD'].slice(0, n)
    const G = t.grid('plan', T.map(() => T.map(() => '')), { label: 'who plays whom', rowLabels: T, colLabels: T })
    t.step('start', `${n} teams give ${n} times ${n} squares: ${n * n}.`)
    for (let i = 0; i < n; i++) G.role(i, i, 'dim')
    t.step('self', `${n} squares go: a team can’t play against itself. ${n * n - n} are left.`)
    for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) G.role(i, j, 'dim')
    t.step('twice', `Half of those say the same match the other way round. That leaves ${(n * n - n) / 2}.`)
    let k = 0
    for (let i = 0; i < n; i++)
      for (let j = i + 1; j < n; j++) {
        G.set(i, j, ++k)
        G.role(i, j, 'active')
        t.step('match', `Match ${k}: ${T[i]} against ${T[j]}.`)
        G.role(i, j, 'done')
      }
    t.step('done', `${k} match${k === 1 ? '' : 'es'}. Going row by row, always to the right, none is forgotten and none comes twice.`)
  },
})

const COLOUR: Record<string, string> = { r: 'red', b: 'blue', g: 'green' }
const beads = story({
  id: 'pl-py-itt-story-beads',
  title: 'Say it over the phone',
  blurb: 'Describe the string of beads so that someone else can thread it.',
  legend: { active: 'the bead in your fingers', done: 'said' },
  inputs: [{ name: 's', label: 'Beads: r, b or g', type: 'string', default: 'rrbbr', hint: '2 to 8 letters' }],
  random: () => ({ s: ['rrbbr', 'gggrb', 'rbrb', 'bbbbgg', 'rggr'][rint(0, 4)] }),
  plain: [
    ['first', 'take the first bead'],
    ['same', 'the same colour: count one more'],
    ['change', 'another colour: say the count, start again'],
    ['done', 'the string ends: say the last count too'],
  ],
  play: (t, v) => {
    const s = [...typed(v.s, /^[rbg]{2,8}$/, 'Type 2 to 8 letters, each r, b or g.')]
    const B = t.array('beads', s, { label: 'beads', index: false, dense: true })
    const S = t.array('said', [], { label: 'what you say', index: false })
    let n = 1
    B.role(0, 'active')
    t.step('first', `The first bead is ${COLOUR[s[0]]}. Count 1, and say nothing yet.`, { count: n })
    for (let i = 1; i < s.length; i++) {
      B.role(i - 1, 'done').role(i, 'active')
      if (s[i] === s[i - 1]) t.step('same', `${COLOUR[s[i]]} again: ${n + 1}.`, { count: ++n })
      else {
        S.push(`${n} ${COLOUR[s[i - 1]]}`)
        n = 1
        t.step('change', `${COLOUR[s[i]]} now. So say “${S.get(S.length - 1)}”, and count from 1 again.`, { count: n })
      }
    }
    B.role(s.length - 1, 'done')
    S.push(`${n} ${COLOUR[s[s.length - 1]]}`)
    t.step('done', `The string is over, and “${S.get(S.length - 1)}” is still to say. The last group is easy to forget.`)
  },
})

const notes = story({
  id: 'pl-py-itt-story-notes',
  title: 'Work it out once',
  blurb: 'People ask what so many plates at 23 rupees cost. Some questions come back.',
  legend: { active: 'the question now', write: 'a new note', found: 'read from the note', dim: 'answered' },
  inputs: [{ name: 'q', label: 'Plates asked for (2 to 6 numbers)', type: 'array', default: '47 12 47 47 12', maxLen: 6 }],
  random: () => ({ q: Array.from({ length: rint(4, 6) }, () => [47, 12, 30][rint(0, 2)]).join(' ') }),
  plain: [
    ['start', 'no notes yet'],
    ['work', 'no note for it: work it out, write it down'],
    ['read', 'there is a note: read the answer'],
    ['done', 'count the work'],
  ],
  play: (t, v) => {
    const q = wholes(v.q, 1, 99, 2, 6)
    const Q = t.array('asked', q, { label: 'questions', index: false, dense: true })
    const M = t.map('notes', { label: 'notes: plates → price' })
    let work = 0
    t.step('start', `${q.length} questions, and an empty board for notes.`, { worked: work })
    q.forEach((x, i) => {
      if (i) Q.role(i - 1, 'dim')
      Q.role(i, 'active')
      M.clear()
      if (M.has(x)) {
        M.mark(x, 'found')
        t.step('read', `${x} plates? There is a note: ${M.get(x)}. No work at all.`, { worked: work })
      } else {
        M.set(x, x * 23)
        t.step('work', `${x} plates? No note. ${x} times 23 is ${x * 23}. Write it down.`, { worked: ++work })
      }
    })
    Q.clear()
    M.clear()
    t.step('done', `${q.length} questions, worked out ${work} time${work === 1 ? '' : 's'}. This is right only because the price never changes.`, { worked: work })
  },
})

export const stories: Algorithm[] = [machine, matches, beads, notes]
