import { choose, count, scene } from '../scene'

/*
 * Spanning trees and union-find: an everyday scene for each lesson.
 */

type Road = [string, string, number]
const edges = (roads: Road[]) => roads.map(([from, to, w]) => ({ from, to, w }))
const spots = (at: Record<string, [number, number]>) => Object.keys(at).map((id) => ({ id, x: at[id][0], y: at[id][1] }))

/* ── Fast union-find: who is the head of this company? ── */

const STAFF = ['Ava', 'Ben', 'Cem', 'Dev', 'Eli', 'Fay']

export const dsuChainOfCommand = scene({
  id: 'dsu-chain-of-command',
  title: 'Who is the head of the company?',
  blurb: 'Everyone knows only their own boss. To find the head, phone from boss to boss. Then everyone who was phoned writes the name of the head down.',
  legend: { active: 'on the phone', compare: 'the boss they name', found: 'now knows the head directly', window: 'the head' },
  inputs: [{ name: 'who', label: 'Who asks', type: 'string', default: 'Fay', hint: STAFF.slice(1).join(', ') }],
  pseudo: `
each person knows only their boss             // @init
ask: who is the head?                         // @ask
  phone the boss, then the boss of the boss   // @call
  the head has no boss: found                 // @head
  everyone who was phoned notes the head      // @note
the next question takes one call              // @done`,
  run: (t, { who }) => {
    const me = STAFF.indexOf(choose(who, STAFF.slice(1), 'Who asks'))
    const boss = STAFF.map((_, i) => Math.max(0, i - 1))
    const B = t.grid('boss', [STAFF.map((_, i) => (i ? STAFF[boss[i]] : 'head'))], { label: 'who each person names as their boss', colLabels: STAFF, rowLabels: ['boss'] })
    B.role(0, 0, 'window')
    t.step('init', 'After many mergers the company is one long chain. Ava is the head, but Fay knows only Eli.', { calls: 0 })
    let calls = 0
    const ask = (x: number) => {
      const path: number[] = []
      B.clear()
      B.role(0, 0, 'window').role(0, x, 'active')
      t.step('ask', `${STAFF[x]} asks: who is our head?`, { calls })
      let v = x
      while (v !== 0) {
        path.push(v)
        calls++
        B.clear()
        B.role(0, 0, 'window').role(0, v, 'active')
        if (boss[v] !== 0) B.role(0, boss[v], 'compare')
        B.arrow([0, v], [0, boss[v]])
        t.step('call', `Call ${calls}: ${STAFF[v]} names ${STAFF[boss[v]]}.`, { calls })
        v = boss[v]
      }
      return path
    }
    const path = ask(me)
    B.clear()
    B.role(0, 0, 'active')
    t.step('head', `Ava has no boss, so Ava is the head. That took ${count(calls, 'call')}.`, { calls })
    const changed = path.filter((v) => boss[v] !== 0)
    for (const v of path) boss[v] = 0
    B.clear()
    B.role(0, 0, 'window')
    for (const v of path) {
      B.set(0, v, 'Ava')
      B.role(0, v, 'found')
    }
    t.step('note', changed.length ? `Do not waste those calls. Everyone on the way now writes "Ava": ${path.map((v) => STAFF[v]).reverse().join(', ')}.` : 'It was only one call, so there is nothing to shorten.', { calls })
    const first = calls
    calls = 0
    ask(me)
    B.clear()
    B.role(0, 0, 'window')
    t.step('done', `The same question took ${count(first, 'call')} before and takes 1 now. One long climb made the way short for everybody on it.`, { before: first, now: 1 })
  },
})

/* ── Prim: water pipes, one village at a time ── */

const PIPES: Road[] = [['Tank', 'Oak', 4], ['Tank', 'Elm', 2], ['Oak', 'Elm', 1], ['Oak', 'Fir', 5], ['Elm', 'Fir', 6], ['Elm', 'Ash', 7], ['Fir', 'Ash', 2]]

export const mstVillageWater = scene({
  id: 'mst-village-water',
  title: 'Water for one village after the other',
  blurb: 'Water comes from the tank. Each week one more village is joined, by the cheapest pipe that starts where there is water and ends where there is none.',
  legend: { active: 'the pipe laid now', compare: 'pipes to choose from', found: 'has water' },
  inputs: [{ name: 'start', label: 'Where the tank stands', type: 'string', default: 'Tank', hint: 'Tank, Oak, Elm, Fir, Ash' }],
  pseudo: `
only the start has water                         // @init
while a village is dry
  look at the pipes from wet places to dry ones  // @look
  lay the cheapest of them                       // @lay
everyone has water                               // @done`,
  run: (t, { start }) => {
    const at: Record<string, [number, number]> = { Tank: [6, 50], Oak: [40, 8], Elm: [40, 92], Fir: [92, 14], Ash: [92, 90] }
    const names = Object.keys(at)
    const s = choose(start, names, 'Where the tank stands')
    const G = t.graph('g', spots(at), edges(PIPES), { label: 'possible pipes and their price' })
    const wet = new Set([s])
    const laid: Road[] = []
    let cost = 0
    const paint = () => {
      G.clear()
      for (const v of wet) G.role(v, 'found')
      for (const [a, b] of laid) G.edgeRole(a, b, 'found')
    }
    paint()
    t.step('init', `Only ${s} has water. The other four are dry.`, { cost })
    while (wet.size < names.length) {
      const out = PIPES.filter(([a, b]) => wet.has(a) !== wet.has(b)).sort((x, y) => x[2] - y[2])
      paint()
      for (const [a, b] of out) G.edgeRole(a, b, 'compare')
      t.step('look', `Pipes from wet to dry cost ${out.map((p) => p[2]).join(', ')}. Every way to a dry village starts with one of them.`, { cost })
      const [a, b, w] = out[0]
      const dry = wet.has(a) ? b : a
      cost += w
      paint()
      G.edgeRole(a, b, 'active').role(dry, 'active')
      t.step('lay', `Lay the one for ${w}, to ${dry}. All in all ${cost} so far.`, { cost })
      wet.add(dry)
      laid.push(out[0])
    }
    paint()
    t.step('done', `Everyone has water, for ${cost}, and it was flowing after every single week. ${laid.length} pipes for ${names.length} places, and no loop.`, { cost })
  },
})

/* ── Cut and cycle rule: two banks of a river ── */

const BANKS: Road[] = [['Ash', 'Elm', 2], ['Elm', 'Oak', 3], ['Bay', 'Dam', 2], ['Dam', 'Fen', 4]]
const BRIDGES: Road[] = [['Ash', 'Bay', 9], ['Elm', 'Dam', 5], ['Oak', 'Fen', 6]]

export const mstCutRiver = scene({
  id: 'mst-cut-river',
  title: 'Which bridge should be built?',
  blurb: 'A river splits six towns. A plan that uses a dear bridge can always be made cheaper: add the cheapest bridge, and drop the dear one from the loop.',
  legend: { active: 'the bridge added', window: 'the loop', removed: 'dropped', found: 'in the plan' },
  inputs: [{ name: 'bridge', label: 'Bridge in the plan (price)', type: 'string', default: '9', hint: '9, 5 or 6' }],
  pseudo: `
somebody shows a plan with one bridge      // @plan
add the cheapest bridge as well            // @add
now there is a loop, over both bridges     // @loop
drop the dearer bridge                     // @drop
it was the cheapest one: nothing to win    // @best
all are still joined, for less money       // @done`,
  run: (t, { bridge }) => {
    const plan = BRIDGES.find((b) => String(b[2]) === String(bridge).trim())
    if (!plan) throw new Error('Choose the bridge that costs 9, 5 or 6.')
    const G = t.graph('g', spots({ Ash: [8, 14], Elm: [50, 14], Oak: [92, 14], Bay: [8, 88], Dam: [50, 88], Fen: [92, 88] }), edges([...BANKS, ...BRIDGES]), { label: 'roads along the banks, and three possible bridges' })
    const paint = (list: Road[]) => {
      G.clear()
      for (const [a, b] of list) G.edgeRole(a, b, 'found')
    }
    const sum = (list: Road[]) => list.reduce((s, r) => s + r[2], 0)
    const mine = [...BANKS, plan]
    paint(mine)
    t.step('plan', `The plan: the four roads along the banks, and the bridge for ${plan[2]}. Total ${sum(mine)}. Can it be done for less?`, { total: sum(mine) })
    const best = [...BRIDGES].sort((a, b) => a[2] - b[2])[0]
    if (best === plan) {
      t.step('best', 'This is the cheapest of the three bridges. Whatever else is planned, one bridge is needed, and no other costs less.', { total: sum(mine) })
      return
    }
    paint(mine)
    G.edgeRole(best[0], best[1], 'active')
    t.step('add', `Add the cheapest bridge, ${best[0]}–${best[1]} for ${best[2]}. For the moment there are two bridges.`, { total: sum(mine) + best[2] })
    // The loop: both bridges and the bank roads between them.
    const order = [['Ash', 'Elm', 'Oak'], ['Bay', 'Dam', 'Fen']]
    const [i, j] = [order[0].indexOf(plan[0]), order[0].indexOf(best[0])].sort((a, b) => a - b)
    const loop: [string, string][] = [[plan[0], plan[1]], [best[0], best[1]]]
    for (const side of order) for (let k = i; k < j; k++) loop.push([side[k], side[k + 1]])
    paint(mine)
    for (const [a, b] of loop) G.edgeRole(a, b, 'window')
    t.step('loop', 'Over one bridge and back over the other: that is a loop. On a loop, one road can always go, and nobody is cut off.', { total: sum(mine) + best[2] })
    paint(mine)
    G.edgeRole(best[0], best[1], 'found').edgeRole(plan[0], plan[1], 'removed')
    t.step('drop', `Drop the dear bridge for ${plan[2]}.`, { total: sum(BANKS) + best[2] })
    paint([...BANKS, best])
    t.step('done', `Now it costs ${sum(BANKS) + best[2]} instead of ${sum(mine)}. This works on every plan without the cheapest bridge. So the cheapest road across a cut belongs in the best plan.`, { total: sum(BANKS) + best[2] })
  },
})

/* ── Connectivity: when does the water get through? ── */

export const dsuPercolate = scene({
  id: 'dsu-percolate',
  title: 'When does the water get through?',
  blurb: 'Stones are taken out of a wall one by one. Holes that share a side are one hole. When does the first hole reach from the top to the bottom?',
  legend: { active: 'the stone taken out now', found: 'joined to the top: wet', window: 'open, but dry', dim: 'stone' },
  inputs: [{ name: 'order', label: 'Stones 1 to 16, in the order they go', type: 'string', default: '6 1 11 16 3 9 8 14 2 10' }],
  pseudo: `
a wall of 16 stones                                 // @init
take one stone out: a new hole of its own
  join it with every open neighbour                 // @open
  top and bottom are in the same hole: stop         // @through
no stone is left on the list, and it is still dry   // @dry`,
  run: (t, { order }) => {
    const n = 4
    const list = String(order).trim().split(/[\s,]+/).map(Number)
    if (!list.length || list.some((x) => !Number.isInteger(x) || x < 1 || x > n * n) || new Set(list).size !== list.length) throw new Error('Use different numbers from 1 to 16.')
    const W = t.grid('wall', Array.from({ length: n }, (_, r) => Array.from({ length: n }, (_, c) => r * n + c + 1)), { label: 'the wall, water above it' })
    const TOP = n * n
    const BOT = TOP + 1
    const up = Array.from({ length: BOT + 1 }, (_, i) => i)
    const find = (x: number): number => (up[x] === x ? x : (up[x] = find(up[x])))
    const open = new Set<number>()
    const paint = (now?: number) => {
      W.clear()
      for (let i = 0; i < n * n; i++) W.role(Math.floor(i / n), i % n, !open.has(i) ? 'dim' : find(i) === find(TOP) ? 'found' : 'window')
      if (now !== undefined) W.role(Math.floor(now / n), now % n, 'active')
    }
    paint()
    t.step('init', 'Water stands on the wall. Searching for a way after each stone would mean looking at the whole wall every time.', { open: 0 })
    let holes = 0
    for (const s of list) {
      const i = s - 1
      const r = Math.floor(i / n)
      const c = i % n
      open.add(i)
      holes++
      W.set(r, c, '')
      const next = [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]].filter(([a, b]) => a >= 0 && b >= 0 && a < n && b < n && open.has(a * n + b))
      const joined = new Set(next.map(([a, b]) => find(a * n + b))).size
      for (const [a, b] of next) up[find(a * n + b)] = find(i)
      if (r === 0) up[find(i)] = find(TOP)
      if (r === n - 1) up[find(i)] = find(BOT)
      holes -= joined
      paint(i)
      if (find(TOP) === find(BOT)) {
        t.step('open', `Stone ${s} goes. It joins ${count(joined, 'hole')} beside it into one.`, { open: open.size, holes })
        paint()
        t.step('through', `The top and the bottom are in the same hole. After ${count(open.size, 'stone')} the water gets through. We never searched for the way: we only kept joining.`, { open: open.size, holes })
        return
      }
      t.step('open', joined ? `Stone ${s} goes, and it touches ${count(joined, 'hole')}. Now they are one. ${find(i) === find(TOP) ? 'It is wet.' : 'Still dry.'}` : `Stone ${s} goes. No open neighbour, so it is a hole of its own.${r === 0 ? ' It is at the top, so it is wet.' : ''}`, { open: open.size, holes })
    }
    paint()
    t.step('dry', 'The list is finished, and no hole reaches from the top to the bottom.', { open: open.size, holes })
  },
})

export const scenes = [dsuChainOfCommand, mstVillageWater, mstCutRiver, dsuPercolate]
