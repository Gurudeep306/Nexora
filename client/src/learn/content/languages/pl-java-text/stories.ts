import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { num, story, whole } from '../../dsa/story'

/* Text, before any code: a letter that is copied out again, a crooked bill, and a page of notes. */

/** StringBuilder: how many words the hand writes. */
const letter = story({
  id: 'pl-java-tx-story-letter',
  title: 'Paper or whiteboard',
  blurb: 'On paper, each new word means a clean sheet with everything on it. On the board you just add.',
  legend: { active: 'written for this word' },
  inputs: [num('n', 'Words in the letter', 5, 1, 6)],
  random: () => ({ n: String(rint(2, 6)) }),
  plain: [
    ['start', 'an empty sheet, and an empty board'],
    ['word', 'one more word on each of them'],
    ['done', 'add up what the hand has written'],
  ],
  snug: true,
  play: (t, v) => {
    const n = whole(v.n, 1, 6, 'a number of words')
    const P = t.array('paper', [], { label: 'paper: words written each time', capacity: n, index: false, dense: true })
    const B = t.array('board', [], { label: 'board: words written each time', capacity: n, index: false, dense: true })
    t.step('start', `The letter gets ${n} word${n === 1 ? '' : 's'}, one after another.`)
    for (let i = 1; i <= n; i++) {
      P.clear()
      B.clear()
      P.push(i)
      B.push(1)
      P.role(i - 1, 'active')
      t.step('word', i === 1 ? 'The first word. One word on each.' : `Word ${i}. On paper you copy the ${i - 1} old one${i === 2 ? '' : 's'}, then write the new one. On the board: one word.`)
    }
    P.clear()
    const all = (n * (n + 1)) / 2
    t.step('done', `Paper: ${all} word${all === 1 ? '' : 's'} written. Board: ${n}, and one clean copy at the end. For 1000 words, paper would need 500500.`)
  },
})

/** Formatting: each price is pushed to the right end of its field. */
const bill = story({
  id: 'pl-java-tx-story-bill',
  title: 'Prices under each other',
  blurb: 'Three prices, written from the left. Now they get a field of the same width.',
  legend: { active: 'pushed to the right' },
  inputs: [num('p', 'Price of the salt', 9, 0, 999)],
  random: () => ({ p: String([5, 48, 260][rint(0, 2)]) }),
  plain: [
    ['start', 'the prices begin on the left'],
    ['push', 'push this price to the end of its field'],
    ['done', 'all points stand in one line'],
  ],
  play: (t, v) => {
    const p = whole(v.p, 0, 999, 'a price')
    const what = ['tea', 'rice', 'salt']
    const price = ['12.50', '140.00', `${p}.00`]
    const G = t.grid('bill', price.map((x) => [...x.padEnd(6)].map((c) => c.trim())), { label: 'the bill', rowLabels: what, colLabels: ['', '', '', '', '', ''], dense: true })
    t.step('start', 'Written from the left, the points are all over the place. Try to add that up.')
    price.forEach((x, r) => {
      G.clear()
      const free = 6 - x.length
      ;[...x.padStart(6)].forEach((c, k) => {
        G.set(r, k, c.trim())
        if (c.trim()) G.role(r, k, 'window')
      })
      t.step('push', free ? `${x} needs ${x.length} places of 6. The ${free === 1 ? 'free one goes' : `${free} free ones go`} to the left.` : `${x} fills all 6 places. It stays.`)
    })
    G.clear()
    t.step('done', 'Ones under ones, points under points. Nobody counted spaces: the width of the field did it.')
  },
})

/** Regex: a finger on the page, and one question for every sign. */
const notes = story({
  id: 'pl-java-tx-story-notes',
  title: 'Find the room numbers',
  blurb: 'You don’t know which numbers are there. You know only what a number looks like.',
  legend: { active: 'the finger', window: 'part of a number' },
  inputs: [{ name: 's', label: 'A line of notes', type: 'string', default: 'to 12 or 7', hint: 'up to 10 letters, digits and spaces' }],
  random: () => ({ s: ['to 12 or 7', 'in 304', '5 or 61', 'a1b22'][rint(0, 3)] }),
  plain: [
    ['start', 'put the finger on the first sign'],
    ['no', 'no digit: go on'],
    ['digit', 'a digit: it belongs to a number'],
    ['done', 'the line ends: say what you found'],
  ],
  play: (t, v) => {
    const s = String(v.s ?? '').trim()
    if (!/^[A-Za-z0-9 ]{1,10}$/.test(s)) throw new Error('Type 1 to 10 letters, digits and spaces.')
    const A = t.array('line', [...s].map((c) => (c === ' ' ? '·' : c)), { label: 'the line', dense: true, index: false })
    const found: string[] = []
    t.step('start', 'Go along the line. At each sign, ask only one thing: is this a digit?')
    let run = ''
    ;[...s].forEach((c, i) => {
      const digit = /\d/.test(c)
      for (let k = 0; k < i; k++) A.role(k, /\d/.test(s[k]) ? 'window' : null)
      A.role(i, 'active')
      if (digit) {
        run += c
        t.step('digit', run.length > 1 ? `${c} is a digit too. The number so far: ${run}.` : `${c} is a digit. A number begins here.`)
      } else {
        t.step('no', run ? `No digit. So the number is over: ${run}.` : 'No digit. Go on.')
        if (run) found.push(run)
        run = ''
      }
    })
    if (run) found.push(run)
    A.clear()
    ;[...s].forEach((c, k) => /\d/.test(c) && A.role(k, 'window'))
    t.step('done', found.length ? `Found: ${found.join(', ')}. You never said which numbers. You only said: digits in a row.` : 'No number here. The shape did not fit anywhere.')
  },
})

export const stories: Algorithm[] = [letter, bill, notes]
