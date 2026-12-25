import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { num, story, whole } from '../../dsa/story'
import { typed } from '../own'

/* Trait objects, before any code: a taxi firm that sends whoever is free, and steps for photos. */

const DRIVERS = ['Asha', 'Om', 'Ravi']
const CARS = ['van', 'auto', 'bike']
/** The caller asks for "someone who can drive"; who comes is decided at the call. */
const taxi = story({
  id: 'pl-rust-dyn-story-taxi',
  title: 'Whoever comes can drive',
  blurb: 'You call the firm. The next free driver comes, and drives in their own way.',
  legend: { active: 'comes this time' },
  inputs: [num('n', 'Calls', 2, 1, 4)],
  random: () => ({ n: String(rint(1, 4)) }),
  plain: [
    ['start', 'the firm has three drivers'],
    ['call', 'you call: “someone who can drive”'],
    ['ride', 'whoever came knows how to drive'],
    ['done', 'the same call every time'],
  ],
  play: (t, v) => {
    const n = whole(v.n, 1, 4, 'a number of calls')
    const F = t.grid('firm', [DRIVERS, CARS], { label: 'the firm (you don’t see this)', rowLabels: ['who', 'drives'], colLabels: ['1', '2', '3'], dense: true })
    const Y = t.array('you', ['?'], { label: 'in front of your door', dense: true, index: false })
    t.step('start', 'Each has their own vehicle. They have one thing in common: they can drive you.')
    for (let k = 0; k < n; k++) {
      const i = k % 3
      F.clear()
      Y.set(0, '?')
      t.step('call', `Call ${k + 1}: “Please send someone who can drive.” You don’t say who, and you don’t know.`)
      F.role(0, i, 'active')
      F.role(1, i, 'active')
      Y.set(0, CARS[i])
      t.step('ride', `${DRIVERS[i]} comes, with the ${CARS[i]}. How to drive it is something ${DRIVERS[i]} knows, not you.`)
    }
    F.clear()
    t.step('done', n === 1 ? 'You said what you need, and not who should do it. Next time someone else may come.' : `${n} calls, and always the same sentence. Who came was decided at each call. A new driver could start tomorrow, and you would say nothing new.`)
  },
})

const SHOW: Record<string, string> = { '+': 'brighter', '-': 'darker' }
/** Steps kept as a list, and used again. */
const photos = story({
  id: 'pl-rust-dyn-story-photos',
  title: 'The same steps for the next photo',
  blurb: 'The app keeps the steps, not the photo. So it can do the same for any other photo.',
  legend: { active: 'this step now', write: 'the photo in hand' },
  inputs: [
    { name: 's', label: 'Steps', type: 'string', default: '+3 -1', hint: '1 to 3 such as +3 or -1' },
    { name: 'p', label: 'Brightness of two photos', type: 'string', default: '2 5', hint: 'two numbers, 0 to 9' },
  ],
  random: () => ({ s: Array.from({ length: rint(1, 3) }, () => `${'+-'[rint(0, 1)]}${rint(1, 4)}`).join(' '), p: `${rint(0, 9)} ${rint(0, 9)}` }),
  plain: [
    ['start', 'the list of steps is ready'],
    ['photo', 'take the next photo'],
    ['step', '    do the next step on it'],
    ['done', 'the list is still there'],
  ],
  play: (t, v) => {
    const s = typed(v.s, /^[-+]\d( +[-+]\d){0,2}$/, 'Type 1 to 3 steps such as +3 or -1.').split(/ +/)
    const p = typed(v.p, /^\d +\d$/, 'Type two numbers from 0 to 9.').split(/ +/).map(Number)
    const L = t.array('steps', s, { label: 'the steps, in order', index: false })
    const P = t.array('photos', p, { label: 'brightness of photo 1 and photo 2', index: false })
    t.step('start', `${s.length === 1 ? 'One step' : `${s.length} steps`}, and each carries its own number.`)
    for (let i = 0; i < 2; i++) {
      L.clear()
      P.clear()
      P.role(i, 'write')
      t.step('photo', `Photo ${i + 1} has the brightness ${p[i]}.`)
      for (let k = 0; k < s.length; k++) {
        p[i] += Number(s[k])
        L.clear()
        L.role(k, 'active')
        P.set(i, p[i])
        t.step('step', `${Math.abs(Number(s[k]))} ${SHOW[s[k][0]]}: now it is ${p[i]}.`)
      }
    }
    L.clear()
    P.clear()
    t.step('done', 'Two photos, one list. It was put together once, and a hundred more photos would need nothing new.')
  },
})

export const stories: Algorithm[] = [taxi, photos]
