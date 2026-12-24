import { choose, count, scene } from '../scene'

/*
 * Advanced data structures: an everyday scene for each lesson.
 */

const numbers = (v: unknown, what: string, min: number, max: number, lo: number, hi: number) => {
  const a = String(v ?? '').trim().split(/[\s,]+/).filter(Boolean).map(Number)
  if (a.length < min || a.length > max) throw new Error(`${what}: ${min === max ? min : `${min} to ${max}`} numbers.`)
  if (a.some((x) => !Number.isInteger(x) || x < lo || x > hi)) throw new Error(`${what}: whole numbers from ${lo} to ${hi}.`)
  return a
}

/* ── Binary lifting: a lift with four buttons ── */

export const adsStairs = scene({
  id: 'ads-stairs',
  title: 'A lift with four buttons',
  blurb: 'The buttons go 8, 4, 2 or 1 floors up. Press each at most once, the largest first. Can you get to every floor from 0 to 15?',
  legend: { active: 'this button', found: 'pressed', dim: 'too far' },
  inputs: [{ name: 'up', label: 'Floors to go up (1 to 15)', type: 'number', default: '13', min: 1, max: 15 }],
  pseudo: `
you stand on floor 0                              // @init
for the buttons 8, 4, 2, 1
  it does not go too far: press it                // @press
  it goes too far: leave it                       // @skip
you have arrived                                  // @done`,
  run: (t, { up }) => {
    const k = Number(up)
    if (!Number.isInteger(k) || k < 1 || k > 15) throw new Error('Choose a whole number of floors from 1 to 15.')
    const steps = [8, 4, 2, 1]
    const G = t.grid('lift', [['', '', '', '']], { label: 'the floor after each button', colLabels: steps.map((s) => `+${s}`), rowLabels: ['floor'] })
    t.step('init', `You want to go ${k} floors up. By the stairs that would be ${count(k, 'step')}.`, { floor: 0, missing: k })
    let at = 0
    let presses = 0
    const done: number[] = []
    steps.forEach((s, i) => {
      G.clear()
      for (const d of done) G.role(0, d, 'found')
      if (at + s <= k) {
        at += s
        presses++
        done.push(i)
        G.set(0, i, at)
        G.role(0, i, 'active')
        t.step('press', `+${s} takes you to floor ${at}. That is not too far, so press it. ${k - at ? `${count(k - at, 'floor')} missing.` : 'That is the right floor.'}`, { floor: at, missing: k - at })
      } else {
        G.set(0, i, '–')
        G.role(0, i, 'dim')
        t.step('skip', at === k ? `You are there already. Leave +${s}.` : `+${s} would take you to floor ${at + s}. Too far, so leave it.`, { floor: at, missing: k - at })
      }
    })
    G.clear()
    for (const d of done) G.role(0, d, 'found')
    t.step('done', `${k} = ${done.map((d) => steps[d]).join(' + ')}: ${count(presses, 'button')} in place of ${count(k, 'step')}. With 17 buttons you could go up any number of floors below 131,072.`, { floor: at, missing: 0 })
  },
})

/* ── Square root decomposition: a label on each bookcase ── */

export const adsShelves = scene({
  id: 'ads-shelves',
  title: 'A label on each bookcase',
  blurb: 'Four bookcases with four shelves each. A label on each case says how many books it holds. How many books stand on the shelves from … to …?',
  legend: { active: 'counted from the shelf', found: 'read from the label', window: 'added already', new: 'changed' },
  inputs: [
    { name: 'books', label: 'Books on the 16 shelves', type: 'string', default: '3 5 2 4 6 1 3 2 5 5 1 4 2 6 3 1' },
    { name: 'from', label: 'From shelf (1 to 16)', type: 'number', default: '3', min: 1, max: 16 },
    { name: 'to', label: 'To shelf (1 to 16)', type: 'number', default: '14', min: 1, max: 16 },
  ],
  pseudo: `
count each case once and put a label on it      // @label
from the first shelf to the last
  a whole case: read its label                  // @case
  part of a case: count the shelves             // @shelf
the sum is the answer                           // @done
a new book: correct one shelf and one label     // @book`,
  run: (t, inp) => {
    const a = numbers(inp.books, 'Books', 16, 16, 0, 20)
    const l = Number(inp.from) - 1
    const r = Number(inp.to) - 1
    if (!(Number.isInteger(l) && Number.isInteger(r) && l >= 0 && r < 16 && l <= r)) throw new Error('Choose two shelves from 1 to 16, the smaller one first.')
    const sum = (c: number) => a.slice(c * 4, c * 4 + 4).reduce((s, x) => s + x, 0)
    const G = t.grid('g', [0, 1, 2, 3].map((c) => [...a.slice(c * 4, c * 4 + 4), sum(c)]), { label: 'books on each shelf', rowLabels: ['1–4', '5–8', '9–12', '13–16'], colLabels: ['', '', '', '', 'label'] })
    t.step('label', `The labels were made once. Now: how many books stand on the shelves ${l + 1} to ${r + 1}?`, { sum: 0, looks: 0 })
    let total = 0
    let looks = 0
    const seen: [number, number][] = []
    for (let i = l; i <= r; ) {
      const c = i >> 2
      G.clear()
      for (const [x, y] of seen) G.role(x, y, 'window')
      if (i % 4 === 0 && i + 3 <= r) {
        total += sum(c)
        looks++
        G.role(c, 4, 'found')
        t.step('case', `Shelves ${i + 1} to ${i + 4} are a whole case. Its label says ${sum(c)}. One look for four shelves.`, { sum: total, looks })
        seen.push([c, 4])
        i += 4
      } else {
        const end = Math.min(r, c * 4 + 3)
        const part: number[] = []
        for (; i <= end; i++) {
          total += a[i]
          looks++
          part.push(a[i])
          G.role(c, i % 4, part.length === 1 ? 'active' : 'window')
          seen.push([c, i % 4])
        }
        t.step('shelf', `Only a part of this case is wanted, so the label does not help. Count: ${part.join(' + ')}${part.length > 1 ? ` = ${part.reduce((s, x) => s + x, 0)}` : ''}.`, { sum: total, looks })
      }
    }
    G.clear()
    for (const [x, y] of seen) G.role(x, y, 'window')
    t.step('done', `${total} books after ${count(looks, 'look')}. Shelf by shelf it would have been ${r - l + 1}.`, { sum: total, looks })
    a[5]++
    G.clear()
    G.set(1, 1, a[5])
    G.set(1, 4, sum(1))
    G.role(1, 1, 'new').role(1, 4, 'found')
    t.step('book', 'A new book comes to shelf 6. Only that shelf and one label change. With a list of running totals, all numbers after it would change.', { changed: 2 })
  },
})

/* ── Mo: a clever order for the errands ── */

export const adsErrands = scene({
  id: 'ads-errands',
  title: 'Five errands along one street',
  blurb: 'For each errand, a rope has to lie round exactly the houses from … to …. Moving one end of the rope past one house is one move. Does the order of the errands matter?',
  legend: { window: 'inside the rope', active: 'the errand now' },
  inputs: [{ name: 'errands', label: 'Errands (houses from-to, 0 to 9)', type: 'string', default: '0-3 6-9 1-4 5-9 2-3' }],
  pseudo: `
do the errands as they come: count the moves    // @asked
sort them: by where they start (houses 0–2,
  3–5, 6–8, 9), then by where they end          // @sort
do them again in this order                     // @sorted
compare                                         // @done`,
  run: (t, { errands }) => {
    const qs = String(errands).trim().split(/[\s,]+/).map((e) => {
      const m = /^(\d)-(\d)$/.exec(e)
      if (!m || +m[1] > +m[2]) throw new Error('Write each errand like 2-5, with the smaller house first.')
      return [+m[1], +m[2]]
    })
    if (qs.length < 2 || qs.length > 6) throw new Error('Use 2 to 6 errands.')
    const S = t.array('street', Array.from({ length: 10 }, (_, i) => i), { label: 'the houses of the street' })
    const name = (q: number[]) => `${q[0]}-${q[1]}`
    const L = t.array('list', qs.map(name), { label: 'the errands, in the order we do them' })
    const tour = (list: number[][], step: string) => {
      let moves = 0
      let L0 = list[0][0]
      let R0 = list[0][1]
      list.forEach((q, i) => {
        const m = Math.abs(q[0] - L0) + Math.abs(q[1] - R0)
        moves += m
        ;[L0, R0] = q
        S.clear()
        L.clear()
        for (let h = L0; h <= R0; h++) S.role(h, 'window')
        L.role(i, 'active')
        t.step(step, i ? `Errand ${name(q)}: ${count(m, 'move')} from the last one. ${moves} so far.` : `Begin with the rope round houses ${q[0]} to ${q[1]}.`, { moves })
      })
      return moves
    }
    const before = tour(qs, 'asked')
    const order = [...qs].sort((a, b) => Math.floor(a[0] / 3) - Math.floor(b[0] / 3) || a[1] - b[1])
    order.forEach((q, i) => L.set(i, name(q)))
    S.clear()
    L.clear()
    t.step('sort', `${count(before, 'move')} in the order they came. All errands are known from the start, so we may choose another order. Put those with a near start together, and among them go by the end.`, { moves: 0 })
    const after = tour(order, 'sorted')
    S.clear()
    L.clear()
    t.step('done', after < before ? `The same errands: ${after} moves in place of ${before}. The answers are handed back in the order they were asked.` : `Here it is ${after} against ${before}, so nothing was won. The order guarantees that it never gets very bad, not that it is the best.`, { before, after })
  },
})

/* ── Persistence: a folder that keeps every day ── */

export const adsBackup = scene({
  id: 'ads-backup',
  title: 'A folder that keeps every day',
  blurb: 'Four chapters of a book. Each evening the state of the folder is kept. Is it necessary to copy all four chapters each time?',
  legend: { new: 'a new page', window: 'points to the old page', active: 'what we ask for' },
  inputs: [{ name: 'edits', label: 'Chapter changed each day', type: 'string', default: 'B D B A', hint: 'A to D, up to 5 days' }],
  pseudo: `
day 0: write the four chapters                 // @init
each day
  write only the changed chapter anew
  for the others, note where the old page is   // @edit
an old day is asked for: read its row          // @old
compare the pages                              // @done`,
  run: (t, { edits }) => {
    const ch = ['A', 'B', 'C', 'D']
    const days = String(edits).trim().split(/[\s,]+/).map((e) => choose(e, ch, 'Chapter'))
    if (days.length > 5) throw new Error('Use up to 5 days.')
    const now: Record<string, number> = { A: 1, B: 1, C: 1, D: 1 }
    const row = () => ch.map((c) => c + now[c])
    const G = t.grid('days', [row(), ...days.map(() => ['', '', '', ''])], { label: 'the folder on each evening', rowLabels: ['day 0', ...days.map((_, i) => `day ${i + 1}`)], colLabels: ch })
    let pages = 4
    t.step('init', 'Day 0: four chapters, four pages. A1 means the first version of chapter A.', { pages })
    days.forEach((c, i) => {
      now[c]++
      pages++
      G.clear()
      row().forEach((v, j) => {
        G.set(i + 1, j, v)
        G.role(i + 1, j, ch[j] === c ? 'new' : 'window')
      })
      t.step('edit', `Day ${i + 1}: chapter ${c} was changed. Write ${c}${now[c]} on a new page. The other three did not change, so just note where their pages are.`, { pages })
    })
    G.clear()
    for (let j = 0; j < 4; j++) G.role(1, j, 'window')
    G.role(1, ch.indexOf(days[0]), 'active')
    t.step('old', `What did the folder look like on day 1? Read its row. Every page it names is still there, because no page was ever written over.`, { pages })
    G.clear()
    t.step('done', `${pages} pages. Full copies would have been ${4 * (days.length + 1)}. If a folder had a million chapters, even the row would be long. So the row itself is made of small lists that are shared in the same way: that is the tree in this lesson.`, { pages, copies: 4 * (days.length + 1) })
  },
})

/* ── Treap: sorted arrivals ── */

export const adsSortedChain = scene({
  id: 'ads-sorted-chain',
  title: 'What if they arrive in order?',
  blurb: 'Scores go into a search tree: smaller ones to the left, larger ones to the right. First as they arrive, and then in an order that is drawn by lot.',
  legend: { active: 'new', window: 'the way down to it' },
  inputs: [{ name: 'scores', label: 'Scores as they arrive', type: 'string', default: '10 20 30 40 50' }],
  pseudo: `
put the scores in as they arrive             // @first
how long is the longest way down?            // @chain
draw a ticket for each score
put them in by ticket, the highest first     // @lot
how long is it now?                          // @done`,
  run: (t, { scores }) => {
    const a = numbers(scores, 'Scores', 3, 6, 0, 99)
    if (new Set(a).size !== a.length) throw new Error('Use different scores.')
    const tickets = [61, 23, 88, 47, 15, 72].slice(0, a.length)
    const T = t.tree('t', { binary: true, label: 'the search tree' })
    const Q = t.array('q', a, { label: 'the order in which they go in' })
    const build = (list: number[], step: string, why: (x: number) => string) => {
      let deepest = 0
      list.forEach((x, i) => {
        T.clear()
        Q.clear()
        Q.role(i, 'active')
        const n = T.node(x)
        let d = 1
        if (!T.root) T.setRoot(n)
        else {
          let u: string = T.root
          for (;;) {
            T.role(u, 'window')
            d++
            const side = x < Number(T.v(u)) ? 0 : 1
            const next = side ? T.right(u) : T.left(u)
            if (!next) {
              T.setChild(u, side, n)
              break
            }
            u = next
          }
        }
        T.role(n, 'active')
        deepest = Math.max(deepest, d)
        t.step(step, `${why(x)} ${d === 1 ? 'It becomes the root.' : `It goes down past ${count(d - 1, 'score')}.`}`, { levels: deepest })
      })
      T.clear()
      Q.clear()
      return deepest
    }
    const d1 = build(a, 'first', (x) => `${x} arrives.`)
    t.step('chain', d1 === a.length ? `${count(d1, 'level')} for ${a.length} scores: that is a chain, no better than a list. It happens whenever people arrive in order, and they often do.` : `${count(d1, 'level')} for ${a.length} scores. The shape depends on the order of arrival, and we cannot choose that.`, { levels: d1 })
    const order = a.map((x, i) => [x, tickets[i]]).sort((p, q) => q[1] - p[1])
    for (const id of [...T.nodes.keys()]) T.remove(id)
    order.forEach(([x], i) => Q.set(i, x))
    const ticket = new Map(order.map(([x, p]) => [x, p]))
    const d2 = build(order.map((p) => p[0]), 'lot', (x) => `Ticket ${ticket.get(x)} belongs to ${x}.`)
    t.step('done', `${count(d2, 'level')} now, with the same scores. A drawn order is hardly ever a chain. A treap gets this shape although the scores arrive in any order they like: it turns the tree until the highest ticket is on top.`, { levels: d2 })
  },
})

/* ── Heavy-light: how roads keep their name ── */

const VILLAGES: Record<string, string[]> = { A: ['B', 'C'], B: ['D', 'E'], C: ['F'], D: ['G', 'H'], E: [], F: [], G: ['I'], H: [], I: [] }

export const adsRoadNames = scene({
  id: 'ads-road-names',
  title: 'How roads keep their name',
  blurb: 'Roads run outwards from town A. At a fork, the road keeps its name towards the side with more villages. Every other branch gets a new name.',
  legend: { active: 'here a road goes on or begins', found: 'on this road', window: 'the route' },
  inputs: [
    { name: 'from', label: 'Drive from', type: 'string', default: 'I', hint: 'A to I' },
    { name: 'to', label: 'to', type: 'string', default: 'F', hint: 'A to I' },
  ],
  pseudo: `
count the villages behind each place            // @size
at a fork
  the larger side keeps the name of the road    // @keep
  each other side starts a new road             // @fresh
drive from one place to another                 // @drive
count the road names on the way                 // @done`,
  run: (t, inp) => {
    const names = Object.keys(VILLAGES)
    const from = choose(inp.from, names, 'Drive from')
    const to = choose(inp.to, names, 'Drive to')
    const T = t.tree('t', { label: 'roads leading out of A' })
    const id: Record<string, string> = {}
    for (const v of names) id[v] = T.node(v)
    T.setRoot(id.A)
    for (const v of names) for (const c of VILLAGES[v]) T.addChild(id[v], id[c])
    const size: Record<string, number> = {}
    const up: Record<string, string> = {}
    for (const v of [...names].reverse()) {
      size[v] = 1 + VILLAGES[v].reduce((s, c) => s + size[c], 0)
      for (const c of VILLAGES[v]) up[c] = v
      T.note(id[v], String(size[v]))
    }
    t.step('size', 'The number at a place says how many places lie from there outwards, with the place itself. Behind B there are 6, behind C only 2.', { roads: 0 })
    const road: Record<string, number> = {}
    let roads = 0
    const lay = (start: string) => {
      const k = ++roads
      const chain = [start]
      road[start] = k
      for (let v = start; VILLAGES[v].length; ) {
        v = [...VILLAGES[v]].sort((a, b) => size[b] - size[a])[0]
        road[v] = k
        chain.push(v)
      }
      for (const v of chain) T.note(id[v], `R${k}`)
      T.clear()
      for (const v of chain) T.role(id[v], 'found')
      T.role(id[start], 'active')
      for (let i = 1; i < chain.length; i++) T.edgeRole(id[chain[i - 1]], id[chain[i]], 'found')
      t.step(k === 1 ? 'keep' : 'fresh', k === 1 ? `Road R1 starts at A. At each fork it goes on to the larger side: ${chain.join(' → ')}.` : `${start} is on the smaller side of its fork, so a new road R${k} begins: ${chain.join(' → ')}.`, { roads })
      for (const v of chain) for (const c of VILLAGES[v]) if (!road[c]) lay(c)
    }
    lay('A')
    const line = (v: string): string[] => (up[v] ? [v, ...line(up[v])] : [v])
    const x = line(from)
    const y = line(to)
    const meet = x.find((v) => y.includes(v))!
    const route = [...x.slice(0, x.indexOf(meet) + 1), ...y.slice(0, y.indexOf(meet)).reverse()]
    T.clear()
    for (const v of route) T.role(id[v], 'window')
    T.role(id[from], 'active')
    t.step('drive', `The way from ${from} to ${to}: ${route.join(', ')}.`, { places: route.length })
    const used = [...new Set(route.map((v) => road[v]))]
    t.step('done', `${count(route.length, 'place')}, but only ${count(used.length, 'road')}: ${used.map((k) => `R${k}`).join(', ')}. Each new name means that you came from the smaller half. Going in towards A, that can happen only a few times: 17 at most, even with 200,000 places.`, { places: route.length, roads: used.length })
  },
})

/* ── Centroid: the fairest place for the depot ── */

const NET: [string, string][] = [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'E'], ['D', 'F'], ['F', 'G'], ['F', 'H'], ['C', 'I']]

export const adsFairSplit = scene({
  id: 'ads-fair-split',
  title: 'The fairest place for the depot',
  blurb: 'If the depot closes its town, the map falls into pieces. We look for the town where no piece is larger than half of the map. Always walk towards the largest piece.',
  legend: { active: 'the depot', compare: 'the largest piece', found: 'here every piece is small' },
  inputs: [{ name: 'start', label: 'Begin at', type: 'string', default: 'A', hint: 'A to I' }],
  pseudo: `
begin anywhere                                // @init
look at the pieces without this town
  one is larger than half: step into it       // @step
  none is: this is the place                  // @done`,
  run: (t, { start }) => {
    const at: Record<string, [number, number]> = { A: [2, 50], B: [22, 50], C: [42, 50], D: [62, 50], F: [82, 50], I: [42, 96], E: [62, 4], G: [98, 10], H: [98, 90] }
    const names = Object.keys(at).sort()
    let v = choose(start, names, 'Begin at')
    const G = t.graph('g', names.map((id) => ({ id, x: at[id][0], y: at[id][1] })), NET.map(([from, to]) => ({ from, to })), { label: 'nine towns' })
    const next = (u: string) => NET.filter((e) => e.includes(u)).map(([a, b]) => (a === u ? b : a))
    const piece = (first: string, without: string) => {
      const seen = [first]
      for (const u of seen) for (const w of next(u)) if (w !== without && !seen.includes(w)) seen.push(w)
      return seen
    }
    G.role(v, 'active')
    t.step('init', `Nine towns. A piece may have at most 4 of them, since 5 is more than half. Begin at ${v}.`, {})
    for (;;) {
      const parts = next(v).map((u) => piece(u, v)).sort((a, b) => b.length - a.length)
      const sizes = parts.map((p) => p.length).join(', ')
      G.clear()
      if (parts[0].length * 2 > names.length) {
        for (const u of parts[0]) G.role(u, 'compare')
        G.role(v, 'active')
        const to = parts[0][0]
        t.step('step', `Without ${v}, the pieces have ${sizes}. The largest is ${parts[0].join(', ')}: too large. The better place can only be in there, so step to ${to}.`, { largest: parts[0].length })
        v = to
        continue
      }
      G.role(v, 'found')
      t.step('done', `Without ${v}, the pieces have ${sizes}. None is larger than half. Such a town exists on every map like this one, and it is called a centroid.`, { largest: parts[0].length })
      return
    }
  },
})

export const scenes = [adsStairs, adsShelves, adsErrands, adsBackup, adsSortedChain, adsRoadNames, adsFairSplit]
