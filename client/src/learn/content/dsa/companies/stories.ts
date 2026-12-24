import { count, scene } from '../scene'

/*
 * Company rounds: an everyday scene for each lesson. No scene names a real
 * company or claims what one asks.
 */

const list = (v: unknown, what: string, min: number, max: number, lo: number, hi: number) => {
  const a = String(v ?? '').trim().split(/[\s,]+/).filter(Boolean).map(Number)
  if (a.length < min || a.length > max || a.some((x) => !Number.isInteger(x) || x < lo || x > hi)) throw new Error(`${what}: ${min} to ${max} whole numbers from ${lo} to ${hi}.`)
  return a
}
const minus = (v: number) => (v < 0 ? `−${-v}` : String(v))

/* ── Digits: how a card number notices a typing mistake ── */

export const coCheckDigit = scene({
  id: 'co-check-digit',
  title: 'How a number notices a typing mistake',
  blurb: 'Card numbers follow a rule, the Luhn check. Take the digits from the right, double every second one, and add everything. A correct number ends in 0.',
  legend: { active: 'this digit', compare: 'doubled', found: 'done' },
  inputs: [{ name: 'number', label: 'Number (4 to 9 digits)', type: 'string', default: '4539144' }],
  pseudo: `
sum = 0                                          // @init
take the last digit: number % 10
  every second time: double it, and take away
  9 if it is more than 9                         // @double
  otherwise add it as it is                      // @add
drop that digit: number / 10
the sum ends in 0: the number is correct         // @good
otherwise a digit is wrong                       // @bad`,
  run: (t, { number }) => {
    const s = String(number).trim()
    if (!/^\d{4,9}$/.test(s)) throw new Error('Use 4 to 9 digits.')
    const d = [...s].map(Number)
    const A = t.array('d', d, { label: 'the number' })
    const B = t.array('v', d.map(() => ''), { label: 'what is added' })
    let sum = 0
    t.step('init', 'We take the number apart from the right: % 10 gives the last digit, and / 10 drops it.', { sum })
    for (let i = d.length - 1, k = 1; i >= 0; i--, k++) {
      const twice = k % 2 === 0
      const v = twice ? (d[i] * 2 > 9 ? d[i] * 2 - 9 : d[i] * 2) : d[i]
      sum += v
      A.clear()
      B.clear()
      for (let j = i + 1; j < d.length; j++) B.role(j, 'found')
      A.role(i, 'active')
      B.set(i, v)
      B.role(i, twice ? 'compare' : 'found')
      t.step(twice ? 'double' : 'add', twice ? `Digit ${d[i]} is a second one: 2 × ${d[i]} = ${d[i] * 2}${d[i] * 2 > 9 ? `, minus 9 is ${v}` : ''}. Sum ${sum}.` : `Digit ${d[i]} is added as it is. Sum ${sum}.`, { sum })
    }
    A.clear()
    B.clear()
    if (sum % 10 === 0) t.step('good', `${sum} ends in 0, so the number is correct. Change any single digit and run it again: the sum no longer ends in 0. All it took was one loop over the digits.`, { sum })
    else t.step('bad', `${sum} does not end in 0. A digit is wrong. The form can say so before anything is sent.`, { sum })
  },
})

/* ── Counting: the votes of a class ── */

export const coVotes = scene({
  id: 'co-votes',
  title: 'Counting the votes of a class',
  blurb: 'Each paper has one name. One person reads the papers aloud, and another one makes marks on the board. How often must the papers be read?',
  legend: { active: 'read now', found: 'the answer' },
  inputs: [{ name: 'votes', label: 'Votes (letters)', type: 'string', default: 'B A C A D B A C', hint: '3 to 10 letters' }],
  pseudo: `
an empty board                          // @init
for each paper: one more mark           // @mark
who has the most? look at the board     // @most
who has exactly one? look again         // @one`,
  run: (t, { votes }) => {
    const v = String(votes).trim().toUpperCase().split(/[\s,]+/)
    if (v.length < 3 || v.length > 10 || v.some((x) => !/^[A-Z]$/.test(x))) throw new Error('Use 3 to 10 single letters.')
    const P = t.array('papers', v, { label: 'the papers' })
    const M = t.map('board', { label: 'marks on the board' })
    t.step('init', `${v.length} papers. Going through all the papers again for each name would be the slow way.`, { read: 0 })
    const n: Record<string, number> = {}
    v.forEach((x, i) => {
      n[x] = (n[x] ?? 0) + 1
      P.clear()
      M.clear()
      P.role(i, 'active')
      M.set(x, n[x])
      M.mark(x, 'active')
      t.step('mark', `Paper ${i + 1} says ${x}. ${n[x] === 1 ? 'A new name on the board, with one mark.' : `${x} has ${n[x]} marks now.`}`, { read: i + 1 })
    })
    P.clear()
    M.clear()
    const top = Math.max(...Object.values(n))
    const win = Object.keys(n).filter((x) => n[x] === top)
    M.mark(win[0], 'found')
    t.step('most', `Who has won? ${win.join(' and ')} with ${count(top, 'vote')}. The papers were not needed again.`, { read: v.length })
    M.clear()
    const one = v.find((x) => n[x] === 1)
    if (one) M.mark(one, 'found')
    t.step('one', one ? `Whose name was the first that came only once? Go along the papers once more and look at the board: ${one}. Two readings, however many names there are.` : 'Did any name come only once? The board says no.', { read: v.length })
  },
})

/* ── Prefix sums: the same balance twice ── */

export const coBank = scene({
  id: 'co-bank',
  title: 'The same balance twice',
  blurb: 'Money comes and goes. If the balance is the same on two evenings, then everything in between adds up to 0. So look for equal balances, and not for stretches.',
  legend: { active: 'today', compare: 'an evening with the same balance', window: 'adds up to 0' },
  inputs: [{ name: 'days', label: 'Money each day', type: 'string', default: '4 -3 -1 2 3 -5', hint: '3 to 8 numbers from −9 to 9' }],
  pseudo: `
evening 0: the balance is 0                      // @init
each day: write the new balance
  seen before: a stretch with sum 0 ends today   // @hit
  new: just remember it                          // @new
the number of stretches is known                 // @done`,
  run: (t, { days }) => {
    const a = list(days, 'Money', 3, 8, -9, 9)
    const A = t.array('a', a.map((x) => (x > 0 ? `+${x}` : minus(x))), { label: 'money on each day' })
    const B = t.array('b', ['0', ...a.map(() => '')], { label: 'balance in the evening (evening 0 first)' })
    t.step('init', 'How many stretches of days add up to exactly 0? Start with a balance of 0, before the first day.', { stretches: 0 })
    const bal = [0]
    let hits = 0
    a.forEach((x, i) => {
      bal.push(bal[i] + x)
      const same = bal.slice(0, -1).map((b, k) => (b === bal[i + 1] ? k : -1)).filter((k) => k >= 0)
      hits += same.length
      A.clear()
      B.clear()
      B.set(i + 1, minus(bal[i + 1]))
      B.role(i + 1, 'active')
      if (same.length) {
        const from = same[same.length - 1]
        B.role(from, 'compare')
        for (let k = from; k <= i; k++) A.role(k, 'window')
        t.step('hit', `Day ${i + 1}: the balance is ${minus(bal[i + 1])}. It was that before, on evening ${same.join(' and ')}. So ${same.length === 1 ? `days ${from + 1} to ${i + 1} add up to 0` : `${count(same.length, 'stretch', 'stretches')} with sum 0 end today`}.`, { stretches: hits })
      } else t.step('new', `Day ${i + 1}: the balance is ${minus(bal[i + 1])}, for the first time. Remember it.`, { stretches: hits })
    })
    A.clear()
    B.clear()
    t.step('done', `${count(hits, 'stretch', 'stretches')}, and each day was looked at once. There are ${(a.length * (a.length + 1)) / 2} stretches in all, and nobody added them up one by one.`, { stretches: hits })
  },
})

/* ── Follow-ups: a board with three places ── */

export const coTop3 = scene({
  id: 'co-top3',
  title: 'A board with three places',
  blurb: 'All day long, scores come in. The board shows only the best three. Whom does a newcomer have to beat?',
  legend: { active: 'the newcomer', compare: 'the weakest on the board', removed: 'not good enough', found: 'on the board' },
  inputs: [{ name: 'scores', label: 'Scores', type: 'string', default: '52 31 78 40 95 60 33', hint: '4 to 9 numbers from 0 to 99' }],
  pseudo: `
the first three get a place                    // @fill
for each newcomer: look at the weakest one
  not better: goes away again                  // @no
  better: takes the place of the weakest       // @yes
the board shows the best three of the day      // @done`,
  run: (t, { scores }) => {
    const a = list(scores, 'Scores', 4, 9, 0, 99)
    const S = t.array('s', a, { label: 'scores, in the order they come' })
    const B = t.array('b', ['', '', ''], { label: 'the board, the weakest first' })
    const board: number[] = []
    const put = (x: number) => {
      board.push(x)
      board.sort((p, q) => p - q)
      for (let i = 0; i < 3; i++) B.set(i, board[i] ?? '')
    }
    let looks = 0
    a.forEach((x, i) => {
      S.clear()
      B.clear()
      S.role(i, 'active')
      if (board.length < 3) {
        put(x)
        B.role(board.indexOf(x), 'found')
        t.step('fill', `${x} gets a place, because the board is not full yet.`, { comparisons: looks })
        return
      }
      looks++
      const low = board[0]
      if (x <= low) {
        S.role(i, 'removed')
        B.role(0, 'compare')
        t.step('no', `${x} against the weakest on the board, ${low}: not better. The other two are stronger still, so nobody else has to be asked.`, { comparisons: looks })
        return
      }
      board.shift()
      put(x)
      B.role(board.indexOf(x), 'found')
      t.step('yes', `${x} beats the weakest one, ${low}. ${low} leaves the board, and now ${board[0]} is the weakest.`, { comparisons: looks })
    })
    S.clear()
    B.clear()
    t.step('done', `The best three: ${[...board].reverse().join(', ')}. The other scores were forgotten at once, so it works for a day without end. For a board with 1,000 places, a min-heap keeps the weakest one on top.`, { comparisons: looks })
  },
})

/* ── Revision: cards in three boxes ── */

export const coFlashcards = scene({
  id: 'co-flashcards',
  title: 'Cards in three boxes',
  blurb: 'Box 1 is opened every day, box 2 every second day, box 3 every fourth day. Knew it: one box up. Did not: back to box 1.',
  legend: { found: 'knew it', removed: 'did not know it', dim: 'not asked today' },
  inputs: [{ name: 'weak', label: 'The card you find hard', type: 'string', default: 'dp', hint: 'array, stack, graph, dp or heap' }],
  pseudo: `
all cards start in box 1                        // @init
each day, take the cards that are due
  knew it: one box up. did not: box 1           // @day
hard cards come often, easy ones rarely         // @done`,
  run: (t, { weak }) => {
    const cards = ['array', 'stack', 'graph', 'dp', 'heap']
    const w = cards.indexOf(String(weak).trim().toLowerCase())
    if (w < 0) throw new Error(`Choose one of ${cards.join(', ')}.`)
    const days = 8
    const G = t.grid('g', Array.from({ length: days }, () => cards.map(() => '')), { label: 'the box of each card after the day', rowLabels: Array.from({ length: days }, (_, i) => `day ${i + 1}`), colLabels: cards })
    t.step('init', `Five patterns, one card for each. The card "${cards[w]}" is hard for you: you know it only on every second try.`, { asked: 0 })
    const box = cards.map(() => 1)
    const due = cards.map(() => 1)
    const tries = cards.map(() => 0)
    let asked = 0
    for (let d = 1; d <= days; d++) {
      G.clear()
      const today = cards.map((_, i) => i).filter((i) => due[i] <= d)
      const missed: string[] = []
      cards.forEach((c, i) => {
        if (today.includes(i)) {
          asked++
          tries[i]++
          const knew = i !== w || tries[i] % 2 === 0
          box[i] = knew ? Math.min(3, box[i] + 1) : 1
          due[i] = d + [0, 1, 2, 4][box[i]]
          if (!knew) missed.push(c)
          G.role(d - 1, i, knew ? 'found' : 'removed')
          G.set(d - 1, i, box[i])
        } else {
          G.role(d - 1, i, 'dim')
          G.set(d - 1, i, '·')
        }
      })
      t.step('day', today.length ? `Day ${d}: ${count(today.length, 'card')} to ask. ${missed.length ? `You did not know ${missed.join(', ')}, so it goes back to box 1 and comes again tomorrow.` : 'You knew all of them, so they come back later.'}` : `Day ${d}: nothing is due. That is the reward.`, { asked })
    }
    G.clear()
    t.step('done', `${asked} questions in ${days} days, where asking everything every day would be ${days * cards.length}. "${cards[w]}" was asked ${tries[w]} times, and "${cards[w ? 0 : 1]}" ${tries[w ? 0 : 1]} times. Your time goes where it is needed.`, { asked, all: days * cards.length })
  },
})

/* ── Mocks: which problem first? ── */

export const coTriage = scene({
  id: 'co-triage',
  title: 'Which problem first?',
  blurb: 'Three problems, 90 minutes, and the same marks for each. Does the order matter? (The minutes are your own guess after reading.)',
  legend: { active: 'working on it', found: 'solved', removed: 'no time for it' },
  inputs: [{ name: 'minutes', label: 'Minutes that A, B and C need', type: 'string', default: '75 20 30', hint: 'Three numbers from 10 to 80' }],
  pseudo: `
in the order of the paper                      // @paper
  a problem that no longer fits is left out
read all three first: 5 minutes                // @read
then the shortest first                        // @short
compare                                        // @done`,
  run: (t, { minutes }) => {
    const m = list(minutes, 'Minutes', 3, 3, 10, 80)
    const names = ['A', 'B', 'C']
    const G = t.grid('g', [names.map((x, i) => `${x} ${m[i]}`), ['', '', '']], { label: 'problems and their minutes, in the order of work', rowLabels: ['paper', 'shortest'], colLabels: ['first', 'second', 'third'] })
    const run = (row: number, order: number[], at: number, step: string) => {
      const state: ('found' | 'removed')[] = []
      let solved = 0
      order.forEach((p, i) => {
        const fits = at + m[p] <= 90
        if (fits) {
          at += m[p]
          solved++
        }
        G.clear()
        state.forEach((s, k) => G.role(row, k, s))
        G.role(row, i, fits ? 'active' : 'removed')
        state.push(fits ? 'found' : 'removed')
        t.step(step, fits ? `${names[p]} needs ${m[p]} minutes. Solved at minute ${at}.` : `${names[p]} needs ${m[p]} minutes, but only ${90 - at} are left. Not solved.`, { minute: at, solved })
      })
      return solved
    }
    const a = run(0, [0, 1, 2], 0, 'paper')
    const order = [0, 1, 2].sort((x, y) => m[x] - m[y])
    G.clear()
    order.forEach((p, i) => G.set(1, i, `${names[p]} ${m[p]}`))
    t.step('read', `Once more. This time read all three first, and guess how long each one takes. That costs 5 minutes. New order: ${order.map((p) => names[p]).join(', ')}.`, { minute: 5, solved: 0 })
    const b = run(1, order, 5, 'short')
    G.clear()
    t.step('done', b > a ? `${count(b, 'problem')} solved in place of ${a}, with the same knowledge. Five minutes of reading were worth a whole problem.` : b === a ? `${b} against ${a}: no difference with these minutes. But you never know that before you have read all three.` : `${b} against ${a}: here the 5 minutes of reading were missing at the end. It is rare, and it needs a very tight plan.`, { paper: a, shortest: b })
  },
})

export const scenes = [coCheckDigit, coVotes, coBank, coTop3, coFlashcards, coTriage]
