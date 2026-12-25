import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { num, story, whole } from '../../dsa/story'
import { words } from '../javaInput'

/* Inheritance, before any code: plans for houses, and a courier at three doors. */

/** extends: mend the kitchen once, or in every copy. */
const plans = story({
  id: 'pl-java-in-story-plans',
  title: 'The kitchen door is wrong',
  blurb: 'Every family wanted the first house with one thing more. Now a mistake turns up in the shared part.',
  legend: { write: 'mended now', done: 'right' },
  inputs: [num('n', 'Families', 3, 1, 5)],
  random: () => ({ n: String(rint(2, 5)) }),
  plain: [
    ['start', 'copies of the plan, or one plan for all'],
    ['copy', 'copies: mend the kitchen in each one'],
    ['once', 'one plan: mend the kitchen once'],
    ['done', 'compare the work'],
  ],
  play: (t, v) => {
    const n = whole(v.n, 1, 5, 'a number of families')
    const C = t.array('copies', Array(n).fill('✗'), { label: 'a full copy for each family', index: false })
    const O = t.array('one', ['✗'], { label: 'one plan, and slips “like that, with …”', index: false })
    t.step('start', `${n === 1 ? 'One family has' : `${n} families have`} a house plan. The kitchen door opens the wrong way in all of them.`)
    for (let i = 0; i < n; i++) {
      C.clear()
      for (let k = 0; k < i; k++) C.role(k, 'done')
      C.set(i, '✓')
      C.role(i, 'write')
      t.step('copy', `Mend copy ${i + 1}.${i === n - 1 ? ' That was the last one, if none was forgotten.' : ''}`)
    }
    C.clear()
    for (let k = 0; k < n; k++) C.role(k, 'done')
    O.set(0, '✓')
    O.role(0, 'write')
    t.step('once', 'The other office has one plan. Mend it there, and every house “like that” is right.')
    O.role(0, 'done')
    t.step('done', `${n} repair${n === 1 ? '' : 's'} against one. Whatever is written once can only be wrong once.`)
  },
})

const SIGNS: Record<string, string> = { Asha: 'writes her full name', Gran: 'makes a cross', Shop: 'puts a stamp on it' }
const MARK: Record<string, string> = { Asha: 'Asha', Gran: '✗', Shop: 'OK' }
/** Dispatch: the same sentence at each door, and another answer. */
const courier = story({
  id: 'pl-java-in-story-courier',
  title: '“Please sign here”',
  blurb: 'The courier says the same words at every door. Whoever opens knows what to do.',
  legend: { active: 'at this door', new: 'the answer' },
  inputs: [{ name: 's', label: 'Doors (2 to 4)', type: 'string', default: 'Asha Shop Gran', hint: 'Asha, Gran or Shop' }],
  random: () => ({ s: ['Asha Shop Gran', 'Gran Gran Asha', 'Shop Asha'][rint(0, 2)] }),
  plain: [
    ['start', 'the courier has one sentence for all'],
    ['ask', '“Please sign here.”'],
    ['sign', 'whoever opened signs in their own way'],
    ['done', 'the courier never asked who it was'],
  ],
  snug: true,
  play: (t, v) => {
    const who = words(v.s, 2, 4, 4)
    for (const x of who) if (!SIGNS[x]) throw new Error('Type Asha, Gran or Shop, with spaces between them.')
    const D = t.array('doors', who, { label: 'who opens', index: false })
    const S = t.array('sheet', [], { label: 'on the courier’s sheet', capacity: who.length, index: false })
    t.step('start', `${who.length} doors today, and no list of who signs how.`)
    who.forEach((x, i) => {
      D.clear()
      S.clear()
      D.role(i, 'active')
      t.step('ask', `Door ${i + 1}. “Please sign here.” The same words as always.`)
      S.push(MARK[x])
      S.role(i, 'new')
      t.step('sign', `${x} opened, and ${SIGNS[x]}.`)
    })
    D.clear()
    S.clear()
    t.step('done', 'One sentence, and each did it in their own way. A new neighbour changes nothing for the courier.')
  },
})

export const stories: Algorithm[] = [plans, courier]
