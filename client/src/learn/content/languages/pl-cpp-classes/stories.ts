import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { num, story, whole, wholes } from '../../dsa/story'

/* Classes and objects, before any code: the everyday problem of each page, played out. */

/** Two clickers, two numbers. */
const clickers = story({
  id: 'pl-cpp-cla-story-clickers',
  title: 'Counting at two doors',
  blurb: 'Two people, two clickers. A press changes the number in that hand and nowhere else.',
  legend: { write: 'just pressed' },
  inputs: [{ name: 'doors', label: 'Visitors by door (1 or 2, up to 6)', type: 'array', default: '1 2 1 1 2', maxLen: 6 }],
  random: () => ({ doors: Array.from({ length: 5 }, () => rint(1, 2)).join(' ') }),
  plain: [
    ['start', 'take two clickers, both at 0'],
    ['press', 'someone comes in: press that one'],
    ['read', 'in the evening: read both'],
  ],
  play: (t, v) => {
    const doors = wholes(v.doors, 1, 2, 1, 6)
    const A = t.array('one', [0], { label: 'clicker at door 1', index: false })
    const B = t.array('two', [0], { label: 'clicker at door 2', index: false })
    t.step('start', 'Two clickers of the same kind. Each begins at 0.')
    for (const d of doors) {
      const [C, other] = d === 1 ? [A, B] : [B, A]
      A.clear()
      B.clear()
      C.set(0, (C.get(0) as number) + 1)
      C.role(0, 'write')
      t.step('press', `Someone comes in at door ${d}. That clicker shows ${C.get(0)}. The other still shows ${other.get(0)}.`)
    }
    A.clear()
    B.clear()
    t.step('read', `${A.get(0)} at door 1, ${B.get(0)} at door 2. One shared number could never have told them apart.`)
  },
})

/** Ready from the first moment. */
const phone = story({
  id: 'pl-cpp-cla-story-phone',
  title: 'The first minute of a new phone',
  blurb: 'Two phones. One asks before it starts. The other is handed over as it is.',
  legend: { write: 'just filled in', removed: 'makes no sense' },
  inputs: [num('hour', 'The hour you type in', 9, 0, 23)],
  random: () => ({ hour: String(rint(0, 23)) }),
  plain: [
    ['box', 'two new phones, nothing set'],
    ['ask', 'phone A asks before it starts'],
    ['usual', 'what it can guess, it fills in'],
    ['skip', 'phone B starts without asking'],
    ['wrong', 'someone uses B: a wrong time'],
  ],
  play: (t, v) => {
    const hour = whole(v.hour, 0, 23, 'an hour')
    const G = t.grid('phones', [['?', '?'], ['?', '?']], { label: 'what each phone knows', rowLabels: ['phone A', 'phone B'], colLabels: ['hour', 'volume'] })
    t.step('box', 'Two phones come out of the box. They know neither the hour nor how loud to be.')
    G.set(0, 0, hour)
    G.role(0, 0, 'write')
    t.step('ask', `Phone A does nothing before you have told it the hour: ${hour}.`)
    G.clear()
    G.set(0, 1, 5)
    G.role(0, 1, 'write')
    t.step('usual', 'For the volume it takes the usual 5. Now it is ready, and everything in it makes sense.')
    G.clear()
    t.step('skip', 'Phone B lets you go on at once. “You can set it later.”')
    G.role(1, 0, 'removed')
    t.step('wrong', 'Nobody did. Weeks later its alarm rings at some hour, and nobody remembers why.')
  },
})

/** One window, one check. */
const machine = story({
  id: 'pl-cpp-cla-story-machine',
  title: 'At the cash machine',
  blurb: 'The money is behind the wall. At the window, every wish is checked first.',
  legend: { active: 'the wish', write: 'changed', removed: 'refused' },
  inputs: [{ name: 'wishes', label: 'Amounts asked for (1 to 4 numbers)', type: 'array', default: '30 90 60', maxLen: 4 }],
  random: () => ({ wishes: Array.from({ length: 3 }, () => rint(1, 9) * 10).join(' ') }),
  plain: [
    ['start', 'the money is locked away'],
    ['wish', 'someone asks for an amount'],
    ['pay', '    enough: pay, write the new sum'],
    ['refuse', '    too much: say no, change nothing'],
    ['done', 'the rule was true all day'],
  ],
  play: (t, v) => {
    const wishes = wholes(v.wishes, 1, 999, 1, 4)
    const W = t.array('window', [], { label: 'at the window', capacity: 1, index: false })
    const B = t.array('box', [100], { label: 'behind the wall', index: false })
    t.step('start', 'There are 100 in the account. The rule: never below 0.')
    let has = 100
    for (const w of wishes) {
      B.clear()
      W.clear()
      if (W.length) W.set(0, w)
      else W.push(w)
      W.role(0, 'active')
      t.step('wish', `“${w}, please.” Is that more than ${has}?`)
      W.clear()
      if (w <= has) {
        has -= w
        B.set(0, has)
        B.role(0, 'write')
        t.step('pay', `No, so it is paid. ${has} ${has === 1 ? 'is' : 'are'} left.`)
      } else {
        W.role(0, 'removed')
        t.step('refuse', `Yes, so the answer is no. The ${has} behind the wall ${has === 1 ? 'is' : 'are'} not touched.`)
      }
    }
    W.clear()
    B.clear()
    t.step('done', `${has} left. Nobody could go round the window, so there was only one place to check.`)
  },
})

/** One roll, many tickets. */
const roll = story({
  id: 'pl-cpp-cla-story-roll',
  title: 'Tickets at the doctor’s',
  blurb: 'One roll hangs at the door. Each patient tears off a number and keeps it.',
  legend: { new: 'just torn off' },
  inputs: [num('n', 'Patients', 4, 1, 5)],
  random: () => ({ n: String(rint(1, 5)) }),
  plain: [
    ['start', 'the roll shows number 1'],
    ['take', 'a patient takes the number'],
    ['next', 'the roll moves on by one'],
    ['done', 'every ticket is different'],
  ],
  play: (t, v) => {
    const n = whole(v.n, 1, 5, 'a number of patients')
    const R = t.array('roll', [1], { label: 'the roll at the door', index: false })
    const P = t.array('tickets', Array.from({ length: n }, () => '–'), { label: 'one ticket for each patient', index: false })
    t.step('start', 'There is one roll for the whole practice. It shows 1.')
    for (let i = 1; i <= n; i++) {
      P.set(i - 1, i)
      P.role(i - 1, 'new')
      t.step('take', `Patient ${i} takes ${i}. That number is theirs, and will not change.`)
      P.clear()
      R.set(0, i + 1)
      t.step('next', `The roll shows ${i + 1} now. Nobody had to remember to raise it.`)
    }
    t.step('done', `${n === 1 ? 'One ticket' : `${n} tickets, all different`}, and still one roll.`)
  },
})

export const stories: Algorithm[] = [clickers, phone, machine, roll]
