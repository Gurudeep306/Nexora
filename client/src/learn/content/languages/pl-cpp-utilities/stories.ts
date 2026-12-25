import type { Algorithm } from '../../../engine/types'
import { rarr, rint } from '../../../algorithms/util'
import { num, story, whole, wholes } from '../../dsa/story'

/* pair, tuple, optional and ranges, before any code: the everyday problem of each page, played out. */

/** One walk, two answers, one slip. */
const weather = story({
  id: 'pl-cpp-uti-story-weather',
  title: 'The lowest and the highest',
  blurb: 'Read the thermometer all day, and hand over one slip of paper in the evening.',
  legend: { active: 'this reading', write: 'changed' },
  inputs: [{ name: 'temps', label: 'Readings in °C (2 to 5 numbers)', type: 'array', default: '24 19 31 28', maxLen: 5 }],
  random: () => ({ temps: rarr(rint(3, 5), 5, 42).join(' ') }),
  plain: [
    ['start', 'both numbers begin with the first'],
    ['low', 'lower than the lowest: write it left'],
    ['high', 'higher than the highest: write it right'],
    ['same', 'in between: change nothing'],
    ['done', 'hand over the slip, with both'],
  ],
  play: (t, v) => {
    const a = wholes(v.temps, -50, 60, 2, 5)
    const T = t.array('temps', a, { label: 'readings of the day', index: false })
    const S = t.array('slip', [a[0], a[0]], { label: 'the slip: lowest, highest', index: false })
    T.role(0, 'active')
    t.step('start', `The first reading is ${a[0]}. So far it is the lowest and the highest.`)
    for (let i = 1; i < a.length; i++) {
      const [lo, hi] = S.values() as number[]
      T.clear()
      S.clear()
      if (a[i] < lo) {
        S.set(0, a[i])
        S.role(0, 'write')
        t.step('low', `${a[i]} is lower than ${lo}. It becomes the lowest.`)
      } else if (a[i] > hi) {
        S.set(1, a[i])
        S.role(1, 'write')
        t.step('high', `${a[i]} is higher than ${hi}. It becomes the highest.`)
      } else {
        T.role(i, 'active')
        t.step('same', `${a[i]} lies between ${lo} and ${hi}. The slip stays as it is.`)
      }
    }
    T.clear()
    S.clear()
    t.step('done', `One slip with two numbers: ${S.get(0)} and ${S.get(1)}. They leave together, always in this order.`)
  },
})

/** The first difference decides. */
const dates = story({
  id: 'pl-cpp-uti-story-dates',
  title: 'Whose birthday was first?',
  blurb: 'Compare the largest part first. Go on only while the parts are equal.',
  legend: { compare: 'being compared', dim: 'never looked at', pick: 'born earlier' },
  inputs: [num('month', 'Month Om was born in', 5, 1, 12)],
  random: () => ({ month: String(rint(1, 6)) }),
  plain: [
    ['start', 'two dates: year, month, day'],
    ['look', 'compare the next part'],
    ['equal', '    equal: go on to the part behind it'],
    ['differ', '    different: that settles it'],
  ],
  play: (t, v) => {
    const om = [2004, whole(v.month, 1, 12, 'a month'), 2]
    const zoe = [2004, 3, 14]
    const G = t.grid('dates', [om, zoe], { label: 'two birthdays', rowLabels: ['Om', 'Zoe'], colLabels: ['year', 'month', 'day'], dense: true })
    t.step('start', `Om was born on ${om[2]}.${om[1]}.${om[0]}, Zoe on 14.3.2004. Who is older?`)
    const parts = ['years', 'months', 'days']
    for (let c = 0; c < 3; c++) {
      G.clear()
      G.role(0, c, 'compare')
      G.role(1, c, 'compare')
      t.step('look', `The ${parts[c]}: ${om[c]} and ${zoe[c]}.`)
      if (om[c] === zoe[c]) {
        t.step('equal', `Equal. The ${parts[c]} say nothing, so look at the ${parts[c + 1]}.`)
        continue
      }
      const first = om[c] < zoe[c] ? 0 : 1
      G.clear()
      for (let k = c + 1; k < 3; k++) for (const r of [0, 1]) G.role(r, k, 'dim')
      G.role(first, c, 'pick')
      t.step('differ', `Different: ${first ? 'Zoe' : 'Om'} was born earlier.${c < 2 ? ' The days were never compared.' : ''}`)
      return
    }
  },
})

/** Zero is an answer. An empty box is another one. */
const shop = story({
  id: 'pl-cpp-uti-story-shop',
  title: 'How many are left?',
  blurb: 'The shop hands you a small box. There is a number in it, or nothing at all.',
  legend: { active: 'looking here', pick: 'the answer', done: 'looked at' },
  inputs: [{ name: 'thing', label: 'You ask for (pen, cup, hat or something else)', type: 'string', default: 'hat' }],
  random: () => ({ thing: ['pen', 'cup', 'hat', 'bat'][rint(0, 3)] }),
  plain: [
    ['ask', 'ask for one thing'],
    ['look', 'is it on this shelf?'],
    ['full', '    yes: put its number in the box'],
    ['empty', 'on no shelf: hand over an empty box'],
    ['open', 'look into the box before you use it'],
  ],
  play: (t, v) => {
    const thing = String(v.thing ?? '').trim().toLowerCase()
    if (!/^[a-z]{1,8}$/.test(thing)) throw new Error('Use one short word, such as cup.')
    const things = ['pen', 'cup', 'hat']
    const left = [12, 4, 0]
    const S = t.array('shelf', things, { label: 'what the shop sells', index: false })
    t.array('left', left, { label: 'how many are left', index: false })
    const B = t.array('box', [], { label: 'the box you get', capacity: 1, index: false })
    t.step('ask', `“How many of the ${thing} are left, please?”`)
    for (let i = 0; i < 3; i++) {
      S.clear()
      for (let k = 0; k < i; k++) S.role(k, 'done')
      S.role(i, 'active')
      const hit = things[i] === thing
      t.step('look', `This shelf: ${things[i]}. ${hit ? 'That is it.' : 'No.'}`)
      if (!hit) continue
      S.clear()
      B.push(left[i])
      B.role(0, 'pick')
      t.step('full', `The box gets the number ${left[i]}.`)
      t.step('open', left[i] ? `You look inside: ${left[i]}.` : 'You look inside: a 0. They sell it, and it is sold out. That is an answer.')
      return
    }
    S.clear()
    t.step('empty', 'It is on no shelf. The box stays empty, and is handed over like that.')
    t.step('open', 'You look inside: nothing. They don’t sell it. Nobody could take that for a 0.')
  },
})

/** Work starts with the order. */
const kitchen = story({
  id: 'pl-cpp-uti-story-kitchen',
  title: 'Cooked when ordered',
  blurb: 'Six dishes are on the menu. Each goes through two steps, but only when someone wants it.',
  legend: { active: 'being made', done: 'served', dim: 'never made' },
  inputs: [num('guests', 'Guests tonight', 2, 1, 5)],
  random: () => ({ guests: String(rint(1, 5)) }),
  plain: [
    ['menu', 'write the menu. nothing is cooked'],
    ['order', 'a guest orders the next dish'],
    ['cut', '    cut what it needs'],
    ['cook', '    cook it, and serve it'],
    ['done', 'no guest left: go home'],
  ],
  play: (t, v) => {
    const guests = whole(v.guests, 1, 5, 'a number of guests')
    const M = t.array('menu', ['dal', 'pav', 'egg', 'pie', 'tea', 'bun'], { label: 'the menu', index: false, dense: true })
    const W = t.array('work', [0], { label: 'steps of work so far', index: false })
    let work = 0
    t.step('menu', 'The menu is written. Six dishes, and no work done yet.')
    for (let i = 0; i < guests; i++) {
      const dish = M.get(i)
      M.clear()
      for (let k = 0; k < i; k++) M.role(k, 'done')
      M.role(i, 'active')
      t.step('order', `Guest ${i + 1} wants the next dish: ${dish}.`)
      W.set(0, ++work)
      t.step('cut', `The ${dish} is prepared. Only this one.`)
      W.set(0, ++work)
      t.step('cook', `The ${dish} is cooked and served. Now the kitchen waits again.`)
    }
    M.clear()
    for (let k = 0; k < 6; k++) M.role(k, k < guests ? 'done' : 'dim')
    t.step('done', `${work} steps of work. Making the whole menu first would have been 12.`)
  },
})

export const stories: Algorithm[] = [weather, dates, shop, kitchen]
