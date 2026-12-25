import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { num, story, whole } from '../../dsa/story'

/* Dynamic memory, before any code: the everyday problem, played out. */

const s = (n: number, one: string, more = `${one}s`) => `${n} ${n === 1 ? one : more}`

/** malloc: chairs for a wedding. */
const hall = story({
  id: 'pl-dyn-story-hall',
  title: 'A hall for the wedding',
  blurb: 'Your own room has four chairs, whatever happens. A hall can be rented in any size.',
  legend: { done: 'has a chair', removed: 'must stand', active: 'rented now', dim: 'empty' },
  inputs: [num('n', 'Guests who come', 6, 1, 7)],
  random: () => ({ n: String(rint(1, 7)) }),
  plain: [
    ['plan', 'last year: your own room, four chairs'],
    ['day', 'today: count the guests'],
    ['rent', 'rent a hall with just that many chairs'],
    ['party', 'everybody sits'],
    ['back', 'give the key back'],
  ],
  play: (t, v) => {
    const n = whole(v.n, 1, 7, 'a number of guests')
    const R = t.array('room', ['', '', '', ''], { label: 'your own room, always 4 chairs', dense: true, index: false })
    const H = t.array('hall', [], { label: 'the rented hall', dense: true, index: false, capacity: n })
    t.step('plan', 'You built this room long ago. Nobody could know how many guests would come one day.')
    for (let k = 0; k < 4; k++) {
      R.set(k, k < n ? 'x' : '')
      R.role(k, k < n ? 'done' : 'dim')
    }
    t.step('day', n > 4 ? `${n} guests are here. ${s(n - 4, 'guest')} must stand, and the walls can’t be moved.` : n === 4 ? '4 guests are here. It fits just now, by luck.' : `${s(n, 'guest')}. ${s(4 - n, 'chair')} stand${4 - n === 1 ? 's' : ''} there for nobody.`)
    R.clear()
    for (let k = 0; k < 4; k++) R.set(k, '')
    for (let k = 0; k < n; k++) H.push('')
    for (let k = 0; k < n; k++) H.role(k, 'active')
    t.step('rent', `But today you know the number. So rent a hall with ${s(n, 'chair')}. You get a key.`)
    H.clear()
    for (let k = 0; k < n; k++) {
      H.set(k, 'x')
      H.role(k, 'done')
    }
    t.step('party', 'Everybody sits, and no chair is empty.')
    H.clear()
    while (H.length) H.remove(H.length - 1)
    t.step('back', 'After the party the key goes back. Forget that, and you pay for the hall for ever.')
  },
})

/** grow: moving house, twice as large or one room more. */
const moving = story({
  id: 'pl-dyn-story-moving',
  title: 'How large should the next flat be?',
  blurb: 'Every new person needs a bed. When the flat is full, everybody moves, and carries a bed.',
  legend: { active: 'moves now' },
  inputs: [num('n', 'People in the end', 7, 3, 9)],
  random: () => ({ n: String(rint(4, 9)) }),
  plain: [
    ['start', 'two families, each in a flat for one'],
    ['fits', 'a new person, and there is a bed'],
    ['move', 'a new person, no bed: move, carry all beds'],
    ['done', 'compare the beds that were carried'],
  ],
  play: (t, v) => {
    const n = whole(v.n, 3, 9, 'a number of people')
    const G = t.grid('g', [[1, 1, 0], [1, 1, 0]], { colLabels: ['people', 'beds', 'carried'], rowLabels: ['one more', 'twice'] })
    const cap = [1, 1]
    const got = [0, 0]
    t.step('start', 'The first family always takes a flat with one bed more. The second always takes one twice as large.')
    for (let p = 2; p <= n; p++) {
      G.clear()
      const moves: string[] = []
      ;[0, 1].forEach((f) => {
        G.set(f, 0, p)
        if (p <= cap[f]) return
        got[f] += p - 1
        cap[f] = f ? cap[f] * 2 : cap[f] + 1
        G.set(f, 1, cap[f])
        G.set(f, 2, got[f])
        moves.push(f ? 'second' : 'first')
      })
      if (moves.length === 1) G.role(0, 2, 'active')
      t.step(moves.length > 1 ? 'move' : 'fits', moves.length > 1 ? `Person ${p} comes. Both families are full, both move, and each carries ${s(p - 1, 'bed')}.` : `Person ${p} comes. The first family moves again, with ${s(p - 1, 'bed')}. The second has a free bed.`)
    }
    G.clear()
    t.step('done', `${got[0]} beds carried in the first family, ${got[1]} in the second. The larger they get, the further apart these two go.`)
  },
})

const FRIENDS = ['Ravi', 'Meena', 'Om']
/** objects: a library book shown to friends. */
const book = story({
  id: 'pl-dyn-story-book',
  title: 'Who takes the book back?',
  blurb: 'The library wants it back once. Not never, and not twice.',
  legend: { active: 'has it now', done: 'has read it' },
  inputs: [num('n', 'Friends who read along', 2, 1, 3)],
  random: () => ({ n: String(rint(1, 3)) }),
  plain: [
    ['borrow', 'you borrow a book on your card'],
    ['show', 'a friend reads in it, and hands it back'],
    ['who', 'who goes to the library?'],
    ['back', 'the one with the card, once'],
  ],
  play: (t, v) => {
    const n = whole(v.n, 1, 3, 'a number of friends')
    const who = ['you', ...FRIENDS.slice(0, n)]
    const G = t.grid('g', who.map((w, i) => [w, i ? 'no' : 'yes', i ? '' : 'book']), { colLabels: ['who', 'card', 'holds'] })
    G.role(0, 2, 'active')
    t.step('borrow', 'You borrow the book. Your name stands on the card, and nobody else’s.')
    for (let i = 1; i <= n; i++) {
      G.clear()
      G.set(0, 2, '')
      for (let k = 1; k < i; k++) {
        G.set(k, 2, '')
        G.role(k, 0, 'done')
      }
      G.set(i, 2, 'book')
      G.role(i, 2, 'active')
      t.step('show', `${who[i]} reads in it and hands it back to you. ${who[i]} does not take it to the library: it was only lent.`)
    }
    G.clear()
    G.set(n, 2, '')
    G.set(0, 2, 'book')
    G.role(0, 1, 'active')
    t.step('who', `All ${n + 1} held the same book. If each one thinks “somebody else will go”, nobody goes. So look at the card.`)
    G.clear()
    G.set(0, 2, 'returned')
    G.role(0, 2, 'active')
    t.step('back', 'You have the card, so you take it back. Once, and after the last friend has read it.')
  },
})

/** bugs: an old key that still fits. */
const key = story({
  id: 'pl-dyn-story-key',
  title: 'The old key still fits',
  blurb: 'You have moved out. The door does not know that.',
  legend: { active: 'arrived now', removed: 'not yours any more' },
  inputs: [num('day', 'You come back after … days', 5, 1, 6)],
  random: () => ({ day: String(rint(1, 6)) }),
  plain: [
    ['home', 'you live here, and hold two keys'],
    ['out', 'you move out, and give back one key'],
    ['new', 'on day 3 a new family moves in'],
    ['enter', 'you come back with the second key'],
  ],
  play: (t, v) => {
    const day = whole(v.day, 1, 6, 'a day')
    const F = t.array('flat', ['your chair'], { label: 'in the flat', index: false })
    const K = t.array('keys', ['key 1', 'key 2'], { label: 'in your pocket', index: false })
    t.step('home', 'Your flat, your chair, and two keys in your pocket.')
    K.set(0, 'returned')
    K.role(1, 'active')
    t.step('out', 'You move out and give back a key. The second one you forget. The chair is still up there.')
    K.clear()
    if (day >= 3) {
      F.set(0, 'their table')
      F.role(0, 'active')
      t.step('new', 'Day 3: a new family moves in, and puts a table where your chair was.')
      F.clear()
    }
    F.role(0, 'removed')
    t.step('enter', day < 3 ? `Day ${day}: the key fits, and your chair is still there. So all is well? No. It only went well because nobody has moved in yet.` : `Day ${day}: the key fits, the door opens, and you put your bag on a table that is not yours. No alarm rang.`)
  },
})

/** tools: chairs lent out, and a list. */
const chairs = story({
  id: 'pl-dyn-story-chairs',
  title: 'Two chairs are missing',
  blurb: 'Without a list you only know that some are gone. With a list you know whom to ask.',
  legend: { write: 'written down', done: 'came back', removed: 'missing' },
  inputs: [num('lost', 'Who forgets: 0 Asha, 1 Ravi, 2 Meena, 3 nobody', 1, 0, 3)],
  random: () => ({ lost: String(rint(0, 3)) }),
  plain: [
    ['start', 'an empty list'],
    ['lend', 'chairs go out: write down who, how many'],
    ['back', 'chairs come back: cross that line out'],
    ['count', 'at the end: read what is not crossed out'],
  ],
  play: (t, v) => {
    const lost = whole(v.lost, 0, 3, 'a number from the list')
    const who = ['Asha', 'Ravi', 'Meena']
    const many = [4, 2, 3]
    const G = t.grid('g', who.map(() => ['', '', '']), { label: 'your list', colLabels: ['who', 'chairs', ''] })
    t.step('start', 'A list by the door. Nobody takes a chair without a line on it.')
    who.forEach((w, i) => {
      G.clear()
      G.set(i, 0, w)
      G.set(i, 1, many[i])
      G.set(i, 2, 'out')
      G.role(i, 1, 'write')
      t.step('lend', `${w} takes ${many[i]} chairs. A new line.`)
    })
    who.forEach((w, i) => {
      if (i === lost) return
      G.clear()
      G.set(i, 2, 'back')
      G.role(i, 2, 'done')
      t.step('back', `${w} brings ${many[i]} chairs. The line is done.`)
    })
    G.clear()
    if (lost < 3) G.role(lost, 2, 'removed')
    t.step('count', lost < 3 ? `One line is still open: ${many[lost]} chairs, ${who[lost]}. Nobody had to see it happen.` : 'No line is open. Now you know it, and need not hope.')
  },
})

export const stories: Algorithm[] = [hall, moving, book, key, chairs]
