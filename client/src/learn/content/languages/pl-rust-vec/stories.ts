import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { num, story, whole } from '../../dsa/story'
import { typed } from '../own'

/* Vec and slices, before any code: friends at a table that gets too small, and a name in a phone book. */

/** Growing: everyone moves, but seldom. */
const table = story({
  id: 'pl-rust-vec-story-table',
  title: 'More friends than chairs',
  blurb: 'When the table is full, everyone moves to one with twice the chairs.',
  legend: { active: 'has just sat down' },
  inputs: [num('n', 'Friends', 5, 1, 8)],
  random: () => ({ n: String(rint(3, 8)) }),
  plain: [
    ['start', 'a table for two, and nobody there'],
    ['sit', 'a friend comes: take a free chair'],
    ['move', '    no chair free: all move over'],
    ['done', 'all are here: count the moves'],
  ],
  play: (t, v) => {
    const n = whole(v.n, 1, 8, 'a number of friends')
    let chairs = 2
    let moved = 0
    /** With only one chair more each time, everyone would move at every arrival after the second. */
    let oneByOne = 0
    const T = t.array('table', ['', ''], { label: 'chairs at the table', dense: true, index: false })
    const M = t.array('moved', [0], { label: 'changes of seat so far', index: false })
    t.step('start', 'Two chairs. Nobody knows how many friends will come.')
    for (let k = 1; k <= n; k++) {
      if (k > 2) oneByOne += k - 1
      T.clear()
      M.clear()
      if (k > chairs) {
        chairs *= 2
        moved += k - 1
        while (T.length < chairs) T.push('')
        M.set(0, moved)
        t.step('move', `Friend ${k} finds no chair. All ${k - 1} move to a table for ${chairs}.`)
      }
      T.set(k - 1, k)
      T.role(k - 1, 'active')
      t.step('sit', `Friend ${k} sits down at once. ${chairs - k ? `Chairs still free: ${chairs - k}.` : 'Now the table is full.'}`)
    }
    T.clear()
    t.step('done', oneByOne > moved ? `${moved} changes of seat. With only one chair more each time, it would have been ${oneByOne}.` : moved ? `${moved} changes of seat, and there is room for the next one.` : 'Nobody had to move. The next friend would make both get up.')
  },
})

const NAMES = ['A', 'C', 'F', 'H', 'K', 'M', 'P', 'S', 'T']
/** Halving: a book from A to Z, opened in the middle. */
const book = story({
  id: 'pl-rust-vec-story-book',
  title: 'A name in the phone book',
  blurb: 'Open it in the middle. The name is before it or behind it, so half the book is out.',
  legend: { active: 'open here', pick: 'found', dim: 'ruled out' },
  inputs: [{ name: 'x', label: 'First letter of the name', type: 'string', default: 'P', hint: 'one letter, A to Z' }],
  random: () => ({ x: NAMES[rint(0, NAMES.length - 1)] }),
  plain: [
    ['start', 'the whole book is left'],
    ['open', 'open what is left in the middle'],
    ['left', '    too far: only the front is left'],
    ['right', '    not far enough: only the back'],
    ['found', '    this is it'],
    ['none', 'nothing left: it is not in there'],
  ],
  play: (t, v) => {
    const x = typed(v.x, /^[A-Za-z]$/, 'Type one letter from A to Z.').toUpperCase()
    const B = t.array('book', NAMES, { label: 'the pages, in order', dense: true, index: false })
    let lo = 0
    let hi = NAMES.length - 1
    let looks = 0
    const paint = () => {
      B.clear()
      for (let k = 0; k < NAMES.length; k++) if (k < lo || k > hi) B.role(k, 'dim')
    }
    t.step('start', `You look for ${x}. Nine pages, and they are in order.`)
    while (lo <= hi) {
      const mid = (lo + hi) >> 1
      looks++
      paint()
      B.role(mid, NAMES[mid] === x ? 'pick' : 'active')
      if (NAMES[mid] === x) {
        t.step('found', `${x}, after ${looks} look${looks === 1 ? '' : 's'}. Page by page from the front it would have been ${mid + 1}.`)
        return
      }
      t.step('open', `Look ${looks}: the middle of what is left is ${NAMES[mid]}.`)
      const before = x < NAMES[mid]
      if (before) hi = mid - 1
      else lo = mid + 1
      paint()
      t.step(before ? 'left' : 'right', `${x} comes ${before ? 'before' : 'after'} ${NAMES[mid]}. ${before ? 'All from here on is' : 'All up to here is'} out.`)
    }
    const at = lo === 0 ? `in front of ${NAMES[0]}` : lo === NAMES.length ? `behind ${NAMES[lo - 1]}` : `between ${NAMES[lo - 1]} and ${NAMES[lo]}`
    t.step('none', `Nothing is left after ${looks} looks. And you know where ${x} belongs: ${at}.`)
  },
})

export const stories: Algorithm[] = [table, book]
