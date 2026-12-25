import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { num, story, whole } from '../../dsa/story'
import { words } from '../javaInput'

/* The collections, before any code: the tea stall's notes, and a list behind glass. */

const THINGS = ['tea', 'egg', 'bun', 'dal']

/** Four families: the same sales, written down in two ways. */
const stall = story({
  id: 'pl-java-col-story-stall',
  title: 'What the tea stall writes down',
  blurb: 'The same sales go into two notebooks. Each one can answer a question that the other can’t.',
  legend: { write: 'written now', compare: 'there already' },
  inputs: [{ name: 's', label: 'Sales (2 to 5 things)', type: 'string', default: 'tea egg tea bun', hint: 'things of up to 4 letters' }],
  random: () => ({ s: Array.from({ length: rint(3, 5) }, () => THINGS[rint(0, 3)]).join(' ') }),
  plain: [
    ['start', 'two empty notebooks'],
    ['new', 'a new thing: write it in both'],
    ['again', 'sold before: only in the first'],
    ['done', 'now ask the questions'],
  ],
  snug: true,
  play: (t, v) => {
    const sold = words(v.s, 2, 5, 4)
    const S = t.array('sales', [], { label: 'notebook 1: every sale, in order', capacity: sold.length })
    const K = t.array('kinds', [], { label: 'notebook 2: each thing once', capacity: sold.length, index: false })
    const seen: string[] = []
    t.step('start', 'The day begins. One notebook takes every sale, the other takes each thing only once.')
    for (const x of sold) {
      S.clear()
      K.clear()
      S.push(x)
      const at = seen.indexOf(x)
      if (at < 0) {
        seen.push(x)
        K.push(x)
        S.role(S.length - 1, 'write')
        t.step('new', `${x}: sold for the first time today. Both notebooks take it.`)
      } else {
        S.role(S.length - 1, 'write')
        K.role(at, 'compare')
        t.step('again', `${x} again. Notebook 1 takes it. Notebook 2 has it already.`)
      }
    }
    S.clear()
    K.clear()
    t.step('done', `How many sales? ${sold.length}, says the first. How many different things? ${seen.length}, says the second. The question picks the notebook.`)
  },
})

/** Read only: what the glass shows, and what the photo shows. */
const glass = story({
  id: 'pl-java-col-story-glass',
  title: 'The list behind glass',
  blurb: 'One pupil looks through the glass, another looks at a photo. Then the teacher adds a name.',
  legend: { new: 'added by the teacher' },
  inputs: [num('n', 'Roll number that joins', 21, 1, 99)],
  random: () => ({ n: String(rint(20, 60)) }),
  plain: [
    ['start', 'the class list hangs behind glass'],
    ['photo', 'one pupil takes a photo home'],
    ['add', 'the teacher opens the glass, and adds one'],
    ['look', 'both pupils look again'],
  ],
  play: (t, v) => {
    const n = whole(v.n, 1, 99, 'a roll number')
    const now = [12, 15, 18]
    const L = t.array('wall', now, { label: 'on the wall, seen through the glass', index: false, capacity: 4 })
    t.step('start', 'Three roll numbers. Everybody may look, and nobody can reach in.')
    const P = t.array('photo', now, { label: 'the photo at home', index: false, capacity: 4 })
    t.step('photo', 'The photo shows the same three. It is a sheet of its own now.')
    L.push(n)
    L.role(3, 'new')
    t.step('add', `The teacher has the key, and writes ${n} on the list.`)
    L.clear()
    t.step('look', `Through the glass you see ${L.length} numbers, with ${n}. The photo still shows ${P.length}. Which one do you want to hand out?`)
  },
})

export const stories: Algorithm[] = [stall, glass]
