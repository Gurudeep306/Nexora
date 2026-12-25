import type { Algorithm } from '../../../engine/types'
import { rarr, rint } from '../../../algorithms/util'
import { num, story, whole, wholes } from '../../dsa/story'

/*
 * Three projects, before any code: the everyday problem of each page, played
 * out. One picture for every language, with the method in plain words beside it.
 */

/** Expenses: a calculator forgets, a notebook does not. */
const notebook = story({
  id: 'pl-proj-story-notebook',
  title: 'The last entry was wrong',
  blurb: 'Add up on a calculator, or in a notebook. Then take one amount back.',
  legend: { write: 'just typed or written', removed: 'crossed out', done: 'counted' },
  inputs: [{ name: 'amounts', label: 'Amounts, the last one is a mistake (2 to 5 numbers)', type: 'array', default: '120 40 60 900', maxLen: 5 }],
  random: () => ({ amounts: [...rarr(rint(2, 4), 1, 15).map((x) => x * 10), 900].join(' ') }),
  plain: [
    ['type', 'first try: use a calculator'],
    ['oops', 'the last one was wrong: take it back'],
    ['note', 'second try: use a notebook'],
    ['cross', 'the last one was wrong: cross it out'],
    ['sum', 'add up what is left'],
  ],
  play: (t, v) => {
    const xs = wholes(v.amounts, 1, 999, 2, 5)
    const C = t.array('calculator', [0], { label: 'the calculator shows', index: false })
    const N = t.array('notebook', xs.map(() => ''), { label: 'the notebook', index: false })
    let sum = 0
    for (const x of xs) {
      sum += x
      C.set(0, sum)
      C.role(0, 'write')
      t.step('type', `Type + ${x}. It shows ${sum}.`)
    }
    C.role(0, 'removed')
    t.step('oops', `The last amount was a mistake. Which one was it? The calculator only knows ${sum}. You would have to begin again.`)
    C.clear()
    C.set(0, '')
    xs.forEach((x, i) => {
      N.clear()
      N.set(i, x)
      N.role(i, 'write')
      t.step('note', `Write down ${x}. Nothing is added up yet.`)
    })
    const last = xs.length - 1
    N.clear()
    N.role(last, 'removed')
    t.step('cross', `The last one was a mistake: there it stands, ${xs[last]}. Cross it out.`)
    N.clear()
    N.set(last, '')
    for (let i = 0; i < last; i++) N.role(i, 'done')
    const total = sum - xs[last]
    C.set(0, total)
    t.step('sum', `Now add up what is left: ${xs.slice(0, last).join(' + ')} is ${total}. The notebook knows how you got there.`)
  },
})

const KINDS = ['food', 'bus', 'food', 'tea', 'bus']

/** Report: one walk through the receipts, a pile for each kind. */
const piles = story({
  id: 'pl-proj-story-piles',
  title: 'What did the money go to?',
  blurb: 'Five receipts and three kinds. Go through them once for each kind, or once for all?',
  legend: { active: 'the receipt in your hand', write: 'its pile', best: 'the most' },
  inputs: [{ name: 'amounts', label: 'Amounts for food, bus, food, tea, bus (5 numbers)', type: 'array', default: '120 40 60 30 20', maxLen: 5 }],
  random: () => ({ amounts: rarr(5, 1, 15).map((x) => x * 10).join(' ') }),
  plain: [
    ['again', 'first try: one walk for each kind'],
    ['start', 'second try: go through them once'],
    ['fresh', 'a kind without a pile: begin one'],
    ['pile', 'a kind with a pile: put it there'],
    ['done', 'look for the biggest pile'],
  ],
  play: (t, v) => {
    const xs = wholes(v.amounts, 1, 999, 5, 5)
    const R = t.grid('receipts', [[...KINDS], [...xs]], { label: 'the receipts', dense: true, rowLabels: ['kind', 'rupees'], colLabels: KINDS.map(() => '') })
    t.step('again', 'All five for food, all five for the bus, all five for tea: 15 looks for 5 receipts. And did you think of every kind?')
    const kinds = [...new Set(KINDS)]
    const P = t.grid('piles', [[...kinds], kinds.map(() => '')], { label: 'the piles', dense: true, rowLabels: ['pile', 'rupees'], colLabels: kinds.map(() => '') })
    t.step('start', 'Better: take each receipt once, and ask where it belongs.')
    const sums = new Map<string, number>()
    KINDS.forEach((k, i) => {
      R.clear()
      P.clear()
      R.role(0, i, 'active')
      R.role(1, i, 'active')
      const old = sums.get(k)
      const now = (old ?? 0) + xs[i]
      sums.set(k, now)
      P.set(1, kinds.indexOf(k), now)
      P.role(1, kinds.indexOf(k), 'write')
      t.step(old === undefined ? 'fresh' : 'pile', old === undefined ? `${k}: no pile yet. Begin one, with ${xs[i]}.` : `${k}: there is a pile. ${old} + ${xs[i]} is ${now}.`)
    })
    R.clear()
    P.clear()
    const top = Math.max(...sums.values())
    const winners = [...sums].filter(([, s]) => s === top).map(([k]) => k)
    winners.forEach((k) => P.role(1, kinds.indexOf(k), 'best'))
    t.step('done', `${winners.length === 1 ? `Most went to ${winners[0]}` : `The most went to ${winners.join(' and ')}, the same for each`}: ${top}. Five looks, and every kind that came up has its pile.`)
  },
})

/** Words: labels that look different and mean the same. */
const jars = story({
  id: 'pl-proj-story-jars',
  title: 'A new jar for each new label?',
  blurb: 'A helper sorts spices by exactly what the label says. How many spices are there really?',
  legend: { active: 'the label in your hand', removed: 'a jar too many', done: 'known already', write: 'new' },
  inputs: [{ name: 'labels', label: 'Labels (2 to 4 words)', type: 'string', default: 'Salt SALT, Chili salt.' }],
  random: () => ({ labels: [['Salt salt Chili', 'chili, Chili salt', 'Salt, salt. SALT!'][rint(0, 2)]].join('') }),
  plain: [
    ['strict', 'first try: exactly as written'],
    ['many', 'count the jars'],
    ['tidy', 'second try: tidy the label'],
    ['new', 'no jar has this name: a new one'],
    ['known', 'there is such a jar already'],
    ['done', 'count the jars'],
  ],
  play: (t, v) => {
    const words = String(v.labels).trim().split(/\s+/).filter(Boolean)
    if (words.length < 2 || words.length > 4) throw new Error('Use 2 to 4 words.')
    if (words.some((w) => w.length > 6)) throw new Error('Use words of at most 6 signs.')
    const L = t.array('labels', [...words], { label: 'the labels', dense: true, index: false })
    const J = t.array('jars', [], { label: 'the jars', dense: true, capacity: words.length, index: false })
    const exact = [...new Set(words)]
    words.forEach((_, i) => L.role(i, 'active'))
    exact.forEach((w) => J.push(w))
    t.step('strict', 'The helper compares the labels letter by letter. A capital or a comma more, and it is another one.')
    L.clear()
    exact.forEach((_, i) => J.role(i, 'removed'))
    const clean = (w: string) => w.toLowerCase().replace(/[^a-z]/g, '')
    const real = new Set(words.map(clean).filter(Boolean)).size
    t.step('many', `${exact.length} jars. ${real < exact.length ? 'Anyone in the kitchen would laugh: some hold the same spice.' : 'This time it happens to be right.'}`)
    while (J.length) J.remove(0)
    J.clear()
    words.forEach((w, i) => {
      const c = clean(w)
      L.clear()
      J.clear()
      L.role(i, 'active')
      L.set(i, c || '–')
      t.step('tidy', c === w ? `“${w}” is tidy already.` : c ? `“${w}”: small letters, no marks. It becomes “${c}”.` : `“${w}” holds no letters at all. Nothing to keep.`)
      if (!c) return
      const at = J.values().indexOf(c)
      if (at < 0) {
        J.push(c)
        J.role(J.length - 1, 'write')
        t.step('new', `No jar says “${c}” yet. Take a new one.`)
      } else {
        J.role(at, 'done')
        t.step('known', `There is a jar for “${c}” already.`)
      }
    })
    L.clear()
    J.clear()
    t.step('done', `${J.length} jar${J.length === 1 ? '' : 's'}. First make them look alike, then compare.`)
  },
})

/** Lines: the list at the back of the book. */
const index = story({
  id: 'pl-proj-story-index',
  title: 'On which pages is the sea?',
  blurb: 'Turn every page for every question, or make a list once.',
  legend: { active: 'the page you read', write: 'noted', pick: 'the answer' },
  inputs: [{ name: 'pages', label: 'What each page is about: sea, sun or ice (3 to 5 words)', type: 'string', default: 'sea sun sea ice sun' }],
  random: () => ({ pages: Array.from({ length: rint(4, 5) }, () => ['sea', 'sun', 'ice'][rint(0, 2)]).join(' ') }),
  plain: [
    ['turn', 'first try: turn all pages each time'],
    ['start', 'second try: read the book once'],
    ['note', 'note the page beside its word'],
    ['ask', 'a question: look into the list'],
    ['done', 'count the pages you turned'],
  ],
  play: (t, v) => {
    const pages = String(v.pages).trim().toLowerCase().split(/[\s,]+/).filter(Boolean)
    if (pages.length < 3 || pages.length > 5 || pages.some((p) => !['sea', 'sun', 'ice'].includes(p))) throw new Error('Use 3 to 5 of the words sea, sun and ice.')
    const B = t.array('book', [...pages], { label: 'pages 1, 2, 3, …', dense: true, index: false })
    const words = [...new Set(pages)]
    const n = pages.length
    t.step('turn', `Where is ${words[0]}? Turn ${n} pages. Where is ${words[words.length - 1]}? Turn ${n} pages again. The book has not changed, and you read it anew each time.`)
    const M = t.grid('list', [[...words], words.map(() => '')], { label: 'the list at the back', dense: true, rowLabels: ['word', 'pages'], colLabels: words.map(() => '') })
    t.step('start', 'Go through it one time, and take notes.')
    const notes = new Map<string, number[]>()
    pages.forEach((w, i) => {
      B.clear()
      M.clear()
      B.role(i, 'active')
      const old = notes.get(w)
      const now = [...(old ?? []), i + 1]
      notes.set(w, now)
      M.set(1, words.indexOf(w), now.join(' '))
      M.role(1, words.indexOf(w), 'write')
      t.step('note', old ? `Page ${i + 1}, ${w} again: add the page to its line.` : `Page ${i + 1} is about ${w}: a new line in the list.`)
    })
    B.clear()
    for (const w of words) {
      M.clear()
      M.role(1, words.indexOf(w), 'pick')
      t.step('ask', `Where is ${w}? One look: page${notes.get(w)!.length === 1 ? '' : 's'} ${notes.get(w)!.join(', ')}.`)
    }
    M.clear()
    t.step('done', `${n} pages turned for ${words.length} question${words.length === 1 ? '' : 's'}, not ${n * words.length}. And a hundred more questions turn no page at all.`)
  },
})

/** The map: a robot that remembers walls, and one that looks. */
const robot = story({
  id: 'pl-proj-story-robot',
  title: 'The sofa has moved',
  blurb: 'One robot knows by heart where the sofa stands. The other one looks at the next place.',
  legend: { active: 'the robot', removed: 'bump', compare: 'looks here first' },
  inputs: [num('was', 'The sofa stood on place', 5, 2, 5), num('now', 'Now it stands on place', 3, 2, 5)],
  random: () => ({ was: String(rint(2, 5)), now: String(rint(2, 5)) }),
  plain: [
    ['heart', 'first try: learn the place by heart'],
    ['go', 'go on, till your memory says stop'],
    ['end', 'the memory was from yesterday'],
    ['look', 'second try: look before you go'],
    ['step', 'free: go there'],
    ['stop', 'not free: stay where you are'],
  ],
  play: (t, v) => {
    const was = whole(v.was, 2, 5, 'a place')
    const now = whole(v.now, 2, 5, 'a place')
    const F = t.array('floor', ['', '', '', '', ''], { label: 'places 1 to 5, R is the robot', index: false })
    const put = (robotAt: number, sofa: number) => {
      F.clear()
      for (let i = 0; i < 5; i++) F.set(i, i + 1 === robotAt ? 'R' : i + 1 === sofa ? 'sofa' : '')
      F.role(robotAt - 1, 'active')
    }
    put(1, was)
    t.step('heart', `The robot stands on place 1 and learns one sentence: “From place ${was - 1}, don’t go on.”`)
    put(1, now)
    let at = 1
    while (at < 5 && at !== was - 1 && at + 1 !== now) at++
    put(at, now)
    const bump = at + 1 === now && at !== was - 1
    t.step('go', now === was ? 'The next day the sofa is still there, and the robot stops in time.' : `The next day the sofa stands on ${now}. The robot goes to place ${at}.`)
    if (bump) F.role(now - 1, 'removed')
    t.step('end', bump ? `Its memory says nothing about place ${at}, so it goes on. Bump.` : now === was ? 'But everything in every room needs such a sentence. Move one, and somebody must teach it again.' : `Its memory says stop, though place ${at + 1} is free. The robot stands before nothing.`)
    at = 1
    put(1, now)
    for (;;) {
      F.clear()
      F.role(at - 1, 'active')
      F.role(at, 'compare')
      t.step('look', `The other robot is on place ${at}. It doesn’t move yet. What is on place ${at + 1}?`)
      if (at + 1 === now) break
      at++
      put(at, now)
      t.step('step', `Free. Go to place ${at}.`)
    }
    t.step('stop', `The sofa. Stay on place ${at}. This robot knows one question, and it fits every room.`)
  },
})

/** The lamp: two rules fit the same moment, so their order decides. */
const oil = story({
  id: 'pl-proj-story-oil',
  title: 'The last drop, and the way out',
  blurb: 'Two judges watch the same walk. They only ask their questions in another order.',
  legend: { active: 'you', write: 'oil', pick: 'won', removed: 'lost' },
  inputs: [num('oil', 'Oil for this many steps', 4, 2, 6), num('way', 'Steps to the way out', 4, 2, 6)],
  random: () => {
    const n = rint(2, 6)
    return { oil: String(n), way: String(rint(0, 1) ? n : rint(2, 6)) }
  },
  plain: [
    ['start', 'the lamp is full'],
    ['step', 'one step, one drop less'],
    ['first', 'judge 1: the oil first'],
    ['second', 'judge 2: the way out first'],
    ['done', 'compare the two'],
  ],
  play: (t, v) => {
    const full = whole(v.oil, 2, 6, 'an amount')
    const way = whole(v.way, 2, 6, 'a number of steps')
    const C = t.array('cave', Array.from({ length: way + 1 }, (_, i) => (i === 0 ? 'you' : i === way ? 'out' : '')), { label: 'the cave', index: false })
    const J = t.array('judges', ['', ''], { label: 'judge 1, judge 2', index: false })
    C.role(0, 'active')
    let left = full
    let at = 0
    t.step('start', `${way} steps to the way out, and oil for ${full}.`)
    while (at < way && left > 0) {
      C.set(at, '')
      at++
      left--
      C.clear()
      C.set(at, 'you')
      C.role(at, 'active')
      t.step('step', `Step ${at}. Oil for ${left} more.`)
    }
    const out = at === way
    const dark = left === 0
    if (out && dark) t.ask({ q: 'You are at the way out, and the last drop is gone. Did you win?', answer: 'It depends on what is asked first', wrong: ['Yes, always', 'No, never'], why: 'Both “no oil left” and “you are out” are true now. The first question that fits decides.' })
    J.set(0, dark ? 'lost' : 'won')
    J.role(0, dark ? 'removed' : 'pick')
    t.step('first', dark ? 'Judge 1: no oil left? True. “Lost.” The other question is never asked.' : 'Judge 1: no oil left? No. Are you out? Yes. “Won.”')
    J.clear()
    J.set(1, out ? 'won' : 'lost')
    J.role(1, out ? 'pick' : 'removed')
    t.step('second', out ? 'Judge 2: are you out? True. “Won.”' : 'Judge 2: are you out? No. No oil left? True. “Lost.”')
    J.clear()
    t.step('done', out && dark ? 'The same walk, and two results. So the order is a rule of the game, and you decide it. Ours: whoever is out has won.' : 'Both say the same. Make the oil last exactly to the way out, and see what happens.')
  },
})

export const stories: Algorithm[] = [notebook, piles, jars, index, robot, oil]
