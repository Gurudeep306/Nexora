import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { num, story, whole } from '../../dsa/story'
import { oneOf, typed } from '../own'

/*
 * Results that come later, before any code: a buzzer at the food court, a
 * kettle, a parcel that travels back, and friends on their way to a film.
 */

/** Silent, then it rings once, and that is final. */
const buzzer = story({
  id: 'pl-js-prom-story-buzzer',
  title: 'The buzzer in your hand',
  blurb: 'You have paid and sit down. What can the buzzer do, and how often?',
  legend: { active: 'now', done: 'over' },
  inputs: [
    num('at', 'It rings in minute', 3, 1, 5),
    { name: 'news', label: 'The kitchen says', type: 'string', default: 'ready', hint: 'ready, or sorry (it has run out)' },
  ],
  random: () => ({ at: String(rint(1, 4)), news: ['ready', 'sorry'][rint(0, 1)] }),
  plain: [
    ['pay', 'order, pay, get a buzzer'],
    ['wait', 'it is silent: talk to your friends'],
    ['ready', 'it rings “ready”: get the dish'],
    ['sorry', 'it rings “sorry”: get your money back'],
    ['done', 'it never rings again'],
  ],
  play: (t, v) => {
    const at = whole(v.at, 1, 5, 'a minute')
    const news = oneOf(v.news, ['ready', 'sorry'])
    const cols = Array.from({ length: at }, (_, i) => `min ${i + 1}`)
    const G = t.grid('g', [cols.map(() => ''), cols.map(() => '')], { rowLabels: ['buzzer', 'you'], colLabels: cols, dense: true })
    t.step('pay', 'You have paid. You don’t have the dish, but you hold something that will tell you.')
    for (let i = 0; i < at; i++) {
      G.clear()
      for (let k = 0; k < i; k++) G.role(0, k, 'done')
      const rings = i === at - 1
      G.set(0, i, rings ? news : 'silent')
      G.set(1, i, rings ? (news === 'ready' ? 'eat' : 'refund') : 'chat')
      G.role(0, i, 'active')
      t.step(rings ? news : 'wait', rings ? (news === 'ready' ? `Minute ${at}: “ready”. You do what you had planned for this: get the dish.` : `Minute ${at}: “sorry, it has run out”. You had a plan for this, too: get your money back.`) : `Minute ${i + 1}: nothing yet. You need not stand at the counter.`)
    }
    G.clear()
    t.step('done', `It is decided: ${news}. The buzzer will not ring again, and will not change its mind.`)
  },
})

/** One job stands still; the others do not have to. */
const kettle = story({
  id: 'pl-js-prom-story-kettle',
  title: 'While the water boils',
  blurb: 'Only pouring needs hot water. What do you do until then?',
  legend: { active: 'you do this now', done: 'done' },
  inputs: [
    num('boil', 'Minutes until it boils', 3, 1, 4),
    { name: 'how', label: 'Meanwhile you', type: 'string', default: 'go on', hint: 'go on, or stand there' },
  ],
  random: () => ({ boil: String(rint(2, 4)), how: ['go on', 'stand there'][rint(0, 1)] }),
  plain: [
    ['on', 'put the kettle on'],
    ['other', 'meanwhile: something for the table'],
    ['stare', 'meanwhile: look at the kettle'],
    ['pour', 'it whistles: pour, just there you were'],
    ['after', 'now the rest of the table'],
    ['done', 'sit down'],
  ],
  play: (t, v) => {
    const boil = whole(v.boil, 1, 4, 'a time in minutes')
    const goOn = oneOf(v.how, ['go on', 'stand there']) === 'go on'
    const jobs = ['cups', 'milk', 'bread']
    const plan: [string, string, string][] = []
    const todo = [...jobs]
    for (let i = 0; i < boil; i++) {
      const x = goOn ? todo.shift() : undefined
      plan.push(['heats', x ?? 'wait', x ? 'other' : 'stare'])
    }
    plan.push(['boils', 'pour', 'pour'])
    todo.forEach((x) => plan.push(['', x, 'after']))
    const cols = plan.map((_, i) => String(i + 1))
    const G = t.grid('g', [cols.map(() => ''), cols.map(() => '')], { rowLabels: ['kettle', 'you'], colLabels: cols, dense: true })
    t.step('on', 'The kettle is on. The tea has to wait for it. Does everything else have to wait, too?')
    plan.forEach(([k, you, step], i) => {
      G.clear()
      for (let j = 0; j < i; j++) G.role(1, j, 'done')
      G.set(0, i, k)
      G.set(1, i, you)
      G.role(1, i, 'active')
      t.step(step, step === 'other' ? `Minute ${i + 1}: the ${you} can be put on the table without hot water.` : step === 'stare' ? `Minute ${i + 1}: ${goOn ? 'all the rest is done, so now you really wait' : 'you stand there and look at the kettle'}.` : step === 'pour' ? `Minute ${i + 1}: it whistles. You go on just where the tea had stopped: pour.` : `Minute ${i + 1}: only now the ${you}.`)
    })
    G.clear()
    t.step('done', goOn ? `Ready after ${plan.length} minutes. Only the tea stood still, not you.` : `Ready after ${plan.length} minutes. The kettle did not boil faster because you looked at it.`)
  },
})

const ROAD = ['door', 'van', 'depot', 'shop']
/** It passes everybody until somebody takes it. */
const parcel = story({
  id: 'pl-js-prom-story-parcel',
  title: 'The parcel that comes back',
  blurb: 'Nobody opens the door, so the parcel travels back. Who takes it?',
  legend: { active: 'here now', compare: 'nobody took it', done: 'passed on' },
  inputs: [{ name: 'who', label: 'Who takes it back', type: 'string', default: 'shop', hint: 'van, depot, shop or nobody' }],
  random: () => ({ who: ['van', 'depot', 'shop', 'nobody'][rint(0, 3)] }),
  plain: [
    ['door', 'nobody is at home'],
    ['pass', 'not my job: pass it on'],
    ['take', 'my job: take it, and find a way'],
    ['top', 'it lands at the head office'],
    ['done', 'what happens now?'],
  ],
  play: (t, v) => {
    const who = oneOf(v.who, ['van', 'depot', 'shop', 'nobody'])
    const stops = [...ROAD, 'office']
    const G = t.grid('g', [stops.map(() => '')], { rowLabels: ['parcel'], colLabels: stops, dense: true })
    G.set(0, 0, 'back')
    G.role(0, 0, 'active')
    t.step('door', 'Nobody opens. The one at the door can’t solve this, so the parcel goes back.')
    const end = who === 'nobody' ? 4 : ROAD.indexOf(who)
    for (let i = 1; i <= end; i++) {
      G.clear()
      for (let k = 0; k < i; k++) G.role(0, k, 'done')
      const last = i === end
      G.set(0, i, last ? (who === 'nobody' ? 'trouble' : 'taken') : 'passes')
      G.role(0, i, last && who === 'nobody' ? 'compare' : 'active')
      t.step(last ? (who === 'nobody' ? 'top' : 'take') : 'pass', last ? (who === 'nobody' ? 'It lies at the head office. Nobody had been told to take it, so now there is trouble for all.' : `The ${who} says: “That is for me.” They call you and find another day.`) : `The ${stops[i]} only deals with parcels on their way out. It is passed on.`)
    }
    G.clear()
    t.step('done', who === 'nobody' ? 'At least everybody hears of it. Next time, somebody on the way should be responsible.' : `Settled. ${end === 1 ? 'Nobody else' : 'No other station'} had to deal with it, and from here on all goes its usual way.`)
  },
})

const FRIENDS = ['Ila', 'Om', 'Eva', 'Bo', 'Raj']
/** All set out at once; what counts as “we can begin”? */
const film = story({
  id: 'pl-js-prom-story-film',
  title: 'Meet at the cinema',
  blurb: 'All set out at the same time. The numbers are minutes on the way.',
  legend: { active: 'arrives now', done: 'is there' },
  inputs: [
    { name: 'way', label: 'Minutes on the way', type: 'string', default: '20 50 30 40', hint: '2 to 5 different numbers from 1 to 60' },
    { name: 'rule', label: 'Begin with', type: 'string', default: 'all', hint: 'all, or first (one is enough)' },
  ],
  random: () => {
    const all = [10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60].sort(() => rint(0, 2) - 1)
    return { way: all.slice(0, rint(3, 5)).join(' '), rule: ['all', 'first'][rint(0, 1)] }
  },
  plain: [
    ['go', 'all set out together'],
    ['arrive', 'somebody arrives: is that enough?'],
    ['begin', 'it is enough: begin'],
    ['done', 'how long did it take?'],
  ],
  play: (t, v) => {
    const way = typed(v.way, /^\d+( +\d+){1,4}$/, 'Type 2 to 5 numbers with spaces: 20 50 30 40.').split(/ +/).map((x) => whole(x, 1, 60, 'minutes'))
    if (new Set(way).size !== way.length) throw new Error('Use a different number for each friend.')
    const all = oneOf(v.rule, ['all', 'first']) === 'all'
    const sum = way.reduce((a, b) => a + b, 0)
    const G = t.grid('g', [way, way.map(() => '')], { rowLabels: ['minutes', 'there?'], colLabels: way.map((_, i) => FRIENDS[i]), dense: true })
    t.step('go', `${way.length} friends set out at the same moment. ${all ? 'You want to see the film together.' : 'One of them is enough to keep a table.'}`)
    const start = all ? Math.max(...way) : Math.min(...way)
    t.ask({ q: 'After how many minutes can it begin?', answer: String(start), wrong: [String(sum), String(all ? Math.min(...way) : Math.max(...way))], why: all ? 'The ways overlap. The longest one decides.' : 'The first to arrive is enough, so the shortest way decides.' })
    const order = way.map((_, i) => i).sort((a, b) => way[a] - way[b])
    for (const [k, i] of order.entries()) {
      G.clear()
      order.slice(0, k).forEach((j) => G.role(1, j, 'done'))
      G.set(1, i, 'yes')
      G.role(1, i, 'active')
      const enough = !all || k === order.length - 1
      t.step(enough ? 'begin' : 'arrive', enough ? (all ? `Minute ${way[i]}: ${FRIENDS[i]} is the last one. All are there, so it begins.` : `Minute ${way[i]}: ${FRIENDS[i]} is there. That is enough. The others are still on their way.`) : `Minute ${way[i]}: ${FRIENDS[i]} is there. ${order.length - k - 1} still missing.`)
      if (enough) break
    }
    G.clear()
    t.step('done', `${start} minutes. If each had set out only after the one before had arrived, all would be there after ${sum}.`)
  },
})

export const stories: Algorithm[] = [buzzer, kettle, parcel, film]
