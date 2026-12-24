import type { Algorithm } from '../../../engine/types'
import { rarr, rint } from '../../../algorithms/util'
import { num, story, whole, wholes } from '../../dsa/story'

/*
 * Records and enums, before any code: the everyday problem of each page,
 * played out. One picture for every language, with the method in plain words.
 */

/** A record: numbers that belong together, on one card. */
const poster = story({
  id: 'pl-rec-story-poster',
  title: 'Two posters, four numbers',
  blurb: 'First on loose slips, then on one card for each poster. Only one way survives a gust of wind.',
  legend: { swap: 'changed places', removed: 'a wrong answer', found: 'covers more wall' },
  inputs: [num('w1', 'Width of A in cm', 90, 10, 99), num('h1', 'Height of A in cm', 60, 10, 99), num('w2', 'Width of B in cm', 70, 10, 99), num('h2', 'Height of B in cm', 80, 10, 99)],
  random: () => ({ w1: String(rint(4, 9) * 10), h1: String(rint(4, 9) * 10), w2: String(rint(4, 9) * 10), h2: String(rint(4, 9) * 10) }),
  plain: [
    ['slips', 'first try: four numbers on four loose slips'],
    ['mix', 'two slips change places'],
    ['wrong', 'work out both posters from the slips'],
    ['cards', 'second try: one card for each poster'],
    ['area', 'width times height, from one card'],
    ['done', 'compare the two'],
  ],
  play: (t, v) => {
    const [w1, h1, w2, h2] = [v.w1, v.h1, v.w2, v.h2].map((x) => whole(x, 10, 99, 'a length'))
    const S = t.array('slips', [w1, h1, w2, h2], { label: 'loose slips' })
    t.step('slips', `Slips 0 and 1 are poster A. Slips 2 and 3 are poster B. You have to remember that.`)
    S.swap(1, 3)
    S.role(1, 'swap')
    S.role(3, 'swap')
    t.step('mix', 'Wind. You pick the slips up again, and two of them have changed places. They look like any other number.')
    S.clear()
    const badA = w1 * h2
    const badB = w2 * h1
    for (let i = 0; i < 4; i++) S.role(i, 'removed')
    t.step('wrong', `Now A seems to be ${w1} × ${h2} = ${badA}, and B ${w2} × ${h1} = ${badB}. ${h1 === h2 ? 'Luck: both heights were the same.' : 'Both are wrong, and nothing looks odd.'}`)
    S.clear()
    const G = t.grid('cards', [[w1, h1, ''], [w2, h2, '']], { label: 'one card for each poster', rowLabels: ['A', 'B'], colLabels: ['width', 'height', 'area'] })
    t.step('cards', 'Write each poster on a card of its own. Mix the cards as you like: a width can’t leave its height.')
    const a = w1 * h1
    const b = w2 * h2
    G.set(0, 2, a)
    G.role(0, 2, 'active')
    t.step('area', `Card A: ${w1} × ${h1} = ${a}.`, { A: a })
    G.clear()
    G.set(1, 2, b)
    G.role(1, 2, 'active')
    t.ask({ q: `Card A gives ${a}. Which poster covers more wall?`, answer: a > b ? 'A' : b > a ? 'B' : 'Both the same', wrong: ['A', 'B', 'Both the same'].filter((x) => x !== (a > b ? 'A' : b > a ? 'B' : 'Both the same')), why: `B is ${w2} × ${h2} = ${b}.` })
    t.step('area', `Card B: ${w2} × ${h2} = ${b}.`, { A: a, B: b })
    G.clear()
    if (a >= b) G.role(0, 2, 'found')
    if (b >= a) G.role(1, 2, 'found')
    t.step('done', a === b ? `They cover the same: ${a}. What belongs together was kept together.` : `Poster ${a > b ? 'A' : 'B'} covers more: ${Math.max(a, b)}. What belongs together was kept together.`, { A: a, B: b })
  },
})

/** Copies: a what-if that must not change the real result. */
const whatIf = story({
  id: 'pl-rec-story-whatif',
  title: 'What if Ravi had a few marks more?',
  blurb: 'The teacher only wants to try something. Then the office prints the results.',
  legend: { write: 'just written', found: 'the real mark', removed: 'the real mark is lost' },
  inputs: [num('mark', 'Ravi’s real mark', 72, 0, 90), num('extra', 'Marks more, to try', 5, 1, 10)],
  random: () => ({ mark: String(rint(40, 90)), extra: String(rint(2, 10)) }),
  plain: [
    ['start', 'Ravi’s mark is in the register'],
    ['over', 'first try: add the marks in the register'],
    ['print', 'the office prints what the register says'],
    ['copy', 'second try: copy the line onto a slip'],
    ['slip', 'add the marks on the slip'],
    ['done', 'the office prints what the register says'],
  ],
  play: (t, v) => {
    const mark = whole(v.mark, 0, 90, 'a mark')
    const extra = whole(v.extra, 1, 10, 'a number')
    const R = t.grid('register', [['Ravi', mark]], { label: 'the register', rowLabels: [''], colLabels: ['name', 'mark'] })
    const S = t.grid('slip', [['', '']], { label: 'a slip of paper', rowLabels: [''], colLabels: ['name', 'mark'] })
    t.step('start', `Ravi has ${mark}. Would ${extra} more change the grade? The teacher wants to try.`)
    R.set(0, 1, mark + extra)
    R.role(0, 1, 'write')
    t.step('over', `Written in the register: ${mark} becomes ${mark + extra}. It was only meant as a try.`)
    R.clear()
    R.role(0, 1, 'removed')
    t.step('print', `The office prints ${mark + extra}. It can’t know that this was a what-if.`)
    R.clear()
    R.set(0, 1, mark)
    S.set(0, 0, 'Ravi')
    S.set(0, 1, mark)
    t.step('copy', 'Go back. Copy the whole line onto a slip first, name and mark.')
    S.set(0, 1, mark + extra)
    S.role(0, 1, 'write')
    t.ask({ q: `The slip now says ${mark + extra}. What will the office print?`, answer: String(mark), wrong: [String(mark + extra), 'Nothing'], why: 'The office reads the register, and nobody wrote in it.' })
    t.step('slip', `On the slip, ${mark} becomes ${mark + extra}. Try as much as you like there.`)
    S.clear()
    R.role(0, 1, 'found')
    t.step('done', `The office prints ${mark}. One Ravi in the register, one on the slip: two records.`)
  },
})

const NAMES = ['Asha', 'Ravi', 'Meena', 'Omar', 'Zoya']

/** A list of records: the name travels with the mark. */
const best = story({
  id: 'pl-rec-story-best',
  title: 'Who is the best of the class?',
  blurb: 'Names and marks in two lists, then on one card for each student.',
  legend: { swap: 'moved', active: 'looking at', best: 'best so far', removed: 'the wrong name' },
  inputs: [{ name: 'marks', label: 'Marks of Asha, Ravi, Meena, … (3 to 5 numbers)', type: 'array', default: '74 91 82 60', maxLen: 5 }],
  random: () => ({ marks: rarr(rint(3, 5), 30, 99).join(' ') }),
  plain: [
    ['two', 'first try: a list of names, a list of marks'],
    ['sort', 'sort the marks, highest first'],
    ['wrong', 'read the first name'],
    ['cards', 'second try: a card for each student'],
    ['keep', 'a higher mark: keep this whole card'],
    ['pass', 'not higher: put it aside'],
    ['done', 'read the name on the card you kept'],
  ],
  play: (t, v) => {
    const marks = wholes(v.marks, 0, 100, 3, 5)
    const names = NAMES.slice(0, marks.length)
    const G = t.grid('class', [[...names], [...marks]], { label: 'the class', rowLabels: ['name', 'mark'], colLabels: names.map(() => '') })
    t.step('two', `Two lists, side by side. ${names[0]} has ${marks[0]}, because both stand first.`)
    const sorted = [...marks].sort((a, b) => b - a)
    sorted.forEach((m, i) => {
      G.set(1, i, m)
      if (m !== marks[i]) G.role(1, i, 'swap')
    })
    t.step('sort', 'Sort the marks to get the highest to the front. The names stay where they were.')
    G.clear()
    const top = Math.max(...marks)
    const right = names[marks.indexOf(top)]
    G.role(0, 0, right === names[0] ? 'best' : 'removed')
    t.step('wrong', right === names[0] ? `${names[0]} stands first, and that is right by luck. The names below now have marks that aren’t theirs.` : `${names[0]} stands above ${top}. But ${names[0]} had ${marks[0]}.`)
    G.clear()
    marks.forEach((m, i) => G.set(1, i, m))
    G.role(0, 0, 'best')
    G.role(1, 0, 'best')
    let b = 0
    t.step('cards', `Go back. Each column is now one card, and it never comes apart. Keep the first: ${names[0]}, ${marks[0]}.`, { best: `${names[0]} ${marks[0]}` })
    for (let i = 1; i < marks.length; i++) {
      const higher = marks[i] > marks[b]
      G.clear()
      if (higher) {
        const was = b
        b = i
        G.role(0, i, 'best')
        G.role(1, i, 'best')
        t.step('keep', `${names[i]} has ${marks[i]}, more than ${marks[was]}. Keep this card, name and all.`, { best: `${names[b]} ${marks[b]}` })
      } else {
        G.role(0, b, 'best')
        G.role(1, b, 'best')
        G.role(1, i, 'active')
        t.step('pass', `${names[i]} has ${marks[i]}. Not more than ${marks[b]}, so ${names[b]} stays.`, { best: `${names[b]} ${marks[b]}` })
      }
    }
    G.clear()
    G.role(0, b, 'best')
    G.role(1, b, 'best')
    t.step('done', `The best is ${names[b]}. You compared marks, and the name came along.`, { best: `${names[b]} ${marks[b]}` })
  },
})

/** An enum: point at a lamp, don't spell it. */
const lamps = story({
  id: 'pl-enum-story-lamps',
  title: 'How long do the lights take?',
  blurb: 'First the colours are written by hand. Then there are only three buttons.',
  legend: { active: 'looked up', removed: 'nobody knows this colour', done: 'added' },
  inputs: [num('red', 'Seconds of red', 30, 5, 90), num('green', 'Seconds of green', 25, 5, 90), num('yellow', 'Seconds of yellow', 5, 3, 9)],
  random: () => ({ red: String(rint(4, 18) * 5), green: String(rint(4, 18) * 5), yellow: String(rint(3, 6)) }),
  plain: [
    ['start', 'three lamps, each with its time'],
    ['look', 'read a colour, find its lamp, add its time'],
    ['stuck', 'there is no such lamp'],
    ['buttons', 'second try: press the lamp itself'],
    ['press', 'add the time of that lamp'],
    ['done', 'say how long it takes'],
  ],
  play: (t, v) => {
    const time = [whole(v.red, 5, 90, 'a time'), whole(v.green, 5, 90, 'a time'), whole(v.yellow, 3, 9, 'a time')]
    const colours = ['red', 'green', 'yellow']
    const L = t.grid('lamps', [[...colours], [...time]], { label: 'the lamps', rowLabels: ['lamp', 'seconds'], colLabels: ['', '', ''] })
    const N = t.array('notes', ['red', 'gren', 'yellow'], { label: 'written by hand', index: false })
    let total = 0
    t.step('start', 'Someone wrote down three colours. How long do they take together?', { seconds: total })
    N.role(0, 'done')
    L.role(1, 0, 'active')
    total = time[0]
    t.step('look', `“red”: that lamp takes ${time[0]} seconds.`, { seconds: total })
    L.clear()
    N.role(1, 'removed')
    t.step('stuck', '“gren”? No lamp has that name. Leave it out, and the total is wrong. Guess, and nobody will know that you did.', { seconds: total })
    N.clear()
    total = 0
    N.set(0, 'red')
    N.set(1, 'green')
    N.set(2, 'yellow')
    t.step('buttons', 'Again, but nobody writes. There are three buttons, and you press one. A fourth colour can’t happen.', { seconds: total })
    colours.forEach((c, i) => {
      L.clear()
      L.role(1, i, 'active')
      N.role(i, 'done')
      total += time[i]
      t.step('press', `The ${c} button: ${time[i]} more seconds, ${total} in all.`, { seconds: total })
    })
    L.clear()
    t.step('done', `${total} seconds. Three choices, each with a name, and no way to misspell one.`, { seconds: total })
  },
})

export const stories: Algorithm[] = [poster, whatIf, best, lamps]
