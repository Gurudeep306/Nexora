import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { num, story, whole } from '../../dsa/story'

/* Numbers in C, before any code: the everyday problem, played out. */

const s = (n: number, one: string, more = `${one}s`) => `${n} ${n === 1 ? one : more}`

/** maths: children and buses. */
const trip = story({
  id: 'pl-c-num-story-trip',
  title: 'Buses for a school trip',
  blurb: 'The sum gives a number with a point. You can only order whole buses.',
  legend: { active: 'filled now', done: 'full', found: 'not full, but needed' },
  inputs: [num('kids', 'Children', 37, 1, 90), num('seats', 'Seats in a bus', 20, 15, 40)],
  random: () => ({ kids: String(rint(20, 85)), seats: String(rint(4, 7) * 5) }),
  plain: [
    ['start', 'divide the children by the seats'],
    ['full', 'fill a bus with as many as fit'],
    ['rest', 'some are left: they need a bus too'],
    ['done', 'count the buses'],
  ],
  play: (t, v) => {
    const kids = whole(v.kids, 1, 90, 'a number of children')
    const seats = whole(v.seats, 15, 40, 'a number of seats')
    const need = Math.ceil(kids / seats)
    const full = Math.floor(kids / seats)
    const exact = Math.round((kids / seats) * 100) / 100
    const W = t.array('wait', [kids], { label: 'still waiting', index: false })
    const B = t.array('buses', [], { label: 'children in each bus', index: false, capacity: need })
    t.step('start', `${kids} children, ${seats} seats in a bus. ${kids} divided by ${seats} is ${Number.isInteger(kids / seats) ? 'exactly' : 'about'} ${exact}.`)
    let left = kids
    for (let i = 0; i < full; i++) {
      left -= seats
      W.set(0, left)
      B.push(seats)
      B.clear()
      for (let k = 0; k < i; k++) B.role(k, 'done')
      B.role(i, 'active')
      t.step('full', `Bus ${i + 1} is full. ${left ? `${left} still wait.` : 'Nobody waits any more.'}`)
    }
    if (left) {
      const rest = left
      B.push(rest)
      W.set(0, 0)
      B.clear()
      for (let k = 0; k < full; k++) B.role(k, 'done')
      B.role(full, 'found')
      t.step('rest', `${rest === 1 ? 'One child is' : `${rest} children are`} left. That is no full bus, but it takes a whole one.`)
    }
    B.clear()
    t.step('done', left ? `${s(need, 'bus', 'buses')}. Dropping what is behind the point would say ${full}, and leave ${left === 1 ? 'one child' : `${left} children`} standing there.` : `${s(need, 'bus', 'buses')}, all full. Here every way of rounding agrees.`)
  },
})

/** limits: the wheels of a scooter. */
const scooter = story({
  id: 'pl-c-num-story-scooter',
  title: 'The counter of a scooter',
  blurb: 'Five wheels, ten digits each. There is no sixth wheel.',
  legend: { active: 'turned', removed: 'nowhere to carry' },
  inputs: [num('at', 'It shows', 99997, 0, 99999), num('km', 'Kilometres to ride', 4, 1, 6)],
  random: () => ({ at: String([99996, 99998, 9998, 41299, 99999][rint(0, 4)]), km: String(rint(2, 5)) }),
  plain: [
    ['start', 'read the wheels'],
    ['ride', 'one kilometre: the last wheel turns'],
    ['over', 'all wheels at 9: they all go to 0'],
    ['done', 'compare with what was really ridden'],
  ],
  play: (t, v) => {
    const at = whole(v.at, 0, 99999, 'a reading')
    const km = whole(v.km, 1, 6, 'a number of kilometres')
    const digits = (n: number) => [...String(n).padStart(5, '0')]
    const W = t.array('wheels', digits(at), { label: 'the five wheels', index: false })
    t.step('start', `The counter shows ${digits(at).join('')}.`)
    let n = at
    for (let i = 0; i < km; i++) {
      const old = digits(n)
      n = (n + 1) % 100000
      const now = digits(n)
      W.clear()
      now.forEach((d, k) => d !== old[k] && W.set(k, d))
      if (n === 0) {
        for (let k = 0; k < 5; k++) W.role(k, 'removed')
        t.step('over', 'Every wheel stood at 9. All five turn to 0, and the 1 that should come in front has no wheel.')
      } else {
        W.role(4, 'active')
        const turned = now.filter((d, k) => d !== old[k]).length
        t.step('ride', `One more: ${now.join('')}.${turned > 1 ? ` ${turned} wheels turned at once.` : ''}`)
      }
    }
    W.clear()
    t.step('done', at + km > 99999 ? `${at + km} km were ridden, and the counter says ${n}. It rang no bell. You have to know where it ends.` : `${n} is right. The five wheels were enough this time.`)
  },
})

const CITIES: [string, number][] = [['London', 0], ['Delhi', 330], ['New York', -300]]
/** time: one moment, three clocks on the wall. */
const clocks = story({
  id: 'pl-c-num-story-clocks',
  title: 'One message, three clocks',
  blurb: 'In January. The clocks disagree, and yet it is one moment.',
  legend: { active: 'read now', found: 'the same for all' },
  inputs: [num('hour', 'Hours since the year began, in London', 20, 5, 90)],
  random: () => ({ hour: String(rint(5, 90)) }),
  plain: [
    ['start', 'a message arrives'],
    ['read', 'read the clock of one city'],
    ['count', 'count the hours since one agreed moment'],
    ['done', 'keep the count, show the clock'],
  ],
  play: (t, v) => {
    const hour = whole(v.hour, 5, 90, 'hours')
    const G = t.grid('g', CITIES.map(() => ['', '']), { rowLabels: CITIES.map(([c]) => c), colLabels: ['day', 'clock'] })
    const C = t.array('count', ['?'], { label: 'hours since the agreed moment', index: false })
    t.step('start', 'A message arrives. When was that? Ask in three cities.')
    CITIES.forEach(([city, off], r) => {
      const min = hour * 60 + off
      const day = `${Math.floor(min / 1440) + 1} Jan`
      const clock = `${String(Math.floor((min % 1440) / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`
      G.clear()
      G.set(r, 0, day)
      G.set(r, 1, clock)
      G.role(r, 1, 'active')
      t.step('read', `${city} says ${clock} on ${day}.`)
    })
    G.clear()
    C.set(0, hour)
    C.role(0, 'found')
    t.step('count', `Now count the hours since the year began in London. That is ${hour}, and every city gets the same number.`)
    C.clear()
    t.step('done', 'Three clocks, one count. The count can be compared and subtracted. The clock is for reading.')
  },
})

const CARDS = ['7♣', 'K♥', '2♠', '9♦', 'A♣', '5♥', 'J♠', '3♦', 'Q♣', '8♥']
/** random: packs that were shuffled long ago. */
const packs = story({
  id: 'pl-c-num-story-packs',
  title: 'Pack number 7, today and tomorrow',
  blurb: 'The cards look mixed. But whoever knows the number of the pack knows them all.',
  legend: { active: 'dealt now', compare: 'the same card' },
  inputs: [num('pack', 'Number of the pack', 7, 0, 9)],
  random: () => ({ pack: String(rint(0, 9)) }),
  plain: [
    ['take', 'take the pack with this number'],
    ['deal', 'deal the next card'],
    ['again', 'the next day: the same pack again'],
    ['other', 'the third day: a pack with another number'],
    ['done', 'what decided the cards?'],
  ],
  play: (t, v) => {
    const pack = whole(v.pack, 0, 9, 'a pack')
    const cards = (p: number) => [0, 1, 2].map((i) => CARDS[(p * 3 + i * 7 + 1) % 10])
    const G = t.grid('g', [['', '', ''], ['', '', ''], ['', '', '']], { rowLabels: ['today', 'tomorrow', 'day 3'] })
    const next = (pack + 1) % 10
    t.step('take', `Somebody shuffled this pack long ago and wrote ${pack} on it. Take it.`, { pack })
    cards(pack).forEach((c, i) => {
      G.clear()
      G.set(0, i, c)
      G.role(0, i, 'active')
      t.step('deal', i ? `The next one is ${c}.` : `The first card is ${c}. Who would have guessed?`, { pack })
    })
    G.clear()
    cards(pack).forEach((c, i) => G.set(1, i, c))
    G.role(0, 0, 'compare').role(1, 0, 'compare')
    t.step('again', `The next day, pack ${pack} again: ${cards(pack).join(', ')}. Every card is the same.`, { pack })
    G.clear()
    cards(next).forEach((c, i) => G.set(2, i, c))
    t.step('other', `On the third day, pack ${next}: ${cards(next).join(', ')}. Another number, other cards.`, { pack: next })
    t.step('done', 'The dealing was never left to chance. The number of the pack was the only surprise.', { pack: next })
  },
})

export const stories: Algorithm[] = [trip, scooter, clocks, packs]
