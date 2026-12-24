import type { Algorithm } from '../../../engine/types'
import { rarr, rint } from '../../../algorithms/util'
import { num, story, whole, wholes } from '../../dsa/story'

/*
 * Files, before any code: the everyday problem of each page, played out. One
 * picture for every language, with the method in plain words beside it.
 */

const THINGS = ['tea', 'milk', 'rice', 'soap']

/** Writing: what is only in your head is gone in the morning. */
const shopping = story({
  id: 'pl-file-story-shopping',
  title: 'A list for tomorrow',
  blurb: 'Keep it in your head, or write it down? Then comes the night.',
  legend: { active: 'thought of', write: 'written', removed: 'forgotten', found: 'still there' },
  inputs: [num('n', 'Things to buy', 3, 1, 4)],
  random: () => ({ n: String(rint(2, 4)) }),
  plain: [
    ['think', 'first try: keep the list in your head'],
    ['sleep', 'the night: your head is empty'],
    ['write', 'second try: write each thing on paper'],
    ['away', 'put the pen down, hang the paper up'],
    ['read', 'the next morning, read the paper'],
  ],
  play: (t, v) => {
    const n = whole(v.n, 1, 4, 'a number of things')
    const things = THINGS.slice(0, n)
    const H = t.array('head', [...things], { label: 'in your head', index: false })
    const P = t.array('paper', things.map(() => ''), { label: 'on the paper', index: false })
    things.forEach((_, i) => H.role(i, 'active'))
    t.step('think', `${things.join(', ')}. Easy to remember, isn’t it?`)
    H.clear()
    t.ask({ q: 'You sleep, and the list was only in your head. What is left in the morning?', answer: 'Nothing', wrong: [things.join(', '), `Only ${things[0]}`], why: 'In this story the night empties your head, as switching off empties the memory of a computer.' })
    things.forEach((_, i) => {
      H.set(i, '')
      H.role(i, 'removed')
    })
    t.step('sleep', 'In the morning the list is gone.')
    H.clear()
    things.forEach((x, i) => {
      P.clear()
      H.set(i, x)
      P.set(i, x)
      P.role(i, 'write')
      t.step('write', `The next evening: think of ${x}, and write it down.`)
    })
    P.clear()
    t.step('away', 'The last word is written. Hang the paper on the fridge, where everybody finds it.')
    things.forEach((_, i) => {
      H.set(i, '')
      P.role(i, 'found')
    })
    t.step('read', `Your head is empty again. The paper still says ${things.join(', ')}.`)
  },
})

/** Lines: one finger, one line, however thick the book is. */
const book = story({
  id: 'pl-file-story-book',
  title: 'The sales book',
  blurb: 'One finger moves down the page. Nobody has to know the whole book.',
  legend: { active: 'under the finger', dim: 'an empty line', done: 'added' },
  inputs: [{ name: 'lines', label: 'Sales, 0 for an empty line (3 to 7 numbers)', type: 'array', default: '20 0 35 15 0 10', maxLen: 7 }],
  random: () => ({ lines: rarr(rint(4, 7), 0, 9).map((x) => (x < 2 ? 0 : x * 5)).join(' ') }),
  plain: [
    ['start', 'nothing sold yet: count 0, money 0'],
    ['empty', 'an empty line: go to the next'],
    ['add', 'a sale: one more, and its money'],
    ['done', 'no line left: say both numbers'],
  ],
  play: (t, v) => {
    const xs = wholes(v.lines, 0, 500, 3, 7)
    const B = t.array('book', xs.map((x) => x || ''), { label: 'the sales book', index: false })
    let count = 0
    let money = 0
    t.step('start', 'Put a finger on the first line. All you keep in your head are two numbers.', { count, money })
    xs.forEach((x, i) => {
      B.clear()
      for (let k = 0; k < i; k++) if (xs[k]) B.role(k, 'done')
      if (!x) {
        B.role(i, 'dim')
        t.step('empty', `Line ${i + 1} is empty. No sale: move the finger on.`, { count, money })
      } else {
        count++
        money += x
        B.role(i, 'active')
        t.step('add', `Line ${i + 1}: ${x} rupees. That makes ${count} sale${count === 1 ? '' : 's'} and ${money} rupees.`, { count, money })
      }
    })
    B.clear()
    xs.forEach((x, k) => {
      if (x) B.role(k, 'done')
    })
    t.step('done', `${count} sale${count === 1 ? '' : 's'}, ${money} rupees. A thousand pages would need the same two numbers in your head.`, { count, money })
  },
})

/** Closing: the book goes back, whatever happens. */
const office = story({
  id: 'pl-file-story-office',
  title: 'The book from the office',
  blurb: 'A line can’t be read. Does the book still go back?',
  legend: { active: 'being read', removed: 'can’t be read', done: 'read', found: 'back in its place' },
  inputs: [num('bad', 'The line that can’t be read, 0 for none', 2, 0, 4)],
  random: () => ({ bad: String(rint(1, 4)) }),
  plain: [
    ['fetch', 'first try: fetch the book, start reading'],
    ['stop', 'a bad line: give up and leave'],
    ['next', 'someone else needs the book'],
    ['promise', 'second try: say now that it goes back'],
    ['read', 'read line by line'],
    ['fail', 'a bad line: give up'],
    ['back', 'on the way out, the book goes back'],
  ],
  play: (t, v) => {
    const bad = whole(v.bad, 0, 4, 'a line')
    const nums = [12, 30, 8, 25]
    const cells = nums.map((x, i) => (i + 1 === bad ? '?' : x))
    const S = t.array('shelf', [''], { label: 'the shelf in the office', index: false })
    const D = t.array('desk', cells, { label: 'the book on your desk', index: false })
    if (bad) {
      t.step('fetch', 'The book is on your desk, and its place on the shelf is empty.')
      for (let i = 0; i < bad - 1; i++) D.role(i, 'done')
      D.role(bad - 1, 'removed')
      t.step('stop', `Line ${bad} can’t be read. You give up and go home. “Bring the book back” was the last thing on your list, and you never got there.`)
      D.clear()
      S.role(0, 'removed')
      t.step('next', 'A colleague comes to the shelf. No book. Nobody knows where it is.')
      S.clear()
    }
    t.step('promise', 'Fetch the book, and tie a tag to the door: “Nobody leaves without returning it.” That comes before the first line.')
    let sum = 0
    for (let i = 0; i < nums.length; i++) {
      D.clear()
      for (let k = 0; k < i; k++) D.role(k, 'done')
      if (i + 1 === bad) {
        D.role(i, 'removed')
        t.step('fail', `Line ${bad} can’t be read. Give up, and head for the door.`, { sum })
        break
      }
      sum += nums[i]
      D.role(i, 'active')
      t.step('read', `Line ${i + 1}: ${nums[i]}. The sum is ${sum}.`, { sum })
    }
    D.clear()
    nums.forEach((_, i) => D.set(i, ''))
    S.set(0, 'book')
    S.role(0, 'found')
    t.step('back', bad ? 'The tag is on the door, so the book goes back first. Then you tell them that a line was bad.' : 'All lines were fine. The same tag, the same way out: the book goes back.', { sum })
  },
})

/** Missing: the first day is a normal day. */
const score = story({
  id: 'pl-file-story-score',
  title: 'The best score, from the first day on',
  blurb: 'A note on the wall holds the best score. On the first day there is no note.',
  legend: { active: 'today', removed: 'no note there', write: 'written', found: 'read' },
  inputs: [{ name: 'days', label: 'Points on each day (1 to 4 numbers)', type: 'array', default: '30 20 50', maxLen: 4 }],
  random: () => ({ days: rarr(rint(2, 4), 1, 20).map((x) => x * 5).join(' ') }),
  plain: [
    ['look', 'look for the note'],
    ['none', 'no note: the best so far is 0'],
    ['read', 'a note: read the best so far'],
    ['write', 'today is better: write a new note'],
    ['keep', 'today is not better: the note stays'],
    ['done', 'the note is there for tomorrow'],
  ],
  play: (t, v) => {
    const days = wholes(v.days, 1, 500, 1, 4)
    const D = t.array('days', [...days], { label: 'points on each day', index: false })
    const N = t.array('note', [''], { label: 'the note on the wall', index: false })
    let note: number | null = null
    days.forEach((p, i) => {
      D.clear()
      N.clear()
      D.role(i, 'active')
      t.step('look', `Day ${i + 1}: you get ${p} points. Is that the best? Look for the note.`, { best: '?' })
      let best = 0
      if (note === null) {
        N.role(0, 'removed')
        t.step('none', 'There is no note. That is no reason to stop playing: nobody has played before, so the best is 0.', { best })
      } else {
        best = note
        N.role(0, 'found')
        t.step('read', `The note says ${best}.`, { best })
      }
      N.clear()
      if (p > best) {
        note = p
        N.set(0, p)
        N.role(0, 'write')
        t.step('write', `${p} is more than ${best}. Write a new note.`, { best: p })
      } else t.step('keep', `${p} is not more than ${best}. The note stays.`, { best })
    })
    D.clear()
    N.clear()
    N.role(0, 'found')
    t.step('done', `The note says ${note}. Only the first day needed the 0, but without it there would be no second day.`, { best: note })
  },
})

export const stories: Algorithm[] = [shopping, book, office, score]
