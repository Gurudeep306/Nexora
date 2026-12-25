import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { num, story, whole } from '../../dsa/story'

/* Text, before any code: a finger on one word, and a list that gets longer. */

const LINE = [...'go to bed']
/** Where the words of the line begin, and how long they are. */
const WORDS = [
  { at: 0, len: 2 },
  { at: 3, len: 2 },
  { at: 6, len: 3 },
]

/** Pointing: a start and a length are enough. */
const finger = story({
  id: 'pl-rust-str-story-finger',
  title: 'A finger on one word',
  blurb: 'To show someone a word, you need its first place and its length. You copy nothing.',
  legend: { active: 'the finger is here', window: 'the word' },
  inputs: [num('w', 'Which word', 3, 1, 3)],
  random: () => ({ w: String(rint(1, 3)) }),
  plain: [
    ['start', 'the line stands in the notebook'],
    ['first', 'put the finger on the first letter'],
    ['count', 'go on to the end of the word'],
    ['done', 'say it: from where, and how many'],
  ],
  play: (t, v) => {
    const { at, len } = WORDS[whole(v.w, 1, 3, 'a word') - 1]
    const L = t.array('line', LINE.map((c) => (c === ' ' ? '' : c)), { label: 'the notebook', dense: true })
    const F = t.array('note', ['–', '–'], { label: 'what you tell: first place, letters', index: false })
    t.step('start', 'The line belongs to the notebook, and it stays there.')
    L.role(at, 'active')
    F.set(0, at)
    t.step('first', `The word begins at place ${at}.`)
    for (let k = 1; k < len; k++) {
      L.clear()
      for (let j = 0; j < k; j++) L.role(at + j, 'window')
      L.role(at + k, 'active')
      F.set(1, k + 1)
      t.step('count', `One letter more. That makes ${k + 1}.`)
    }
    L.clear()
    for (let j = 0; j < len; j++) L.role(at + j, 'window')
    t.step('done', `From place ${at}, ${len} letters: “${LINE.slice(at, at + len).join('')}”. Two numbers, and not one letter was copied.`)
  },
})

const THINGS = ['tea', 'oil', 'nut', 'fig', 'dal']
/** Building: adding one line, or writing the list out again. */
const list = story({
  id: 'pl-rust-str-story-list',
  title: 'One more thing on the list',
  blurb: 'Two people write the same shopping list. One adds below, the other writes a new sheet each time.',
  legend: { active: 'just added' },
  inputs: [num('n', 'Things to buy', 4, 1, 5)],
  random: () => ({ n: String(rint(2, 5)) }),
  plain: [
    ['start', 'an empty sheet for each of them'],
    ['add', 'one more thing comes to mind'],
    ['done', 'same list: who wrote more?'],
  ],
  play: (t, v) => {
    const n = whole(v.n, 1, 5, 'a number of things')
    const S = t.array('sheet', [], { label: 'the list', index: false })
    const C = t.array('lines', [0, 0], { label: 'lines written: adding, new sheet', index: false })
    let again = 0
    t.step('start', 'Both sheets are empty. Nothing is written yet.')
    for (let k = 1; k <= n; k++) {
      S.clear()
      S.push(THINGS[k - 1])
      S.role(k - 1, 'active')
      again += k
      C.set(0, k)
      C.set(1, again)
      t.step('add', k === 1 ? `${THINGS[0]}: one line each. So far there is no difference.` : `${THINGS[k - 1]}: one line below, or ${k} lines on a new sheet.`)
    }
    S.clear()
    t.step('done', n === 1 ? 'With one thing, both ways cost the same.' : `The same list, but ${n} lines against ${again}. The longer it gets, the worse the new sheets.`)
  },
})

export const stories: Algorithm[] = [finger, list]
