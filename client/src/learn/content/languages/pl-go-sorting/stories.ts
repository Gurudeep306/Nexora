import type { Algorithm } from '../../../engine/types'
import { rarr, rint } from '../../../algorithms/util'
import { story, wholes } from '../../dsa/story'

/* Sorting, before any code: papers on a table, parcels on scales, two runners with one time, a phone book. */

const papers = story({
  id: 'pl-go-so-story-papers',
  title: 'Papers sorted on the table',
  blurb: 'Best mark in front. Each paper is pushed to its place among those before it.',
  legend: { active: 'the paper in the hand', window: 'in order already' },
  inputs: [{ name: 'marks', label: 'Marks (2 to 5 numbers)', type: 'array', default: '55 82 40 71', maxLen: 5 }],
  random: () => ({ marks: rarr(rint(3, 5), 10, 99).join(' ') }),
  plain: [
    ['start', 'the first paper is in order by itself'],
    ['take', 'take the next paper'],
    ['push', 'push it in front of all smaller ones'],
    ['done', 'no paper left: the pile is sorted'],
  ],
  play: (t, v) => {
    const a = wholes(v.marks, 0, 100, 2, 5)
    const P = t.array('table', a, { label: 'on the table', index: false })
    const ok = (n: number) => P.clear().range([{ from: 0, to: n - 1, role: 'window' }])
    ok(1)
    t.step('start', `${a.length} papers. The first one alone is in order, of course.`)
    for (let i = 1; i < a.length; i++) {
      const x = a[i]
      P.role(i, 'active')
      t.step('take', `Take the next one: ${x}.`)
      let to = i
      while (to > 0 && a[to - 1] < x) to--
      if (to !== i) {
        for (let k = i; k > to; k--) P.swap(k, k - 1)
        a.splice(to, 0, a.splice(i, 1)[0])
      }
      ok(i + 1)
      P.role(to, 'active')
      t.step('push', to === i ? `Nothing before it is smaller. ${x} stays where it is.` : `It goes in front of ${a.slice(to + 1, i + 1).join(' and ')}. The others move over.`)
    }
    P.clear()
    t.step('done', 'The same papers on the same table. Nobody needed a second pile, and the old order is gone.')
  },
})

const scales = story({
  id: 'pl-go-so-story-scales',
  title: 'Sorting parcels with a pair of scales',
  blurb: 'The scales say only one thing: which of these two is lighter, or that they are equal.',
  legend: { compare: 'on the scales', done: 'in its place' },
  inputs: [{ name: 'kg', label: 'Weights in kg (3 numbers)', type: 'array', default: '5 2 4', maxLen: 3 }],
  random: () => ({ kg: rarr(3, 1, 9).join(' ') }),
  plain: [
    ['start', 'three parcels, the light one first'],
    ['ask', 'put two neighbours on the scales'],
    ['swap', '    right one lighter: change places'],
    ['stay', '    otherwise: leave them'],
    ['done', 'no two are wrong any more'],
  ],
  play: (t, v) => {
    const a = wholes(v.kg, 1, 99, 3, 3)
    const P = t.array('parcels', a, { label: 'parcels, in kg', index: false })
    t.step('start', 'The lightest parcel should stand in front.')
    for (const i of [0, 1, 0]) {
      P.clear()
      P.role(i, 'compare')
      P.role(i + 1, 'compare')
      const [x, y] = [a[i], a[i + 1]]
      t.step('ask', `On the scales: ${x} on the left, ${y} on the right.`)
      if (x > y) {
        P.swap(i, i + 1)
        ;[a[i], a[i + 1]] = [y, x]
        t.step('swap', 'It goes down on the left. The right one is lighter, so they change places.')
      } else t.step('stay', x === y ? 'The scales are level. Equal, so nobody moves.' : 'It goes down on the right. That is the order we want.')
    }
    P.clear()
    t.step('done', `${a.join(', ')}. For another order, you would only need other scales.`)
  },
})

const runners = story({
  id: 'pl-go-so-story-runners',
  title: 'The same time on the clock',
  blurb: 'The time decides. Only when it is equal does the name decide.',
  legend: { compare: 'the same time', pick: 'gets the place' },
  inputs: [{ name: 'time', label: 'Seconds of Mia, Ali and Om', type: 'array', default: '52 52 49', maxLen: 3 }],
  random: () => ({ time: [rint(50, 52), rint(50, 52), rint(50, 52)].join(' ') }),
  plain: [
    ['look', 'who has the smallest time?'],
    ['tie', '    several? take the first name'],
    ['place', 'write down the place'],
    ['done', 'everyone has a place'],
  ],
  play: (t, v) => {
    const time = wholes(v.time, 1, 999, 3, 3)
    const names = ['mia', 'ali', 'om']
    const G = t.grid('list', [names, time, ['', '', '']], { label: 'the runners', rowLabels: ['name', 'time', 'place'], colLabels: ['', '', ''] })
    const left = [0, 1, 2]
    t.step('look', 'Three runners cross the line. The smallest time gets place 1.')
    for (let place = 1; left.length; place++) {
      G.clear()
      const best = Math.min(...left.map((i) => time[i]))
      const same = left.filter((i) => time[i] === best).sort((a, b) => (names[a] < names[b] ? -1 : 1))
      if (same.length > 1) {
        same.slice(0, 2).forEach((i) => G.role(1, i, 'compare'))
        t.step('tie', `${same.length === 2 ? 'Two have' : 'All have'} ${best}. The time can’t decide, so ask for the name: ${names[same[0]]} comes first in the alphabet.`)
        G.clear()
      }
      const who = same[0]
      G.set(2, who, place)
      G.role(2, who, 'pick')
      t.step('place', `Place ${place}: ${names[who]}, with ${best} seconds.`)
      left.splice(left.indexOf(who), 1)
    }
    G.clear()
    t.step('done', 'Whoever writes this list tomorrow gets the same one.')
  },
})

const BOOK = ['al', 'bo', 'di', 'jo', 'mo', 'om', 'vi']
const book = story({
  id: 'pl-go-so-story-book',
  title: 'Open the book in the middle',
  blurb: 'Seven names in order. One look in the middle rules out half of them.',
  legend: { active: 'opened here', window: 'still possible', pick: 'found', dim: 'ruled out' },
  inputs: [{ name: 'who', label: 'Look for (one name, such as om or zoe)', type: 'string', default: 'om' }],
  random: () => ({ who: [...BOOK, 'zoe', 'eva'][rint(0, 8)] }),
  plain: [
    ['start', 'the names stand in order'],
    ['open', 'open it in the middle of what is left'],
    ['half', 'forget the half where it can’t be'],
    ['found', 'this is the name: stop'],
    ['none', 'nothing left: it is not in the book'],
  ],
  play: (t, v) => {
    const who = String(v.who ?? '').trim().toLowerCase()
    if (!/^[a-z]{1,8}$/.test(who)) throw new Error('Type one name in plain letters, such as om.')
    const B = t.array('book', BOOK, { label: 'the book', dense: true })
    let lo = 0
    let hi = BOOK.length - 1
    const paint = (now?: number) => {
      B.clear().range(lo <= hi ? [{ from: lo, to: hi, role: 'window' }] : [])
      for (let k = 0; k < BOOK.length; k++) if (k < lo || k > hi) B.role(k, 'dim')
      if (now !== undefined) B.role(now, 'active')
    }
    paint()
    t.step('start', `Seven names. Where is ${who}?`)
    let looks = 0
    while (lo <= hi) {
      const mid = (lo + hi) >> 1
      looks++
      paint(mid)
      t.step('open', `Look ${looks}: the middle is ${BOOK[mid]}.`)
      if (BOOK[mid] === who) {
        B.role(mid, 'pick')
        t.step('found', `Found after ${looks} look${looks === 1 ? '' : 's'}. Name by name it could have been ${mid + 1}.`)
        return
      }
      const right = BOOK[mid] < who
      if (right) lo = mid + 1
      else hi = mid - 1
      paint()
      t.step('half', `${who} comes ${right ? 'after' : 'before'} ${BOOK[mid]}. So it can only stand ${right ? 'to the right' : 'to the left'}${lo > hi ? ', and nothing is left there' : ''}.`)
    }
    t.step('none', lo === 0 ? `Not in the book. It would stand in front of ${BOOK[0]}.` : lo === 7 ? 'Not in the book. It would stand at the very end.' : `Not in the book. It would stand between ${BOOK[lo - 1]} and ${BOOK[lo]}.`)
  },
})

export const stories: Algorithm[] = [papers, scales, runners, book]
