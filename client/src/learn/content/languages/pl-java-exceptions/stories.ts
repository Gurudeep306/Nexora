import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { num, story, whole } from '../../dsa/story'
import { oneOf } from '../own'

/* Exceptions, before any code: a complaint that climbs, and a fridge door. */

const DESK = ['help', 'boss', 'owner']
const NAME = ['The assistant', 'The manager', 'The owner']
const MAY = [5, 50, 100]
/** throws: the question goes up until somebody can decide. */
const refund = story({
  id: 'pl-java-ex-story-refund',
  title: 'Who can give the money back?',
  blurb: 'The assistant may decide up to 5 hundred, the manager up to 50, the owner about everything.',
  legend: { active: 'asked now', dim: 'can’t decide', pick: 'decides' },
  inputs: [num('x', 'Your refund, in hundreds', 20, 1, 100)],
  random: () => ({ x: String([3, 20, 80][rint(0, 2)]) }),
  plain: [
    ['start', 'you ask at the desk'],
    ['up', 'too much for this one: go one up'],
    ['yes', 'this one may decide: settled here'],
  ],
  play: (t, v) => {
    const x = whole(v.x, 1, 100, 'a refund')
    const G = t.grid('shop', [[...DESK], [...MAY]], { label: 'who may decide', rowLabels: ['who', 'up to'], colLabels: ['', '', ''], dense: true })
    G.role(0, 0, 'active')
    t.step('start', `You want ${x} hundred back, and ask the assistant.`)
    for (let i = 0; i < 3; i++) {
      G.clear()
      for (let k = 0; k < i; k++) G.role(0, k, 'dim')
      if (x <= MAY[i]) {
        G.role(0, i, 'pick')
        t.step('yes', `${NAME[i]} may decide up to ${MAY[i]}, and settles it.${i < 2 ? ' Those further up never hear of it.' : ' There is nobody above who could.'}`)
        return
      }
      G.role(0, i, 'active')
      t.step('up', `${NAME[i]} may decide only up to ${MAY[i]}. So the question goes up, as it is.`)
    }
  },
})

/** try with resources: a spring shuts the door, whatever happens. */
const fridge = story({
  id: 'pl-java-ex-story-fridge',
  title: 'The fridge door',
  blurb: 'Two kitchens. In the second one, the door has a spring.',
  legend: { active: 'happens now', done: 'shut', removed: 'left open' },
  inputs: [{ name: 's', label: 'The phone rings', type: 'string', default: 'yes', hint: 'yes or no' }],
  random: () => ({ s: ['yes', 'no'][rint(0, 1)] }),
  plain: [
    ['start', 'both doors are shut'],
    ['open', 'open the door, and take the milk'],
    ['ring', 'the phone rings: run'],
    ['shut', 'nothing happens: you shut the door'],
    ['done', 'look at the two doors'],
  ],
  play: (t, v) => {
    const ring = oneOf(v.s, ['yes', 'no']) === 'yes'
    const G = t.grid('doors', [['shut'], ['shut']], { label: 'the doors', rowLabels: ['no spring', 'spring'], colLabels: [''], dense: true })
    t.step('start', 'The plan is the same in both: open, take the milk, shut the door as the last thing.')
    G.set(0, 0, 'open')
    G.set(1, 0, 'open')
    t.step('open', 'Both doors are open. You have the milk in your hand.')
    G.set(1, 0, 'shut')
    G.role(1, 0, 'done')
    if (ring) {
      G.role(0, 0, 'removed')
      t.step('ring', 'The phone! You run, and never get to the last thing on the plan. The spring pulls its door shut.')
    } else {
      G.set(0, 0, 'shut')
      G.role(0, 0, 'done')
      t.step('shut', 'Nothing gets in the way. You shut one door, the spring shuts the other.')
    }
    t.step('done', ring ? 'The first door is open all night. The last line of a plan helps only if you get there.' : 'Both are shut. On a quiet day, you don’t notice that one of the doors is a risk.')
  },
})

export const stories: Algorithm[] = [refund, fridge]
