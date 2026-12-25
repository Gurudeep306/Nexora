import type { Algorithm } from '../../../engine/types'
import { rarr, rint } from '../../../algorithms/util'
import { num, story, whole, wholes } from '../../dsa/story'

/* Sorting, before any code: children back to back, two rounds of sorting cards, and an old scale. */

/** Comparable: only ever two children, back to back. */
const back = story({
  id: 'pl-java-so-story-back',
  title: 'Back to back',
  blurb: 'Each child joins the line at the right, and goes left past everyone who is taller.',
  legend: { compare: 'back to back' },
  inputs: [{ name: 'cm', label: 'Heights in cm (2 to 4 numbers)', type: 'array', default: '142 130 138', maxLen: 4 }],
  random: () => ({ cm: rarr(rint(3, 4), 120, 150).join(' ') }),
  plain: [
    ['start', 'the first child stands alone'],
    ['shorter', 'shorter: change places'],
    ['stay', 'not shorter: stay here'],
    ['done', 'the line is in order'],
  ],
  snug: true,
  play: (t, v) => {
    const cm = wholes(v.cm, 50, 250, 2, 4)
    const L = t.array('line', [cm[0]], { label: 'the line, in cm', bars: true, index: false, capacity: cm.length })
    t.step('start', `Nobody has a ruler. The first child, ${cm[0]} cm, stands there.`)
    for (let i = 1; i < cm.length; i++) {
      L.clear()
      L.push(cm[i])
      let k = i
      while (k > 0) {
        const other = Number(L.get(k - 1))
        L.clear()
        L.role(k, 'compare')
        L.role(k - 1, 'compare')
        if (cm[i] >= other) {
          t.step('stay', `${cm[i]} next to ${other}: ${cm[i] === other ? 'the same height' : 'taller'}. Stay here.`)
          break
        }
        L.swap(k, k - 1)
        t.step('shorter', `${cm[i]} next to ${other}: shorter. They change places.`)
        k--
      }
    }
    L.clear()
    t.step('done', 'In order, and all it took was one question, again and again: which of you two is shorter?')
  },
})

const NAMES = ['Asha', 'Dev', 'Ela', 'Om', 'Ravi']
/** Stable: dealing onto piles never lets two cards of a class pass each other. */
const deal = story({
  id: 'pl-java-so-story-deal',
  title: 'First by name, then by class',
  blurb: 'The cards are in order of names. Now they go onto one pile for each class.',
  legend: { active: 'this card', new: 'laid down' },
  inputs: [{ name: 'c', label: 'Class of Asha, Dev, Ela, Om, Ravi (1 to 3)', type: 'array', default: '2 1 2 1 2', maxLen: 5 }],
  random: () => ({ c: rarr(5, 1, 3).join(' ') }),
  plain: [
    ['start', 'the cards lie in order of names'],
    ['lay', 'lay the next card on the pile of its class'],
    ['done', 'look at the names within each pile'],
  ],
  snug: true,
  play: (t, v) => {
    const c = wholes(v.c, 1, 3, 5, 5)
    const all = [1, 2, 3].filter((k) => c.includes(k))
    const G = t.grid('cards', [NAMES, [...c]], { label: 'the cards: a name, and a class', rowLabels: ['', ''], colLabels: ['', '', '', '', ''], dense: true })
    const piles = new Map(all.map((k) => [k, t.array(`p${k}`, [], { label: `class ${k}`, capacity: c.filter((x) => x === k).length, index: false, inline: true })]))
    t.step('start', 'Sorted by name already. Will that order survive?')
    c.forEach((k, i) => {
      G.clear()
      for (const p of piles.values()) p.clear()
      G.role(0, i, 'active')
      const P = piles.get(k)!
      P.push(NAMES[i])
      P.role(P.length - 1, 'new')
      t.step('lay', `${NAMES[i]} is in class ${k}${P.length > 1 ? `, and goes behind ${P.get(P.length - 2)}` : ''}.`)
    })
    G.clear()
    for (const p of piles.values()) p.clear()
    t.step('done', 'Within each class the names are still in order. No card ever passed another one of its class.')
  },
})

/** Overflow: the needle of an old scale runs round. */
const scale = story({
  id: 'pl-java-so-story-scale',
  title: 'The needle runs round',
  blurb: 'This old scale knows only 1 to 5. After 5, the needle comes to 1 again.',
  legend: { active: 'the needle' },
  inputs: [num('a', 'First parcel, kg', 6, 1, 9), num('b', 'Second parcel, kg', 4, 1, 9)],
  random: () => ({ a: String(rint(1, 9)), b: String(rint(1, 9)) }),
  plain: [
    ['start', 'the numbers on the scale'],
    ['first', 'put the first parcel on, and read'],
    ['second', 'put the second one on, and read'],
    ['done', 'compare what you read with what is true'],
  ],
  play: (t, v) => {
    const kg = [whole(v.a, 1, 9, 'a weight'), whole(v.b, 1, 9, 'a weight')]
    const shows = kg.map((x) => ((x - 1) % 5) + 1)
    const D = t.array('dial', [1, 2, 3, 4, 5], { label: 'the scale', index: false })
    t.step('start', 'The scale ends at 5. Nothing stops you from putting more on it.')
    kg.forEach((x, i) => {
      D.clear()
      D.role(shows[i] - 1, 'active')
      t.step(i ? 'second' : 'first', x > 5 ? `${x} kg: the needle passes 5, begins again, and shows ${shows[i]}.` : `${x} kg: the needle shows ${shows[i]}.`)
    })
    D.clear()
    const sign = (p: number, q: number) => (p === q ? 'they weigh the same' : `the ${p > q ? 'first' : 'second'} is heavier`)
    const said = sign(shows[0], shows[1])
    const real = sign(kg[0], kg[1])
    t.step('done', said === real ? `The scale says: ${said}. That is right, ${kg.some((x) => x > 5) ? 'but only by luck' : 'because both were small enough'}.` : `The scale says: ${said}. The truth: ${real}. And nothing warned you.`)
  },
})

export const stories: Algorithm[] = [back, deal, scale]
