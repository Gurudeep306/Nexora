import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { num, story, whole } from '../../dsa/story'

/* Lifetimes, before any code: a note about a house that is torn down, and a book from one of two friends. */

const DAYS = 5
/** The note outlives the house. */
const house = story({
  id: 'pl-rust-lif-story-house',
  title: 'The key is under the mat',
  blurb: 'A note says where to find the key. The house is torn down one day, but the note stays.',
  legend: { active: 'you follow the note today', dim: 'no house any more' },
  inputs: [num('d', 'The house is torn down after day', 3, 1, 5)],
  random: () => ({ d: String(rint(1, 5)) }),
  plain: [
    ['start', 'the note is in your pocket'],
    ['good', 'the house stands: the note is right'],
    ['bad', 'no house: the note leads nowhere'],
    ['done', 'compare the two times'],
  ],
  play: (t, v) => {
    const d = whole(v.d, 1, DAYS, 'a day')
    const row = (f: (k: number) => string) => Array.from({ length: DAYS }, (_, k) => f(k + 1))
    const G = t.grid('days', [row(() => ''), row(() => '')], { label: 'five days', rowLabels: ['house', 'note'], colLabels: row(String), dense: true })
    t.step('start', '“The key is under the mat at number 12.” You read it every day and go there.')
    for (let k = 1; k <= DAYS; k++) {
      G.clear()
      const stands = k <= d
      for (let j = d + 1; j <= k; j++) G.role(0, j - 1, 'dim')
      G.set(0, k - 1, stands ? 'yes' : 'no')
      G.set(1, k - 1, stands ? 'ok' : '?')
      G.role(1, k - 1, 'active')
      if (stands) t.step('good', `Day ${k}: the house stands, and there is the key.`)
      else {
        t.step('bad', `Day ${k}: number 12 is gone. The note looks as it always did, and it leads into a hole in the ground.`)
        break
      }
    }
    G.clear()
    t.step('done', d === DAYS ? 'The house stood as long as you used the note. So the note was right every time.' : `The house stood until day ${d}, but the note was still used on day ${d + 1}. Comparing these two would have told you beforehand.`)
  },
})

/** Not knowing whose it is: good only until the first one leaves. */
const books = story({
  id: 'pl-rust-lif-story-books',
  title: 'Whose book is it?',
  blurb: 'Asha and Om have each lent you a book. You pass one on, and don’t say whose it is.',
  legend: { done: 'both are here', dim: 'not sure' },
  inputs: [num('a', 'Asha leaves after day', 5, 1, 6), num('b', 'Om leaves after day', 3, 1, 6)],
  random: () => ({ a: String(rint(1, 6)), b: String(rint(1, 6)) }),
  plain: [
    ['asha', 'until when is Asha here?'],
    ['om', 'until when is Om here?'],
    ['safe', 'on which days are both here?'],
    ['done', 'so read it until then'],
  ],
  play: (t, v) => {
    const a = whole(v.a, 1, 6, 'a day')
    const b = whole(v.b, 1, 6, 'a day')
    const days = [1, 2, 3, 4, 5, 6]
    const G = t.grid('days', [days.map(() => ''), days.map(() => ''), days.map(() => '')], { label: 'is the owner here?', rowLabels: ['Asha', 'Om', 'safe'], colLabels: days.map(String), dense: true })
    days.forEach((d) => G.set(0, d - 1, d <= a ? 'yes' : '–'))
    t.step('asha', `If it is Asha’s book, it must go back after day ${a}.`)
    days.forEach((d) => G.set(1, d - 1, d <= b ? 'yes' : '–'))
    t.step('om', `If it is Om’s, after day ${b}. But whoever reads it doesn’t know whose it is.`)
    const safe = Math.min(a, b)
    days.forEach((d) => {
      G.set(2, d - 1, d <= safe ? 'yes' : '?')
      G.role(2, d - 1, d <= safe ? 'done' : 'dim')
    })
    t.step('safe', `Up to day ${safe} both are here. ${safe === 6 ? 'That is the whole time.' : 'After that, it may be the book of someone who has left.'}`)
    G.clear()
    t.step('done', a === b ? `Both leave on the same day, so it is safe until day ${safe}, whoever owns it.` : `So it is good until day ${safe}: until the first of the two leaves. Knowing the owner could have given ${Math.abs(a - b)} day${Math.abs(a - b) === 1 ? '' : 's'} more.`)
  },
})

export const stories: Algorithm[] = [house, books]
