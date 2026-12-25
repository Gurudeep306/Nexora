import type { Algorithm } from '../../../engine/types'
import { rarr, rint } from '../../../algorithms/util'
import { num, story, whole, wholes } from '../../dsa/story'

/* The STL, before any code: the everyday problem of each page, played out. */

/** One search, two pieces of furniture. */
const keys = story({
  id: 'pl-cpp-stl-story-keys',
  title: 'Where are the keys?',
  blurb: 'A drawer and a shelf are built differently. The search does not care.',
  legend: { active: 'looking here', done: 'looked at', pick: 'the keys' },
  inputs: [num('at', 'The keys are in place, or 0 for nowhere', 5, 0, 6)],
  random: () => ({ at: String(rint(0, 6)) }),
  plain: [
    ['begin', 'stand at the first place'],
    ['look', 'look: is it here?'],
    ['found', '    yes: say where, and stop'],
    ['end', 'past the last place: not in here'],
    ['done', 'every place was seen'],
  ],
  play: (t, v) => {
    const at = whole(v.at, 0, 6, 'a place')
    const D = t.array('drawer', ['pen', 'cup', '–'], { label: 'the drawer', index: false })
    const S = t.array('shelf', ['cap', 'jar', '–'], { label: 'the shelf', index: false })
    if (at) (at <= 3 ? D : S).set((at - 1) % 3, 'key')
    for (const [box, name] of [[D, 'drawer'], [S, 'shelf']] as const) {
      D.clear()
      if (name === 'shelf') for (let k = 0; k < 3; k++) D.role(k, 'done')
      t.step('begin', name === 'drawer' ? 'Start with the drawer: its first place.' : 'Now the shelf. A new thing to search, and the same three moves.')
      for (let i = 0; i < 3; i++) {
        for (let k = 0; k < i; k++) box.role(k, 'done')
        const hit = box.get(i) === 'key'
        box.role(i, hit ? 'pick' : 'active')
        t.step(hit ? 'found' : 'look', hit ? `The keys, in place ${i + 1} of the ${name}. Stop here.` : `Place ${i + 1} of the ${name}: ${box.get(i) === '–' ? 'it is empty' : `a ${box.get(i)}`}. On to the next.`)
        if (hit) return
      }
      box.role(2, 'done')
      t.step('end', `Past the last place of the ${name}. That means: not in here.`)
    }
    t.step('done', 'Both ended without the keys. Reaching the end was the answer, twice.')
  },
})

/** Stand, look, step. */
const seats = story({
  id: 'pl-cpp-stl-story-seats',
  title: 'The ticket seller',
  blurb: 'Stand at a seat, take the money, step on. Stop where the row ends.',
  legend: { active: 'standing here', done: 'has paid' },
  inputs: [{ name: 'pay', label: 'What each person pays (1 to 5 numbers)', type: 'array', default: '20 10 20 15', maxLen: 5 }],
  random: () => ({ pay: rarr(rint(2, 5), 1, 9).map((x) => x * 5).join(' ') }),
  plain: [
    ['begin', 'stand at the first seat'],
    ['take', 'look who sits here, take the money'],
    ['step', 'step on: is the row over?'],
    ['done', '    yes: say the sum'],
  ],
  play: (t, v) => {
    const pay = wholes(v.pay, 0, 999, 1, 5)
    const R = t.array('row', pay, { label: 'the row of seats, in rupees', index: false })
    const S = t.array('sum', [0], { label: 'in the bag', index: false })
    let sum = 0
    R.role(0, 'active')
    t.step('begin', 'The seller stands at the first seat. Nothing is in the bag yet.')
    pay.forEach((p, i) => {
      sum += p
      S.set(0, sum)
      t.step('take', `This person pays ${p}. In the bag: ${sum}.`)
      R.role(i, 'done')
      if (i + 1 < pay.length) {
        R.role(i + 1, 'active')
        t.step('step', 'One step on. There is a seat here, so the row is not over.')
      }
    })
    t.step('done', `One step more, and there is no seat. The row is over: ${sum} rupees.`)
  },
})

/** The loop stays, the question changes. */
const slip = story({
  id: 'pl-cpp-stl-story-slip',
  title: 'A helper and a slip of paper',
  blurb: 'The helper knows how to go through a pile. You only write the question.',
  legend: { active: 'in the hand', done: 'the answer was yes' },
  inputs: [
    { name: 'marks', label: 'Marks (2 to 5 numbers)', type: 'array', default: '55 28 71 40', maxLen: 5 },
    num('pass', 'First slip: at least', 40, 1, 100),
  ],
  random: () => ({ marks: rarr(rint(3, 5), 10, 99).join(' '), pass: String(rint(3, 7) * 10) }),
  plain: [
    ['slip', 'hand over a question'],
    ['yes', 'next paper. yes: count one more'],
    ['no', 'next paper. no: count nothing'],
    ['answer', 'no paper left: say the count'],
  ],
  play: (t, v) => {
    const marks = wholes(v.marks, 0, 100, 2, 5)
    const pass = whole(v.pass, 1, 100, 'a mark')
    const P = t.array('pile', marks, { label: 'the pile of papers', index: false })
    const C = t.array('count', [0], { label: 'counted', index: false })
    const ask = (question: string, test: (m: number) => boolean) => {
      let n = 0
      P.clear()
      C.set(0, 0)
      t.step('slip', question)
      const yes: number[] = []
      marks.forEach((m, i) => {
        P.clear()
        yes.forEach((k) => P.role(k, 'done'))
        P.role(i, 'active')
        if (test(m)) {
          yes.push(i)
          C.set(0, ++n)
          t.step('yes', `${m}: yes. That makes ${n}.`)
        } else t.step('no', `${m}: no. The count stays ${n}.`)
      })
      P.clear()
      yes.forEach((k) => P.role(k, 'done'))
      t.step('answer', `The pile is finished. The helper brings back ${n}.`)
    }
    ask(`The slip says: “Is it ${pass} or more?” The helper takes it to the pile.`, (m) => m >= pass)
    ask('A new slip: “Is it below 30?” The same helper, the same walk.', (m) => m < 30)
  },
})

/** An address is a place, not a person. */
const house = story({
  id: 'pl-cpp-stl-story-house',
  title: 'The family moves',
  blurb: 'You noted a room, not a person. One more child, and the note may be worthless.',
  legend: { pick: 'the room on your note', new: 'just moved in', dim: 'empty now' },
  inputs: [num('rooms', 'Rooms in the old house', 3, 3, 5)],
  random: () => ({ rooms: String(rint(3, 5)) }),
  plain: [
    ['note', 'write down where your friend lives'],
    ['full', 'one more person: is a room free?'],
    ['move', '    no: everybody moves out'],
    ['stay', '    yes: nobody has to move'],
    ['visit', 'go to the room on the note'],
    ['again', 'ask for the address once more'],
  ],
  play: (t, v) => {
    const rooms = whole(v.rooms, 3, 5, 'a number of rooms')
    const A = t.array('old', ['Om', 'Ali', 'Zoe'], { label: 'the old house', capacity: rooms, index: false })
    A.role(1, 'pick')
    t.step('note', 'Ali lives in the second room. You write that down.')
    t.step('full', `A baby comes: Mia. The house has ${rooms} rooms and three are taken.`)
    if (rooms > 3) {
      A.push('Mia')
      A.role(3, 'new')
      t.step('stay', 'A room is free. Mia gets it, and nobody else has to move.')
      A.role(3, null)
      t.step('visit', 'You go to the second room. Ali is there: the note is still good.')
      return
    }
    for (let i = 0; i < 3; i++) A.set(i, '–')
    A.role(0, 'dim')
    A.role(2, 'dim')
    const B = t.array('new', ['Om', 'Ali', 'Zoe', 'Mia'], { label: 'the new house', index: false })
    B.role(3, 'new')
    t.step('move', 'No room is free. The whole family moves to a bigger house.')
    B.clear()
    t.step('visit', 'You go to the room on your note. It looks right, and nobody is there.')
    A.role(1, 'dim')
    B.role(1, 'pick')
    t.step('again', 'You ask again, and get the new address. This one is good, until they move once more.')
  },
})

export const stories: Algorithm[] = [keys, seats, slip, house]
