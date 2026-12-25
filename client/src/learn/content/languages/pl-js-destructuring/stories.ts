import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { num, story, whole } from '../../dsa/story'
import { oneOf } from '../own'

/*
 * Destructuring, before any code: prizes by place, things from a bag by name,
 * the house rules with your own below, and a tea with only what is special.
 */

const RUNNERS = ['Ila', 'Om', 'Raj', 'Eva', 'Max']

/** By place: nobody has to know a name to hand out the prizes. */
const race = story({
  id: 'pl-js-des-story-race',
  title: 'Prizes at the finish',
  blurb: 'Gold for the first, bronze for the third, a certificate for all who come after.',
  legend: { compare: 'steps up now', active: 'handed out' },
  inputs: [num('n', 'Runners', 5, 1, 5)],
  random: () => ({ n: String(rint(1, 5)) }),
  plain: [
    ['start', 'they stand in the order they came in'],
    ['gold', 'first place: gold'],
    ['skip', 'second place: thanked already'],
    ['bronze', 'third place: bronze'],
    ['rest', 'all the others: a certificate'],
  ],
  play: (t, v) => {
    const n = whole(v.n, 1, 5, 'a number of runners')
    const R = t.array('row', RUNNERS.slice(0, n), { label: 'in the order they came in', index: false })
    const P = t.grid('prizes', [['', '', '']], { label: 'handed out', colLabels: ['gold', 'bronze', 'paper'], dense: true })
    const at = (i: number) => {
      R.clear()
      P.clear()
      if (i < n) R.role(i, 'compare')
    }
    const give = (c: number, x: string) => {
      P.set(0, c, x)
      P.role(0, c, 'active')
    }
    t.step('start', `${n === 1 ? 'One runner' : `${n} runners`} at the finish. The one with the prizes knows no names.`)
    at(0)
    give(0, RUNNERS[0])
    t.step('gold', `Whoever stands first gets gold. Today that is ${RUNNERS[0]}.`)
    at(1)
    t.step('skip', n > 1 ? `${RUNNERS[1]} got silver from somebody else. Pass on, but count the place.` : 'Nobody stands there. The place still counts.')
    at(2)
    give(1, n > 2 ? RUNNERS[2] : '–')
    t.step('bronze', n > 2 ? `Whoever stands third gets bronze: ${RUNNERS[2]}.` : 'There is no third runner, so the bronze is not handed out.')
    R.clear()
    P.clear()
    for (let i = 3; i < n; i++) R.role(i, 'compare')
    give(2, n > 3 ? String(n - 3) : '0')
    t.step('rest', n > 3 ? `Everybody who is left: ${RUNNERS.slice(3, n).join(' and ')}. Nobody has to count them beforehand.` : 'Nobody is left. The pile of certificates stays as it is.')
  },
})

const DAYS = [['map', 'key', 'cup', 'pen'], ['pen', 'cup', 'key', 'map']]

/** By name: the order in the bag may change, the name does not. */
const bag = story({
  id: 'pl-js-des-story-bag',
  title: 'The key, please',
  blurb: 'Two days, the same four things, packed in another order.',
  legend: { pick: 'the key', compare: 'taken out' },
  inputs: [{ name: 'by', label: 'Take it by', type: 'string', default: 'place', hint: 'place or name' }],
  random: () => ({ by: ['place', 'name'][rint(0, 1)] }),
  plain: [
    ['pack', 'the bag is packed'],
    ['place', '    by place: the second from the top'],
    ['name', '    by name: whatever is called “key”'],
    ['door', 'at the door: does it open?'],
  ],
  play: (t, v) => {
    const place = oneOf(v.by, ['place', 'name']) === 'place'
    const B = t.array('bag', DAYS[0], { label: 'the bag, from the top', index: false })
    const H = t.array('hand', [''], { label: 'in your hand', index: false })
    DAYS.forEach((day, d) => {
      B.clear()
      H.clear()
      day.forEach((x, i) => B.set(i, x))
      H.set(0, '')
      t.step('pack', d ? 'The next day. The same things, in another order.' : 'Four things. The key is the second from the top.')
      const at = place ? 1 : day.indexOf('key')
      B.role(at, 'compare')
      H.set(0, day[at])
      H.role(0, day[at] === 'key' ? 'pick' : 'compare')
      t.step(place ? 'place' : 'name', place ? `The second from the top is the ${day[at]}.` : `The key lies at place ${at + 1} today. You did not have to know that.`)
      t.step('door', day[at] === 'key' ? 'The door opens.' : `A ${day[at]} opens no door. The place is right, and the thing is wrong.`)
    })
  },
})

const RULES = ['quiet', 'door', 'pool']
/** The house's sheet, copied, with your own word below. */
const rules = story({
  id: 'pl-js-des-story-rules',
  title: 'The rules of the hostel',
  blurb: 'Copy the sheet of the house, then write your own change below.',
  legend: { compare: 'read', active: 'written on your sheet' },
  inputs: [
    { name: 'what', label: 'You change', type: 'string', default: 'quiet', hint: RULES.join(', ') },
    num('at', 'To this hour', 23, 1, 24),
  ],
  random: () => ({ what: RULES[rint(0, 2)], at: String(rint(18, 24)) }),
  plain: [
    ['start', 'the sheet of the house hangs there'],
    ['copy', 'copy it all, line by line'],
    ['mine', 'write your change below'],
    ['read', 'on each point, the last word counts'],
  ],
  play: (t, v) => {
    const what = oneOf(v.what, RULES)
    const at = whole(v.at, 1, 24, 'an hour')
    const c = RULES.indexOf(what)
    const G = t.grid('g', [[22, 24, '–'], ['', '', ''], ['', '', '']], { rowLabels: ['house', 'copied', 'below'], colLabels: ['quiet', 'door', 'pool'], dense: true })
    t.step('start', 'Quiet from 22, the door shuts at 24. No word about the pool.')
    G.role(0, 0, 'compare').role(0, 1, 'compare')
    G.set(1, 0, 22)
    G.set(1, 1, 24)
    G.role(1, 0, 'active').role(1, 1, 'active')
    t.step('copy', 'A sheet of your own now, with the same rules.')
    G.clear()
    G.set(2, c, at)
    G.role(2, c, 'active')
    t.step('mine', c === 2 ? `You write: pool until ${at}. That is a new point.` : `You write: ${what === 'quiet' ? 'quiet from' : 'the door shuts at'} ${at}.`)
    G.clear()
    RULES.forEach((_, i) => {
      if (i === c) G.role(2, i, 'active')
      else if (i < 2) G.role(1, i, 'active')
    })
    t.step('read', `${c === 2 ? 'Three points count for you now' : `For you, ${at} counts, because it stands lower`}. The sheet of the house is as clean as before.`)
  },
})

const SAID = ['nothing', 'cold', 'big', 'both']
/** Say only what is special. */
const tea = story({
  id: 'pl-js-des-story-tea',
  title: 'One chai, please',
  blurb: 'What you don’t say is as usual. The seller knows what is usual.',
  legend: { active: 'you said it', done: 'as usual' },
  inputs: [{ name: 'say', label: 'You add', type: 'string', default: 'cold', hint: 'nothing, cold, big or both' }],
  random: () => ({ say: SAID[rint(0, 3)] }),
  plain: [
    ['order', 'you say what you want'],
    ['said', 'was it said? then do it like that'],
    ['usual', 'not said? then as usual'],
    ['cup', 'here is your tea'],
  ],
  play: (t, v) => {
    const say = oneOf(v.say, SAID)
    const cold = say === 'cold' || say === 'both'
    const big = say === 'big' || say === 'both'
    const G = t.grid('g', [['small', 'hot'], [big ? 'big' : '', cold ? 'cold' : ''], ['', '']], { rowLabels: ['usual', 'you said', 'the cup'], colLabels: ['size', 'heat'], dense: true })
    t.step('order', say === 'nothing' ? '“A chai, please.” No more than that.' : `“A chai, please, ${[big && 'a big one', cold && 'but cold'].filter(Boolean).join(', ')}.”`)
    ;[[big, 'big', 'small', 'size'], [cold, 'cold', 'hot', 'heat']].forEach(([yes, mine, usual, name], c) => {
      G.clear()
      G.set(2, c, (yes ? mine : usual) as string)
      G.role(yes ? 1 : 0, c, yes ? 'active' : 'done').role(2, c, yes ? 'active' : 'done')
      t.step(yes ? 'said' : 'usual', yes ? `The ${name}: you said ${mine}, so ${mine} it is.` : `The ${name}: no word about it. As usual, ${usual}.`)
    })
    G.clear()
    t.step('cup', say === 'both' ? 'A big, cold chai. You named both, in any order.' : say === 'nothing' ? 'A small, hot chai. One word was enough.' : 'You named one thing, and only that one is different.')
  },
})

export const stories: Algorithm[] = [race, bag, rules, tea]
