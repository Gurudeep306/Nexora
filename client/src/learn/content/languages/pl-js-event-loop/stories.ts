import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { num, story, whole } from '../../dsa/story'
import { oneOf, typed } from '../own'

/*
 * One worker and many jobs, before any code: a cook and the rail, a pharmacy
 * with numbers, one till and a sack of coins, and two pots on the stove.
 */

const DISH = ['soup', 'rice', 'dal', 'tea', 'egg']
/** Finish what is in hand, then take the one that waits longest. */
const cook = story({
  id: 'pl-js-loop-story-cook',
  title: 'One cook and the rail',
  blurb: 'Two orders hang on the rail. While the cook is busy, a third one comes in.',
  legend: { active: 'in the pan', compare: 'comes in now', done: 'served' },
  inputs: [
    { name: 'rail', label: 'On the rail', type: 'string', default: 'soup rice', hint: '1 to 3 of: soup, rice, dal, egg' },
    num('when', 'Tea is ordered during dish', 1, 1, 3),
  ],
  random: () => ({ rail: DISH.slice(0, 3).sort(() => rint(0, 2) - 1).slice(0, rint(2, 3)).join(' '), when: String(rint(1, 2)) }),
  plain: [
    ['start', 'orders hang on the rail'],
    ['take', 'hands empty: take the first order'],
    ['new', 'a new order: hang it up at the end'],
    ['done', 'the rail is empty: rest, and wait'],
  ],
  play: (t, v) => {
    const row = typed(v.rail, /^\S+( +\S+){0,2}$/, 'Type 1 to 3 dishes: soup rice.').split(/ +/).map((x) => oneOf(x, DISH))
    const when = Math.min(whole(v.when, 1, 3, 'a dish'), row.length)
    const all = [...row, '']
    const G = t.grid('g', [all, all.map(() => '')], { rowLabels: ['order', 'state'], colLabels: all.map((_, i) => String(i + 1)), dense: true })
    row.forEach((_, i) => G.set(1, i, 'waits'))
    t.step('start', `${row.length === 1 ? 'One order hangs' : `${row.length} orders hang`} on the rail, and there is one cook.`)
    for (let i = 0; i <= row.length; i++) {
      G.clear()
      for (let k = 0; k < i; k++) {
        G.set(1, k, 'served')
        G.role(1, k, 'done')
      }
      const x = i < row.length ? all[i] : 'tea'
      G.set(1, i, 'cooks')
      G.role(1, i, 'active')
      t.step('take', `The hands are empty. The first one on the rail is ${x}, so ${x} it is.`)
      if (i + 1 === when) {
        t.ask({ q: `Somebody calls: “Tea, please!” The ${x} is in the pan. What does the cook do?`, answer: `Finish the ${x}`, wrong: ['Make the tea at once', 'Forget the tea'], why: 'Nothing interrupts a dish that has been started. The new order goes to the end of the rail.' })
        G.set(0, row.length, 'tea')
        G.set(1, row.length, 'waits')
        G.role(1, row.length, 'compare')
        t.step('new', `Tea is hung up at the end. The cook doesn’t even turn round: the ${x} is still in the pan.`)
      }
    }
    G.clear()
    all.forEach((_, i) => {
      G.set(1, i, 'served')
      G.role(1, i, 'done')
    })
    t.step('done', 'The rail is empty. The cook rests until the next order comes in.')
  },
})

/** All papers of one person, also the one found late, then the next number. */
const papers = story({
  id: 'pl-js-loop-story-papers',
  title: 'The next number, please',
  blurb: 'Each person has some papers. The first one finds another at the last moment.',
  legend: { active: 'done now', done: 'finished' },
  inputs: [
    { name: 'row', label: 'Papers of each', type: 'string', default: '2 1 1', hint: '2 or 3 people with 1 to 3 papers' },
    num('more', 'The first finds more', 1, 0, 2),
  ],
  random: () => ({ row: Array.from({ length: rint(2, 3) }, () => rint(1, 2)).join(' '), more: String(rint(0, 2)) }),
  plain: [
    ['start', 'people sit with their numbers'],
    ['paper', 'do one paper of this person'],
    ['more', 'one more turns up: do it, too'],
    ['next', 'no papers left: call the next number'],
    ['done', 'nobody is left'],
  ],
  play: (t, v) => {
    const left = typed(v.row, /^[1-3]( +[1-3]){1,2}$/, 'Type 2 or 3 numbers from 1 to 3: 2 1 1.').split(/ +/).map(Number)
    let more = whole(v.more, 0, 2, 'a number of papers')
    const G = t.grid('g', [left, left.map(() => 0)], { rowLabels: ['papers', 'done'], colLabels: left.map((_, i) => `no. ${i + 1}`), dense: true })
    const ready = left.map(() => 0)
    let asked = false
    t.step('start', `${left.length} people wait. Under each number you see how many papers are still to do.`)
    left.forEach((_, i) => {
      while (left[i] > 0) {
        G.clear()
        for (let k = 0; k < i; k++) G.role(0, k, 'done')
        left[i]--
        ready[i]++
        G.set(0, i, left[i])
        G.set(1, i, ready[i])
        G.role(1, i, 'active')
        t.step('paper', `Number ${i + 1}: a paper is done. ${left[i] ? `${left[i]} still to do.` : 'That was all.'}`)
        if (i === 0 && left[0] === 0 && more > 0) {
          if (!asked) t.ask({ q: '“Oh, here is another one!” Number 2 is already getting up. Who is next?', answer: 'Still number 1', wrong: ['Number 2', 'Both at once'], why: 'All papers of one person are done, also one that turns up late. Only then comes the next number.' })
          asked = true
          left[0] = 1
          more--
          G.set(0, 0, 1)
          t.step('more', '“Oh, here is another one!” It belongs to the same person, so it is done now.')
        }
      }
      G.clear()
      for (let k = 0; k <= i; k++) G.role(0, k, 'done')
      if (i < left.length - 1) t.step('next', `Nothing is left of number ${i + 1}. Only now number ${i + 2} is called.`)
    })
    t.step('done', 'All are done. Nobody went home with a case half finished.')
  },
})

/** All coins at once, or a short break after each pile. */
const till = story({
  id: 'pl-js-loop-story-till',
  title: 'One till and a sack of coins',
  blurb: 'The first customer’s coins take ten minutes. The three behind need one minute each.',
  legend: { active: 'at the till', done: 'has gone' },
  inputs: [{ name: 'how', label: 'Count the coins', type: 'string', default: 'at once', hint: 'at once, or in portions' }],
  random: () => ({ how: ['at once', 'in portions'][rint(0, 1)] }),
  plain: [
    ['start', 'four customers, one till'],
    ['coins', 'count coins'],
    ['quick', 'let one through: one minute'],
    ['done', 'how long did they wait?'],
  ],
  play: (t, v) => {
    const bits = oneOf(v.how, ['at once', 'in portions']) === 'in portions'
    const G = t.grid('g', [['10', '1', '1', '1'], ['', '', '', '']], { rowLabels: ['needs', 'gone at'], colLabels: ['coins', 'Om', 'Eva', 'Bo'], dense: true })
    t.step('start', 'The numbers are minutes. The sack of coins came first.')
    let now = 0
    let coins = 10
    const gone: number[] = []
    const names = ['Om', 'Eva', 'Bo']
    const mark = () => {
      G.clear()
      gone.forEach((_, i) => G.role(1, i + 1, 'done'))
    }
    const count = (n: number) => {
      mark()
      coins -= n
      now += n
      G.set(0, 0, coins)
      if (!coins) G.set(1, 0, now)
      G.role(0, 0, 'active')
      t.step('coins', `${n} minutes of counting. It is minute ${now}. ${coins ? `Coins for ${coins} more minutes are left.` : 'The sack is empty.'}`)
    }
    const quick = () => {
      mark()
      now++
      const i = gone.length
      gone.push(now)
      G.set(0, i + 1, 0)
      G.set(1, i + 1, now)
      G.role(1, i + 1, 'active')
      t.step('quick', `${names[i]} has the exact change. One minute, and ${names[i]} is gone at minute ${now}.`)
    }
    if (bits) {
      ;[3, 3, 2].forEach((n) => {
        count(n)
        quick()
      })
      count(2)
    } else {
      count(10)
      names.forEach(quick)
    }
    mark()
    t.step('done', bits ? 'Om had to wait 3 minutes, not 10. The coins took 13 instead of 10. All in all, a good trade.' : 'Om needed one minute and was there for 11. Nobody was slow. The till was held.')
  },
})

/** Two pots over the same minutes, or one after the other. */
const stove = story({
  id: 'pl-js-loop-story-stove',
  title: 'Rice and dal',
  blurb: 'Each box is ten minutes. You alone watch both pots.',
  legend: { active: 'ready now', done: 'cooking' },
  inputs: [
    { name: 'rice', label: 'Rice, in minutes', type: 'string', default: '20', hint: '10, 20 or 30' },
    { name: 'dal', label: 'Dal, in minutes', type: 'string', default: '30', hint: '10, 20 or 30' },
    { name: 'how', label: 'The dal goes on', type: 'string', default: 'at once', hint: 'at once, or after the rice' },
  ],
  random: () => ({ rice: String(rint(1, 3) * 10), dal: String(rint(1, 3) * 10), how: ['at once', 'after the rice'][rint(0, 1)] }),
  plain: [
    ['on', 'put a pot on, set its timer'],
    ['cook', 'ten minutes pass by themselves'],
    ['ring', 'a timer rings: take the pot off'],
    ['done', 'dinner is ready'],
  ],
  play: (t, v) => {
    const TEN = ['10', '20', '30']
    const rice = Number(oneOf(v.rice, TEN)) / 10
    const dal = Number(oneOf(v.dal, TEN)) / 10
    const both = oneOf(v.how, ['at once', 'after the rice']) === 'at once'
    const from = both ? 0 : rice
    const end = Math.max(rice, from + dal)
    const cols = Array.from({ length: end }, (_, i) => String((i + 1) * 10))
    const G = t.grid('g', [cols.map(() => ''), cols.map(() => '')], { rowLabels: ['rice', 'dal'], colLabels: cols, dense: true })
    t.step('on', both ? 'Both pots go on in the same minute. Each has a timer of its own.' : 'Only the rice goes on. The dal waits beside the stove.')
    t.ask({ q: `Rice needs ${rice * 10} minutes, dal ${dal * 10}. When is dinner ready?`, answer: `After ${end * 10}`, wrong: [...new Set([rice + dal, Math.min(rice, dal), Math.max(rice, dal), rice + dal + 1])].filter((x) => x !== end).slice(0, 2).map((x) => `After ${x * 10}`), why: both ? 'Both cook during the same minutes. The slower one decides.' : 'The dal only starts when the rice is ready, so the times add up.' })
    for (let i = 0; i < end; i++) {
      G.clear()
      const rang: string[] = []
      ;[
        ['rice', 0, rice],
        ['dal', from, from + dal],
      ].forEach(([name, a, b], r) => {
        if (i < Number(a) || i >= Number(b)) return
        const last = i === Number(b) - 1
        G.set(r, i, last ? 'ready' : '··')
        if (last) rang.push(String(name))
        else G.role(r, i, 'done')
      })
      const at = (i + 1) * 10
      if (rang.length) G.role(rang[0] === 'rice' ? 0 : 1, i, 'active')
      t.step(rang.length ? 'ring' : 'cook', rang.length === 2 ? `Minute ${at}: both timers ring together.` : rang.length ? `Minute ${at}: the timer of the ${rang[0]} rings.${!both && rang[0] === 'rice' ? ' Only now the dal goes on.' : i < end - 1 ? ' The other one cooks on.' : ''}` : `Minute ${at}. ${both && i < Math.min(rice, dal) ? 'Both pots cook, and you do nothing.' : 'One pot cooks, and you do nothing.'}`)
    }
    G.clear()
    t.step('done', both ? `Dinner after ${end * 10} minutes, not after ${(rice + dal) * 10}. There was only one cook, and it was enough.` : `Dinner after ${end * 10} minutes. Together it would have been ${Math.max(rice, dal) * 10}: you waited for each one alone.`)
  },
})

export const stories: Algorithm[] = [cook, papers, till, stove]
