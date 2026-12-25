import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { num, story, whole } from '../../dsa/story'

/* Who gives it back? Before any code: the everyday problem of each page, played out. */

/** The plan has one last line, and the evening has three ends. */
const drill = story({
  id: 'pl-cpp-rai-story-drill',
  title: 'The borrowed drill',
  blurb: 'Three evenings end in three ways. Does the drill go back each time?',
  legend: { new: 'drilled', removed: 'forgotten', done: 'gone back' },
  inputs: [num('end', '1 you finish, 2 the phone rings, 3 the power fails', 2, 1, 3)],
  random: () => ({ end: String(rint(1, 3)) }),
  plain: [
    ['get', 'you borrow a drill for three holes'],
    ['hole', 'drill the next hole'],
    ['stop', 'something calls you away'],
    ['list', 'way 1: “give it back”, last on the list'],
    ['pal', 'way 2: Om comes along with the drill'],
    ['leave', '    you leave, for whatever reason'],
    ['back', '    Om takes the drill back'],
  ],
  play: (t, v) => {
    const end = whole(v.end, 1, 3, 'a number')
    const holes = [3, 2, 1][end - 1]
    const why = ['', 'The phone rings, and you have to go at once.', 'The power fails. The lights are out, and you leave.'][end - 1]
    const H = t.array('holes', [], { label: 'holes', capacity: 3, index: false })
    const D = t.array('drill', ['you'], { label: 'who has the drill', index: false })
    t.step('get', 'You borrow a drill for three holes. On your list stands: hole, hole, hole, give the drill back.')
    const work = () => {
      for (let i = 1; i <= holes; i++) {
        H.clear()
        H.push(i)
        H.role(i - 1, 'new')
        t.step('hole', `Hole ${i} is done.`)
      }
      H.clear()
      if (why) t.step('stop', why)
    }
    work()
    if (end === 1) D.set(0, 'Om')
    D.role(0, end === 1 ? 'done' : 'removed')
    t.step('list', end === 1 ? 'You come to the last line of the list, and Om gets the drill back. This evening went well.' : `The last line of the list says: give it back. You never got to it. Om, who owns the drill, waits.`)
    while (H.values().length) H.remove(0)
    D.clear()
    D.set(0, 'you')
    t.step('pal', 'The same evening, another way. Om lends you the drill, sits down by the door, and takes it when you go.')
    work()
    t.step('leave', end === 1 ? 'You are finished, and you leave.' : 'You are at the door, with no thought for the drill.')
    D.set(0, 'Om')
    D.role(0, 'done')
    t.step('back', 'Om takes the drill. It isn’t on your list any more. It happens because you leave, not because you remember.')
  },
})

/** One card, one duty. */
const book = story({
  id: 'pl-cpp-rai-story-book',
  title: 'On whose card is the book?',
  blurb: 'The library wants to know one thing: who brings it back?',
  legend: { pick: 'must bring it back', removed: 'which of them?', dim: 'nothing to do' },
  inputs: [num('times', 'Passed on how many times', 2, 0, 3)],
  random: () => ({ times: String(rint(1, 3)) }),
  plain: [
    ['lend', 'the book is on one card'],
    ['two', 'could it be on two cards?'],
    ['mess', '    each thinks the other brings it'],
    ['pass', 'pass it on: off your card, onto theirs'],
    ['due', 'the day it is due: look at the card'],
  ],
  play: (t, v) => {
    const n = whole(v.times, 0, 3, 'a number')
    const who = ['you', 'Om', 'Zoe', 'Ali']
    const G = t.grid('cards', [who, ['yes', '–', '–', '–']], { label: 'the library cards', rowLabels: ['card of', 'the book'] })
    G.role(1, 0, 'pick')
    t.step('lend', 'You borrow a book. It is on your card, so you must bring it back.')
    G.set(1, 1, 'yes')
    G.clear()
    t.step('two', 'Om wants to read it too. Suppose the library wrote it on both cards.')
    G.role(1, 0, 'removed')
    t.step('mess', 'On the last day, you think Om has done it, and Om thinks you have. Or both come with one book. So: never on two cards.')
    G.clear()
    G.set(1, 1, '–')
    G.role(1, 0, 'pick')
    if (!n) t.step('pass', 'Nobody else needs it, so it stays on your card.')
    for (let i = 1; i <= n; i++) {
      G.clear()
      G.set(1, i - 1, '–')
      G.role(1, i - 1, 'dim')
      G.set(1, i, 'yes')
      G.role(1, i, 'pick')
      t.step('pass', `${who[i]} takes over. In one step it is off ${i === 1 ? 'your card' : `${who[i - 1]}’s card`} and on ${who[i]}’s.`)
    }
    G.clear()
    G.role(1, n, 'pick')
    t.step('due', `The book is due. One card says yes: ${n ? `${who[n]} brings` : 'you bring'} it back. Nobody had to ask around.`)
  },
})

/** Nobody knows who will be last, but anybody can count. */
const room = story({
  id: 'pl-cpp-rai-story-room',
  title: 'The last one turns off the light',
  blurb: 'Nobody knows who will be the last. A number on the door is enough.',
  legend: { new: 'comes in', write: 'the number changes', dim: 'has left' },
  inputs: [num('people', 'People in the meeting', 3, 1, 4)],
  random: () => ({ people: String(rint(2, 4)) }),
  plain: [
    ['empty', 'the room is dark, the door says 0'],
    ['in', 'someone comes in: one more'],
    ['who', 'who will turn off the light? nobody knows'],
    ['out', 'someone leaves: one less'],
    ['stay', '    not 0: leave the light on'],
    ['off', '    0: turn off the light'],
  ],
  play: (t, v) => {
    const n = whole(v.people, 1, 4, 'a number of people')
    const who = ['Om', 'Zoe', 'Ali', 'Mia'].slice(0, n)
    const R = t.array('room', [], { label: 'in the room', capacity: 4, index: false })
    const N = t.array('door', [0], { label: 'number on the door', index: false })
    const L = t.array('light', ['off'], { label: 'light', index: false })
    t.step('empty', 'Nobody is in the meeting room.')
    who.forEach((x, i) => {
      R.clear()
      R.push(x)
      R.role(i, 'new')
      N.set(0, i + 1)
      N.role(0, 'write')
      L.set(0, 'on')
      t.step('in', `${x} comes in${i ? '' : ' and turns on the light'}. The door says ${i + 1}.`)
    })
    R.clear()
    N.clear()
    t.step('who', 'They will leave when they like. Nobody can say now who will be the last.')
    // Not in the order they came: the first to come is not the last to go.
    const order = who.map((_, i) => i).sort((a, b) => (b % 2) - (a % 2) || a - b)
    order.forEach((i, k) => {
      R.clear()
      N.set(0, n - 1 - k)
      N.role(0, 'write')
      for (const j of order.slice(0, k + 1)) R.role(j, 'dim')
      t.step('out', `${who[i]} leaves. The door says ${n - 1 - k}.`)
      N.clear()
      if (k < n - 1) t.step('stay', 'Not 0, so someone still needs the light.')
      else {
        L.set(0, 'off')
        t.step('off', `0: ${who[i]} was the last, and turns it off. It needed no plan, only the number.`)
      }
    })
  },
})

/** A number is not a hold on somebody. */
const visit = story({
  id: 'pl-cpp-rai-story-visit',
  title: 'Are you still in town?',
  blurb: 'You have a friend’s number. That doesn’t keep them here, so call first.',
  legend: { window: 'Zoe is in town', active: 'today', dim: 'Zoe is away' },
  inputs: [num('stays', 'Zoe stays until day', 3, 1, 4), num('call', 'You call on day', 4, 1, 5)],
  random: () => ({ stays: String(rint(1, 4)), call: String(rint(1, 5)) }),
  plain: [
    ['number', 'you have Zoe’s number'],
    ['days', 'Zoe leaves when Zoe likes'],
    ['go', 'just go there? the door may be shut'],
    ['call', 'call first: “are you still there?”'],
    ['yes', '    yes: Zoe waits for you, so go'],
    ['no', '    no answer: stay at home'],
  ],
  play: (t, v) => {
    const s = whole(v.stays, 1, 4, 'a day')
    const c = whole(v.call, 1, 5, 'a day')
    const D = t.array('days', [1, 2, 3, 4, 5], { label: 'days', index: false })
    const paint = () => {
      D.clear()
      for (let i = 0; i < 5; i++) D.role(i, i < s ? 'window' : 'dim')
    }
    t.step('number', 'Zoe is visiting your town, and you have a phone number. More you don’t have.')
    paint()
    t.step('days', `Zoe stays until day ${s}. Zoe doesn’t ask everybody who has the number before leaving.`)
    D.role(c - 1, 'active')
    t.step('go', `It is day ${c}. You could simply go there. But if Zoe has left, you stand before a shut door.`)
    t.step('call', 'So you call first: are you still there?')
    if (c <= s) t.step('yes', 'Yes! And now that you are coming, Zoe waits until your visit is over. Then you both go your ways.')
    else t.step('no', 'No answer. Zoe is gone. You are a little sad, but you didn’t go for nothing.')
  },
})

export const stories: Algorithm[] = [drill, book, room, visit]
