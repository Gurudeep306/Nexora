import { count, scene } from '../scene'

/*
 * Topological sort: an everyday scene for each lesson, shown before its algorithm.
 */

const arrows = (rules: [string, string][]) => rules.map(([from, to]) => ({ from, to }))

/* ── What an order is: getting dressed ── */

const CLOTHES = ['Socks', 'Shoes', 'Shirt', 'Tie', 'Coat']
const BEFORE: [string, string][] = [['Socks', 'Shoes'], ['Shirt', 'Tie'], ['Tie', 'Coat'], ['Shirt', 'Coat']]

export const topoDressing = scene({
  id: 'topo-dressing',
  title: 'Getting dressed in the wrong order, then in a right one',
  blurb: 'An arrow means "before". In a good order every arrow points to the right. One arrow pointing left spoils it.',
  legend: { active: 'the rule being checked', compare: 'its two clothes', removed: 'broken', found: 'holds' },
  inputs: [{ name: 'order', label: 'Your order', type: 'string', default: 'Shirt Shoes Socks Tie Coat', hint: CLOTHES.join(', ') }],
  pseudo: `
write the order down                          // @init
for each rule "X before Y"
  X stands left of Y: the rule holds          // @good
  X stands right of Y: the rule is broken     // @bad
try an order with every arrow to the right    // @again
no rule is broken: the order is valid         // @done`,
  run: (t, { order }) => {
    const mine = String(order).trim().split(/[\s,]+/).map((w) => CLOTHES.find((c) => c.toLowerCase() === w.toLowerCase()) ?? w)
    if (mine.length !== CLOTHES.length || CLOTHES.some((c) => !mine.includes(c))) throw new Error(`Use each of these once: ${CLOTHES.join(', ')}.`)
    const G = t.graph('g', CLOTHES, arrows(BEFORE), { label: 'the rules: an arrow means "before"', directed: true })
    const A = t.array('order', mine, { label: 'the order you put them on' })
    t.step('init', `You put on: ${mine.join(', ')}. Is that possible? Check the rules one at a time.`, { broken: 0 })
    const check = (o: string[]) => {
      let bad = 0
      for (const [x, y] of BEFORE) {
        const i = o.indexOf(x)
        const j = o.indexOf(y)
        const ok = i < j
        if (!ok) bad++
        G.clear()
        G.edgeRole(x, y, 'active')
        A.clear()
        A.role(i, ok ? 'compare' : 'removed').role(j, 'compare')
        A.arrow(i, j)
        t.step(ok ? 'good' : 'bad', ok ? `${x} before ${y}: the arrow points to the right. Good.` : `${x} before ${y}: the arrow points to the left. You would have to take the ${y.toLowerCase()} off again.`, { broken: bad })
      }
      A.clear()
      G.clear()
      return bad
    }
    const bad = check(mine)
    if (bad) {
      const good = ['Shirt', 'Socks', 'Tie', 'Shoes', 'Coat']
      for (let i = 0; i < good.length; i++) {
        const j = A.values().indexOf(good[i])
        if (j !== i) A.swap(i, j)
      }
      t.step('again', `${count(bad, 'rule')} broken. Put them in another order: ${good.join(', ')}.`, { broken: 0 })
      check(good)
    }
    t.step('done', 'All four arrows point to the right. That is a topological order. It is not the only one: shoes could also come last.', { broken: 0 })
  },
})

/* ── DFS order: cooking supper from the last step ── */

const NEEDS: Record<string, string[]> = { Supper: ['Rice', 'Curry'], Rice: ['Water'], Curry: ['Onion', 'Water'], Water: [], Onion: [] }

export const topoSupper = scene({
  id: 'topo-supper',
  title: 'Cooking supper, starting from the end',
  blurb: 'You want supper. Ask what it needs, and then what that needs. A job is written down only when everything it needs is on the list.',
  legend: { active: 'asked about now', compare: 'waiting for something', done: 'on the list' },
  pseudo: `
to prepare X
  X has to wait: ask what it needs         // @ask
  for each need that is not on the list
    prepare that first
  a need that is on the list: go on        // @have
  nothing is missing: write X down         // @write
the list can be cooked from left to right  // @done`,
  run: (t) => {
    const names = Object.keys(NEEDS)
    const G = t.graph('g', names, names.flatMap((a) => NEEDS[a].map((b) => ({ from: a, to: b }))), { label: 'an arrow means "needs"', directed: true })
    const A = t.array('list', names.map(() => ''), { label: 'the cooking list' })
    const wait: string[] = []
    const list: string[] = []
    const paint = (x: string) => {
      G.clear()
      A.clear()
      for (const n of list) G.role(n, 'done')
      for (const n of wait) G.role(n, 'compare')
      G.role(x, 'active')
    }
    const prepare = (x: string) => {
      wait.push(x)
      paint(x)
      t.step('ask', NEEDS[x].length ? `What does ${x.toLowerCase()} need? ${NEEDS[x].join(' and ')}. So it has to wait.` : `What does ${x.toLowerCase()} need? Nothing.`, { waiting: wait.length, written: list.length })
      for (const y of NEEDS[x]) {
        if (list.includes(y)) {
          paint(x)
          G.edgeRole(x, y, 'active')
          t.step('have', `${x} also needs ${y.toLowerCase()}. That is on the list already, so go on.`, { waiting: wait.length, written: list.length })
        } else prepare(y)
      }
      wait.pop()
      A.set(list.length, x)
      list.push(x)
      paint(x)
      t.step('write', `Nothing is missing for ${x.toLowerCase()} now. Write it down as number ${list.length}.`, { waiting: wait.length, written: list.length })
    }
    prepare('Supper')
    G.clear()
    A.clear()
    t.step('done', `Cook from left to right: ${list.join(', ')}. We began with the last job, and it was written last. The order came from **finishing**, not from starting.`.replace(/\*\*/g, ''), { written: list.length })
  },
})

/* ── Schedule: a house, day by day ── */

const JOBS: { id: string; days: number; after: string[] }[] = [
  { id: 'Ground', days: 2, after: [] },
  { id: 'Walls', days: 3, after: ['Ground'] },
  { id: 'Garden', days: 1, after: ['Ground'] },
  { id: 'Pipes', days: 1, after: ['Walls'] },
  { id: 'Roof', days: 2, after: ['Walls'] },
  { id: 'Paint', days: 1, after: ['Pipes', 'Roof'] },
]

export const topoHouse = scene({
  id: 'topo-house',
  title: 'Building a house, day by day',
  blurb: 'There are workers enough for everything. A job starts on the morning after the last thing it waits for is finished.',
  legend: { active: 'the job placed now', compare: 'what it waits for', found: 'the chain that decides the end' },
  pseudo: `
an empty calendar                              // @init
for each job, in an order that keeps the rules
  start = the day its last requirement ends    // @place
the latest end is the end of the house         // @end
walk back from it to find the chain            // @chain`,
  run: (t) => {
    const end: Record<string, number> = {}
    const total = 8
    const C = t.grid('cal', JOBS.map(() => Array.from({ length: total }, () => '')), { label: 'the calendar', rowLabels: JOBS.map((j) => j.id), colLabels: Array.from({ length: total }, (_, i) => String(i + 1)) })
    t.step('init', 'Six jobs, and days 1 to 8. How early can each job be done?', { day: 0 })
    const row = (id: string) => JOBS.findIndex((j) => j.id === id)
    for (const j of JOBS) {
      const start = Math.max(0, ...j.after.map((a) => end[a]))
      end[j.id] = start + j.days
      C.clear()
      for (let d = start; d < end[j.id]; d++) C.set(row(j.id), d, '■')
      C.role(row(j.id), start, 'active')
      const last = j.after.find((a) => end[a] === start)
      if (last) {
        C.role(row(last), end[last] - 1, 'compare')
        C.arrow([row(last), end[last] - 1], [row(j.id), start])
      }
      t.step('place', !last ? `${j.id} waits for nothing. It takes day 1 to ${end[j.id]}.` : `${j.id} waits for ${j.after.join(' and ')}. ${j.after.length > 1 ? `The later of them is ${last}, which ends` : 'That ends'} on day ${start}, so ${j.id.toLowerCase()} can start on day ${start + 1}.`, { day: end[j.id] })
    }
    const whole = Math.max(...Object.values(end))
    C.clear()
    t.step('end', `The house is ready after ${whole} days. The jobs together are ${JOBS.reduce((s, j) => s + j.days, 0)} days of work, but some of them ran side by side.`, { day: whole })
    const chain: string[] = []
    let cur = JOBS.find((j) => end[j.id] === whole)
    while (cur) {
      chain.unshift(cur.id)
      const start = end[cur.id] - cur.days
      const p: string | undefined = cur.after.find((a) => end[a] === start)
      cur = JOBS.find((j) => j.id === p)
    }
    for (const id of chain) for (let d = end[id] - JOBS[row(id)].days; d < end[id]; d++) C.role(row(id), d, 'found')
    t.step('chain', `Walk back from the end: ${chain.join(' → ')}. Each one starts the moment the one before it ends. This chain decides the date, and it is called the critical path.`, { day: whole })
  },
})

/* ── Longest path: the best way down the mountain ── */

const RUNS: [string, string, number][] = [['Top', 'Ridge', 3], ['Top', 'Wood', 5], ['Ridge', 'Wood', 4], ['Ridge', 'Hut', 9], ['Wood', 'Hut', 1], ['Wood', 'Lake', 6], ['Hut', 'Lake', 2]]

export const topoSki = scene({
  id: 'topo-ski',
  title: 'The most points on the way down',
  blurb: 'Each slope gives points and leads only downhill. Going from the highest place to the lowest, ask at each one: what is the best way to arrive here?',
  legend: { active: 'the place we ask', compare: 'a slope into it', found: 'the best run' },
  pseudo: `
the top: 0 points                              // @init
for each place, from high to low
  for each slope that ends here
    best at its upper end + its points         // @try
  keep the largest of them                     // @keep
walk back along the slopes that were kept      // @done`,
  run: (t) => {
    const spots: Record<string, [number, number]> = { Top: [50, 0], Ridge: [10, 30], Wood: [90, 52], Hut: [25, 76], Lake: [60, 108] }
    const names = Object.keys(spots)
    const G = t.graph('g', names.map((id) => ({ id, x: spots[id][0], y: spots[id][1] })), RUNS.map(([from, to, w]) => ({ from, to, w })), { label: 'slopes and their points', directed: true })
    const best: Record<string, number> = { Top: 0 }
    const via: Record<string, string> = {}
    const seen = (now: string) => {
      G.clear()
      G.role(now, 'active')
    }
    G.note('Top', '0')
    seen('Top')
    t.step('init', 'You start at the top with 0 points. All slopes go down, so a place can be reached only from higher ones.', { best: 0 })
    for (const v of names.slice(1)) {
      for (const [u, x, w] of RUNS) {
        if (x !== v) continue
        seen(v)
        G.role(u, 'compare').edgeRole(u, v, 'active')
        const old = best[v]
        const now = best[u] + w
        if (old === undefined || now > old) {
          best[v] = now
          via[v] = u
        }
        t.step('try', `Into ${v} from ${u}: ${best[u]} + ${w} = ${now}.${old === undefined ? '' : now > old ? ` Better than ${old}.` : ` Not better than ${old}.`}`, { best: best[v] })
      }
      seen(v)
      G.note(v, String(best[v]))
      t.step('keep', `The best way to arrive at ${v} is worth ${best[v]} points, coming from ${via[v]}. Nothing later can change it, because no slope goes up.`, { best: best[v] })
    }
    const path = ['Lake']
    while (via[path[0]]) path.unshift(via[path[0]])
    G.clear()
    for (const p of path) G.role(p, 'found')
    for (let i = 1; i < path.length; i++) G.edgeRole(path[i - 1], path[i], 'found')
    t.step('done', `${path.join(' → ')}: ${best.Lake} points. Taking the largest slope at each place would give 5 + 6 = 11.`, { best: best.Lake })
  },
})

export const scenes = [topoDressing, topoSupper, topoHouse, topoSki]
