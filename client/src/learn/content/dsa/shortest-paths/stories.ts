import { choose, count, scene } from '../scene'

/*
 * Shortest paths: an everyday scene for each lesson, shown before its algorithm.
 */

type Road = [string, string, number]
const edges = (roads: Road[]) => roads.map(([from, to, w]) => ({ from, to, w }))
const spots = (at: Record<string, [number, number]>) => Object.keys(at).map((id) => ({ id, x: at[id][0], y: at[id][1] }))

/* ── 0-1 BFS: a trip with toll gates ── */

const TOLLS: Road[] = [['Home', 'Mill', 1], ['Home', 'Fort', 0], ['Fort', 'Pond', 1], ['Fort', 'Lake', 0], ['Lake', 'Mill', 0], ['Mill', 'Gate', 1], ['Pond', 'Gate', 0]]

export const spTollGates = scene({
  id: 'sp-toll-gates',
  title: 'A trip with toll gates',
  blurb: 'A road is free (0) or has a gate that takes one coin (1). A place you reach for free may go to the front of the line. A place behind a gate goes to the back.',
  legend: { active: 'taken from the front', compare: 'the place it leads to', found: 'coins are final' },
  pseudo: `
Home stands in the line with 0 coins            // @init
take the place at the front                     // @take
  it has been settled already: throw it away    // @skip
  a free road: that place joins the front       // @front
  a gate: that place joins the back             // @back
  no saving: leave it                           // @no
the line is empty: all coins are known          // @done`,
  run: (t) => {
    const G = t.graph('g', spots({ Home: [6, 50], Mill: [50, 8], Fort: [28, 92], Lake: [50, 52], Pond: [74, 92], Gate: [96, 40] }), edges(TOLLS), { label: '0 = free, 1 = one coin', directed: true })
    const L = t.array('line', ['Home 0'], { label: 'the line, front on the left' })
    const coins: Record<string, number> = { Home: 0 }
    const settled = new Set<string>()
    const line: [string, number][] = [['Home', 0]]
    G.note('Home', '0')
    t.step('init', 'You are at Home and have paid nothing. Which place costs how many coins?', { line: 1 })
    const paint = (u?: string) => {
      G.clear()
      L.clear()
      for (const s of settled) G.role(s, 'found')
      if (u) G.role(u, 'active')
    }
    while (line.length) {
      const [u, d] = line.shift()!
      L.remove(0)
      if (settled.has(u)) {
        paint()
        t.step('skip', `${u} comes up again with ${count(d, 'coin')}. It was settled with ${coins[u]}, so this old note is thrown away.`, { line: line.length })
        continue
      }
      settled.add(u)
      paint(u)
      t.step('take', `${u} stands at the front with ${count(d, 'coin')}. Nobody in the line has fewer, so that is final.`, { line: line.length })
      for (const [a, v, w] of TOLLS) {
        if (a !== u) continue
        paint(u)
        G.role(v, 'compare').edgeRole(u, v, 'active')
        const now = d + w
        if (coins[v] !== undefined && coins[v] <= now) {
          t.step('no', `${v} is known with ${count(coins[v], 'coin')} already. By ${u} it would cost ${now}.`, { line: line.length })
          continue
        }
        const old = coins[v]
        coins[v] = now
        G.note(v, String(now))
        if (w) {
          line.push([v, now])
          L.push(`${v} ${now}`)
          L.role(line.length - 1, 'compare')
        } else {
          line.unshift([v, now])
          L.insert(0, `${v} ${now}`)
          L.role(0, 'compare')
        }
        t.step(w ? 'back' : 'front', w ? `A gate on the road to ${v}: ${d} + 1 = ${now}. Nobody in the line has more, so ${v} goes to the back.` : `The road to ${v} is free: still ${count(now, 'coin')}${old === undefined ? '' : `, better than ${old}`}. Nobody in the line has fewer, so ${v} goes to the front.`, { line: line.length })
      }
    }
    paint()
    t.step('done', `Gate costs ${count(coins.Gate, 'coin')}. The line held only two different numbers at any time, so it was always in order, and nobody had to sort it.`, { line: 0 })
  },
})

/* ── Bellman-Ford: routers that tell their neighbours ── */

const WIRES: Road[] = [['Net', 'A', 1], ['A', 'B', 1], ['B', 'C', 1], ['C', 'D', 1], ['Net', 'D', 9]]
const ROUTERS = ['A', 'B', 'C', 'D']

export const spRouters = scene({
  id: 'sp-routers',
  title: 'Routers that only talk to their neighbours',
  blurb: 'No router sees the whole network. Each round, every router hears from its neighbours how far they are from the internet, and adds the wire between them.',
  legend: { active: 'found a better way', compare: 'the neighbour who said so' },
  pseudo: `
nobody knows a way yet                       // @init
in every round, every router
  hears its neighbours' numbers of last round
  number + wire is better: write it down     // @better
  the round is over                          // @round
a round in which nothing changes: stop       // @done`,
  run: (t) => {
    const G = t.graph('g', spots({ Net: [6, 50], A: [30, 8], B: [56, 8], C: [82, 8], D: [94, 86] }), edges(WIRES), { label: 'the wires and their delay' })
    const T = t.grid('table', [ROUTERS.map(() => '–')], { label: 'what each router believes', colLabels: ROUTERS, rowLabels: ['now'] })
    let d: Record<string, number> = { Net: 0 }
    G.note('Net', '0')
    t.step('init', 'Only Net itself knows its number: 0. The others have heard nothing yet.', { round: 0 })
    for (let round = 1; ; round++) {
      const before = { ...d }
      const next = { ...d }
      const news: string[] = []
      for (const v of ROUTERS) {
        let from = ''
        for (const [a, b, w] of WIRES) {
          const u = a === v ? b : b === v ? a : null
          if (!u || before[u] === undefined) continue
          if (next[v] === undefined || before[u] + w < next[v]) {
            next[v] = before[u] + w
            from = u
          }
        }
        if (!from) continue
        news.push(v)
        G.clear()
        T.clear()
        G.role(v, 'active').role(from, 'compare').edgeRole(from, v, 'active')
        G.note(v, String(next[v]))
        T.set(0, ROUTERS.indexOf(v), next[v])
        T.role(0, ROUTERS.indexOf(v), 'active')
        t.step('better', `Round ${round}: ${from} said ${before[from]} in the last round. With the wire, ${v} gets ${next[v]}${before[v] === undefined ? '' : ` instead of ${before[v]}`}.`, { round })
      }
      d = next
      G.clear()
      T.clear()
      if (!news.length) {
        t.step('done', `Round ${round}: nobody has news, so nothing can change any more. The good way to D has 4 wires, and it took 4 rounds to become known.`, { round })
        break
      }
      t.step('round', `Round ${round} is over. Every best way with at most ${count(round, 'wire')} is known now.`, { round })
    }
  },
})

/* ── Floyd-Warshall: a courier opens its hubs one by one ── */

const TOWNS = ['Hill', 'Lake', 'Port', 'Town']
const LORRY: Road[] = [['Hill', 'Lake', 3], ['Hill', 'Port', 9], ['Lake', 'Port', 2], ['Lake', 'Town', 8], ['Port', 'Town', 4]]

export const spCourierTable = scene({
  id: 'sp-courier-table',
  title: 'A courier opens its hubs one by one',
  blurb: 'At first a parcel may only use a direct road. Then one town after the other becomes a hub, where parcels may change lorries. After each opening, every pair asks: does it help us?',
  legend: { active: 'the pair that gains', compare: 'its two halves', window: 'the row and column of the hub' },
  pseudo: `
write down the direct roads                    // @init
for each town: open a hub there                // @open
  for each pair: is it shorter by the hub?
    yes: write the smaller number              // @better
  no pair gains                                // @none
all hubs are open: the table is final          // @done`,
  run: (t) => {
    const n = TOWNS.length
    const d = TOWNS.map((_, i) => TOWNS.map((_, j) => (i === j ? 0 : Infinity)))
    for (const [a, b, w] of LORRY) d[TOWNS.indexOf(a)][TOWNS.indexOf(b)] = d[TOWNS.indexOf(b)][TOWNS.indexOf(a)] = w
    const T = t.grid('table', d.map((r) => r.map((x) => (x === Infinity ? '–' : x))), { label: 'kilometres (– = no way yet)', rowLabels: TOWNS, colLabels: TOWNS })
    t.step('init', 'Only direct roads so far. Hill and Town have none between them.', { hubs: 0 })
    for (let k = 0; k < n; k++) {
      const cross = () => {
        T.clear()
        for (let i = 0; i < n; i++) T.role(k, i, 'window').role(i, k, 'window')
      }
      cross()
      t.step('open', `A hub opens in ${TOWNS[k]}. The marked row and column say how far everyone is from it. For each pair, add the two halves.`, { hubs: k + 1 })
      let gain = 0
      for (let i = 0; i < n; i++)
        for (let j = i + 1; j < n; j++) {
          const by = d[i][k] + d[k][j]
          if (by >= d[i][j]) continue
          const old = d[i][j]
          d[i][j] = d[j][i] = by
          T.set(i, j, by)
          T.set(j, i, by)
          cross()
          T.role(i, j, 'active').role(i, k, 'compare').role(k, j, 'compare')
          gain++
          t.step('better', `${TOWNS[i]} to ${TOWNS[j]} by ${TOWNS[k]}: ${d[i][k]} + ${d[k][j]} = ${by}. ${old === Infinity ? 'Before, there was no way at all.' : `Before, it was ${old}.`}`, { hubs: k + 1 })
        }
      if (!gain) {
        cross()
        t.step('none', `No pair gets shorter by ${TOWNS[k]}. The table stays as it is.`, { hubs: k + 1 })
      }
    }
    T.clear()
    t.step('done', 'Hill to Town is 9 km now, by Lake and Port. Nobody ever searched for that way. It was put together from two numbers that were in the table already.', { hubs: n })
  },
})

/* ── Shortest paths in a DAG: boats going down a river ── */

const BOATS: Road[] = [['Spring', 'Mill', 2], ['Spring', 'Bridge', 6], ['Mill', 'Bridge', 3], ['Mill', 'Town', 8], ['Bridge', 'Town', 2], ['Bridge', 'Sea', 9], ['Town', 'Sea', 3]]

export const spRiver = scene({
  id: 'sp-river',
  title: 'Boats that only go down the river',
  blurb: 'Every boat drifts downstream, and each has its fare. Walk along the river once, from the spring to the sea.',
  legend: { active: 'you stand here', compare: 'where this boat goes', found: 'final' },
  pseudo: `
Spring costs 0                                  // @init
for each stop, from the spring to the sea
  its price is final: no boat comes back up     // @stand
  for each boat that leaves here
    price here + fare: cheaper? write it down   // @offer
the price of Sea is the answer                  // @done`,
  run: (t) => {
    const at: Record<string, [number, number]> = { Spring: [4, 20], Mill: [27, 78], Bridge: [50, 20], Town: [73, 78], Sea: [96, 20] }
    const stops = Object.keys(at)
    const G = t.graph('g', spots(at), edges(BOATS), { label: 'boats and fares', directed: true })
    const P = t.array('price', stops.map((_, i) => (i ? '–' : 0)), { label: `cheapest price: ${stops.join(', ')}` })
    const price: Record<string, number> = { Spring: 0 }
    t.step('init', 'You start at Spring, and that costs nothing. No boat ever goes upstream.', {})
    stops.forEach((u, i) => {
      const paint = () => {
        G.clear()
        P.clear()
        for (const s of stops.slice(0, i)) G.role(s, 'found')
        G.role(u, 'active')
        P.role(i, 'active')
      }
      paint()
      if (u !== 'Sea') t.step('stand', `${u}: ${price[u]}. ${i ? 'Every boat that ends here starts further up, and those stops are done. So the price is final.' : 'Look at the boats that leave here.'}`, {})
      for (const [a, v, w] of BOATS) {
        if (a !== u) continue
        const old = price[v]
        const now = price[u] + w
        if (old === undefined || now < old) price[v] = now
        paint()
        G.role(v, 'compare').edgeRole(u, v, 'active')
        P.set(stops.indexOf(v), price[v])
        P.role(stops.indexOf(v), 'compare')
        t.step('offer', `To ${v}: ${price[u]} + ${w} = ${now}. ${old === undefined ? 'The first price for it.' : now < old ? `Cheaper than ${old}.` : `Not cheaper than ${old}.`}`, {})
      }
    })
    G.clear()
    P.clear()
    P.role(stops.length - 1, 'found')
    t.step('done', `Sea costs ${price.Sea}. Each of the ${BOATS.length} boats was looked at once, and no waiting line was needed.`, {})
  },
})

/* ── State graphs: a robot and its battery ── */

const PLACES = ['Dock', 'Hall', 'Shop', 'Lift', 'Roof']

export const spFuel = scene({
  id: 'sp-fuel',
  title: 'A robot and its battery',
  blurb: 'The robot walks from Dock to Roof. A step takes 1 minute and one bar of battery. The battery has 3 bars, and one place has a charger that fills it in 2 minutes.',
  legend: { active: 'the situation looked at', compare: 'what it can become', found: 'its time is final' },
  inputs: [{ name: 'charger', label: 'Charger at', type: 'string', default: 'Shop', hint: PLACES.join(', ') }],
  pseudo: `
a situation is (place, bars left)              // @init
take the situation with the smallest time      // @take
  a step: next place, one bar less, 1 minute
  a charge: same place, 3 bars, 2 minutes
stop when Roof is reached                      // @done
nothing is left to take: it cannot be done     // @stuck`,
  run: (t, { charger }) => {
    const plug = PLACES.indexOf(choose(charger, PLACES, 'Charger at'))
    const full = 3
    const T = t.grid('map', Array.from({ length: full + 1 }, () => PLACES.map(() => '')), { label: 'minutes to reach each situation', rowLabels: Array.from({ length: full + 1 }, (_, i) => count(full - i, 'bar')), colLabels: PLACES })
    const row = (b: number) => full - b
    const time = new Map<string, number>([[`0,${full}`, 0]])
    const final = new Set<string>()
    T.set(0, 0, 0)
    t.step('init', 'A column is a place, and a row is the charge. The same place in another row is another situation, because the robot can do different things there.', { minute: 0 })
    for (;;) {
      const open = [...time].filter(([k]) => !final.has(k)).sort((a, b) => a[1] - b[1])
      T.clear()
      for (const k of final) {
        const [p, b] = k.split(',').map(Number)
        T.role(row(b), p, 'found')
      }
      if (!open.length) {
        t.step('stuck', 'There is no situation left to try. With this charger the robot cannot reach Roof.', {})
        return
      }
      const [k, d] = open[0]
      const [p, b] = k.split(',').map(Number)
      final.add(k)
      T.role(row(b), p, 'active')
      if (p === PLACES.length - 1) {
        t.step('done', `Roof, after ${count(d, 'minute')}. Without the rows we would have met each place once and kept only its smallest time, and the time spent on charging would have looked like a waste.`, { minute: d })
        return
      }
      const moves: [number, number, number][] = []
      if (b > 0) for (const q of [p + 1, p - 1]) if (PLACES[q]) moves.push([q, b - 1, 1])
      if (p === plug && b < full) moves.push([p, full, 2])
      const said: string[] = []
      for (const [q, c, w] of moves) {
        const key = `${q},${c}`
        if (time.has(key) && time.get(key)! <= d + w) continue
        time.set(key, d + w)
        T.set(row(c), q, d + w)
        said.push(q === p ? `charge to 3 bars (minute ${d + w})` : `go to ${PLACES[q]} (minute ${d + w})`)
        if (said.length <= 2) {
          T.role(row(c), q, 'compare')
          T.arrow([row(b), p], [row(c), q])
        }
      }
      t.step('take', `Minute ${d}: ${PLACES[p]} with ${count(b, 'bar')}. ${said.length ? `It can ${said.join(', or ')}.` : b ? 'Nothing new from here.' : 'The battery is empty and there is no charger here. This way is dead.'}`, { minute: d })
    }
  },
})

export const scenes = [spTollGates, spRouters, spCourierTable, spRiver, spFuel]
