import { count, scene } from '../scene'

/*
 * Interview: an everyday scene for each lesson. Minutes in these scenes are
 * examples to think with, never measurements.
 */

const whole = (v: unknown, what: string, lo: number, hi: number) => {
  const n = Number(v)
  if (!Number.isInteger(n) || n < lo || n > hi) throw new Error(`${what}: a whole number from ${lo} to ${hi}.`)
  return n
}

/* ── The routine: starting at once, or asking first ── */

export const intRushVsPlan = scene({
  id: 'int-rush-vs-plan',
  title: 'Starting at once, or asking first',
  blurb: 'Both candidates have misread the same word in the task. One cell is 5 minutes. (An example, not a measurement.)',
  legend: { active: 'now', found: 'useful', removed: 'thrown away' },
  inputs: [{ name: 'code', label: 'Minutes to write the program (10, 15 or 20)', type: 'number', default: '20', min: 10, max: 20 }],
  pseudo: `
Rush starts to type at once                         // @type
at the end the example fails: wrong task solved     // @fail
Rush writes it a second time                        // @again
Plan asks one question first: mistake found         // @ask
Plan does an example, thinks, and types once        // @plan
compare the clocks                                  // @done`,
  run: (t, { code }) => {
    const c = Math.round(whole(code, 'Minutes', 10, 20) / 5)
    const slots = 9
    const G = t.grid('clock', [Array.from({ length: slots }, () => ''), Array.from({ length: slots }, () => '')], { label: '45 minutes', rowLabels: ['Rush', 'Plan'], colLabels: Array.from({ length: slots }, (_, i) => String((i + 1) * 5)) })
    const put = (r: number, from: number, n: number, text: string) => {
      for (let i = from; i < Math.min(slots, from + n); i++) G.set(r, i, text)
    }
    put(0, 0, c, 'type')
    G.role(0, 0, 'active')
    t.step('type', `Rush begins to type in the first minute, and types for ${c * 5} minutes.`, { minute: c * 5 })
    G.clear()
    put(0, c, 1, 'test')
    for (let i = 0; i < c; i++) G.role(0, i, 'removed')
    G.role(0, c, 'active')
    t.step('fail', 'The example gives another answer. Only now Rush reads the task again: it asked for something else. All that typing is lost.', { minute: (c + 1) * 5 })
    G.clear()
    put(0, c + 1, c, 'type')
    for (let i = 0; i < c; i++) G.role(0, i, 'removed')
    G.role(0, c + 1, 'active')
    const rush = 2 * c + 1
    t.step('again', `A new start. It is ready after ${rush * 5} minutes${rush >= slots ? ', and there is no time left for a test' : ''}.`, { minute: rush * 5 })
    G.clear()
    put(1, 0, 1, 'ask')
    G.role(1, 0, 'active')
    t.step('ask', 'Plan first says the task in own words, and asks one question. The mistake is found after 5 minutes. Nothing has been written yet, so nothing is lost.', { minute: 5 })
    G.clear()
    put(1, 1, 1, 'draw')
    put(1, 2, 1, 'think')
    put(1, 3, c, 'type')
    put(1, 3 + c, 1, 'test')
    for (let i = 0; i < Math.min(slots, 4 + c); i++) G.role(1, i, 'found')
    t.step('plan', `A small example, a plan, then the typing: ${c * 5} minutes, once. And a test.`, { minute: (4 + c) * 5 })
    t.step('done', `Rush: ${rush * 5} minutes. Plan: ${(4 + c) * 5}, with a tested program. The same mistake cost one ${c * 5 + 5} minutes and the other 5. The later a mistake is found, the more it costs.`, { rush: rush * 5, plan: (4 + c) * 5 })
  },
})

/* ── Patterns: three stories, one problem ── */

const STORIES = [
  ['Knight', 'squares', 'one jump', 'fewest'],
  ['Words', 'words', 'one letter', 'fewest'],
  ['Metro', 'stations', 'one stop', 'fewest'],
  ['Taxi', 'corners', '2 to 9 km', 'shortest'],
]

export const intSameProblem = scene({
  id: 'int-same-problem',
  title: 'Three stories, one problem',
  blurb: 'A chess knight, a word puzzle and a metro ride. Ask each story the same three questions, and compare the answers.',
  legend: { active: 'the answer that matters', found: 'the same in all three', removed: 'different' },
  pseudo: `
for each story, ask:
  what are the things? what is one step?
  what is wanted?                               // @ask
cover the names: the stories look the same      // @same
one more story: one answer is different         // @other
so it needs another method                      // @done`,
  run: (t) => {
    const G = t.grid('g', STORIES.map(() => ['', '', '']), { label: 'three questions', rowLabels: STORIES.map((s) => s[0]), colLabels: ['things', 'one step', 'wanted'] })
    const say = ['How many jumps does a knight need from corner to corner?', 'Change COLD into WARM, one letter at a time. How many steps?', 'How many stops is it from the airport to the museum?']
    STORIES.slice(0, 3).forEach((s, i) => {
      G.clear()
      for (let k = 0; k < 3; k++) G.set(i, k, s[k + 1])
      G.role(i, 1, 'active')
      t.step('ask', `"${say[i]}" The things are ${s[1]}, one step is ${s[2]}, and we want the ${s[3]} steps.`, { stories: i + 1 })
    })
    G.clear()
    for (let i = 0; i < 3; i++) for (const k of [1, 2]) G.role(i, k, 'found')
    t.step('same', 'Cover the names. Things, steps that all count 1, and the fewest of them. All three are the same problem, and breadth-first search solves each of them.', { stories: 3 })
    G.clear()
    for (let k = 0; k < 3; k++) G.set(3, k, STORIES[3][k + 1])
    G.role(3, 1, 'removed')
    t.step('other', 'A taxi looks a lot like the metro. But here one step is between 2 and 9 km long. The steps do not count the same.', { stories: 4 })
    t.step('done', 'So the taxi needs Dijkstra. The story did not tell us that. One small word about the steps did.', { stories: 4 })
  },
})

/* ── Talking: when can the hint come? ── */

export const intHintLine = scene({
  id: 'int-hint-line',
  title: 'When can the hint come?',
  blurb: 'Two people take the same wrong turn at the same minute. One thinks aloud, one is silent. The interviewer would like to help. (An example, not a measurement.)',
  legend: { active: 'the wrong turn', removed: 'on the wrong way', found: 'on the right way', window: 'the hint' },
  inputs: [{ name: 'turn', label: 'Wrong turn in minute (2 to 5)', type: 'number', default: '3', min: 2, max: 5 }],
  pseudo: `
both take a wrong turn                          // @turn
silent: nobody can hear it                      // @silent
  it is noticed when the result is shown
aloud: the interviewer hears the reason         // @aloud
  the hint comes at once
compare the minutes lost                        // @done`,
  run: (t, { turn }) => {
    const w = whole(turn, 'Wrong turn', 2, 5)
    const n = 10
    const G = t.grid('m', [Array.from({ length: n }, () => ''), Array.from({ length: n }, () => '')], { label: 'ten minutes', rowLabels: ['silent', 'aloud'], colLabels: Array.from({ length: n }, (_, i) => String(i + 1)) })
    const paint = (r: number, from: number, to: number, role: 'found' | 'removed') => {
      for (let i = from; i <= to; i++) {
        G.role(r, i - 1, role)
        G.set(r, i - 1, role === 'found' ? '✓' : '✗')
      }
    }
    for (const r of [0, 1]) paint(r, 1, w - 1, 'found')
    G.set(0, w - 1, '✗')
    G.set(1, w - 1, '✗')
    G.role(0, w - 1, 'active').role(1, w - 1, 'active')
    t.step('turn', `Minute ${w}: both decide to sort the list. But the task needs the old order. A wrong turn.`, { minute: w })
    G.clear()
    paint(0, 1, w - 1, 'found')
    paint(0, w, n, 'removed')
    t.step('silent', `The silent one works on. From outside it looks like thinking. In minute ${n} the result is shown, and only then it comes out.`, { lost: n - w + 1 })
    G.clear()
    paint(1, 1, w - 1, 'found')
    paint(1, w, w, 'removed')
    G.role(1, w, 'window')
    G.set(1, w, '!')
    t.step('aloud', `The other one says: "I sort the list, so that equal values stand together." The interviewer asks: "Do you still know the old places then?"`, { lost: 1 })
    paint(1, w + 2, n, 'found')
    t.step('done', `${count(n - w + 1, 'minute')} lost against one. The same mistake, and the same knowledge. Only one of them gave the interviewer a chance to help.`, { silent: n - w + 1, aloud: 1 })
  },
})

/* ── Testing: five small inputs ── */

export const intEdgeTable = scene({
  id: 'int-edge-table',
  title: 'Five small inputs against one program',
  blurb: 'A program looks for the largest sum of neighbours in a list. It starts with "best = 0". The example works. Which small input breaks it?',
  legend: { active: 'tested now', found: 'right', removed: 'wrong' },
  inputs: [{ name: 'own', label: 'Your own small input', type: 'string', default: '-4', hint: '1 to 4 numbers from −9 to 9' }],
  pseudo: `
for each input
  work out the right answer by hand
  run the program
  both are the same                // @ok
  they differ: a bug is found      // @bug
what do the failing inputs share?  // @done`,
  run: (t, { own }) => {
    const mine = String(own).trim().split(/[\s,]+/).map(Number)
    if (!mine.length || mine.length > 4 || mine.some((x) => !Number.isInteger(x) || Math.abs(x) > 9)) throw new Error('Use 1 to 4 whole numbers from −9 to 9.')
    const tests = [[2, -1, 3], [5], [0, 0], [-3, -1, -2], mine]
    const show = (x: number) => (x < 0 ? `−${-x}` : String(x))
    const right = (a: number[]) => {
      let best = -Infinity
      for (let i = 0; i < a.length; i++) for (let j = i, s = 0; j < a.length; j++) best = Math.max(best, (s += a[j]))
      return best
    }
    const program = (a: number[]) => {
      let best = 0
      let run = 0
      for (const x of a) {
        run = Math.max(x, run + x)
        best = Math.max(best, run)
      }
      return best
    }
    const G = t.grid('g', tests.map((a) => [a.map(show).join(' '), '', '']), { label: 'the tests', colLabels: ['input', 'by hand', 'program'] })
    const verdict: boolean[] = []
    const why = ['The example of the task.', 'Only one number.', 'All the same, and zero.', 'Only negative numbers.', 'Your own input.']
    tests.forEach((a, i) => {
      const r = right(a)
      const p = program(a)
      G.clear()
      verdict.forEach((ok, k) => G.role(k, 2, ok ? 'found' : 'removed'))
      G.set(i, 1, show(r))
      G.set(i, 2, show(p))
      G.role(i, 0, 'active').role(i, 2, r === p ? 'found' : 'removed')
      verdict.push(r === p)
      t.step(r === p ? 'ok' : 'bug', r === p ? `${why[i]} By hand ${show(r)}, and the program says ${show(p)}. Fine.` : `${why[i]} At least one number has to be taken, so ${show(r)} is right. The program says ${show(p)}, a sum that nobody can build.`, { bugs: verdict.filter((v) => !v).length })
    })
    G.clear()
    verdict.forEach((ok, k) => G.role(k, 2, ok ? 'found' : 'removed'))
    t.step('done', 'The failing inputs have no number above 0. So "best = 0" is the bug: begin with the first number instead. The example alone would never have shown it.', { bugs: verdict.filter((v) => !v).length })
  },
})

/* ── Complexity: guests at a party ── */

export const intGuests = scene({
  id: 'int-guests',
  title: 'What happens when twice as many guests come?',
  blurb: 'Four jobs at a party. Each row has twice as many guests as the one above. Look at how each column grows.',
  legend: { active: 'the new row', compare: 'the row above' },
  pseudo: `
find a name in the sorted list: log n steps
greet every guest: n
everyone shakes hands with everyone: n²/2
take a photo of every possible group: 2ⁿ
double the guests                              // @row
compare how the columns grew                   // @done`,
  run: (t) => {
    const ns = [5, 10, 20, 40]
    const big = (x: number) => (x >= 1e9 ? `${Math.round(x / 1e9).toLocaleString('en-US')} bn` : x >= 1e6 ? `${Math.round(x / 1e6)} m` : x.toLocaleString('en-US'))
    const G = t.grid('g', ns.map(() => ['', '', '', '']), { label: 'steps (m = million, bn = billion)', rowLabels: ns.map((n) => `${n} guests`), colLabels: ['find', 'greet', 'hands', 'photos'] })
    const row = (n: number) => [Math.ceil(Math.log2(n + 1)), n, (n * (n - 1)) / 2, 2 ** n]
    ns.forEach((n, i) => {
      const r = row(n)
      G.clear()
      r.forEach((x, k) => {
        G.set(i, k, big(x))
        G.role(i, k, k ? 'window' : 'active')
      })
      const p = i ? row(ns[i - 1]) : null
      t.step('row', p ? `${n} guests. Finding a name takes one look more. Greeting takes twice as long. Handshakes: ${big(p[2])} → ${big(r[2])}, about four times. Photos: ${big(p[3])} → ${big(r[3])}.` : `${n} guests: ${r[0]} looks, ${r[1]} greetings, ${r[2]} handshakes, and ${r[3]} possible groups (the empty one counts too). All of it is quickly done.`, { guests: n })
    })
    G.clear()
    t.step('done', 'With 5 guests you cannot tell which job is the bad one. With 40, one photo a second would take almost 35,000 years. That is why the first question is: how large can n be?', { guests: 40 })
  },
})

/* ── Mixed sets: the obvious method, and its condition ── */

export const intCoinsGreedy = scene({
  id: 'int-coins-greedy',
  title: 'Always the largest coin?',
  blurb: 'Pay an amount with as few coins as possible. Taking the largest coin that fits feels right. Test it before you trust it.',
  legend: { active: 'now', found: 'the best way', window: 'coins taken' },
  inputs: [
    { name: 'coins', label: 'Coins (must include 1)', type: 'string', default: '1 3 4' },
    { name: 'amount', label: 'Amount (3 to 9)', type: 'number', default: '6', min: 3, max: 9 },
  ],
  pseudo: `
take the largest coin that fits, again and again   // @greedy
is that really the fewest? check small amounts:
  fewest(x) = 1 + the best fewest(x − coin)         // @small
compare                                             // @done`,
  run: (t, inp) => {
    const coins = [...new Set(String(inp.coins).trim().split(/[\s,]+/).map(Number))].sort((a, b) => a - b)
    const m = whole(inp.amount, 'Amount', 3, 9)
    if (coins.some((c) => !Number.isInteger(c) || c < 1 || c > 9) || !coins.includes(1) || coins.length > 5) throw new Error('Use up to 5 coins from 1 to 9, and one of them must be 1.')
    const T = t.array('took', Array.from({ length: m }, () => ''), { label: 'coins on the table' })
    const F = t.array('few', Array.from({ length: m + 1 }, (_, i) => (i ? '' : 0)), { label: `fewest coins for the amounts 0 to ${m}` })
    let left = m
    let k = 0
    while (left) {
      const c = [...coins].reverse().find((x) => x <= left)!
      left -= c
      T.clear()
      T.set(k, c)
      T.role(k, 'active')
      k++
      t.step('greedy', `The largest coin that fits is ${c}. ${left ? `${left} to go.` : 'Paid.'}`, { coins: k, left })
    }
    const few = [0]
    const last = [0]
    for (let x = 1; x <= m; x++) {
      few[x] = Infinity
      for (const c of coins)
        if (c <= x && few[x - c] + 1 < few[x]) {
          few[x] = few[x - c] + 1
          last[x] = c
        }
      T.clear()
      F.clear()
      F.set(x, few[x])
      F.role(x, 'active').role(x - last[x], 'compare')
      t.step('small', `Amount ${x}: the last coin could be ${coins.filter((c) => c <= x).join(' or ')}. Best is ${last[x]}, because ${x - last[x]} needs only ${count(few[x - last[x]], 'coin')}. So ${few[x]}.`, { amount: x })
    }
    const best: number[] = []
    for (let x = m; x; x -= last[x]) best.push(last[x])
    F.clear()
    F.role(m, 'found')
    t.step('done', k > few[m] ? `The habit gave ${k} coins, but ${best.join(' + ')} needs only ${few[m]}. "Take the largest" has a condition, and these coins do not meet it. One small test showed it.` : `Both give ${few[m]}. For this amount the habit works. That is no proof: try the coins 1 3 4 with 6.`, { habit: k, best: few[m] })
  },
})

/* ── Timed mocks: am I behind? ── */

export const intClock = scene({
  id: 'int-clock',
  title: 'Am I behind?',
  blurb: 'The plan gives each part its minutes. After each part, compare the clock with the plan. What you know early, you can still repair.',
  legend: { active: 'finished now', found: 'in time', removed: 'behind' },
  inputs: [{ name: 'used', label: 'Minutes you really used', type: 'string', default: '5 6 17', hint: 'understand, example, improve' }],
  pseudo: `
plan: 5 understand, 5 example, 10 improve,
      15 code, 10 test                         // @plan
after each part, look at the clock
  in time: go on                               // @ok
  behind by more than 5: change the plan       // @behind
what is left goes to code and test             // @rest`,
  run: (t, { used }) => {
    const parts = ['ask', 'example', 'improve', 'code', 'test']
    const plan = [5, 5, 10, 15, 10]
    const u = String(used).trim().split(/[\s,]+/).map(Number)
    if (u.length !== 3 || u.some((x) => !Number.isInteger(x) || x < 1 || x > 20) || u.reduce((a, b) => a + b, 0) > 35) throw new Error('Use three numbers of minutes, together at most 35.')
    const G = t.grid('g', parts.map((_, i) => [plan[i], plan.slice(0, i + 1).reduce((a, b) => a + b, 0), '']), { label: 'a round of 45 minutes', rowLabels: parts, colLabels: ['minutes', 'ready at', 'really'] })
    t.step('plan', 'The plan on one small piece of paper. The second column says at which minute each part should be ready.', { minute: 0 })
    let at = 0
    const late: boolean[] = []
    u.forEach((x, i) => {
      at += x
      const due = Number(plan.slice(0, i + 1).reduce((a, b) => a + b, 0))
      G.clear()
      late.forEach((l, k) => G.role(k, 2, l ? 'removed' : 'found'))
      G.set(i, 2, at)
      G.role(i, 2, 'active')
      late.push(at > due)
      const behind = at - due
      t.step(behind > 5 ? 'behind' : 'ok', behind > 5 ? `"${parts[i]}" is ready at ${at}, and the plan said ${due}. ${behind} minutes behind. Stop looking for something better: say it aloud, and code the best way you have now.` : behind > 0 ? `"${parts[i]}" is ready at ${at}, planned was ${due}. A little late, which is no harm.` : `"${parts[i]}" is ready at ${at}, planned was ${due}. In time.`, { minute: at, behind: Math.max(0, behind) })
    })
    G.clear()
    late.forEach((l, k) => G.role(k, 2, l ? 'removed' : 'found'))
    const left = 45 - at
    const test = Math.min(10, Math.max(3, Math.floor(left / 4)))
    G.set(3, 2, 45 - test)
    G.set(4, 2, 45)
    t.step('rest', `${left} minutes are left. Give ${left - test} to the code and keep ${test} for a test. Without a look at the clock, you would have found out at minute 45.`, { code: left - test, test })
  },
})

export const scenes = [intRushVsPlan, intSameProblem, intHintLine, intEdgeTable, intGuests, intCoinsGreedy, intClock]
