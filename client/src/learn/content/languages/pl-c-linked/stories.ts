import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { num, story, whole } from '../../dsa/story'

/* Records that point to records, before any code: the everyday problem, played out. */

const ROOM = [['mat', 'clock', 'vase'], ['lamp', 'book', 'chair']]
const PATH: [number, number][] = [[0, 0], [1, 1], [0, 2], [1, 0], [0, 1], [1, 2]]
const at = ([r, c]: [number, number]) => ROOM[r][c]

/** walk: a treasure hunt across a room. */
const hunt = story({
  id: 'pl-c-lnk-story-hunt',
  title: 'A treasure hunt',
  blurb: 'The notes lie all over the room. Each one says where the next one is.',
  legend: { active: 'you read this note', done: 'read before' },
  inputs: [num('n', 'Notes', 4, 1, 6)],
  random: () => ({ n: String(rint(2, 6)) }),
  plain: [
    ['start', 'you are told only the first place'],
    ['go', 'read the note, go where it says'],
    ['end', 'the note says “the end”: stop'],
  ],
  play: (t, v) => {
    const n = whole(v.n, 1, 6, 'a number of notes')
    const G = t.grid('room', ROOM.map((r) => [...r]), { label: 'the room' })
    t.step('start', `Somebody whispers: “under the ${at(PATH[0])}”. That is all you know. How many notes there are, you don’t.`)
    for (let i = 0; i < n; i++) {
      G.clear()
      for (let k = 0; k < i; k++) G.role(...PATH[k], 'done')
      G.role(...PATH[i], 'active')
      if (i < n - 1) {
        G.arrow(PATH[i], PATH[i + 1])
        t.step('go', `The note at the ${at(PATH[i])} says: “go to the ${at(PATH[i + 1])}”.`)
      } else t.step('end', `The note at the ${at(PATH[i])} says: “the end”. ${n === 1 ? 'One note, and it was the last one too.' : `${n} notes, all over the room, and one whisper was enough to find them all.`}`)
    }
  },
})

/** push: a full bench, or a chain of hands. */
const bench = story({
  id: 'pl-c-lnk-story-bench',
  title: 'Somebody new wants to be first',
  blurb: 'Once on a bench, where everybody sits side by side. Once in a chain of hands.',
  legend: { active: 'moves now', write: 'new' },
  inputs: [num('n', 'Children already there', 4, 1, 5)],
  random: () => ({ n: String(rint(2, 5)) }),
  plain: [
    ['start', 'the bench: the first place is taken'],
    ['shift', 'from the back: move up by one place'],
    ['sit', 'the first place is free: sit down'],
    ['chain', 'the chain: put a hand on the first one'],
    ['done', 'compare who had to move'],
  ],
  play: (t, v) => {
    const n = whole(v.n, 1, 5, 'a number of children')
    const kids = ['A', 'B', 'C', 'D', 'E'].slice(0, n)
    const B = t.array('bench', [...kids, ''], { label: 'the bench', index: false })
    const C = t.list('chain', kids, { label: 'the chain', showHead: false })
    let moves = 0
    t.step('start', 'N wants to be the first, on the bench and in the chain. The bench has one free place, at its far end.', { moved: moves })
    for (let i = n; i > 0; i--) {
      B.clear()
      B.set(i, kids[i - 1])
      B.set(i - 1, '')
      B.role(i, 'active')
      t.step('shift', `${kids[i - 1]} moves up by one place.`, { moved: ++moves })
    }
    B.clear()
    B.set(0, 'N')
    B.role(0, 'write')
    t.step('sit', `Now N can sit down. ${moves === 1 ? 'One child' : `${moves} children`} had to get up for it.`, { moved: moves })
    B.clear()
    const old = C.head
    const id = C.add('N', 0)
    C.link(id, old).setHead(id).role(id, 'write')
    t.step('chain', 'In the chain, N puts a hand on the shoulder of A. Done: N is the first.', { moved: moves })
    C.clear()
    t.step('done', `On the bench ${moves === 1 ? 'one child' : `all ${moves}`} moved, in the chain nobody. With a thousand children it would be a thousand, and still nobody.`, { moved: moves })
  },
})

const NAMES = ['Asha', 'Ravi', 'Meena', 'Om', 'Tara']
/** remove: who holds whose shoulder. */
const leave = story({
  id: 'pl-c-lnk-story-leave',
  title: 'One leaves the line',
  blurb: 'Each child has a hand on the shoulder of the next one. The teacher holds the first.',
  legend: { active: 'wants to go', write: 'takes the next shoulder', removed: 'gone' },
  inputs: [num('who', 'Who leaves, from 1', 3, 1, 5)],
  random: () => ({ who: String(rint(1, 5)) }),
  plain: [
    ['start', 'everybody holds the next one'],
    ['ask', 'one wants to go: who holds them?'],
    ['take', 'that one takes the shoulder behind'],
    ['go', 'now the child can go'],
    ['done', 'the line is whole'],
  ],
  play: (t, v) => {
    const k = whole(v.who, 1, 5, 'a place in the line') - 1
    const who = ['teacher', ...NAMES]
    const G = t.grid('g', who.map((_, i) => [NAMES[i] ?? 'nobody']), { rowLabels: who, colLabels: ['holds'] })
    t.step('start', `The line: ${NAMES.join(', ')}. ${NAMES[4]} is the last and holds nobody.`)
    G.role(k + 1, 0, 'active')
    t.step('ask', `${NAMES[k]} wants to go. Only one hand is on ${NAMES[k]}: that of ${k ? NAMES[k - 1] : 'the teacher'}.`)
    const next = NAMES[k + 1] ?? 'nobody'
    G.clear()
    G.set(k, 0, next)
    G.role(k, 0, 'write')
    t.step('take', `${k ? NAMES[k - 1] : 'The teacher'} looks whom ${NAMES[k]} holds, and takes that: ${next}. ${NAMES[k]} is still there. It could not be asked later.`)
    G.clear()
    G.set(k + 1, 0, 'gone')
    G.role(k + 1, 0, 'removed')
    t.step('go', `Now ${NAMES[k]} can go. No hand is left hanging in the air.`)
    G.clear()
    t.step('done', `${NAMES.filter((_, i) => i !== k).join(', ')}. One hand moved, and the line is whole.`)
  },
})

/** tree: guess a number with yes and no. */
const guess = story({
  id: 'pl-c-lnk-story-guess',
  title: 'Guess my number',
  blurb: 'From 1 to 64. Every question throws away one side.',
  legend: { active: 'changed by the answer', found: 'the number' },
  inputs: [num('secret', 'The secret number', 37, 1, 64)],
  random: () => ({ secret: String(rint(1, 64)) }),
  plain: [
    ['start', 'it can be any of the 64'],
    ['below', 'ask “below the middle?”: yes, go to the smaller side'],
    ['above', 'ask “below the middle?”: no, go to the larger side'],
    ['done', 'one number left: that is it'],
  ],
  play: (t, v) => {
    const x = whole(v.secret, 1, 64, 'a secret number')
    let [lo, hi, asked] = [1, 64, 0]
    const R = t.grid('g', [[lo, hi, 64]], { colLabels: ['from', 'to', 'possible'] })
    t.step('start', 'Any of 64 numbers. One after the other, that could take 64 questions.', { questions: 0 })
    while (lo < hi) {
      const m = (lo + hi + 1) >> 1
      const yes = x < m
      if (yes) hi = m - 1
      else lo = m
      R.clear()
      R.set(0, 0, lo)
      R.set(0, 1, hi)
      R.set(0, 2, hi - lo + 1)
      R.role(0, yes ? 1 : 0, 'active')
      t.step(yes ? 'below' : 'above', `“Is it below ${m}?” ${yes ? 'Yes' : 'No'}. So ${lo === hi ? `only ${lo} is left` : `it is one of ${lo} to ${hi}`}.`, { questions: ++asked })
    }
    R.clear()
    for (let c = 0; c < 2; c++) R.role(0, c, 'found')
    t.step('done', `It is ${x}, after ${asked} questions. Each one led to a smaller side, and the other side was never looked at again.`, { questions: asked })
  },
})

export const stories: Algorithm[] = [hunt, bench, leave, guess]
