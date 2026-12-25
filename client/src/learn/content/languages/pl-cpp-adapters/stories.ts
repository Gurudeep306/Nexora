import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { num, story, whole, wholes } from '../../dsa/story'

/* stack, queue and priority_queue, before any code: the everyday problem of each page, played out. */

const COLOURS = ['red', 'tan', 'sky', 'fir', 'ink']

/** The last plate on is the first one off. */
const plates = story({
  id: 'pl-cpp-ada-story-plates',
  title: 'The pile of plates',
  blurb: 'Plates are washed and piled up, then the table is laid. Which one do you hold first?',
  legend: { new: 'put on top', active: 'taken off the top' },
  inputs: [num('n', 'Plates', 4, 1, 5)],
  random: () => ({ n: String(rint(2, 5)) }),
  plain: [
    ['start', 'no plate is washed yet'],
    ['put', 'put the clean plate on top'],
    ['take', 'lay the table: take the top one'],
    ['done', 'the pile is gone'],
  ],
  play: (t, v) => {
    const n = whole(v.n, 1, 5, 'a number of plates')
    const S = t.stack('pile', 'the pile')
    const T = t.array('table', [], { label: 'on the table, first one left', capacity: n, index: false })
    t.step('start', `${n} plate${n === 1 ? '' : 's'} to wash, each in another colour.`)
    for (let i = 0; i < n; i++) {
      S.clear()
      S.push(COLOURS[i])
      S.role(i, 'new')
      t.step('put', i ? `The ${COLOURS[i]} plate goes on top. The ${COLOURS[i - 1]} one can’t be reached now.` : `The ${COLOURS[i]} plate starts the pile.`)
    }
    for (let i = n - 1; i >= 0; i--) {
      S.clear()
      T.clear()
      S.pop()
      T.push(COLOURS[i])
      T.role(T.length - 1, 'active')
      t.step('take', `Take the top one: ${COLOURS[i]}.`)
    }
    S.clear()
    T.clear()
    t.step('done', n === 1 ? 'One plate: first and last at once.' : `First on was ${COLOURS[0]}, and it came off last. The whole order is turned round.`)
  },
})

/** Whoever has waited longest is at the front. */
const counter = story({
  id: 'pl-cpp-ada-story-counter',
  title: 'At the ticket counter',
  blurb: 'Serve the front one. Whoever comes joins at the back, also while you are busy.',
  legend: { new: 'just joined', active: 'being served' },
  inputs: [num('after', 'Mia comes after how many were served', 1, 0, 3)],
  random: () => ({ after: String(rint(0, 3)) }),
  plain: [
    ['start', 'the counter opens'],
    ['join', 'someone comes: to the back'],
    ['serve', 'serve the one at the front'],
    ['done', 'nobody is waiting: close'],
  ],
  play: (t, v) => {
    const after = whole(v.after, 0, 3, 'a number')
    const L = t.array('line', ['Om', 'Ali', 'Zoe'], { label: 'the line, front on the left', capacity: 4, index: false })
    const W = t.array('window', [], { label: 'at the window', capacity: 1, index: false })
    t.step('start', 'Three people wait when the counter opens. Om came first.')
    let served = 0
    let came = false
    while (L.length || !came) {
      if (!came && served === after) {
        W.clear()
        L.push('Mia')
        L.role(L.length - 1, 'new')
        came = true
        t.step('join', L.length > 1 ? `Mia comes in, and stands behind ${L.get(L.length - 2)}.` : 'Mia comes in. Nobody is waiting, so Mia is at the front at once.')
        L.clear()
      }
      const who = L.get(0)!
      L.remove(0)
      if (W.length) W.set(0, who)
      else W.push(who)
      W.role(0, 'active')
      served++
      t.step('serve', `${who} is at the front, so ${who} has waited longest. Next, please.`)
    }
    W.clear()
    t.step('done', 'The line is empty. Everybody was served in the order they came.')
  },
})

/** A new patient climbs one path. */
const clinic = story({
  id: 'pl-cpp-ada-story-clinic',
  title: 'Who is the most urgent?',
  blurb: 'Nobody stands below someone less urgent. That is all the order there is, and it is enough.',
  legend: { new: 'just came in', compare: 'who is more urgent?', pick: 'goes in next' },
  inputs: [num('x', 'How urgent the new patient is', 7, 1, 9)],
  random: () => ({ x: String(rint(1, 9)) }),
  plain: [
    ['wait', 'each one above is at least as urgent'],
    ['come', 'a new patient starts at the bottom'],
    ['ask', 'ask the one above'],
    ['climb', '    more urgent: change places'],
    ['stay', '    not more urgent: stay here'],
    ['top', 'whoever is on top goes in next'],
  ],
  play: (t, v) => {
    const x = whole(v.x, 1, 9, 'a number')
    const T = t.tree('room', { binary: true, label: 'the waiting room, 9 is most urgent' })
    const ids = [8, 5, 6, 2, 3].map((v) => T.node(v))
    ids.slice(1).forEach((id, k) => T.setChild(ids[k >> 1], k % 2, id))
    T.setRoot(ids[0])
    t.step('wait', 'Five patients. The 8 is on top, so nobody is more urgent. The others are only half in order.')
    const n = T.node(x)
    T.setChild(ids[2], 0, n)
    T.role(n, 'new')
    t.step('come', `A new patient comes in, and is a ${x}. The free place at the bottom is theirs.`)
    let at = n
    for (;;) {
      const up = T.parent(at)
      if (!up) break
      T.clear()
      T.role(at, 'compare')
      T.role(up, 'compare')
      const [mine, theirs] = [T.v(at) as number, T.v(up) as number]
      t.step('ask', `${mine} against the ${theirs} above.`)
      T.clear()
      if (mine <= theirs) {
        t.step('stay', `${mine} is not more urgent than ${theirs}. Stay here.`)
        break
      }
      T.set(up, mine)
      T.set(at, theirs)
      T.role(up, 'new')
      t.step('climb', `${mine} is more urgent. The two change places.`)
      at = up
    }
    T.clear()
    const root = ids[0]
    T.role(root, 'pick')
    t.step('top', `The ${T.v(root)} on top goes in next. Patients on the other side were never asked.`)
  },
})

/** The smallest day comes first. */
const homework = story({
  id: 'pl-cpp-ada-story-homework',
  title: 'What is due first?',
  blurb: 'Four pieces of homework, each with a day. Do the one with the smallest day first.',
  legend: { pick: 'due first', dim: 'done' },
  inputs: [{ name: 'days', label: 'Days for maths, art, bio and gym', type: 'array', default: '9 2 5 7', maxLen: 4 }],
  random: () => ({ days: Array.from({ length: 4 }, () => rint(1, 9)).join(' ') }),
  plain: [
    ['wrong', 'taking the largest day first?'],
    ['look', 'find the smallest day left'],
    ['done', 'nothing is left'],
  ],
  play: (t, v) => {
    const days = wholes(v.days, 1, 30, 4, 4)
    const names = ['mat', 'art', 'bio', 'gym']
    const G = t.grid('list', [names, days], { label: 'homework', rowLabels: ['what', 'day'], colLabels: ['', '', '', ''] })
    const most = Math.max(...days)
    t.step('wrong', `The largest day is ${most}. Starting there would be wrong: it has the most time left.`)
    const left = new Set(days.map((_, i) => i))
    while (left.size) {
      const i = [...left].reduce((a, b) => (days[b] < days[a] ? b : a))
      G.clear()
      for (let k = 0; k < 4; k++) if (!left.has(k)) for (const r of [0, 1]) G.role(r, k, 'dim')
      G.role(1, i, 'pick')
      left.delete(i)
      t.step('look', `The smallest day left is ${days[i]}. Do ${['maths', 'art', 'biology', 'gym'][i]} now.`)
    }
    G.clear()
    for (let k = 0; k < 4; k++) for (const r of [0, 1]) G.role(r, k, 'dim')
    t.step('done', 'All done, and each one before the ones that had more time.')
  },
})

export const stories: Algorithm[] = [plates, counter, clinic, homework]
