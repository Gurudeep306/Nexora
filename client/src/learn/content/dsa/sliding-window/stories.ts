import type { Algorithm } from '../../../engine/types'
import { scene } from '../fixed-scene'

/* Sliding window: one everyday scene for each lesson, shown before its algorithm. */

const average = scene(
  'sw-average',
  'A shaky price line, made smooth',
  'Each day shows the average of the last three prices. Only one price comes in and one goes out.',
  { active: 'comes in', removed: 'goes out', done: 'still inside' },
  `
add the first three prices               // @first
each new day
  total ← total + today                  // @in
  total ← total − three days ago         // @out
  show total ÷ 3
the smooth line is ready                 // @done`,
  (t) => {
    const p = [30, 60, 30, 90, 30, 60]
    const k = 3
    const G = t.grid('chart', [p, p.map(() => null)] as (number | null)[][], { label: 'share price in ₹', rowLabels: ['price', 'average'], colLabels: p.map((_, i) => `day ${i + 1}`) })
    let sum = p.slice(0, k).reduce((a, b) => a + b, 0)
    for (let i = 0; i < k; i++) G.role(0, i, 'done')
    G.set(1, k - 1, sum / k)
    t.step('first', `${p.slice(0, k).join(' + ')} = ${sum}, divided by 3 is ${sum / k}. The first average needs all three prices.`, { total: sum })
    for (let r = k; r < p.length; r++) {
      sum += p[r]
      G.clear()
      for (let i = r - k + 1; i < r; i++) G.role(0, i, 'done')
      G.role(0, r, 'active')
      t.step('in', `Day ${r + 1}: ${p[r]} comes in. The total is ${sum}, but that is four prices.`, { total: sum })
      sum -= p[r - k]
      G.set(1, r, sum / k)
      G.role(0, r - k, 'removed')
      t.step('out', `Day ${r - k + 1} is too old: take ${p[r - k]} away. ${sum} ÷ 3 = ${sum / k}.`, { total: sum })
    }
    G.clear()
    t.step('done', 'The price jumps between 30 and 90. The average moves between 40 and 60, so the trend is easier to see.', { total: sum })
  },
)

const episodes = scene(
  'sw-episodes',
  'As many episodes in a row as fit into 100 minutes',
  'Take in the next episode. If the evening gets too long, leave out episodes from the front until it fits again.',
  { active: 'just added', done: 'in the evening', dim: 'left out', removed: 'too long' },
  `
for each episode
  add it at the right end                // @grow
  while the evening is over 100 minutes
    leave out the first one              // @shrink
  remember the longest run               // @best
the answer                               // @done`,
  (t) => {
    const e = [40, 30, 20, 50, 10, 30, 60]
    const A = t.array('list', e, { label: 'episode lengths in minutes' })
    let l = 0
    let sum = 0
    let best = 0
    let from = 0
    const paint = (r: number) => {
      A.clear()
      for (let i = 0; i <= r; i++) A.role(i, i < l ? 'dim' : 'done')
      A.range([{ from: l, to: r, role: 'window', label: `${sum} min` }])
    }
    for (let r = 0; r < e.length; r++) {
      sum += e[r]
      paint(r)
      A.role(r, sum > 100 ? 'removed' : 'active')
      t.step('grow', `Add episode ${r + 1}: ${sum} minutes. ${sum > 100 ? 'Too long.' : 'It fits.'}`, { minutes: sum, best })
      while (sum > 100) {
        sum -= e[l]
        l++
        paint(r)
        t.step('shrink', `Leave out episode ${l} (${e[l - 1]} minutes). ${sum} are left. ${sum > 100 ? 'Still too long.' : 'It fits again.'}`, { minutes: sum, best })
      }
      if (r - l + 1 > best) {
        best = r - l + 1
        from = l
        paint(r)
        t.step('best', `${best} in a row is the longest run so far.`, { minutes: sum, best })
      }
    }
    A.clear().range([{ from, to: from + best - 1, role: 'window', label: `${best} episodes` }])
    t.step('done', `Episodes ${from + 1} to ${from + best}. Each one was added once and left out at most once, so nothing was summed again.`, { best })
  },
)

const baskets = scene(
  'sw-baskets',
  'Two baskets and a row of fruit trees',
  'Walk along the trees and pick one fruit from each. Each basket holds one kind only. How long can the walk be?',
  { active: 'tree reached', done: 'picked', dim: 'given up' },
  `
for each tree
  put its fruit in the notebook          // @pick
  while the notebook has three kinds
    give up the first tree               // @drop
longest walk with two kinds              // @done`,
  (t) => {
    const s = ['M', 'G', 'M', 'M', 'P', 'P', 'M', 'G']
    const name: Record<string, string> = { M: 'mango', G: 'guava', P: 'papaya' }
    const A = t.array('trees', s, { label: 'trees: M mango, G guava, P papaya' })
    const N = t.map('note', { label: 'notebook: kind and count' })
    let l = 0
    let best = 0
    let from = 0
    const paint = (r: number) => {
      A.clear()
      for (let i = 0; i <= r; i++) A.role(i, i < l ? 'dim' : 'done')
    }
    s.forEach((c, r) => {
      N.clear()
      N.add(c).mark(c, 'compare')
      paint(r)
      A.role(r, 'active')
      t.step('pick', `Tree ${r}: ${name[c]}. ${N.size > 2 ? 'That is a third kind, and there are only two baskets.' : `The notebook has ${N.size} kind${N.size > 1 ? 's' : ''}.`}`, { kinds: N.size, best })
      while (N.size > 2) {
        const d = s[l++]
        N.clear()
        if (N.get(d) === 1) N.delete(d)
        else N.add(d, -1).mark(d, 'compare')
        paint(r)
        t.step('drop', `Give up tree ${l - 1}, a ${name[d]}. ${N.size > 2 ? 'Still three kinds.' : `No ${name[d]} is left, so two kinds remain.`}`, { kinds: N.size, best })
      }
      if (r - l + 1 > best) {
        best = r - l + 1
        from = l
      }
    })
    N.clear()
    A.clear()
    for (let i = from; i < from + best; i++) A.role(i, 'done')
    t.step('done', `The longest walk has ${best} trees, from tree ${from} to tree ${from + best - 1}. A total could not tell us that. We had to know which kinds are inside.`, { best })
  },
)

const aisle = scene(
  'sw-aisle',
  'The shortest piece of the aisle with everything on the list',
  'You need tea, rice and soap. The shelves stand in one long aisle. Which short stretch has all three?',
  { active: 'shelf reached', done: 'inside the stretch', found: 'inside the stretch', dim: 'left behind' },
  `
walk on until everything is there        // @walk
while everything is still there
  note the length                        // @all
  leave the first shelf behind           // @leave
the shortest stretch                     // @done`,
  (t) => {
    const s = ['tea', 'oil', 'dal', 'rice', 'tea', 'soap', 'oil', 'rice']
    const need = ['tea', 'rice', 'soap']
    const A = t.array('aisle', s, { label: 'shelves in the aisle' })
    const N = t.map('list', { label: 'shopping list: how many inside' })
    for (const x of need) N.set(x, 0)
    let l = 0
    let best = Infinity
    let from = 0
    const have = () => need.filter((x) => (N.get(x) as number) > 0).length
    const paint = (r: number) => {
      A.clear()
      N.clear()
      for (let i = 0; i <= r; i++) A.role(i, i < l ? 'dim' : 'done')
    }
    for (let r = 0; r < s.length; r++) {
      const on = need.includes(s[r])
      if (on) N.add(s[r])
      paint(r)
      A.role(r, 'active')
      if (on) N.mark(s[r], 'compare')
      t.step('walk', `Shelf ${r}: ${s[r]}. ${on ? `On the list. ${have()} of 3 kinds are inside.` : 'Not on the list.'}`, { inside: have() })
      while (have() === 3) {
        if (r - l + 1 < best) {
          best = r - l + 1
          from = l
        }
        paint(r)
        t.step('all', `Shelves ${l} to ${r} have everything: length ${r - l + 1}. Can the first shelf be left out?`, { inside: 3, best })
        const x = s[l++]
        if (need.includes(x)) N.add(x, -1)
        paint(r)
        if (need.includes(x)) N.mark(x, 'compare')
        t.step('leave', have() === 3 ? `Yes. Shelf ${l - 1} (${x}) was not needed.` : `Without shelf ${l - 1} there is no ${x} any more. Walk on.`, { inside: have(), best })
      }
    }
    A.clear()
    N.clear()
    for (let i = from; i < from + best; i++) A.role(i, 'found')
    t.step('done', `The shortest stretch is ${best} shelves long: ${s.slice(from, from + best).join(', ')}.`, { best })
  },
)

const stairs = scene(
  'sw-stairs',
  'Which stretches of days cost at most ₹50?',
  'Every cell is one stretch: the row is its first day, the column its last. Fill in the costs and look at one column at a time.',
  { dim: 'too expensive, or not filled in', active: 'the longest good one' },
  `
for each last day
  write the cost from every first day    // @cost
  longest good stretch has length m
    then m stretches are good            // @count
add up the columns                       // @done`,
  (t) => {
    const c = [20, 10, 40, 10, 30]
    const n = c.length
    const G = t.grid('all', c.map(() => c.map(() => null)) as (number | null)[][], { label: 'cost of each stretch (₹)', rowLabels: c.map((_, i) => `from ${i + 1}`), colLabels: c.map((_, i) => `to ${i + 1}`) })
    for (let i = 0; i < n; i++) for (let k = 0; k < n; k++) G.role(i, k, 'dim')
    let total = 0
    for (let r = 0; r < n; r++) {
      let m = 0
      let sum = 0
      for (let l = r; l >= 0; l--) {
        sum += c[l]
        G.set(l, r, sum)
        G.role(l, r, sum <= 50 ? null : 'dim')
        if (sum <= 50) m++
      }
      G.role(r - m + 1, r, 'active')
      total += m
      t.step('count', `Last day ${r + 1}. The longest good stretch starts on day ${r - m + 2} and costs ₹${c.slice(r - m + 1, r + 1).reduce((a, b) => a + b, 0)}. ${m === 1 ? 'That makes 1.' : `Every shorter one is cheaper, so all ${m} are good.`}`, { good: m, total })
      G.role(r - m + 1, r, null)
    }
    t.step('done', `${total} good stretches. In each column the good cells lie together at the bottom. So their number is just the length of the longest one: no cell has to be tested.`, { total })
  },
)

const squad = scene(
  'sw-squad',
  'Who can still become the best bowler?',
  'Each year one bowler joins, and a contract lasts three years. Someone who is weaker and leaves earlier can never become the best.',
  { active: 'joins this year', compare: 'best this year', removed: 'crossed off' },
  `
each year
  contract over? off the list            // @old
  a new bowler joins
    cross off everyone weaker            // @weak
    write the new one at the end         // @join
  best of the year: front of the list    // @best`,
  (t) => {
    const v = [70, 50, 60, 40, 30, 80]
    const Y = t.array('years', v, { label: 'strength of the bowler who joins in year 1, 2, …' })
    const L = t.array('list', [] as number[], { label: 'can still become the best', capacity: 3 })
    const q: number[] = []
    const sync = () => {
      while (L.length) L.remove(0)
      q.forEach((i) => L.push(v[i]))
      L.clear()
    }
    v.forEach((x, i) => {
      Y.clear().role(i, 'active')
      L.clear()
      if (q.length && q[0] <= i - 3) {
        L.role(0, 'removed')
        t.step('old', `Year ${i + 1}: the contract of ${v[q[0]]} is over. Off the list.`, { year: i + 1 })
        q.shift()
        sync()
      }
      while (q.length && v[q[q.length - 1]] <= x) {
        L.role(q.length - 1, 'removed')
        t.step('weak', `${x} joins. ${v[q[q.length - 1]]} is weaker and leaves earlier. There will never be a year in which ${v[q[q.length - 1]]} is the best, so cross it off.`, { year: i + 1 })
        q.pop()
        sync()
      }
      q.push(i)
      sync()
      L.role(0, 'compare')
      t.step('best', `Year ${i + 1}: ${x} is on the list${q.length > 1 ? ', behind the stronger ones' : ''}. The best of the year is at the front: ${v[q[0]]}.`, { year: i + 1, best: v[q[0]] })
    })
  },
)

export const stories: Algorithm[] = [average, episodes, baskets, aisle, stairs, squad]
