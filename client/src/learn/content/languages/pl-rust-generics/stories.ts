import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { story } from '../../dsa/story'
import { typed } from '../own'

/* Generics, before any code: a recipe with a blank, and an advert with a condition. */

const FRUIT: Record<string, string> = { m: 'mango', p: 'plum', a: 'apple' }
/** One recipe with a blank; the blank is filled in when somebody cooks. */
const jam = story({
  id: 'pl-rust-gen-story-jam',
  title: 'One recipe, many jams',
  blurb: 'The recipe says “1 kilo of ____”. Whoever cooks fills in the blank.',
  legend: { active: 'filled in now' },
  inputs: [{ name: 's', label: 'Cooked: m mango, p plum, a apple', type: 'string', default: 'm p a', hint: '2 to 4 letters, with spaces' }],
  random: () => ({ s: Array.from({ length: rint(2, 4) }, () => 'mpa'[rint(0, 2)]).join(' ') }),
  plain: [
    ['start', 'one recipe, with a blank in it'],
    ['cook', 'someone cooks: fill in the blank'],
    ['done', 'count the recipes and the jams'],
  ],
  play: (t, v) => {
    const s = typed(v.s, /^[mpaMPA]( +[mpaMPA]){1,3}$/, 'Type 2 to 4 of m, p and a, with spaces.').toLowerCase().split(/ +/)
    const R = t.grid('recipe', [['1 kg', '____'], ['sugar', '1 kg'], ['cook', '9 min']], { label: 'the recipe', dense: true })
    const J = t.array('jams', [], { label: 'jams on the shelf', dense: true, index: false })
    t.step('start', 'The author knows every step, but not the fruit. So that word is left open.')
    s.forEach((c, i) => {
      R.clear()
      J.clear()
      R.set(0, 1, FRUIT[c])
      R.role(0, 1, 'active')
      J.push(FRUIT[c])
      t.step('cook', `${['The first', 'The second', 'The third', 'The fourth'][i]} cook takes ${FRUIT[c]}. All other lines stay as they are.`)
    })
    R.clear()
    R.set(0, 1, '____')
    const kinds = new Set(s).size
    t.step('done', kinds === 1 ? `${s.length} jams from one recipe, all of the same fruit. A second fruit would need no new recipe.` : `${s.length} jams with ${kinds} kinds of fruit, and one recipe. If the author finds a mistake, it is corrected once.`)
  },
})

const NAMES = ['Asha', 'Om', 'Ravi', 'Zoya']
/** A condition checked at the door, so that nothing goes wrong later. */
const licence = story({
  id: 'pl-rust-gen-story-licence',
  title: 'Driver wanted, licence required',
  blurb: 'The condition stands in the advert. It is checked at the door, before anybody gets a key.',
  legend: { active: 'at the door', done: 'hired', dim: 'turned away' },
  inputs: [{ name: 's', label: 'Who has a licence?', type: 'string', default: 'y n y', hint: '2 to 4 of y and n' }],
  random: () => ({ s: Array.from({ length: rint(2, 4) }, () => 'yn'[rint(0, 1)]).join(' ') }),
  plain: [
    ['advert', 'the advert says what is needed'],
    ['ask', 'the next one: show your licence'],
    ['in', '    there it is: hired'],
    ['out', '    none: turned away at once'],
    ['drive', 'the first morning'],
  ],
  play: (t, v) => {
    const s = typed(v.s, /^[ynYN]( +[ynYN]){1,3}$/, 'Type 2 to 4 of y and n, with spaces.').toLowerCase().split(/ +/)
    const P = t.grid('people', [NAMES.slice(0, s.length), s.map(() => '?')], { label: 'they apply', rowLabels: ['who', 'licence'], colLabels: s.map((_, i) => String(i + 1)), dense: true })
    const paint = (now: number) => {
      P.clear()
      for (let k = 0; k < now; k++) P.role(1, k, s[k] === 'y' ? 'done' : 'dim')
    }
    t.step('advert', '“Driver wanted, licence required.” Everyone can read it before they come.')
    s.forEach((c, i) => {
      paint(i)
      P.role(1, i, 'active')
      t.step('ask', `${NAMES[i]} is at the door. Is there a licence?`)
      P.set(1, i, c === 'y' ? 'yes' : 'no')
      paint(i + 1)
      if (c === 'y') t.step('in', `Yes. ${NAMES[i]} is hired.`)
      else t.step('out', `No. ${NAMES[i]} hears it now, and not when the van is loaded.`)
    })
    const hired = s.filter((c) => c === 'y').length
    t.step('drive', hired ? `${hired === 1 ? 'One driver gets a key' : `${hired} drivers get a key`}. Nobody has to ask again whether they can drive.` : 'Nobody is hired. But no van stands in a ditch either.')
  },
})

export const stories: Algorithm[] = [jam, licence]
