import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { num, story, whole, wholes } from '../../dsa/story'
import { words } from '../javaInput'

/* Classes, before any code: one TV with two remotes, a cash machine, and the bell of a school. */

/** References: two remotes lead to the same TV. */
const remotes = story({
  id: 'pl-java-cl-story-remotes',
  title: 'Two remotes, one TV',
  blurb: 'Each press turns the sound up by one. Asha has remote A, Ravi has remote B.',
  legend: { active: 'pressed now', write: 'changed' },
  inputs: [{ name: 's', label: 'Who presses (1 to 6 times)', type: 'string', default: 'A B A', hint: 'A or B' }],
  random: () => ({ s: Array.from({ length: rint(2, 5) }, () => 'AB'[rint(0, 1)]).join(' ') }),
  plain: [
    ['start', 'one TV, and two remotes for it'],
    ['press', 'one of them presses “louder”'],
    ['done', 'ask both: how loud is your TV?'],
  ],
  play: (t, v) => {
    const s = words(v.s, 1, 6, 1).map((x) => x.toUpperCase())
    if (s.some((x) => x !== 'A' && x !== 'B')) throw new Error('Type A or B, with spaces between them.')
    const R = t.array('remotes', ['A', 'B'], { label: 'the remotes', index: false })
    const T = t.array('tv', [5], { label: 'the TV: how loud', index: false })
    let loud = 5
    t.step('start', 'The sound is at 5. Both remotes lead to this TV.')
    for (const x of s) {
      R.clear()
      R.role(x === 'A' ? 0 : 1, 'active')
      T.set(0, ++loud)
      T.role(0, 'write')
      t.step('press', `${x === 'A' ? 'Asha' : 'Ravi'} presses. The TV goes to ${loud}, and both of them hear it.`)
    }
    R.clear()
    T.clear()
    t.step('done', `Asha says ${loud}, and Ravi says ${loud}. A second remote is not a second TV.`)
  },
})

/** private: the machine checks before the money moves. */
const machine = story({
  id: 'pl-java-cl-story-machine',
  title: 'The machine asks first',
  blurb: 'Nobody reaches into the safe. Each wish goes through the machine, and it checks.',
  legend: { active: 'asked for now', write: 'changed', done: 'paid', removed: 'refused' },
  inputs: [{ name: 'a', label: 'Wishes, in hundreds (1 to 5 numbers)', type: 'array', default: '3 6 4', maxLen: 5 }],
  random: () => ({ a: Array.from({ length: rint(2, 4) }, () => rint(1, 8)).join(' ') }),
  plain: [
    ['start', '9 hundreds are in the account'],
    ['ask', 'someone asks for money'],
    ['pay', 'enough there: pay, and take it off'],
    ['no', 'not enough: nothing changes'],
    ['done', 'the account was never below 0'],
  ],
  play: (t, v) => {
    const a = wholes(v.a, 1, 99, 1, 5)
    const W = t.array('wishes', a, { label: 'the wishes', index: false })
    const S = t.array('safe', [9], { label: 'in the account', index: false })
    const was: ('done' | 'removed')[] = []
    let left = 9
    t.step('start', '9 hundreds are there. The rule: it may never go below 0.')
    a.forEach((x, i) => {
      W.clear()
      S.clear()
      was.forEach((r, k) => W.role(k, r))
      W.role(i, 'active')
      t.step('ask', `${x} please. The machine looks: are there ${x} or more?`)
      const ok = x <= left
      was.push(ok ? 'done' : 'removed')
      W.role(i, was[i])
      if (ok) {
        left -= x
        S.set(0, left)
        S.role(0, 'write')
        t.step('pay', `Yes. Pay ${x}, and ${left} ${left === 1 ? 'is' : 'are'} left.`)
      } else t.step('no', `No, only ${left}. No money, and the account stays as it is.`)
    })
    S.clear()
    t.step('done', `${left} left. One place checks, so the rule holds for everybody.`)
  },
})

/** static: each pupil has a number, the school has one counter. */
const school = story({
  id: 'pl-java-cl-story-school',
  title: 'Whose number is it?',
  blurb: 'Every new pupil gets a roll number. The office keeps one count for the whole school.',
  legend: { new: 'just joined', write: 'changed' },
  inputs: [num('n', 'New pupils', 3, 1, 5)],
  random: () => ({ n: String(rint(1, 5)) }),
  plain: [
    ['start', 'nobody has joined yet'],
    ['join', 'the count goes up, and the pupil gets it'],
    ['done', 'who could tell how many there are?'],
  ],
  snug: true,
  play: (t, v) => {
    const n = whole(v.n, 1, 5, 'a number of pupils')
    const C = t.array('office', [0], { label: 'the office: one count for all', index: false })
    const P = t.array('pupils', [], { label: 'the pupils: a number each', capacity: n, index: false })
    t.step('start', 'The office has one sheet. It says 0.')
    for (let i = 1; i <= n; i++) {
      C.clear()
      P.clear()
      C.set(0, i)
      C.role(0, 'write')
      P.push(i)
      P.role(i - 1, 'new')
      t.step('join', `The sheet goes to ${i}. The new pupil keeps ${i} for good.`)
    }
    C.clear()
    P.clear()
    t.step('done', `Each pupil knows only their own number. That there are ${n}, only the one sheet in the office can say.`)
  },
})

export const stories: Algorithm[] = [remotes, machine, school]
