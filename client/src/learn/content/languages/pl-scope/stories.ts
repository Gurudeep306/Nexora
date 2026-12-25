import type { Algorithm } from '../../../engine/types'
import { rarr, rint } from '../../../algorithms/util'
import { num, story, whole, wholes } from '../../dsa/story'

/*
 * Scope and lifetime, before any code: the everyday problem of each page,
 * played out. One picture for every language, with plain words beside it.
 */

/** Blocks: a fresh slip for each pupil, one board for the class. */
const slips = story({
  id: 'pl-scope-story-slips',
  title: 'A slip for each pupil',
  blurb: 'What one pupil needs is thrown away. What the class needs stays.',
  legend: { active: 'added now', write: 'the board changes' },
  inputs: [{ name: 'marks', label: 'Marks, two for each pupil (2, 4 or 6 numbers)', type: 'array', default: '7 5 9 6', maxLen: 6 }],
  random: () => ({ marks: rarr(rint(1, 3) * 2, 0, 10).join(' ') }),
  plain: [
    ['board', 'write 0 on the board, for the whole class'],
    ['slip', 'for each pupil: take a fresh slip, with 0 on it'],
    ['add', '    add the marks on the slip'],
    ['copy', '    add the slip to the board'],
    ['bin', '    throw the slip away'],
    ['done', 'the board is all that is left'],
  ],
  play: (t, v) => {
    const marks = wholes(v.marks, 0, 100, 2, 6)
    if (marks.length % 2) throw new Error('Use two marks for each pupil.')
    const M = t.grid('marks', Array.from({ length: marks.length / 2 }, (_, i) => [marks[2 * i], marks[2 * i + 1]]), { label: 'marks', rowLabels: ['pupil 1', 'pupil 2', 'pupil 3'].slice(0, marks.length / 2) })
    const B = t.array('board', [0], { label: 'the board', index: false })
    let total = 0
    t.step('board', 'The board shows 0. It stays there for all pupils.')
    for (let p = 0; p < marks.length / 2; p++) {
      const S = t.array('slip', [0], { label: `slip of pupil ${p + 1}`, index: false })
      B.clear()
      t.step('slip', p ? `A fresh slip for pupil ${p + 1}. It starts at 0 and knows nothing of the last one.` : 'A fresh slip for pupil 1. It starts at 0.')
      let sum = 0
      for (let k = 0; k < 2; k++) {
        sum += marks[2 * p + k]
        S.set(0, sum)
        M.clear()
        M.role(p, k, 'active')
        t.step('add', `Add ${marks[2 * p + k]}. The slip says ${sum}.`)
      }
      M.clear()
      total += sum
      B.set(0, total)
      B.role(0, 'write')
      t.step('copy', `The slip is done: ${sum}. The board goes to ${total}.`)
      t.drop(S)
      B.clear()
      t.step('bin', 'Nobody needs the slip any more. Away with it.')
    }
    t.step('done', `All the slips are gone, and the board says ${total}. It was there before the first pupil, so it is there after the last.`)
  },
})

const SELLERS = ['Asha', 'Bilal', 'Chitra', 'Dev', 'Esha']
/** Globals: one till, several people. */
const till = story({
  id: 'pl-scope-story-till',
  title: 'One till for everyone',
  blurb: 'Whoever sells changes the same till. If the sum is wrong, everyone is a suspect.',
  legend: { active: 'at the till now', write: 'the till changes', compare: 'could have done it' },
  inputs: [{ name: 'money', label: 'In (or out with a minus), 2 to 5 numbers', type: 'array', default: '30 50 -30', maxLen: 5 }],
  random: () => ({ money: [rint(2, 9) * 10, rint(2, 9) * 10, -rint(1, 3) * 5].join(' ') }),
  plain: [
    ['open', 'put one till where everyone can reach it'],
    ['change', 'each person puts money in, or takes some out'],
    ['count', 'at night: count the till'],
    ['who', 'the sum is wrong? ask everyone who could reach it'],
  ],
  play: (t, v) => {
    const money = wholes(v.money, -500, 500, 2, 5)
    const P = t.grid('people', money.map((m) => [m]), { label: 'who does what', rowLabels: SELLERS.slice(0, money.length), colLabels: ['rupees'] })
    const T = t.array('till', [0], { label: 'the till', index: false })
    let sum = 0
    t.step('open', 'The till stands on the counter, not in anybody’s pocket. It is empty.')
    money.forEach((m, i) => {
      sum += m
      T.set(0, sum)
      T.clear()
      T.role(0, 'write')
      P.clear()
      P.role(i, 0, 'active')
      t.step('change', `${SELLERS[i]} ${m < 0 ? `takes ${-m} out` : `puts ${m} in`}. It is the same till for all, so now it holds ${sum}.`)
    })
    P.clear()
    T.clear()
    t.step('count', `At night there are ${sum} rupees in it.`)
    for (let i = Math.max(0, money.length - 2); i < money.length; i++) P.role(i, 0, 'compare')
    t.step('who', `Should there be more? Then ${SELLERS[money.length - 2]} or ${SELLERS[money.length - 1]} may have made a mistake${money.length > 2 ? ', or anyone before them' : ''}. The till doesn’t say who.`)
  },
})

/** Shadowing: two girls called Priya. */
const priya = story({
  id: 'pl-scope-story-priya',
  title: 'Two girls called Priya',
  blurb: 'The same name means someone else at school. Nothing that happens there reaches the one at home.',
  legend: { active: 'the one meant now', write: 'gets a star', dim: 'not in your mind now' },
  inputs: [num('sister', 'Stars your sister has', 3, 0, 9), num('friend', 'Stars the girl in class has', 5, 0, 9)],
  random: () => ({ sister: String(rint(0, 9)), friend: String(rint(0, 9)) }),
  plain: [
    ['home', 'at home, “Priya” is your sister'],
    ['school', 'at school, “Priya” is the girl in your class'],
    ['prize', '    “Priya gets a star”: the nearest one does'],
    ['back', 'home again: “Priya” is your sister, as before'],
  ],
  play: (t, v) => {
    const sister = whole(v.sister, 0, 9, 'a number of stars')
    const friend = whole(v.friend, 0, 9, 'a number of stars')
    const G = t.grid('priyas', [['Priya', sister]], { label: 'who is called Priya?', rowLabels: ['at home'], colLabels: ['name', 'stars'] })
    G.role(0, 0, 'active')
    t.step('home', `At home. Someone says “Priya”, and you think of your sister. She has ${sister} stars.`)
    t.drop(G)
    const H = t.grid('priyas', [['Priya', sister], ['Priya', friend]], { label: 'who is called Priya?', rowLabels: ['at home', 'at school'], colLabels: ['name', 'stars'] })
    H.role(0, 0, 'dim').role(0, 1, 'dim').role(1, 0, 'active')
    t.step('school', `At school. The same word now means the girl in your class. She has ${friend}.`)
    H.set(1, 1, friend + 1)
    H.role(1, 0, null).role(1, 1, 'write')
    t.ask({ q: '“Priya gets a star.” How many stars does your sister have now?', answer: String(sister), wrong: [String(sister + 1), String(friend + 1)].filter((x, i, a) => x !== String(sister) && a.indexOf(x) === i) })
    t.step('prize', `“Priya gets a star.” The one in class gets it: ${friend + 1}. Your sister was hidden, not changed.`)
    H.clear()
    H.role(0, 0, 'active').role(1, 0, 'dim').role(1, 1, 'dim')
    t.step('back', `Home again. “Priya” is your sister once more, with ${sister} stars, exactly as you left her.`)
  },
})

/** Lifetime: tickets go home, the number in the machine stays. */
const tickets = story({
  id: 'pl-scope-story-tickets',
  title: 'The ticket machine',
  blurb: 'Every ticket is thrown away. The number inside the machine never is.',
  legend: { write: 'one more', active: 'the ticket in the hand' },
  inputs: [num('last', 'Last number yesterday', 40, 0, 90), num('people', 'People today', 3, 1, 4)],
  random: () => ({ last: String(rint(0, 90)), people: String(rint(2, 4)) }),
  plain: [
    ['on', 'switch the machine on, once: it holds a number'],
    ['press', 'somebody presses: the number goes up by one'],
    ['ticket', '    it is printed on a ticket'],
    ['gone', '    the ticket is thrown away, the number stays'],
    ['done', 'the next one gets the next number'],
  ],
  play: (t, v) => {
    const last = whole(v.last, 0, 90, 'a number')
    const people = whole(v.people, 1, 4, 'a number of people')
    const M = t.array('machine', [last], { label: 'inside the machine', index: false })
    const H = t.array('hand', [], { label: 'in the hand', capacity: 1, index: false })
    let n = last
    t.step('on', `In the morning the machine holds ${last}. This happens once.`)
    for (let p = 1; p <= people; p++) {
      n++
      M.set(0, n)
      M.role(0, 'write')
      t.step('press', `Person ${p} presses the button. The machine goes to ${n}.`)
      M.clear()
      H.push(n)
      H.role(0, 'active')
      t.step('ticket', `A new ticket: ${n}.`)
      H.clear()
      H.remove(0)
      t.step('gone', `Person ${p} goes home, and the ticket is gone. The machine still knows ${n}.`)
    }
    t.step('done', `The next one will get ${n + 1}. That works only because one number outlived all the tickets.`)
  },
})

const PLACES = ['this street', 'this part of town', 'the whole town']
/** Lookup: the nearest sign counts. */
const signs = story({
  id: 'pl-scope-story-signs',
  title: 'The nearest sign counts',
  blurb: 'Look close by first. Go one step out only when there is nothing.',
  legend: { compare: 'looking here', found: 'this one counts', dim: 'not looked at' },
  inputs: [
    { name: 'street', label: 'Sign in this street (0: none)', type: 'number', default: '0', min: 0, max: 90 },
    { name: 'part', label: 'Sign in this part of town (0: none)', type: 'number', default: '30', min: 0, max: 90 },
    { name: 'town', label: 'Sign for the whole town (0: none)', type: 'number', default: '50', min: 0, max: 90 },
  ],
  random: () => ({ street: String([0, 0, 20][rint(0, 2)]), part: String([0, 30][rint(0, 1)]), town: '50' }),
  plain: [
    ['start', 'you are in this street and need a limit'],
    ['look', 'look at the nearest place first'],
    ['none', '    no sign: go one step further out'],
    ['found', '    a sign: take it, and stop looking'],
    ['error', 'no sign anywhere: nobody has said it'],
  ],
  play: (t, v) => {
    const values = [whole(v.street, 0, 90, 'a limit'), whole(v.part, 0, 90, 'a limit'), whole(v.town, 0, 90, 'a limit')]
    const G = t.grid('signs', values.map((x) => [x || '']), { label: 'the signs', rowLabels: PLACES, colLabels: ['limit'] })
    t.step('start', 'How fast may you drive in this street? Start where you are.')
    for (let i = 0; i < 3; i++) {
      G.clear()
      G.role(i, 0, 'compare')
      t.step('look', `Look at ${PLACES[i]}.`)
      G.clear()
      if (values[i]) {
        G.role(i, 0, 'found')
        for (let k = i + 1; k < 3; k++) G.role(k, 0, 'dim')
        const hidden = values.slice(i + 1).filter(Boolean)
        t.step('found', `A sign: ${values[i]}. That counts.${hidden.length ? ` The ${hidden[0]} further out is not even looked at.` : ''}`)
        return
      }
      t.step('none', i < 2 ? 'No sign here. One step further out.' : 'No sign here either.')
    }
    G.clear()
    t.step('error', 'No place is left to look at. A limit that nobody has set can’t be found.')
  },
})

export const stories: Algorithm[] = [slips, till, priya, tickets, signs]
