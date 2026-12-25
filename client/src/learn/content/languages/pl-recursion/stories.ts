import type { Algorithm } from '../../../engine/types'
import { rarr, rint } from '../../../algorithms/util'
import { num, story, whole, wholes } from '../../dsa/story'

/*
 * Recursion, before any code: the everyday problem of each page, played out.
 * One picture for every language, with the method in plain words beside it.
 */

/** Basics: which place am I in? */
const queue = story({
  id: 'pl-rec-story-queue',
  title: 'Which place are you in?',
  blurb: 'Everyone can only ask the person in front. The first one needs to ask nobody.',
  legend: { active: 'asks', dim: 'waits for an answer', write: 'knows it now', done: 'knows it' },
  inputs: [num('n', 'People up to you', 4, 1, 5)],
  random: () => ({ n: String(rint(2, 5)) }),
  plain: [
    ['ask', 'ask the one in front: which place?'],
    ['first', 'the first one knows: number 1'],
    ['back', 'hear the answer, and add one'],
    ['done', 'the answer has reached you'],
  ],
  play: (t, v) => {
    const n = whole(v.n, 1, 5, 'a number of people')
    const Q = t.array('queue', Array.from({ length: n }, () => '?'), { label: 'the queue (front on the left)', index: false })
    for (let i = n - 1; i > 0; i--) {
      Q.clear()
      for (let k = i + 1; k < n; k++) Q.role(k, 'dim')
      Q.role(i, 'active')
      t.step('ask', i === n - 1 ? 'You are at the end. You don’t know your place, so you ask the person in front of you.' : 'They don’t know either. They ask the next one, and you wait.')
    }
    Q.clear()
    for (let k = 1; k < n; k++) Q.role(k, 'dim')
    Q.set(0, 1)
    Q.role(0, 'write')
    t.step('first', n === 1 ? 'Nobody is in front of you. You are number 1, without asking.' : 'Nobody is in front of this one. “I am number 1.” No more asking is needed.')
    for (let i = 1; i < n; i++) {
      Q.clear()
      for (let k = 0; k < i; k++) Q.role(k, 'done')
      for (let k = i + 1; k < n; k++) Q.role(k, 'dim')
      Q.set(i, i + 1)
      Q.role(i, 'write')
      t.step('back', `“${i}”, says the one in front. One more is ${i + 1}.`)
    }
    Q.clear()
    t.step('done', `You are number ${n}. ${n === 1 ? 'The smallest question has its answer ready.' : 'Nobody has seen the whole queue. Everyone asked one question and added one.'}`)
  },
})

/** Trust: a bag of coins goes from friend to friend. */
const coins = story({
  id: 'pl-rec-story-coins',
  title: 'The bag goes round',
  blurb: 'Take one coin, hand on the bag, and add your coin to what comes back.',
  legend: { active: 'takes a coin', write: 'says a sum' },
  inputs: [{ name: 'coins', label: 'Coins in the bag (1 to 4 numbers)', type: 'array', default: '5 2 10', maxLen: 4 }],
  random: () => ({ coins: rarr(rint(2, 4), 1, 20).join(' ') }),
  plain: [
    ['start', 'a bag of coins: how much is it?'],
    ['take', 'keep one coin, hand on the bag'],
    ['empty', 'an empty bag: say 0'],
    ['say', 'your coin and what you heard'],
    ['done', 'the first friend says the whole sum'],
  ],
  play: (t, v) => {
    const c = wholes(v.coins, 0, 99, 1, 4)
    const n = c.length
    const G = t.grid('friends', [Array.from({ length: n + 1 }, () => ''), Array.from({ length: n + 1 }, () => '')], { label: 'friends, one after the other', rowLabels: ['coin', 'says'], colLabels: Array.from({ length: n + 1 }, (_, i) => String(i + 1)), dense: true })
    t.step('start', `${n === 1 ? 'One coin is' : `${n} coins are`} in the bag. Nobody wants to do the whole sum alone.`)
    c.forEach((x, i) => {
      G.clear()
      G.set(0, i, x)
      G.role(0, i, 'active')
      const left = n - i - 1
      t.step('take', `Friend ${i + 1} keeps the ${x} and hands on the bag, with ${left === 0 ? 'nothing' : left === 1 ? '1 coin' : `${left} coins`} left in it.`)
    })
    G.clear()
    G.set(0, n, '–')
    G.set(1, n, 0)
    G.role(1, n, 'write')
    t.step('empty', `Friend ${n + 1} gets an empty bag. “0”, and nobody has to be asked.`)
    let sum = 0
    for (let i = n - 1; i >= 0; i--) {
      const was = sum
      sum += c[i]
      G.clear()
      G.set(1, i, sum)
      G.role(1, i, 'write')
      t.step('say', `Friend ${i + 1} hears ${was} and adds the ${c[i]}: ${sum}.`)
    }
    G.clear()
    t.step('done', `${sum} in all. Each friend made one addition and believed what the next one said.`)
  },
})

/** Order: signs on the cellar steps, front and back. */
const cellar = story({
  id: 'pl-rec-story-cellar',
  title: 'Down to the cellar and back',
  blurb: 'The fronts are read on the way down, the backs on the way up.',
  legend: { active: 'read now', done: 'read' },
  inputs: [num('n', 'Steps', 3, 1, 5)],
  random: () => ({ n: String(rint(2, 5)) }),
  plain: [
    ['top', 'stand at the top'],
    ['down', 'on each step: read the front'],
    ['floor', 'the floor: turn around'],
    ['up', 'on each step: read the back'],
    ['done', 'top again: one row is reversed'],
  ],
  play: (t, v) => {
    const n = whole(v.n, 1, 5, 'a number of steps')
    const cols = Array.from({ length: n }, (_, i) => i)
    const G = t.grid('signs', [cols.map(() => ''), cols.map(() => '')], { label: 'when is each sign read?', rowLabels: ['front', 'back'], colLabels: cols.map((i) => `step ${i + 1}`), dense: n > 4 })
    let at = 0
    const paint = (r: number, c: number) => {
      G.clear()
      for (const k of cols) {
        if (r === 1 || k < c) G.role(0, k, 'done')
        if (r === 1 && k > c) G.role(1, k, 'done')
      }
      G.set(r, c, ++at)
      G.role(r, c, 'active')
    }
    t.step('top', 'Step 1 is the highest one. Every sign has a front and a back.')
    for (const c of cols) {
      paint(0, c)
      t.step('down', `Step ${c + 1}: read the front. That is reading number ${at}. The back has to wait.`)
    }
    G.clear()
    t.step('floor', 'The cellar floor. Nothing to read here, so turn around.')
    for (let c = n - 1; c >= 0; c--) {
      paint(1, c)
      t.step('up', c === n - 1 ? `Step ${c + 1} comes first now, because you left it last. Its back is number ${at}.` : `Step ${c + 1}: its back is number ${at}.`)
    }
    G.clear()
    t.step('done', n === 1 ? 'With one step there is nothing to turn around.' : 'Fronts from the top to the bottom, backs from the bottom to the top. Nobody had to sort anything.')
  },
})

/** Trees: the same question again and again, until the answers hang on a wall. */
const wall = story({
  id: 'pl-rec-story-wall',
  title: 'The same question again',
  blurb: 'Each number is the sum of the two before it. How often is each place asked for?',
  legend: { active: 'asked now', pick: 'asked before', done: 'on the wall' },
  inputs: [num('n', 'Place', 4, 2, 4)],
  random: () => ({ n: String(rint(2, 4)) }),
  plain: [
    ['start', 'places 0 and 1 are known: 0 and 1'],
    ['ask', 'a place: ask for the two before it'],
    ['again', '    asked before? all once more'],
    ['count', 'count the questions'],
    ['pin', 'now pin each answer to the wall'],
    ['done', 'no place is worked out twice'],
  ],
  play: (t, v) => {
    const n = whole(v.n, 2, 4, 'a place')
    const places = Array.from({ length: n + 1 }, (_, i) => i)
    const G = t.grid('places', [places.map(() => 0)], { label: 'place, and how often asked', colLabels: places.map(String), dense: true })
    t.step('start', `We want the number at place ${n}. Only places 0 and 1 are known by heart.`)
    const asked = places.map(() => 0)
    const ask = (k: number) => {
      asked[k]++
      G.set(0, k, asked[k])
      G.clear()
      G.role(0, k, asked[k] > 1 ? 'pick' : 'active')
      const more = k > 1 ? ` That needs places ${k - 1} and ${k - 2}.` : ' Known by heart.'
      if (asked[k] > 1) t.step('again', `Place ${k} once more, for the ${asked[k] === 2 ? 'second' : asked[k] === 3 ? 'third' : 'next'} time.${more}`)
      else t.step('ask', `Somebody asks for place ${k}.${more}`)
      if (k > 1) {
        ask(k - 1)
        ask(k - 2)
      }
    }
    ask(n)
    const all = asked.reduce((a, b) => a + b, 0)
    G.clear()
    t.step('count', `${all} questions for place ${n}. ${n > 2 ? 'And with every place more it gets worse.' : 'Nothing much was asked twice yet. Try 4.'}`)
    const W = t.grid('wall', [places.map(() => '')], { label: 'the wall', colLabels: places.map(String), dense: true })
    const f = [0, 1]
    for (const k of places) {
      if (k > 1) f[k] = f[k - 1] + f[k - 2]
      W.set(0, k, f[k])
      W.clear()
      W.role(0, k, 'active')
      if (k > 1) t.step('pin', `Place ${k}: read ${f[k - 1]} and ${f[k - 2]} from the wall, and pin up ${f[k]}.`)
      else if (k === 1) t.step('pin', 'With a wall it goes like this. Pin up the two that are known.')
    }
    W.clear()
    for (const k of places) W.role(0, k, 'done')
    t.step('done', `Place ${n} is ${f[n]}, with one addition for each new place. The answers were kept, and not found again.`)
  },
})

const ROOM = 4
/** Limits: wet plates, piled up or dried at once. */
const plates = story({
  id: 'pl-rec-story-plates',
  title: 'Pile them up, or dry them at once?',
  blurb: `The pile falls over when more than ${ROOM} plates wait. Drying at once, nothing waits.`,
  legend: { active: 'just washed', dim: 'waiting', removed: 'too much' },
  inputs: [num('n', 'Plates to wash', 6, 1, 6)],
  random: () => ({ n: String(rint(2, 6)) }),
  plain: [
    ['start', 'first way: dry them all at the end'],
    ['pile', '    wash one, put it on the pile'],
    ['fall', '    one too many: it falls over'],
    ['dry', '    all washed: dry from the top'],
    ['again', 'second way: dry each one at once'],
    ['one', '    wash one, dry it, put it away'],
    ['done', 'nothing ever waits'],
  ],
  play: (t, v) => {
    const n = whole(v.n, 1, 6, 'a number of plates')
    const P = t.array('pile', [], { label: `wet plates waiting (room for ${ROOM})`, capacity: ROOM + 1, index: false })
    const D = t.array('dry', [0], { label: 'dry and put away', index: false })
    t.step('start', `${n === 1 ? 'One plate' : `${n} plates`} to wash. First way: pile them up wet, and dry them at the end.`)
    let fell = false
    for (let i = 1; i <= n && !fell; i++) {
      P.push(i)
      P.clear()
      for (let k = 0; k < i - 1; k++) P.role(k, 'dim')
      if (i > ROOM) {
        P.role(i - 1, 'removed')
        t.step('fall', `Plate ${i} is one too many. The pile falls over, and not one plate is dry.`)
        fell = true
      } else {
        P.role(i - 1, 'active')
        t.step('pile', `Plate ${i} is washed. ${i === 1 ? 'It has to wait.' : `Now ${i} are waiting.`}`)
      }
    }
    P.clear()
    if (!fell) {
      while (P.length) P.remove(P.length - 1)
      D.set(0, n)
      t.step('dry', `This time the pile held. Dry them from the top, the last one first: ${n} dry.`)
    }
    while (P.length) P.remove(P.length - 1)
    D.set(0, 0)
    t.step('again', 'Second way, from the start: dry each plate as soon as it is washed.')
    for (let i = 1; i <= n; i++) {
      if (P.length) P.set(0, i)
      else P.push(i)
      P.role(0, 'active')
      D.set(0, i)
      t.step('one', `Plate ${i}: washed, dried, put away. One plate at a time.`)
    }
    P.clear()
    P.remove(0)
    t.step('done', `${n === 1 ? 'The plate is' : `All ${n} are`} dry, and never more than one was in the way. A thousand plates would be no different.`)
  },
})

export const stories: Algorithm[] = [queue, coins, cellar, wall, plates]
