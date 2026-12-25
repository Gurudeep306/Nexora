import type { Algorithm } from '../../../engine/types'
import { rarr, rint } from '../../../algorithms/util'
import { num, story, whole, wholes } from '../../dsa/story'

/* The JVM, before any code: a cook who learns a recipe, and the papers on a desk. */

/** JIT: slow while reading, quick by heart. */
const cook = story({
  id: 'pl-java-jv-story-cook',
  title: 'The same dish again',
  blurb: 'With the book, a dish takes 9 minutes. By heart, it takes 3. After the third time, this cook knows it.',
  legend: { active: 'cooked now' },
  inputs: [num('n', 'How often it is cooked', 5, 1, 6)],
  random: () => ({ n: String(rint(2, 6)) }),
  plain: [
    ['start', 'the book lies open'],
    ['read', 'read a line, do it, read the next'],
    ['heart', 'known by heart: no reading any more'],
    ['done', 'was the learning worth it?'],
  ],
  snug: true,
  play: (t, v) => {
    const n = whole(v.n, 1, 6, 'a number')
    const M = t.array('min', [], { label: 'minutes, each time', bars: true, index: false })
    let sum = 0
    t.step('start', 'A new dish. Nobody learns a recipe by heart before knowing if it will be cooked again.')
    for (let i = 1; i <= n; i++) {
      const min = i <= 3 ? 9 : 3
      sum += min
      M.clear()
      M.push(min)
      M.role(i - 1, 'active')
      if (i <= 3) t.step('read', `Time ${i}: line by line from the book. 9 minutes.${i === 3 ? ' By now, it sticks.' : ''}`)
      else t.step('heart', `Time ${i}: the book stays shut. 3 minutes.`)
    }
    M.clear()
    t.step('done', n > 3 ? `${sum} minutes in all, and ${n * 9} if the book were read each time. The gain grows with every dish.` : `${sum} minutes. Too few times to learn it, so nothing was gained and nothing was wasted.`)
  },
})

/** Generations: most papers go on the first evening. */
const desk = story({
  id: 'pl-java-jv-story-desk',
  title: 'The tray and the cupboard',
  blurb: 'Each number says how many evenings a paper is still needed. After two evenings in the tray, it moves to the cupboard.',
  legend: { active: 'needed one evening less', new: 'just moved here' },
  inputs: [{ name: 'a', label: 'Needed for so many evenings (2 to 5 numbers, 0 to 9)', type: 'array', default: '0 4 0 1 0', maxLen: 5 }],
  random: () => ({ a: rarr(rint(4, 5), 0, 3).join(' ') }),
  plain: [
    ['start', 'new papers lie in the tray'],
    ['first', 'evening 1: throw out what nobody needs'],
    ['second', 'evening 2: the same once more'],
    ['move', 'what is left goes into the cupboard'],
    ['done', 'the tray is empty for tomorrow'],
  ],
  snug: true,
  play: (t, v) => {
    const a = wholes(v.a, 0, 9, 2, 5)
    const T = t.array('tray', a, { label: 'the tray', capacity: a.length, index: false })
    const C = t.array('cup', [], { label: 'the cupboard', capacity: a.length, index: false })
    let gone = 0
    t.step('start', `${a.length} new papers. A 0 means: today was enough.`)
    for (const step of ['first', 'second']) {
      let out = 0
      for (let i = T.length - 1; i >= 0; i--)
        if (Number(T.get(i)) === 0) {
          T.remove(i)
          out++
        }
      T.values().forEach((x, i) => T.set(i, Number(x) - 1))
      gone += out
      const stay = T.length
      t.step(step, `${out ? `${out} into the bin.` : 'Nothing for the bin.'} ${stay ? `${stay} ${stay === 1 ? 'stays, and is' : 'stay, and are'} needed one evening less now.` : 'The tray is empty.'}`)
    }
    const left = T.values().map(Number)
    left.forEach((x, i) => {
      T.remove(0)
      C.push(x)
      C.role(i, 'new')
    })
    t.step('move', left.length ? `${left.length} paper${left.length === 1 ? ' has' : 's have'} lasted two evenings. Such papers tend to stay, so into the cupboard.` : 'Nothing lasted two evenings. The cupboard stays empty.')
    C.clear()
    t.step('done', `${gone} of ${a.length} went straight from the tray to the bin. The big cupboard was never searched.`)
  },
})

export const stories: Algorithm[] = [cook, desk]
