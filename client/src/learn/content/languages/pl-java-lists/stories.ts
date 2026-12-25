import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { num, story, whole } from '../../dsa/story'

/* Lists, before any code: a bench, a treasure hunt, and a queue that is counted. */

const times = (n: number, one: string) => `${n} ${one}${n === 1 ? '' : 's'}`

/** ArrayList: whoever sits behind the new one moves over. */
const bench = story({
  id: 'pl-java-li-story-bench',
  title: 'One more on the bench',
  blurb: 'Four friends sit side by side. A fifth names the seat it wants.',
  legend: { swap: 'moving over', new: 'just sat down' },
  inputs: [num('seat', 'The new one wants seat', 1, 0, 4)],
  random: () => ({ seat: String(rint(0, 4)) }),
  plain: [
    ['start', 'four friends, and one free seat at the end'],
    ['move', 'the last one moves over, then the one before'],
    ['sit', 'the seat is free: sit down'],
  ],
  play: (t, v) => {
    const seat = whole(v.seat, 0, 4, 'a seat')
    const B = t.array('bench', ['A', 'B', 'C', 'D', ''], { label: 'the bench' })
    t.step('start', `A, B, C and D sit side by side. N wants seat ${seat}.`)
    let moves = 0
    for (let i = 3; i >= seat; i--) {
      const who = String(B.get(i))
      B.clear()
      B.swap(i, i + 1)
      B.role(i + 1, 'swap')
      moves++
      t.step('move', `${who} moves over to seat ${i + 1}.`)
    }
    B.clear()
    B.set(seat, 'N')
    B.role(seat, 'new')
    t.step('sit', moves ? `N sits down. ${times(moves, 'friend')} had to move. The nearer to the front, the more.` : 'N sits down at the end. Nobody had to move.')
  },
})

/** LinkedList: each note knows only the next one. */
const hunt = story({
  id: 'pl-java-li-story-hunt',
  title: 'A treasure hunt',
  blurb: 'Each note tells you only where the next one lies.',
  legend: { active: 'you are here', done: 'behind you' },
  inputs: [num('n', 'You want note', 3, 0, 4)],
  random: () => ({ n: String(rint(0, 4)) }),
  snug: true,
  plain: [
    ['start', 'you know only where the first note is'],
    ['go', 'read the note, and go where it says'],
    ['here', 'this is the note you wanted'],
  ],
  play: (t, v) => {
    const n = whole(v.n, 0, 4, 'a note')
    const places = ['tree', 'garage', 'mat', 'basket', 'shed']
    const L = t.list('hunt', places, { label: 'from note to note', showHead: false })
    const ids = L.ids()
    L.role(ids[0], 'active')
    t.step('start', `Note 0 is at the ${places[0]}. Where note ${n} is, nobody has told you.`)
    for (let i = 1; i <= n; i++) {
      L.clear()
      for (let k = 0; k < i; k++) L.role(ids[k], 'done')
      L.role(ids[i], 'active')
      t.step('go', `The note says: look at the ${places[i]}. That is note ${i}.`)
    }
    t.step('here', n ? `Note ${n}, after ${times(n, 'walk')}. There was no way to go there at once.` : 'Note 0 is the first one. No walk at all.')
  },
})

/** Removing while walking: someone leaves behind the counter's back. */
const count = story({
  id: 'pl-java-li-story-count',
  title: 'Counting a queue that changes',
  blurb: 'You have looked at two people when somebody walks away.',
  legend: { active: 'you look here now', done: 'looked at', removed: 'never looked at' },
  inputs: [num('who', 'The one at this place leaves', 1, 0, 4)],
  random: () => ({ who: String(rint(0, 4)) }),
  plain: [
    ['start', 'five people in a queue'],
    ['look', 'look at the next place'],
    ['leave', 'someone leaves, and the others move up'],
    ['done', 'the end: was everybody seen?'],
  ],
  play: (t, v) => {
    const who = whole(v.who, 0, 4, 'a place')
    const people = ['A', 'B', 'C', 'D', 'E']
    const Q = t.array('queue', people, { label: 'the queue' })
    const seen = new Set<string>()
    const paint = (now?: number) => {
      Q.clear()
      Q.values().forEach((x, i) => seen.has(String(x)) && Q.role(i, 'done'))
      if (now !== undefined) Q.role(now, 'active')
    }
    t.step('start', 'Five people. You go from place to place, and look at each of them.')
    for (let i = 0; i < Q.length; i++) {
      const x = String(Q.get(i))
      paint(i)
      seen.add(x)
      t.step('look', `Place ${i}: ${x}.`)
      if (i === 1) {
        paint()
        Q.remove(who)
        paint()
        t.step('leave', `${people[who]} walks away. Everyone behind moves up by one. You go on at place 2.`)
      }
    }
    paint()
    const missed = people.filter((x, i) => i !== who && !seen.has(x))
    missed.forEach((x) => Q.role(Q.values().indexOf(x), 'removed'))
    t.step('done', missed.length ? `Nobody ever looked at ${missed[0]}: ${missed[0]} moved up to a place that you had left behind.` : 'This time all were seen, because the one who left stood further on. That was luck.')
  },
})

export const stories: Algorithm[] = [bench, hunt, count]
