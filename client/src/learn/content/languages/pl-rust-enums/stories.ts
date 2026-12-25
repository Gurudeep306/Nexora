import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { num, story, whole } from '../../dsa/story'
import { typed } from '../own'

/* Enums, before any code: a colour nobody has a rule for, and shelves with signs. */

const RULE: Record<string, string> = { R: 'stop', Y: 'slow', G: 'go' }
const COLOUR: Record<string, string> = { R: 'red', Y: 'yellow', G: 'green', B: 'blue' }
/** A missing answer is found on the road, or beforehand on paper. */
const lights = story({
  id: 'pl-rust-enm-story-lights',
  title: 'A colour nobody has a rule for',
  blurb: 'A driver has learned what red, yellow and green mean. A new light, blue, stands somewhere in the town.',
  legend: { active: 'the light ahead', done: 'passed', dim: 'never reached' },
  inputs: [{ name: 's', label: 'Lights in the street', type: 'string', default: 'G R B G', hint: '2 to 5 of R, Y, G, B' }],
  random: () => ({ s: Array.from({ length: rint(3, 5) }, () => 'RYGB'[rint(0, 3)]).join(' ') }),
  plain: [
    ['start', 'the driver knows R, Y and G'],
    ['known', 'the next light: there is a rule'],
    ['stuck', 'the next light: no rule for it'],
    ['done', 'when should one have noticed?'],
  ],
  play: (t, v) => {
    const s = typed(v.s, /^[RYGBrygb]( +[RYGBrygb]){1,4}$/, 'Type 2 to 5 of R, Y, G and B, with spaces.').toUpperCase().split(/ +/)
    const S = t.array('street', s, { label: 'the street', index: false })
    const D = t.array('does', ['–'], { label: 'what the driver does', dense: true, index: false })
    t.step('start', 'Three rules in the driver’s head: red, yellow, green.')
    for (let i = 0; i < s.length; i++) {
      S.clear()
      for (let k = 0; k < i; k++) S.role(k, 'done')
      S.role(i, 'active')
      if (!RULE[s[i]]) {
        for (let k = i + 1; k < s.length; k++) S.role(k, 'dim')
        D.set(0, '???')
        t.step('stuck', `The light is ${COLOUR[s[i]]}. No rule. The driver stands in the middle of the traffic and wonders.`)
        S.clear()
        t.step('done', 'Go through the list of colours before anyone drives: R, Y, G, and B has no rule. That takes a minute, and nobody gets stuck.')
        return
      }
      D.set(0, RULE[s[i]])
      t.step('known', `The light is ${COLOUR[s[i]]}: ${RULE[s[i]]}.`)
    }
    S.clear()
    t.step('done', 'It went well, but only because no blue light stood here. In the next street it may. Going through the list of colours would tell for sure.')
  },
})

const LIMITS = [1, 5, 20]
/** Signs tried in order; the first that fits counts. */
const parcels = story({
  id: 'pl-rust-enm-story-parcels',
  title: 'Which shelf does it go on?',
  blurb: 'Each shelf has a sign. The parcel goes along, and stays at the first sign that fits.',
  legend: { compare: 'does this sign fit?', pick: 'here it stays', dim: 'does not fit' },
  inputs: [num('kg', 'Weight in kg', 4, 0, 30)],
  random: () => ({ kg: String(rint(0, 30)) }),
  plain: [
    ['start', 'the signs, from left to right'],
    ['no', 'the sign does not fit: go on'],
    ['yes', 'it fits: put the parcel here'],
    ['rest', 'the last sign takes the rest'],
  ],
  play: (t, v) => {
    const kg = whole(v.kg, 0, 30, 'a weight')
    const G = t.array('signs', [...LIMITS, 'all'], { label: 'the signs: up to … kg', index: false })
    const at = LIMITS.findIndex((x) => kg <= x)
    const paint = (now: number) => {
      G.clear()
      for (let k = 0; k < now; k++) G.role(k, 'dim')
    }
    t.step('start', `The parcel has ${kg} kg. Up to 1, up to 5, up to 20, and one shelf for all others.`)
    for (let i = 0; i < LIMITS.length; i++) {
      paint(i)
      if (i === at) {
        G.role(i, 'pick')
        const wider = LIMITS.length - 1 - i
        t.step('yes', `Up to ${LIMITS[i]}: ${kg} fits. Here it stays. ${wider ? 'The signs further on would fit too, but nobody asks them.' : 'The last shelf is not needed.'}`)
        return
      }
      G.role(i, 'compare')
      t.step('no', `Up to ${LIMITS[i]}? ${kg} is more. Go on.`)
    }
    paint(LIMITS.length)
    G.role(LIMITS.length, 'pick')
    t.step('rest', `All others: that fits everything, so ${kg} kg too. If this sign hung in front, every parcel would land here.`)
  },
})

export const stories: Algorithm[] = [lights, parcels]
