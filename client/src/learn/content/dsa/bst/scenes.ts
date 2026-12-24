import type { TTree } from '../../../engine/tracer'
import { trace } from '../../../engine/tracer'
import { rint } from '../../../algorithms/util'
import { count, scene } from '../scene'
import { whole } from '../story'

/* Binary search trees — one everyday scene per lesson: the problem, played on real values. */

/** Inserts keys one by one as a plain search tree; returns the ids by key. */
function plant(T: TTree, keys: number[]) {
  const ids: Record<number, string> = {}
  for (const k of keys) {
    const id = T.node(k)
    ids[k] = id
    if (!T.root) {
      T.setRoot(id)
      continue
    }
    let p = T.root
    for (;;) {
      const side = k < Number(T.v(p)) ? 0 : 1
      const c = side ? T.right(p) : T.left(p)
      if (!c) {
        T.setChild(p, side, id)
        break
      }
      p = c
    }
  }
  return ids
}

const guess = scene({
  id: 'bst-scene-guess',
  title: 'Guess the number in 4 questions',
  blurb: 'I think of a number from 1 to 15. "Lower" or "higher" rules out half each time.',
  legend: { active: 'your guess', dim: 'ruled out' },
  inputs: [{ name: 'x', label: 'The secret number', type: 'number', default: '6', min: 1, max: 15, hint: '1 to 15' }],
  random: () => ({ x: String(rint(1, 15)) }),
  plan: `
guess the middle of what is left               // @guess
  "lower": everything above is ruled out       // @lower
  "higher": everything below is ruled out      // @higher
  "yes": found                                 // @yes
the questions always form the same tree        // @tree`,
  run: ({ x }) => {
    const s = whole(x, 1, 15, 'a number')
    return trace((t) => {
      const A = t.array('A', Array.from({ length: 15 }, (_, i) => i + 1), { label: 'still possible', dense: true })
      let lo = 1
      let hi = 15
      let q = 0
      const asked: number[] = []
      for (;;) {
        const m = (lo + hi) >> 1
        q++
        asked.push(m)
        A.role(m - 1, 'active')
        t.step('guess', `Question ${q}: "Is it ${m}?" It is the middle of ${count(hi - lo + 1, 'number')}.`, { questions: q })
        if (m === s) break
        if (s < m) for (let i = m; i <= hi; i++) A.role(i - 1, 'dim')
        else for (let i = lo; i <= m; i++) A.role(i - 1, 'dim')
        if (s < m) hi = m - 1
        else lo = m + 1
        t.step(s < m ? 'lower' : 'higher', `"${s < m ? 'Lower' : 'Higher'}." ${count(hi - lo + 1, 'number')} left.`, { questions: q })
      }
      t.step('yes', `"Yes." Found with ${count(q, 'question')}; asking 1, 2, 3 … would take ${s}.`, { questions: q })
      t.drop(A)
      const T = t.tree('T', { label: 'all your questions, drawn once', binary: true })
      const ids = plant(T, [8, 4, 12, 2, 6, 10, 14, 1, 3, 5, 7, 9, 11, 13, 15])
      for (const k of asked) T.role(ids[k], 'done')
      T.role(ids[s], 'active')
      t.step('tree', 'You always begin with 8, then 4 or 12, and so on. Draw the questions, and you have a search tree: left means lower, right means higher.', { questions: q })
    })
  },
})

const promote = scene({
  id: 'bst-scene-promote',
  title: 'A price leaves: who may take the top place?',
  blurb: 'The replacement must be larger than everything on the left and smaller than everything on the right.',
  legend: { active: 'the one that moves up', removed: 'now on the wrong side', compare: 'the price that leaves' },
  plan: `
the price on top is sold out                   // @leave
try the child on the left, 30
  40 would be on the wrong side                // @wrong
the next larger price: right once, then left   // @next
it moves up, and the order holds               // @up`,
  run: () =>
    trace((t) => {
      const T = t.tree('T', { label: 'prices in the shop', binary: true })
      const ids = plant(T, [50, 30, 70, 20, 40, 60, 80])
      const O = t.array('O', [20, 30, 40, 50, 60, 70, 80], { label: 'the same prices in order' })
      T.role(ids[50], 'compare')
      t.step('leave', 'The article for 50 is sold out. It stands on top, with a family on both sides. Somebody must take its place.')
      T.clear().set(ids[50], 30)
      T.role(ids[50], 'active').role(ids[40], 'removed')
      t.step('wrong', 'Try 30, the child on the left. Then 40 is on the left of 30, although it is larger. Every later search for 40 would go right and miss it.')
      T.set(ids[50], 50)
      T.clear().role(ids[50], 'compare').role(ids[60], 'active')
      O.role(4, 'compare')
      t.step('next', 'In the ordered row only the two neighbours of 50 fit: 40 and 60. Find 60 in the tree: one step right, then left as far as it goes.')
      T.clear().set(ids[50], 60)
      T.remove(ids[60])
      T.role(ids[50], 'active')
      O.remove(3)
      O.clear()
      t.step('up', '60 moves up. It is larger than 20, 30, 40 and smaller than 70, 80. Its old place was at the bottom, so removing it there is easy.')
    }),
})

const bus = scene({
  id: 'bst-scene-bus',
  title: 'It is 10:20. When does the next bus leave?',
  blurb: 'Buses in a search tree. Each time you turn left, you pass a later bus: remember it.',
  legend: { active: 'compared now', compare: 'the best bus so far', dim: 'ruled out' },
  inputs: [{ name: 'now', label: 'Minutes after 10:00', type: 'number', default: '20', min: 0, max: 59, hint: '0 to 59' }],
  random: () => ({ now: String(rint(0, 55)) }),
  plan: `
best ← none, start on top                      // @start
the bus leaves later than now
  remember it, look left for an earlier one    // @later
the bus has left: look right                   // @gone
no way on: the remembered bus is the answer    // @answer`,
  run: ({ now }) => {
    const n = whole(now, 0, 59, 'minutes')
    const f = (m: number) => `10:${String(m).padStart(2, '0')}`
    return trace((t) => {
      const T = t.tree('T', { label: 'minutes after 10 o’clock', binary: true })
      const ids = plant(T, [30, 10, 45, 5, 15, 40, 55])
      let cur: string | null = T.root
      let best: number | null = null
      t.step('start', `It is ${f(n)}. Reading all times from the first one would work too, but a day has hundreds of them.`)
      while (cur) {
        const c: string = cur
        const m = Number(T.v(c))
        T.keep('dim')
        if (best != null) T.role(ids[best], 'compare')
        T.role(c, 'active')
        if (m >= n) {
          t.step('later', `${f(m)} is ${m === n ? 'exactly now' : 'still to come'}. Remember it${best == null ? '' : ` instead of ${f(best)}`}. Is there an earlier one that also fits? Look left.`, { best: f(m) })
          if (best != null) T.role(ids[best], 'dim')
          best = m
          cur = T.left(c)
        } else {
          t.step('gone', `${f(m)} has left, and everything on its left is earlier still. Look right.`, { best: best == null ? 'none' : f(best) })
          T.role(c, 'dim')
          cur = T.right(c)
        }
      }
      T.keep('dim')
      if (best != null) T.role(ids[best], 'active')
      t.step('answer', best == null ? 'The way ends, and no bus was remembered. The last one has left.' : `The way ends. The next bus is the last one you remembered: ${f(best)}.`, { best: best == null ? 'none' : f(best) })
    })
  },
})

const lost = scene({
  id: 'bst-scene-lost',
  title: 'The key that is there and cannot be found',
  blurb: 'Every child looks right beside its own parent. Still, a search for 55 fails.',
  legend: { active: 'the search is here', removed: 'where 55 really is', done: 'child and parent agree' },
  plan: `
check each child against its parent: all fine  // @check
search for 55 from the top                     // @search
no way on: "55 is not here"                    // @miss
but it is, on the wrong side of 50             // @there
the allowed range at each place                // @range`,
  run: () =>
    trace((t) => {
      const T = t.tree('T', { label: 'written by a program with a bug', binary: true })
      const root = T.node(50)
      T.setRoot(root)
      const a = T.node(30)
      const b = T.node(70)
      const c = T.node(20)
      const d = T.node(55)
      const e = T.node(60)
      T.setChild(root, 0, a)
      T.setChild(root, 1, b)
      T.setChild(a, 0, c)
      T.setChild(a, 1, d)
      T.setChild(b, 0, e)
      for (const x of [root, a, b, c, d, e]) T.role(x, 'done')
      t.step('check', '30 < 50 < 70, then 20 < 30 < 55, then 60 < 70. Compared only with its own parent, every child is on the correct side.')
      T.clear().role(root, 'active')
      t.step('search', 'Search for 55. It is larger than 50, so go right. The whole left side is never looked at.')
      T.clear().role(b, 'active')
      t.step('search', '55 is smaller than 70. Go left.')
      T.clear().role(e, 'active')
      t.step('miss', '55 is smaller than 60. Go left: nothing there. The search answers "55 is not here".')
      T.clear().role(d, 'removed').role(root, 'compare')
      t.step('there', 'But it is here, below 30. It agrees with its parent 30 and breaks the promise of its grandparent 50: everything on the left is smaller than 50.')
      T.clear().note(root, 'any').note(a, 'below 50').note(b, 'above 50').note(d, '30 to 50').note(e, '50 to 70').note(c, 'below 30').role(d, 'removed')
      t.step('range', 'So each place has an allowed range, and it shrinks on the way down. Right of 30 and left of 50 allows only 30 to 50. 55 is caught at once.')
    }),
})

const rank = scene({
  id: 'bst-scene-rank',
  title: 'Who is 4th? Let every player know the size of the team below',
  blurb: 'With a small number at each node, the k-th smallest is one walk down.',
  legend: { active: 'asked now', dim: 'skipped, but counted' },
  inputs: [{ name: 'k', label: 'Which place, from the lowest', type: 'number', default: '5', min: 1, max: 7, hint: '1 to 7' }],
  random: () => ({ k: String(rint(1, 7)) }),
  plan: `
each node knows how many are in its subtree    // @sizes
here = players on my left + 1
  k = here: this is the one                    // @hit
  k < here: go left                            // @left
  k > here: skip them, k ← k − here, go right  // @right`,
  run: ({ k }) => {
    let want = whole(k, 1, 7, 'a place')
    const k0 = want
    return trace((t) => {
      const T = t.tree('T', { label: 'scores, with the size of each subtree', binary: true })
      plant(T, [60, 40, 80, 30, 50, 70, 90])
      const size = (id: string | null): number => (id ? 1 + size(T.left(id)) + size(T.right(id)) : 0)
      const all = (id: string | null): string[] => (id ? [id, ...all(T.left(id)), ...all(T.right(id))] : [])
      for (const id of all(T.root)) T.note(id, String(size(id)))
      t.step('sizes', `Which score is number ${k0} from the lowest? Counting them one by one works, but for place 50,000 it is slow. Here each node keeps the size of its subtree.`, { k: want })
      let cur = T.root!
      for (;;) {
        const here = size(T.left(cur)) + 1
        T.keep('dim')
        T.role(cur, 'active')
        const v = T.v(cur)
        if (want === here) {
          t.step('hit', `At ${v}: ${count(here - 1, 'player')} on the left, so ${v} is number ${here} here. That is the one: place ${k0} has ${v} points.`, { k: want })
          return
        }
        if (want < here) {
          t.step('left', `At ${v}: it is number ${here} here, and we want number ${want}. Go left.`, { k: want })
          for (const id of [cur, ...all(T.right(cur))]) T.role(id, 'dim')
          cur = T.left(cur)!
        } else {
          t.step('right', `At ${v}: it is number ${here} here. We want ${want}, so ${count(here, 'player')} are lower and can be skipped. Look for number ${want} − ${here} = ${want - here} on the right.`, { k: want - here })
          want -= here
          for (const id of [cur, ...all(T.left(cur))]) T.role(id, 'dim')
          cur = T.right(cur)!
        }
      }
    })
  },
})

const chain = scene({
  id: 'bst-scene-chain',
  title: 'The same 7 keys: a chain or a low tree',
  blurb: 'Search for the largest key in both, and count the looks.',
  legend: { active: 'looked at now', done: 'looked at before' },
  plan: `
add 1, 2, 3 … in the order of the file         // @chain
  search for 7                                 // @walk1
take the middle first, then the middles of the halves // @middle
  search for 7                                 // @walk2`,
  run: () =>
    trace((t) => {
      const walk = (T: TTree, ids: Record<number, string>, step: string, end: (n: number) => string) => {
        let id: string | null = T.root
        let n = 0
        while (id) {
          n++
          T.role(id, 'active')
          const last = id === ids[7]
          t.step(step, last ? end(n) : `7 is larger than ${T.v(id)}: go right.`, { looks: n })
          if (last) break
          T.role(id, 'done')
          id = T.right(id)
        }
      }
      const C = t.tree('C', { label: 'added in the order 1 2 3 4 5 6 7', binary: true })
      const c = plant(C, [1, 2, 3, 4, 5, 6, 7])
      t.step('chain', 'Each key is larger than all before it, so it always goes to the far right. The left sides stay empty.', { looks: 0 })
      walk(C, c, 'walk1', (n) => `7 is found after ${n} looks. That is a list, not a tree. With a million sorted keys it would be a million.`)
      t.drop(C)
      const B = t.tree('B', { label: 'added in the order 4 2 6 1 3 5 7', binary: true })
      const b = plant(B, [4, 2, 6, 1, 3, 5, 7])
      t.step('middle', 'The same keys, with the middle one first. Three keys go to its left and three to its right, and each half does the same.', { looks: 0 })
      walk(B, b, 'walk2', (n) => `7 is found after ${n} looks. A million keys would need 20. The keys did not change, only the choice of the root.`)
    }),
})

const orders = scene({
  id: 'bst-scene-orders',
  title: 'Order numbers keep growing, and the tree stays low',
  blurb: 'Numbers arrive in the worst order. One small turn repairs each lean at once.',
  legend: { active: 'comes up in the turn', new: 'just added', removed: 'leans too far' },
  plan: `
add the next order at the far right            // @add
a node leans: right side 2 levels taller       // @lean
  turn left there: its right child comes up    // @turn
seven orders, three levels                     // @done`,
  run: () =>
    trace((t) => {
      const T = t.tree('T', { label: 'orders', binary: true })
      const h = (id: string | null): number => (id ? 1 + Math.max(h(T.left(id)), h(T.right(id))) : 0)
      let turns = 0
      for (let v = 1; v <= 7; v++) {
        T.clear()
        const id = T.node(v)
        const way: string[] = []
        if (!T.root) T.setRoot(id)
        else {
          let p = T.root
          way.push(p)
          while (T.right(p)) {
            p = T.right(p)!
            way.push(p)
          }
          T.setChild(p, 1, id)
        }
        T.role(id, 'new')
        t.step('add', `Order ${v} is larger than all before, so it goes to the far right.`, { levels: h(T.root), turns })
        for (let i = way.length - 1; i >= 0; i--) {
          const x = way[i]
          const y = T.right(x)
          if (!y || h(y) - h(T.left(x)) < 2) continue
          T.clear().role(x, 'removed')
          t.step('lean', `At ${T.v(x)} the right side is ${h(y)} levels high, the left ${h(T.left(x))}. That leans too far.`, { levels: h(T.root), turns })
          const mid = T.left(y)
          T.setChild(x, 1, mid)
          T.setChild(y, 0, x)
          if (i === 0) T.setRoot(y)
          else T.setChild(way[i - 1], 1, y)
          turns++
          T.clear().role(y, 'active')
          t.step('turn', `Turn left: ${T.v(y)} comes up and ${T.v(x)} becomes its left child.${mid ? ` ${T.v(mid)} lies between the two, so it moves over to ${T.v(x)}.` : ''} The order from left to right is the same as before.`, { levels: h(T.root), turns })
          break
        }
      }
      T.clear()
      t.step('done', `Seven orders in 3 levels, after ${turns} small turns. Without them it would be a chain of 7.`, { levels: h(T.root), turns })
    }),
})

const colours = scene({
  id: 'bst-scene-colours',
  title: 'The shortest and the longest way down',
  blurb: 'B is a black node, R a red one. Every way down has the same number of black nodes.',
  legend: { window: 'on this way', active: 'the last node of the way' },
  plan: `
rule 1: every way down has as many black nodes // @rule
rule 2: never two red ones in a row            // @red
the shortest way: only black                   // @short
the longest way: black and red in turn         // @long
so the longest is at most twice the shortest   // @twice`,
  run: () =>
    trace((t) => {
      const T = t.tree('T', { label: 'a red-black tree', binary: true })
      const ids = plant(T, [10, 5, 20, 15, 30, 40])
      const red = [20, 40]
      for (const k of [10, 5, 20, 15, 30, 40]) T.note(ids[k], red.includes(k) ? 'R' : 'B')
      t.step('rule', 'Count the black nodes on each way down: 10, 5 has two. 10, 20, 15 has two. 10, 20, 30, 40 has two as well.')
      T.role(ids[20], 'compare').role(ids[40], 'compare')
      t.step('red', 'The red nodes are the slack. Two of them never follow each other: between 20 and 40 stands the black 30.')
      const way = (ks: number[]) => {
        T.clear()
        ks.forEach((k, i) => T.role(ids[k], i === ks.length - 1 ? 'active' : 'done'))
      }
      way([10, 5])
      t.step('short', 'The shortest way uses no red node: black, black. Its length is 2.')
      way([10, 20, 30, 40])
      t.step('long', 'The longest way puts a red one after each black one: black, red, black, red. Its length is 4.')
      T.clear()
      t.step('twice', 'With 2 black nodes on each way, no way can be longer than 4. So the tree may lean a little, but never far, and few repairs are needed.')
    }),
})

const clinic = scene({
  id: 'bst-scene-clinic',
  title: 'May this appointment come in? Ask only the two neighbours',
  blurb: 'Bookings in order of time. Only the one before and the one after can clash.',
  legend: { compare: 'the two neighbours', active: 'the new booking', removed: 'clashes', dim: 'cannot clash' },
  inputs: [
    { name: 's', label: 'New start (hour)', type: 'number', default: '12', min: 8, max: 18, hint: '8 to 18' },
    { name: 'e', label: 'New end (hour)', type: 'number', default: '14', min: 9, max: 20, hint: 'later than the start' },
  ],
  random: () => {
    const s = rint(8, 16)
    return { s: String(s), e: String(s + rint(1, 3)) }
  },
  plan: `
bookings in order of their start               // @book
the last one that starts before you            // @before
  does it end too late?                        // @clash
the first one that starts after you            // @after
  does it start too early?                     // @clash2
no: put it in between                          // @in`,
  run: ({ s, e }) => {
    const a = whole(s, 8, 18, 'a start hour')
    const b = whole(e, 9, 20, 'an end hour')
    if (b <= a) throw new Error('The end must be later than the start.')
    const all: [number, number][] = [[9, 10], [10, 12], [14, 15], [16, 18]]
    return trace((t) => {
      const A = t.array('A', all.map(([x, y]) => `${x}–${y}`), { label: 'bookings of the day' })
      t.step('book', `Someone wants ${a} to ${b} o’clock. Comparing with every booking works for four of them. A hospital has thousands.`)
      const i = all.filter(([x]) => x < a).length - 1
      const j = i + 1
      A.clear()
      all.forEach((_, k) => k !== i && k !== j && A.role(k, 'dim'))
      if (i >= 0) {
        const bad = all[i][1] > a
        A.role(i, bad ? 'removed' : 'compare')
        t.step(bad ? 'clash' : 'before', bad ? `The one before is ${all[i].join('–')}. It ends at ${all[i][1]}, after ${a}. They clash: refuse.` : `The one before is ${all[i].join('–')}. It ends at ${all[i][1]}, so there is no clash. Everyone earlier ended even sooner.`)
        if (bad) return
      }
      if (j < all.length) {
        const bad = all[j][0] < b
        A.role(j, bad ? 'removed' : 'compare')
        t.step(bad ? 'clash2' : 'after', bad ? `The one after is ${all[j].join('–')}. It starts at ${all[j][0]}, before ${b}. They clash: refuse.` : `The one after is ${all[j].join('–')}. It starts at ${all[j][0]}, so there is no clash. Everyone later starts later still.`)
        if (bad) return
      }
      A.clear()
      A.insert(j, `${a}–${b}`)
      A.role(j, 'active')
      t.step('in', 'Accepted. Two questions were enough: who is just before, and who is just after? An ordered set answers both, and still takes new keys quickly.')
    })
  },
})

export const scenes = [guess, promote, bus, lost, rank, chain, orders, colours, clinic]
