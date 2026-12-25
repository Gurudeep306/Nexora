import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { num, story, whole } from '../../dsa/story'
import { oneOf } from '../own'

/*
 * Objects, before any code: an address with a gap, a second key to one flat,
 * an age that goes out of date, and a price list read line by line.
 */

const ADDRESS = [['town', 'Goa'], ['street', 'Sea Rd'], ['house', '12'], ['floor', '3']]

/** A path that may end early. */
const courier = story({
  id: 'pl-js-obj-story-courier',
  title: 'The courier reads an address',
  blurb: 'From the large to the small. What if a line is missing?',
  legend: { active: 'read now', compare: 'nothing there', dim: 'not asked any more' },
  inputs: [{ name: 'gap', label: 'Missing', type: 'string', default: 'floor', hint: 'nothing, floor, house or street' }],
  random: () => ({ gap: ['nothing', 'floor', 'house', 'street'][rint(0, 3)] }),
  plain: [
    ['start', 'an address, from large to small'],
    ['read', 'read the next line, and go there'],
    ['gap', 'nothing there: stop, and note it'],
    ['done', 'every line was there: ring the bell'],
  ],
  play: (t, v) => {
    const gap = oneOf(v.gap, ['nothing', 'floor', 'house', 'street'])
    const at = ADDRESS.findIndex(([k]) => k === gap)
    const G = t.grid('a', ADDRESS.map(([, x], i) => [i === at || (at > 0 && i > at) ? '' : x]), { rowLabels: ADDRESS.map(([k]) => k), colLabels: ['address'], dense: true })
    t.step('start', 'Each line lies inside the one above it: a street in a town, a house in a street.')
    for (let i = 0; i < 4; i++) {
      G.clear()
      if (i === at) {
        G.role(i, 0, 'compare')
        for (let k = i + 1; k < 4; k++) G.role(k, 0, 'dim')
        t.step('gap', i === 3 ? 'No floor. The courier notes “no floor” and is not upset: many houses have only one.' : `No ${ADDRESS[i][0]}. It makes no sense to ask what is inside it. The courier notes “not given”.`)
        return
      }
      G.role(i, 0, 'active')
      t.step('read', `The ${ADDRESS[i][0]}: ${ADDRESS[i][1]}.`)
    }
    G.clear()
    t.step('done', 'All four lines were there, so the path goes down to the floor.')
  },
})

const COLOURS = ['red', 'blue', 'green']
/** One flat with two keys, or two flats. */
const flat = story({
  id: 'pl-js-obj-story-flat',
  title: 'A second key, or a second flat',
  blurb: 'Your friend paints a wall. What do you see when you come home?',
  legend: { active: 'painted now', compare: 'you look', done: 'yours' },
  inputs: [
    { name: 'give', label: 'You give', type: 'string', default: 'key', hint: 'key, or flat (one like yours)' },
    { name: 'paint', label: 'The paint', type: 'string', default: 'red', hint: COLOURS.join(', ') },
  ],
  random: () => ({ give: ['key', 'flat'][rint(0, 1)], paint: COLOURS[rint(0, 2)] }),
  plain: [
    ['start', 'your flat, with a white wall'],
    ['key', '    you give a key to your flat'],
    ['flat', '    or you have one built like it'],
    ['paint', 'the friend paints the wall'],
    ['home', 'you come home and look'],
  ],
  play: (t, v) => {
    const key = oneOf(v.give, ['key', 'flat']) === 'key'
    const paint = oneOf(v.paint, COLOURS)
    const G = t.grid('g', [['A', 'white'], ['', '']], { rowLabels: ['you', 'friend'], colLabels: ['flat', 'its wall'], dense: true })
    G.role(0, 0, 'done')
    t.step('start', 'You live in flat A. Its wall is white.')
    G.set(1, 0, key ? 'A' : 'B')
    G.set(1, 1, 'white')
    t.step(key ? 'key' : 'flat', key ? 'The friend has a key to flat A now. No flat was built.' : 'Flat B looks just like yours, but it is another one.')
    G.clear()
    G.set(1, 1, paint)
    G.role(1, 1, 'active')
    if (key) {
      G.set(0, 1, paint)
      G.role(0, 1, 'active')
    }
    t.step('paint', key ? `The wall of flat A is ${paint}. There is only this one.` : `The wall of flat B is ${paint}.`)
    G.clear()
    G.role(0, 1, 'compare')
    t.step('home', key ? `You find a ${paint} wall. Nobody touched “your” flat, only “the” flat.` : 'Your wall is white. The two flats were alike once, and now each goes its own way.')
  },
})

/** Written down, or worked out when asked. */
const age = story({
  id: 'pl-js-obj-story-age',
  title: 'The age on the form',
  blurb: 'Filled in when you were 20. Somebody reads it some years later.',
  legend: { active: 'read now', compare: 'out of date', pick: 'right' },
  inputs: [num('years', 'Years later', 3, 0, 9)],
  random: () => ({ years: String(rint(0, 9)) }),
  plain: [
    ['fill', 'fill in the birth year and the age'],
    ['wait', 'the form lies in a drawer'],
    ['read', 'read the age that was written'],
    ['count', 'or work it out from the year'],
  ],
  play: (t, v) => {
    const years = whole(v.years, 0, 9, 'a number of years')
    const G = t.grid('f', [['2006', '20', '']], { label: 'the form, and a look at the calendar', colLabels: ['born', 'age', 'this year'], dense: true })
    G.set(0, 2, 2026)
    G.role(0, 0, 'active').role(0, 1, 'active')
    t.step('fill', 'Born in 2006, and 20 years old. Both are right in 2026.')
    G.clear()
    G.set(0, 2, 2026 + years)
    t.step('wait', years ? `${years === 1 ? 'A year goes' : `${years} years go`} by. Nobody takes out the form to change it.` : 'It is still the same year.')
    G.role(0, 1, years ? 'compare' : 'pick')
    t.step('read', years ? `The form says 20. That was true ${years === 1 ? 'a year' : `${years} years`} ago.` : 'The form says 20. That is still right.')
    G.clear()
    G.role(0, 0, 'active').role(0, 2, 'active')
    t.step('count', `From 2006 to ${2026 + years} it is ${20 + years}. The birth year is never out of date, so this is always right.`)
  },
})

const WALL: [string, number][] = [['tea', 10], ['rice', 30], ['milk', 50], ['egg', 5]]
/** Line by line, name and price together. */
const prices = story({
  id: 'pl-js-obj-story-prices',
  title: 'What can I get for my money?',
  blurb: 'Read the wall line by line, and write down what is cheap enough.',
  legend: { compare: 'this line', pick: 'written down', dim: 'too dear' },
  inputs: [num('most', 'At most', 30, 0, 60)],
  random: () => ({ most: String([5, 10, 30, 45, 60][rint(0, 4)]) }),
  plain: [
    ['start', 'a list on the wall, an empty sheet'],
    ['yes', 'next line: cheap enough, write it'],
    ['no', 'next line: too dear, go on'],
    ['done', 'the sheet is a price list again'],
  ],
  play: (t, v) => {
    const most = whole(v.most, 0, 60, 'a price')
    const W = t.grid('w', [WALL.map(([n]) => n), WALL.map(([, p]) => p)], { label: 'on the wall', rowLabels: ['name', 'price'], colLabels: WALL.map(() => ''), dense: true })
    const S = t.grid('s', [WALL.map(() => ''), WALL.map(() => '')], { label: 'your sheet', rowLabels: ['name', 'price'], colLabels: WALL.map(() => ''), dense: true })
    const kept: string[] = []
    const dear: number[] = []
    t.step('start', `Four lines. You have ${most}, and you did not know the names beforehand.`)
    WALL.forEach(([name, p], i) => {
      W.clear()
      S.clear()
      dear.forEach((k) => W.role(0, k, 'dim').role(1, k, 'dim'))
      W.role(0, i, 'compare').role(1, i, 'compare')
      if (p <= most) {
        S.set(0, kept.length, name)
        S.set(1, kept.length, p)
        S.role(1, kept.length, 'pick')
        kept.push(name)
        t.step('yes', `${name}, ${p}: not more than ${most}. Write down both, the name and the price.`)
      } else {
        dear.push(i)
        t.step('no', `${name}, ${p}: more than ${most}. Go on.`)
      }
    })
    W.clear()
    S.clear()
    t.step('done', kept.length ? `Left on the sheet: ${kept.join(', ')}. If a fifth line comes to the wall tomorrow, the same walk finds it.` : 'The sheet is empty. That is an answer, too.')
  },
})

export const stories: Algorithm[] = [courier, flat, age, prices]
