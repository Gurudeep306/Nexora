import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { num, story, whole, wholes } from '../../dsa/story'
import { oneOf } from '../own'

/* Interfaces, before any code: who can take a photo, a bill with a gap, and a rule for the tailor. */

const TOOLS = ['camera', 'phone', 'radio', 'cup']
const CAN: Record<string, boolean[]> = { photo: [true, true, false, false], music: [false, true, true, false], light: [true, true, false, false] }
/** A promise: ask what it can do, never what it is. */
const photo = story({
  id: 'pl-java-if-story-photo',
  title: 'Who can do it?',
  blurb: 'You need something done. Go through the things on the table, and ask each the same question.',
  legend: { active: 'asked now', done: 'can do it', dim: 'can’t' },
  inputs: [{ name: 's', label: 'You need', type: 'string', default: 'photo', hint: 'photo, music or light' }],
  random: () => ({ s: Object.keys(CAN)[rint(0, 2)] }),
  plain: [
    ['start', 'say what you need'],
    ['yes', 'can you do that? yes: it fits'],
    ['no', 'can you do that? no: next one'],
    ['done', 'any of those that fit will do'],
  ],
  play: (t, v) => {
    const need = oneOf(v.s, Object.keys(CAN))
    const can = CAN[need]
    const G = t.grid('table', TOOLS.map((x) => [x, '']), { label: 'on the table', colLabels: ['thing', need], dense: true })
    const paint = (upTo: number) => {
      G.clear()
      for (let k = 0; k < upTo; k++) G.role(k, 0, can[k] ? 'done' : 'dim')
    }
    t.step('start', `You need ${need === 'photo' ? 'a photo' : need}. What the thing is called doesn’t matter.`)
    TOOLS.forEach((x, i) => {
      paint(i)
      G.set(i, 1, can[i] ? 'yes' : 'no')
      G.role(i, 0, 'active')
      t.step(can[i] ? 'yes' : 'no', can[i] ? `The ${x} can. It fits.` : `The ${x} can’t. Next one.`)
    })
    paint(4)
    const fit = TOOLS.filter((_, i) => can[i])
    t.step('done', `The ${fit.join(' and the ')} will do. They have nothing in common but this one thing they can do.`)
  },
})

/** Abstract class: head and foot are printed, the middle is open. */
const form = story({
  id: 'pl-java-if-story-form',
  title: 'A form with a gap',
  blurb: 'Head and foot are printed already. Each customer’s amount goes into the gap.',
  legend: { active: 'filled in now' },
  inputs: [{ name: 'a', label: 'Amounts (1 to 4 numbers)', type: 'array', default: '40 125 60', maxLen: 4 }],
  random: () => ({ a: Array.from({ length: rint(2, 4) }, () => rint(1, 30) * 10).join(' ') }),
  plain: [
    ['start', 'the printer makes forms with a gap'],
    ['fill', 'write only what is missing'],
    ['done', 'every bill looks the same around it'],
  ],
  play: (t, v) => {
    const a = wholes(v.a, 1, 999, 1, 4)
    const G = t.grid('bills', a.map(() => ['shop', '…', 'thanks']), { label: 'the bills', colLabels: ['head', 'gap', 'foot'], dense: true })
    t.step('start', `${a.length} form${a.length === 1 ? '' : 's'}. As they are, you can’t hand one to a customer: the middle is missing.`)
    a.forEach((x, i) => {
      G.clear()
      G.set(i, 1, x)
      G.role(i, 1, 'active')
      t.step('fill', `Bill ${i + 1}: write ${x} into the gap. Head and foot are there.`)
    })
    G.clear()
    t.step('done', 'Nobody wrote a head or a foot, so nobody could forget one. To change the foot, print other forms.')
  },
})

/** Functional interface: the rule is handed over, not the result. */
const tailor = story({
  id: 'pl-java-if-story-tailor',
  title: 'A rule for the tailor',
  blurb: 'You hand over trousers, and a slip of paper with a rule.',
  legend: { active: 'on the table', done: 'ready' },
  inputs: [num('cut', 'The slip says: shorter by, cm', 4, 0, 9), { name: 'a', label: 'Lengths in cm (1 to 5 numbers)', type: 'array', default: '98 104 101', maxLen: 5 }],
  random: () => ({ cut: String(rint(2, 6)), a: Array.from({ length: rint(2, 5) }, () => rint(90, 110)).join(' ') }),
  plain: [
    ['start', 'trousers, and a slip with the rule'],
    ['do', 'take the next pair, and use the rule'],
    ['done', 'one rule, used on every pair'],
  ],
  play: (t, v) => {
    const cut = whole(v.cut, 0, 9, 'a number of cm')
    const a = wholes(v.a, 20, 150, 1, 5)
    const P = t.array('pairs', a, { label: 'length of each pair, in cm', index: false })
    t.step('start', `The slip says “${cut} cm shorter”. So far, nothing has been cut.`)
    a.forEach((x, i) => {
      P.clear()
      for (let k = 0; k < i; k++) P.role(k, 'done')
      P.set(i, x - cut)
      P.role(i, 'active')
      t.step('do', `Next pair: ${x}. Look at the slip, and make it ${x - cut}.`)
    })
    P.clear()
    a.forEach((_, k) => P.role(k, 'done'))
    t.step('done', 'The tailor knows how to go through the heap, the slip knows what to do. Another slip, another result.')
  },
})

export const stories: Algorithm[] = [photo, form, tailor]
