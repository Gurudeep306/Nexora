import { choose, count, scene } from '../scene'

/*
 * Advanced graphs: an everyday scene for each lesson, shown before its algorithm.
 */

const spots = (at: Record<string, [number, number]>) => Object.keys(at).map((id) => ({ id, x: at[id][0], y: at[id][1] }))
const lines = (es: [string, string][]) => es.map(([from, to]) => ({ from, to }))

/* ── Strongly connected components: can I drive there and back? ── */

const STREETS: [string, string][] = [['A', 'B'], ['B', 'C'], ['C', 'A'], ['C', 'D'], ['D', 'E'], ['E', 'F'], ['F', 'D']]
const CORNERS: Record<string, [number, number]> = { A: [6, 12], B: [6, 88], C: [36, 50], D: [64, 50], E: [94, 88], F: [94, 12] }

export const agOneWayTown = scene({
  id: 'ag-one-way-town',
  title: 'There and back in a town of one-way streets',
  blurb: 'Two lists for one corner: where can I drive to, and from where can I be reached? The corners on both lists form its area.',
  legend: { active: 'your corner', compare: 'on the first list', found: 'on both lists' },
  inputs: [{ name: 'from', label: 'Your corner', type: 'string', default: 'D', hint: 'A to F' }],
  pseudo: `
stand at a corner                              // @init
follow the arrows: where can I get to?         // @go
follow the arrows backwards: who can reach me? // @back
corners on both lists: there and back works    // @both`,
  run: (t, { from }) => {
    const names = Object.keys(CORNERS)
    const s = choose(from, names, 'Your corner')
    const G = t.graph('g', spots(CORNERS), lines(STREETS), { label: 'one-way streets', directed: true })
    const L = t.grid('lists', [names.map(() => ''), names.map(() => '')], { label: 'two lists', rowLabels: ['go to', 'back'], colLabels: names })
    G.role(s, 'active')
    t.step('init', `You are at ${s}. Which corners can you visit and still get home?`, {})
    const walk = (row: number, back: boolean) => {
      const seen = [s]
      L.set(row, names.indexOf(s), '✓')
      for (let i = 0; i < seen.length; i++)
        for (const [a, b] of STREETS) {
          const [u, v] = back ? [b, a] : [a, b]
          if (u !== seen[i] || seen.includes(v)) continue
          seen.push(v)
          L.set(row, names.indexOf(v), '✓')
          G.clear()
          L.clear()
          G.role(v, 'active').edgeRole(a, b, 'active')
          L.role(row, names.indexOf(v), 'active')
          t.step(back ? 'back' : 'go', back ? `The street ${a} → ${b}: from ${v} one can drive to ${u}, and from there to ${s}.` : `The street ${a} → ${b}: so ${v} can be reached.`, {})
        }
      return seen
    }
    const go = walk(0, false)
    const home = walk(1, true)
    const both = names.filter((v) => go.includes(v) && home.includes(v))
    G.clear()
    L.clear()
    for (const v of both) {
      G.role(v, 'found')
      L.role(0, names.indexOf(v), 'found').role(1, names.indexOf(v), 'found')
    }
    t.step('both', `On both lists: ${both.join(', ')}. This is the area of ${s}, a strongly connected component. It took two searches. The lesson does it for all areas together, with two.`, { area: both.length })
  },
})

/* ── Uses of components: the fewest people to tell ── */

const TELLS: [string, string][] = [['Ava', 'Ben'], ['Ben', 'Cem'], ['Cem', 'Ava'], ['Cem', 'Dev'], ['Dev', 'Eli'], ['Eli', 'Dev'], ['Fay', 'Gia'], ['Gia', 'Fay'], ['Gia', 'Eli']]

export const agGossipMin = scene({
  id: 'ag-gossip-min',
  title: 'How few people do you have to tell?',
  blurb: 'An arrow says who passes news on to whom. In a group where news goes round, it does not matter whom you tell. And a group that hears it from outside needs no call at all.',
  legend: { found: 'this group', active: 'an arrow coming in', window: 'you phone this group' },
  pseudo: `
find the groups in which news goes round     // @init
for each group
  an arrow comes in from outside: no call    // @in
  no arrow comes in: phone one of them       // @call
the calls are the answer                     // @done`,
  run: (t) => {
    const at: Record<string, [number, number]> = { Ava: [6, 10], Ben: [6, 90], Cem: [28, 50], Dev: [50, 10], Eli: [52, 90], Fay: [94, 10], Gia: [84, 90] }
    const names = Object.keys(at)
    const G = t.graph('g', spots(at), lines(TELLS), { label: 'who tells whom', directed: true })
    const reach = (s: string) => {
      const seen = new Set([s])
      for (const u of seen) for (const [a, b] of TELLS) if (a === u) seen.add(b)
      return seen
    }
    const far = Object.fromEntries(names.map((v) => [v, reach(v)]))
    const groups: string[][] = []
    for (const v of names) if (!groups.some((g) => g.includes(v))) groups.push(names.filter((u) => far[v].has(u) && far[u].has(v)))
    const L = t.array('groups', groups.map((g) => g.join(' ')), { label: 'the groups' })
    t.step('init', `Seven people, but only ${groups.length} groups. Tell one person of a group, and the whole group knows it.`, { calls: 0 })
    let calls = 0
    groups.forEach((g, i) => {
      G.clear()
      L.clear()
      for (const v of g) G.role(v, 'found')
      const into = TELLS.find(([a, b]) => !g.includes(a) && g.includes(b))
      if (into) {
        G.edgeRole(into[0], into[1], 'active')
        L.role(i, 'found')
        t.step('in', `${g.join(', ')}: ${into[0]} tells ${into[1]}. So the news comes in from outside, and you need not call here.`, { calls })
      } else {
        calls++
        L.role(i, 'window')
        t.step('call', `${g.join(', ')}: no arrow comes in from outside. Nobody else will ever tell them, so you have to phone one of them.`, { calls })
      }
    })
    G.clear()
    L.clear()
    t.step('done', `${count(calls, 'call')}, for example to Ava and Fay. Seen as groups, the map is small and has no loops, and the answer is a count of the groups nobody points to.`, { calls })
  },
})

/* ── Euler paths: the house in one line ── */

const HOUSE: [string, string][] = [['L', 'A'], ['A', 'T'], ['T', 'B'], ['A', 'B'], ['A', 'R'], ['R', 'B'], ['B', 'L'], ['L', 'R']]
const HOUSE_AT: Record<string, [number, number]> = { T: [50, 0], A: [14, 38], B: [86, 38], L: [14, 100], R: [86, 100] }

export const agPostman = scene({
  id: 'ag-postman',
  title: 'The house in one line',
  blurb: 'Draw the house without lifting the pencil, and without drawing a line twice. Before you start, count the lines at each corner.',
  legend: { active: 'the pencil', found: 'drawn', window: 'an odd number of lines' },
  inputs: [{ name: 'start', label: 'Start at', type: 'string', default: 'L', hint: 'L, R, A, B or T' }],
  pseudo: `
count the lines at each corner                 // @count
put the pencil down at the start               // @start
draw a line that is not there yet              // @draw
every line is drawn: it worked                 // @done
no line is left here, but others are missing   // @stuck`,
  run: (t, { start }) => {
    const names = Object.keys(HOUSE_AT)
    const s = choose(start, names, 'Start at')
    const G = t.graph('g', spots(HOUSE_AT), lines(HOUSE), { label: 'the house' })
    const deg = Object.fromEntries(names.map((v) => [v, HOUSE.filter((e) => e.includes(v)).length]))
    const odd = names.filter((v) => deg[v] % 2)
    for (const v of names) G.note(v, String(deg[v]))
    for (const v of odd) G.role(v, 'window')
    t.step('count', `T has 2 lines, A and B have 4, L and R have 3. Each time you pass through a corner, you use two of its lines: one in, one out. So ${odd.join(' and ')}, with an odd number, can only be the start or the end.`, { drawn: 0 })
    // The longest walk from here, found by trying (8 lines only).
    let best: string[] = []
    const used = new Set<number>()
    const go = (path: string[]) => {
      if (path.length > best.length) best = [...path]
      if (best.length === HOUSE.length + 1) return
      HOUSE.forEach((e, i) => {
        const u = path[path.length - 1]
        if (used.has(i) || !e.includes(u) || best.length === HOUSE.length + 1) return
        used.add(i)
        go([...path, e[0] === u ? e[1] : e[0]])
        used.delete(i)
      })
    }
    go([s])
    G.clear()
    G.role(s, 'active')
    t.step('start', deg[s] % 2 ? `Start at ${s}, a corner with 3 lines.` : `Start at ${s}, a corner with ${deg[s]} lines. Will that work?`, { drawn: 0 })
    for (let i = 1; i < best.length; i++) {
      G.clear()
      for (let k = 1; k < i; k++) G.edgeRole(best[k - 1], best[k], 'found')
      G.edgeRole(best[i - 1], best[i], 'active').role(best[i], 'active')
      t.step('draw', `Line ${i}: from ${best[i - 1]} to ${best[i]}.`, { drawn: i })
    }
    const n = best.length - 1
    G.clear()
    for (let k = 1; k <= n; k++) G.edgeRole(best[k - 1], best[k], 'found')
    G.role(best[n], 'active')
    if (n === HOUSE.length) t.step('done', `All 8 lines, and the pencil ends at ${best[n]}, the other corner with 3 lines. Nobody had to try routes: counting told us where to start.`, { drawn: n })
    else t.step('stuck', `This is the best that is possible from ${s}: ${n} of 8 lines, and then the pencil is stuck at ${best[n]}. With a start at ${s}, both L and R would have to be the end.`, { drawn: n })
  },
})

/* ── Matching: four children and three bikes ── */

const LIKES: Record<string, string[]> = { Ana: ['Red', 'Blue'], Ben: ['Red'], Cem: ['Blue', 'Lime'], Dia: ['Blue'] }

export const agRides = scene({
  id: 'ag-rides',
  title: 'Could you take another bike?',
  blurb: 'Each child can ride only some of the bikes. When a bike is taken, do not give up: ask the child who has it whether another one would do.',
  legend: { active: 'who is asking', compare: 'the bike in question', found: 'given' },
  pseudo: `
one child after the other wants a bike           // @init
  a bike this child can ride is free: take it    // @free
  it is taken: ask its rider to change           // @ask
  nobody can change: this child gets none        // @none
no more swaps are possible: this is the most     // @done`,
  run: (t) => {
    const kids = Object.keys(LIKES)
    const bikes = ['Red', 'Blue', 'Lime']
    const G = t.graph('g', [...kids.map((id, i) => ({ id, x: 10, y: 4 + i * 30 })), ...bikes.map((id, i) => ({ id, x: 90, y: 16 + i * 32 }))], kids.flatMap((k) => LIKES[k].map((b) => ({ from: k, to: b }))), { label: 'who can ride which bike' })
    const has: Record<string, string> = {}
    const paint = (kid?: string, bike?: string) => {
      G.clear()
      for (const b in has) G.role(has[b], 'found').role(b, 'found').edgeRole(has[b], b, 'found')
      if (bike) G.role(bike, 'compare')
      if (kid) G.role(kid, 'active')
      if (kid && bike) G.edgeRole(kid, bike, 'active')
    }
    t.step('init', 'Four children, three bikes. A line means: this child can ride this bike.', { riding: 0 })
    const riding = () => Object.keys(has).length
    const want = (kid: string, seen: Set<string>): boolean => {
      for (const b of LIKES[kid]) {
        if (seen.has(b)) continue
        seen.add(b)
        const rider = has[b]
        paint(kid, b)
        if (!rider) {
          has[b] = kid
          paint(kid, b)
          t.step('free', `${b} is free, so ${kid} takes it.`, { riding: riding() })
          return true
        }
        t.step('ask', `${kid} wants ${b}, but ${rider} has it. "${rider}, could you ride another one?"`, { riding: riding() })
        if (want(rider, seen)) {
          has[b] = kid
          paint(kid, b)
          t.step('free', `${rider} has changed, so ${b} is free, and ${kid} takes it. One more child is riding.`, { riding: riding() })
          return true
        }
      }
      return false
    }
    for (const k of kids)
      if (!want(k, new Set())) {
        paint(k)
        t.step('none', `Every child who was asked could only change to a bike that was asked about already. So ${k} gets none, and the others keep theirs.`, { riding: riding() })
      }
    paint()
    t.step('done', `${riding()} children are riding. Without asking, Ben would have stood there with nothing, although a swap was possible.`, { riding: riding() })
  },
})

/* ── Max flow: a route that has to be taken back ── */

export const agWaterPipes = scene({
  id: 'ag-water-pipes',
  title: 'The route that has to be taken back',
  blurb: 'Each pipe can carry 5. A number like 5/5 means: five flow, and five is the limit. The first route is a bad choice. Watch how it is repaired.',
  legend: { active: 'the new route', removed: 'taken back', found: 'full', window: 'empty' },
  pseudo: `
all pipes are empty                              // @init
send water along a route that has room           // @first
no route with room is left: is that the most?    // @stuck
a pipe with flow can also be used backwards:
  that takes its water back                      // @back
nothing more is possible                         // @done`,
  run: (t) => {
    const pipes: [string, string][] = [['Lake', 'Oak'], ['Lake', 'Elm'], ['Oak', 'Elm'], ['Oak', 'City'], ['Elm', 'City']]
    const G = t.graph('g', spots({ Lake: [4, 50], Oak: [50, 6], Elm: [50, 94], City: [96, 50] }), pipes.map(([from, to]) => ({ from, to, w: '0/5' })), { label: 'water in the pipes / limit', directed: true })
    const flow: Record<string, number> = {}
    const send = (a: string, b: string, x: number) => {
      flow[a + b] = (flow[a + b] ?? 0) + x
      G.setWeight(a, b, `${flow[a + b]}/5`)
    }
    t.step('init', 'Water goes from Lake to City. How much can arrive?', { arrives: 0 })
    for (const [a, b] of [['Lake', 'Oak'], ['Oak', 'Elm'], ['Elm', 'City']]) {
      send(a, b, 5)
      G.edgeRole(a, b, 'active')
    }
    t.step('first', 'Somebody sends 5 by Oak and Elm. That is allowed, and 5 arrive.', { arrives: 5 })
    G.clear()
    for (const [a, b] of [['Lake', 'Oak'], ['Oak', 'Elm'], ['Elm', 'City']]) G.edgeRole(a, b, 'found')
    G.edgeRole('Lake', 'Elm', 'window').edgeRole('Oak', 'City', 'window')
    t.step('stuck', 'Two pipes are still empty, but no route is left: from Elm the way to City is full. Is 5 really the most?', { arrives: 5 })
    G.clear()
    G.edgeRole('Lake', 'Elm', 'active')
    send('Lake', 'Elm', 5)
    t.step('back', 'Send 5 from Lake to Elm. At Elm there are now 10, and only 5 can leave. So Elm says to Oak: keep your 5.', { arrives: 5 })
    G.clear()
    send('Oak', 'Elm', -5)
    send('Oak', 'City', 5)
    G.edgeRole('Oak', 'Elm', 'removed').edgeRole('Oak', 'City', 'active')
    t.step('back', 'The pipe from Oak to Elm is emptied again. Oak sends its 5 straight to City. Using a pipe backwards just means changing your mind.', { arrives: 10 })
    G.clear()
    for (const [a, b] of pipes) if (flow[a + b]) G.edgeRole(a, b, 'found')
    t.step('done', '10 arrive. Both pipes out of Lake are full, so more is impossible.', { arrives: 10 })
  },
})

/* ── Min cut: where to block the roads ── */

export const agBlockade = scene({
  id: 'ag-blockade',
  title: 'The narrowest place between lake and city',
  blurb: 'Put Oak and Elm on the side of the lake or on the side of the city. All water has to cross the line between the sides. Which line is the narrowest?',
  legend: { window: 'on the side of the lake', removed: 'crosses the line', found: 'the narrowest line' },
  pseudo: `
two places, two sides: four lines are possible   // @init
for each line
  add the limits of the pipes that cross it       // @line
the smallest sum is a limit for all water         // @min
and exactly that much can flow                    // @flow`,
  run: (t) => {
    const pipes: [string, string, number][] = [['Lake', 'Oak', 6], ['Lake', 'Elm', 2], ['Oak', 'Elm', 3], ['Oak', 'City', 2], ['Elm', 'City', 6]]
    const G = t.graph('g', spots({ Lake: [4, 50], Oak: [50, 6], Elm: [50, 94], City: [96, 50] }), pipes.map(([from, to, w]) => ({ from, to, w })), { label: 'the limit of each pipe', directed: true })
    const cuts = [['Lake'], ['Lake', 'Oak'], ['Lake', 'Elm'], ['Lake', 'Oak', 'Elm']]
    const T = t.array('sums', cuts.map(() => '–'), { label: 'the sum for each line' })
    t.step('init', 'Lake is on one side and City on the other. Oak and Elm may stand on either side.', {})
    const draw = (side: string[]) => {
      G.clear()
      for (const v of side) G.role(v, 'window')
      const over = pipes.filter(([a, b]) => side.includes(a) && !side.includes(b))
      for (const [a, b] of over) G.edgeRole(a, b, 'removed')
      return over
    }
    const sums = cuts.map((side, i) => {
      const over = draw(side)
      const sum = over.reduce((s, p) => s + p[2], 0)
      T.clear()
      T.set(i, sum)
      T.role(i, 'active')
      t.step('line', `With ${side.join(' and ')} on the lake's side: ${over.map(([a, b, w]) => `${a}–${b} ${w}`).join(', ')}. Together ${sum}.`, {})
      return sum
    })
    const k = sums.indexOf(Math.min(...sums))
    draw(cuts[k])
    T.clear()
    T.role(k, 'found')
    t.step('min', `The smallest sum is ${sums[k]}. All water crosses this line, so no more than ${sums[k]} can ever arrive.`, { limit: sums[k] })
    t.step('flow', `And ${sums[k]} do arrive: 2 by Oak, 3 by Oak and Elm, 2 by Elm. To get more water, widen a pipe on this line. Any other pipe would be money for nothing.`, { limit: sums[k] })
  },
})

export const scenes = [agOneWayTown, agGossipMin, agPostman, agRides, agWaterPipes, agBlockade]
