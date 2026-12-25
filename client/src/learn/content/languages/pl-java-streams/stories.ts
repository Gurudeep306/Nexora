import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { num, story, whole } from '../../dsa/story'
import { words } from '../javaInput'

/* Streams, before any code: a post office, a juice stall, and three shopping bags. */

const TOWNS = ['Agra', 'Pune', 'Surat']

/** groupingBy: the town on the letter decides, and opens its bag when needed. */
const post = story({
  id: 'pl-java-st-story-post',
  title: 'A bag for each town',
  blurb: 'Letters come one after another. Nobody has planned the bags.',
  legend: { active: 'this letter', new: 'a new bag', write: 'one more in it' },
  inputs: [{ name: 's', label: 'Towns on the letters (2 to 5)', type: 'string', default: 'Pune Agra Pune Surat Pune', hint: 'names of up to 5 letters' }],
  random: () => ({ s: Array.from({ length: rint(3, 5) }, () => TOWNS[rint(0, 2)]).join(' ') }),
  plain: [
    ['start', 'a heap of letters, and no bag yet'],
    ['open', 'first letter for a town: open a bag'],
    ['add', 'its bag is there: put the letter in'],
    ['done', 'every letter is in a bag'],
  ],
  snug: true,
  play: (t, v) => {
    const towns = words(v.s, 2, 5, 5)
    const L = t.array('letters', towns.map((_, i) => i + 1), { label: 'the letters', index: false })
    const B = t.map('bags', { label: 'the bags, with the letters in them' })
    t.step('start', `${towns.length} letters. The only thing to read is the town.`)
    towns.forEach((x, i) => {
      L.clear()
      B.clear()
      for (let k = 0; k < i; k++) L.role(k, 'done')
      L.role(i, 'active')
      const had = B.get(x)
      B.set(x, had === undefined ? `${i + 1}` : `${had}, ${i + 1}`)
      B.mark(x, had === undefined ? 'new' : 'write')
      t.step(had === undefined ? 'open' : 'add', had === undefined ? `Letter ${i + 1} goes to ${x}. No bag for ${x} yet, so open one.` : `Letter ${i + 1} goes to ${x} too. Into the same bag.`)
    })
    L.clear()
    B.clear()
    t.step('done', `${B.size} bag${B.size === 1 ? '' : 's'}, and nobody had to know the towns beforehand. One rule was enough: read the town.`)
  },
})

/** Lazy: an orange is touched only when a customer asks. */
const juice = story({
  id: 'pl-java-st-story-juice',
  title: 'No customer, no work',
  blurb: 'Four oranges in the sack. Each has to be washed, cut and pressed.',
  legend: { active: 'being done', done: 'done' },
  inputs: [num('n', 'Customers today', 2, 0, 3)],
  random: () => ({ n: String(rint(0, 3)) }),
  plain: [
    ['start', 'the stall is open, nothing is done yet'],
    ['wash', 'a customer asks: wash one orange'],
    ['cut', 'cut the same orange'],
    ['press', 'press it, and hand over the glass'],
    ['done', 'closing time'],
  ],
  snug: true,
  play: (t, v) => {
    const n = whole(v.n, 0, 3, 'a number of customers')
    const JOBS = ['wash', 'cut', 'press']
    const G = t.grid('stall', Array.from({ length: 4 }, () => ['', '', '']), { label: 'work on each orange', rowLabels: ['1', '2', '3', '4'], colLabels: JOBS })
    t.step('start', 'Everything is ready, and nobody works. Why press juice that no one wants?')
    const say = [(c: number) => `Customer ${c} asks for a glass. Only now is orange ${c} washed.`, (c: number) => `Orange ${c} is cut. The others are still in the sack.`, (c: number) => `Orange ${c} is pressed. Here is your glass.`]
    for (let c = 0; c < n; c++)
      JOBS.forEach((job, k) => {
        G.keep('done')
        for (let j = 0; j < k; j++) G.role(c, j, 'done')
        if (k === 0 && c) G.role(c - 1, 2, 'done')
        G.set(c, k, '✓')
        G.role(c, k, 'active')
        t.step(job, say[k](c + 1))
      })
    G.clear()
    for (let c = 0; c < n; c++) for (let k = 0; k < 3; k++) G.role(c, k, 'done')
    t.step('done', n ? `${n * 3} small jobs for ${n} glass${n === 1 ? '' : 'es'}. Doing all the washing first, then all the cutting, would have taken 12.` : 'Nobody came, and nothing was done. That is exactly right.')
  },
})

/** flatMap: many bags, one table. */
const bags = story({
  id: 'pl-java-st-story-bags',
  title: 'Three bags, one table',
  blurb: 'What can we cook? For that, the bags have to be emptied.',
  legend: { new: 'just put down' },
  inputs: [{ name: 's', label: 'Bags, split by /', type: 'string', default: 'dal egg / / tea fig', hint: '2 or 3 bags, up to 5 things in all, up to 4 letters each' }],
  random: () => ({ s: ['dal egg / tea / fig', 'tea / / dal egg', 'fig egg dal / tea'][rint(0, 2)] }),
  plain: [
    ['start', 'closed bags, and an empty table'],
    ['tip', 'tip the next bag out onto the table'],
    ['none', 'an empty bag: nothing falls out'],
    ['done', 'one row of things, no bags left'],
  ],
  snug: true,
  play: (t, v) => {
    const inside = String(v.s ?? '').split('/').map((b) => b.trim().split(/\s+/).filter(Boolean))
    const all = inside.flat()
    if (inside.length < 2 || inside.length > 3 || !all.length || all.length > 5 || all.some((x) => x.length > 4)) throw new Error('Type 2 or 3 bags with / between them, and 1 to 5 things in all, each of up to 4 letters.')
    const B = t.array('bags', inside.map((b) => b.length), { label: 'the bags: how many things in each', index: false })
    const T = t.array('table', [], { label: 'the table', capacity: all.length, index: false })
    t.step('start', `${inside.length} bags. If you count them, you know nothing about dinner.`)
    inside.forEach((b, i) => {
      B.clear()
      T.clear()
      B.role(i, 'active')
      for (const x of b) {
        T.push(x)
        T.role(T.length - 1, 'new')
      }
      if (b.length) t.step('tip', `Bag ${i + 1}: ${b.join(' and ')}. Onto the table, behind the rest.`)
      else t.step('none', `Bag ${i + 1} is empty. The table stays as it is.`)
    })
    B.clear()
    T.clear()
    t.step('done', `${all.length} thing${all.length === 1 ? '' : 's'} in one row. Which bag they came from no longer matters.`)
  },
})

export const stories: Algorithm[] = [post, juice, bags]
