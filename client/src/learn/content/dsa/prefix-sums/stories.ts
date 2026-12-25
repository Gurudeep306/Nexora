import type { Algorithm } from '../../../engine/types'
import { neg, scene } from '../fixed-scene'

/* Prefix sums: one everyday scene for each lesson, shown before its algorithm. */

const passbook = scene(
  'pre-passbook',
  'A bank passbook writes the balance once',
  'Every line needs the balance after it. The bank does not add up the whole book again. It uses the line above.',
  { active: 'new balance', compare: 'what it is made of', done: 'balance on request' },
  `
balance before the first entry is 0      // @start
for each entry
  balance ← balance above + entry        // @line
"what was the balance after line k?"
  read it, nothing to add                // @ask`,
  (t) => {
    const xs = [500, -120, 80, -200, 340]
    const G = t.grid('book', [[null, 0], ...xs.map((x) => [x, null] as (number | null)[])], { label: 'passbook, in ₹', colLabels: ['entry', 'balance'], rowLabels: ['start', ...xs.map((_, i) => `line ${i + 1}`)] })
    const b = [0]
    G.role(0, 1, 'active')
    t.step('start', 'A new account. Before the first entry the balance is 0, and that is worth a line of its own.')
    xs.forEach((x, i) => {
      b.push(b[i] + x)
      G.clear().set(i + 1, 1, b[i + 1])
      G.role(i, 1, 'compare').role(i + 1, 0, 'compare').role(i + 1, 1, 'active')
      t.step('line', `${b[i]} ${x < 0 ? '−' : '+'} ${Math.abs(x)} = ${b[i + 1]}. One small sum, although ${i + 1 === 1 ? 'one entry has' : `${i + 1} entries have`} been made.`, { balance: b[i + 1] })
    })
    G.clear().role(3, 1, 'done')
    t.step('ask', `"What did I have after line 3?" ${b[3]}. It is written there. Without the column, someone would add 500 − 120 + 80 again.`, { balance: b[3] })
  },
)

const meter = scene(
  'pre-meter',
  'The electricity meter never starts again',
  'A meter shows all units since it was installed. The bill for any months is one reading minus another.',
  { compare: 'the two readings used', found: 'months on the bill', active: 'units on the bill' },
  `
write down the reading at each month end // @read
bill for months l to r:
  reading after r − reading before l     // @bill
check by adding the months               // @check`,
  (t) => {
    const use = [90, 110, 70, 130, 60, 100]
    const names = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun']
    const p = [0]
    for (const u of use) p.push(p[p.length - 1] + u)
    const U = t.grid('use', [use], { label: 'units used in the month', colLabels: names, rowLabels: ['used'] })
    const R = t.grid('reading', [p], { label: 'what the meter shows at the end of the month', colLabels: ['start', ...names], rowLabels: ['reading'] })
    t.step('read', 'The meter only counts up. Nobody resets it when a bill is written.')
    for (const [l, r] of [[2, 4], [1, 5]]) {
      U.clear()
      for (let i = l; i <= r; i++) U.role(0, i, 'found')
      R.clear()
      t.step('read', `How many units from ${names[l]} to ${names[r]}? Which two readings do we need?`)
      R.role(0, r + 1, 'compare').role(0, l, 'compare')
      t.step('bill', `After ${names[r]} the meter shows ${p[r + 1]}. Before ${names[l]}, at the end of ${names[l - 1]}, it showed ${p[l]}. The difference is ${p[r + 1]} − ${p[l]} = ${p[r + 1] - p[l]} units.`, { units: p[r + 1] - p[l] })
      t.step('check', `Added month by month: ${use.slice(l, r + 1).join(' + ')} = ${p[r + 1] - p[l]}. The same, but it takes longer with every month.`, { units: p[r + 1] - p[l] })
    }
  },
)

const trek = scene(
  'pre-trek',
  'Which stretch of the walk climbs exactly 7 metres?',
  'A trek goes up and down. At every point you know your height. A stretch that climbs 7 must have started exactly 7 lower.',
  { active: 'height now', compare: 'height we ask for', found: 'a stretch that climbs 7' },
  `
heights seen = { 0 : once }              // @start
for each piece of the path
  height ← height + climb                // @climb
  how often was I at height − 7?         // @ask
    that many stretches end here         // @hit
  note this height                       // @note`,
  (t) => {
    const climbs = [3, 4, -7, 7, 2, -2]
    const K = 7
    const A = t.array('climb', climbs, { label: 'climb of each piece (metres)' })
    const S = t.map('seen', { label: 'height: how often' })
    S.set(0, 1)
    let h = 0
    let total = 0
    const at = [0]
    t.step('start', 'You start at height 0. Write it in the notebook before the first step.', { height: 0, found: 0 })
    climbs.forEach((c, i) => {
      h += c
      at.push(h)
      A.clear().role(i, 'active')
      S.clear()
      const need = h - K
      const n = (S.get(need) as number) ?? 0
      if (n) {
        S.mark(need, 'compare')
        total += n
        A.clear()
        const from = at.indexOf(need)
        for (let j = from; j <= i; j++) A.role(j, 'found')
        t.step('hit', `Height ${h}. Was I at ${h} − 7 = ${need} before? Yes, ${n === 1 ? 'once' : `${n} times`}. Each time gives a stretch ending here that climbs 7.${n > 1 ? ' The longest one is marked.' : ''}`, { height: h, need, found: total })
      } else t.step('ask', `Height ${h}. A climb of 7 must have begun at ${h} − 7 = ${neg(need)}. I was never there.`, { height: h, need, found: total })
      S.clear()
      S.add(h).mark(h, 'compare')
      t.step('note', `Note height ${h} for later: seen ${S.get(h)} time${(S.get(h) as number) > 1 ? 's' : ''}.`, { height: h, found: total })
    })
    A.clear()
    S.clear()
    t.step('note', `${total} stretches climb exactly 7 metres. No start was tried twice: the notebook answered for all of them.`, { found: total })
  },
)

const crates = scene(
  'pre-crates',
  'Apples in boxes of five',
  'Each day some apples arrive and full boxes of five are closed. When the same number is left over twice, everything between fills boxes exactly.',
  { active: 'left over tonight', compare: 'the same as before', found: 'days that fill boxes exactly' },
  `
left over before day 1: 0                // @start
each evening
  left ← (left + arrived) mod 5          // @left
  same number left as on an earlier evening?
    the days between fill boxes exactly  // @same`,
  (t) => {
    const xs = [7, 4, 9, 6, 3]
    const G = t.grid('days', [xs, xs.map(() => null)] as (number | null)[][], { label: 'apples', rowLabels: ['arrived', 'left over'], colLabels: xs.map((_, i) => `day ${i + 1}`) })
    const S = t.map('evenings', { label: 'left over: first evening' })
    S.set(0, 'start')
    let left = 0
    const first: Record<number, number> = { 0: -1 }
    t.step('start', 'Before day 1 nothing is left over. Remember that: 0, at the start.', { left: 0 })
    xs.forEach((x, i) => {
      const was = left
      left = (left + x) % 5
      G.clear().set(1, i, left)
      G.role(1, i, 'active')
      S.clear()
      if (left in first) {
        S.mark(left, 'compare')
        const f = first[left]
        for (let j = f + 1; j <= i; j++) G.role(0, j, 'found')
        const run = xs.slice(f + 1, i + 1)
        const sum = run.reduce((a, b) => a + b, 0)
        t.step('same', `${was} + ${x} = ${was + x}: ${left} left over. That is the same as ${f < 0 ? 'at the start' : `on evening ${f + 1}`}. So days ${f + 2} to ${i + 1} brought ${run.join(' + ')} = ${sum} apples: exactly ${sum / 5} boxes.`, { left })
      } else {
        first[left] = i
        S.set(left, i + 1)
        t.step('left', `${was} + ${x} = ${was + x}. Close the full boxes: ${left} left over. A new number, so note the evening.`, { left })
      }
    })
  },
)

const train = scene(
  'pre-train',
  'How full is the train between two stations?',
  'Nobody counts heads on every section. The guard notes only who gets in and who gets out.',
  { active: 'note being written', compare: 'the change here', done: 'people on this section' },
  `
for each group of travellers
  +people where they get in              // @in
  −people where they get out             // @out
walk along the line once
  on board ← on board + change           // @walk`,
  (t) => {
    const groups: [number, number, number][] = [[30, 0, 3], [20, 1, 4], [15, 2, 3]]
    const st = ['A', 'B', 'C', 'D', 'E']
    const d = Array(5).fill(0)
    const G = t.grid('line', [[...d], d.map(() => null)] as (number | null)[][], { label: 'stations A to E', rowLabels: ['change', 'on board'], colLabels: st })
    for (const [p, a, b] of groups) {
      d[a] += p
      G.clear().set(0, a, d[a])
      G.role(0, a, 'active')
      t.step('in', `${p} people travel from ${st[a]} to ${st[b]}. They get in at ${st[a]}: +${p}.`, { group: p })
      d[b] -= p
      G.clear().set(0, b, d[b])
      G.role(0, b, 'active')
      t.step('out', `They get out at ${st[b]}: −${p}. Nothing is written for the stations between, however far they go.`, { group: p })
    }
    let on = 0
    for (let i = 0; i < 5; i++) {
      on += d[i]
      G.keep('done')
      G.set(1, i, on)
      G.role(0, i, 'compare').role(1, i, 'done')
      t.step('walk', i < 4 ? `At ${st[i]} the change is ${neg(d[i])}, so ${on} people are on board from ${st[i]} to ${st[i + 1]}.` : `At ${st[i]} the last ${-d[i]} get out. The train is empty, as it must be: a good check.`, { board: on })
    }
  },
)

const field = scene(
  'pre-field',
  'How often is each field counted?',
  'We want only the bottom-right part of a map, but we may use only boxes that start in the top-left corner. Count how often each field is counted.',
  { found: 'counted once: right', removed: 'counted wrongly', dim: 'not counted: right' },
  `
add the big box                          // @big
take away the strip above                // @top
take away the strip on the left          // @left
the corner was taken away twice          // @twice
  add it back once                       // @back`,
  (t) => {
    const n = 5
    const G = t.grid('count', Array.from({ length: n }, () => Array(n).fill(0)), { label: 'how often each field is counted' })
    const want = (r: number, c: number) => r >= 2 && c >= 2
    const add = (R: number, C: number, by: number) => {
      for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) G.set(r, c, (G.rows[r][c] as number) + by)
    }
    const paint = () => {
      G.clear()
      for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (want(r, c) && G.rows[r][c] === 1) G.role(r, c, 'found')
      else if (!want(r, c) && G.rows[r][c] === 0) G.role(r, c, 'dim')
    }
    paint()
    t.step('big', 'We want the 3 × 3 part at the bottom right counted once, and all the rest not at all. So far every field stands at 0.')
    add(n, n, 1)
    paint()
    t.step('big', 'Add the whole box. The part we want is counted once, which is right. But the top and the left are counted too.')
    add(2, n, -1)
    paint()
    t.step('top', 'Take away the two rows above. They fall to 0. The fields on the left are still counted.')
    add(n, 2, -1)
    paint()
    t.step('left', 'Take away the two columns on the left. Now look at the corner where both strips meet.')
    G.role(0, 0, 'removed')
    t.step('twice', 'The corner says −1. It was in the top strip and in the left strip, so it was taken away twice.')
    add(2, 2, 1)
    paint()
    t.step('back', 'Add the corner back once. Every field is right now: big − top − left + corner. Four boxes, whatever the size of the map.')
  },
)

const undo = scene(
  'pre-undo',
  'Can the first three days be taken out again?',
  'Three running results over the same week. To get the last days alone, the first days must be undone. Two of the three can do it.',
  { active: 'new running result', done: 'can be undone', removed: 'cannot be undone' },
  `
for each day: update sum, xor, max       // @run
want days 4 and 5 without days 1 to 3
  sum: subtract the old sum              // @sum
  xor: xor with the old xor              // @xor
  max: which value was hidden?           // @max`,
  (t) => {
    const xs = [4, 9, 2, 6, 3]
    const G = t.grid('run', [xs, xs.map(() => null), xs.map(() => null), xs.map(() => null)] as (number | null)[][], { label: 'running results', rowLabels: ['value', 'sum', 'xor', 'max'], colLabels: xs.map((_, i) => `day ${i + 1}`) })
    const s: number[] = [], x: number[] = [], m: number[] = []
    xs.forEach((v, i) => {
      s.push((s[i - 1] ?? 0) + v)
      x.push((x[i - 1] ?? 0) ^ v)
      m.push(Math.max(m[i - 1] ?? 0, v))
      G.set(1, i, s[i])
      G.set(2, i, x[i])
      G.set(3, i, m[i])
      G.clear().role(0, i, 'active')
      t.step('run', `Day ${i + 1} brings ${v}. All three results so far: sum ${s[i]}, xor ${x[i]}, largest ${m[i]}.`, { day: i + 1 })
    })
    G.clear().role(1, 2, 'done').role(1, 4, 'done')
    t.step('sum', `Days 4 and 5 only? Sum: ${s[4]} − ${s[2]} = ${s[4] - s[2]}, and 6 + 3 is ${s[4] - s[2]}. Subtracting undoes adding.`)
    G.clear().role(2, 2, 'done').role(2, 4, 'done')
    t.step('xor', `Xor: ${x[4]} ^ ${x[2]} = ${x[4] ^ x[2]}, and 6 ^ 3 is ${6 ^ 3}. A second xor with the same number cancels it.`)
    G.clear().role(3, 4, 'removed')
    t.step('max', 'Largest: it says 9, but 9 came on day 2. The 6 of day 4 was hidden behind it and never written down. There is no way back.')
  },
)

export const stories: Algorithm[] = [passbook, meter, trek, crates, train, field, undo]
