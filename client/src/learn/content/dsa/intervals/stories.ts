import type { Algorithm, Scalar } from '../../../engine/types'
import type { TGrid, Tracer } from '../../../engine/tracer'
import { scene } from '../scene'

/* Intervals: one everyday scene for each lesson, shown before its algorithm. */

type Span = [string, number, number]

/** A day plan: one row per person or thing, one column per hour that begins. */
function plan(t: Tracer, id: string, label: string, rows: string[], from: number, to: number): TGrid {
  const hours = Array.from({ length: to - from }, (_, i) => String(from + i))
  return t.grid(id, rows.map(() => hours.map(() => null)) as Scalar[][], { label, rowLabels: rows, colLabels: hours })
}

const calendars = scene(
  'iv-calendars',
  'When is anybody busy?',
  'Five colleagues, each with one appointment, already sorted by its start. One walk gives the blocks in which somebody is busy.',
  { best: 'appointment read now', done: 'busy block', dim: 'read' },
  `
first appointment opens a block          // @open
for each next one
  starts before the block is over?
    the block grows if needed            // @grow
  otherwise: a new block                 // @new
the rest of the day is free              // @done`,
  (t) => {
    const p: Span[] = [
      ['Asha', 9, 12],
      ['Ravi', 10, 11],
      ['Mina', 11, 13],
      ['Kabi', 14, 15],
      ['Tara', 15, 17],
    ]
    const G = plan(t, 'day', 'columns: the hour that begins', [...p.map((x) => x[0]), 'busy'], 9, 18)
    p.forEach(([, s, e], r) => {
      for (let h = s; h < e; h++) G.set(r, h - 9, '•')
    })
    let from = 0
    let to = 0
    p.forEach(([name, s, e], r) => {
      G.clear()
      for (let q = 0; q < r; q++) for (let h = p[q][1]; h < p[q][2]; h++) G.role(q, h - 9, 'dim')
      for (let h = s; h < e; h++) G.role(r, h - 9, 'best')
      const old = to
      const joins = r > 0 && s <= to
      if (joins) to = Math.max(to, e)
      else {
        from = s
        to = e
      }
      for (let h = s; h < e; h++) G.set(5, h - 9, '•')
      for (let c = 0; c < 9; c++) if (G.rows[5][c] === '•') G.role(5, c, 'done')
      if (r === 0) t.step('open', `${name} is busy from ${s} to ${e}. This opens the first block.`, { block: `${from}–${to}` })
      else if (joins)
        t.step('grow', to > old ? `${name} starts at ${s}, and the block lasts until ${old}. They touch, so the block grows to ${to}.` : `${name} is busy from ${s} to ${e}, completely inside. The block still ends at ${to}.`, { block: `${from}–${to}` })
      else t.step('new', `${name} starts at ${s}, after the block has ended at ${old}. Nobody later starts earlier, so that block is finished. Open a new one.`, { block: `${from}–${to}` })
    })
    G.clear()
    for (let c = 0; c < 9; c++) if (G.rows[5][c] === '•') G.role(5, c, 'done')
    t.step('done', 'Two blocks: 9 to 13 and 14 to 17. So everybody is free from 13 to 14 and from 17 on.')
  },
)

const slot = scene(
  'iv-slot',
  'When can the two of us meet?',
  'Both have a sorted list of free times. Compare one free time of each, note what they share, and move on in one list.',
  { best: 'the two free times compared', found: 'free for both', dim: 'over' },
  `
take the first free time of each
  shared part: later start to earlier end  // @share
  nothing shared                          // @none
  the one that ends first is used up
all shared times                         // @done`,
  (t) => {
    const a: [number, number][] = [[9, 11], [13, 16]]
    const b: [number, number][] = [[10, 12], [12, 14], [15, 17]]
    const G = plan(t, 'day', 'free times; columns: the hour that begins', ['Asha', 'Ravi', 'both'], 9, 17)
    a.forEach(([s, e], k) => { for (let h = s; h < e; h++) G.set(0, h - 9, k + 1) })
    b.forEach(([s, e], k) => { for (let h = s; h < e; h++) G.set(1, h - 9, k + 1) })
    const mark = (row: number, [s, e]: [number, number], role: 'best' | 'dim') => {
      for (let h = s; h < e; h++) G.role(row, h - 9, role)
    }
    const green = () => {
      for (let c = 0; c < 8; c++) if (G.rows[2][c] === '✓') G.role(2, c, 'found')
    }
    let i = 0
    let j = 0
    while (i < a.length && j < b.length) {
      const lo = Math.max(a[i][0], b[j][0])
      const hi = Math.min(a[i][1], b[j][1])
      G.clear()
      for (let k = 0; k < i; k++) mark(0, a[k], 'dim')
      for (let k = 0; k < j; k++) mark(1, b[k], 'dim')
      mark(0, a[i], 'best')
      mark(1, b[j], 'best')
      for (let h = lo; h < hi; h++) G.set(2, h - 9, '✓')
      green()
      const first = a[i][1] <= b[j][1] ? 'Asha' : 'Ravi'
      const next = `${first}’s time ends first, so it cannot meet anything later. Move on there.`
      const pair = `Asha ${a[i][0]}–${a[i][1]}, Ravi ${b[j][0]}–${b[j][1]}.`
      if (lo < hi) t.step('share', `${pair} Later start ${lo}, earlier end ${hi}: both are free from ${lo} to ${hi}. ${next}`)
      else t.step('none', `${pair} Later start ${lo}, earlier end ${hi}: nothing is shared. ${next}`)
      if (first === 'Asha') i++
      else j++
    }
    G.clear()
    green()
    t.step('done', 'Three times fit both: 10–11, 13–14 and 15–16. Five free times needed only four comparisons.')
  },
)

const rules = scene(
  'iv-three-rules',
  'One hall, four requests, three rules',
  'Which request should be accepted first? Three rules sound sensible. Try all of them on the same day.',
  { found: 'accepted', dim: 'clashes, so refused' },
  `
four requests for one hall               // @start
rule 1: whoever starts first             // @start1
rule 2: the shortest first               // @short
rule 3: whoever ends first               // @end`,
  (t) => {
    const p: Span[] = [
      ['A', 9, 17],
      ['B', 10, 13],
      ['C', 12, 14],
      ['D', 13, 16],
    ]
    const G = plan(t, 'hall', 'columns: the hour that begins', p.map(([n, s, e]) => `${n} ${s}–${e}`), 9, 17)
    p.forEach(([n, s, e], r) => { for (let h = s; h < e; h++) G.set(r, h - 9, n) })
    t.step('start', 'Four requests. We want as many as possible in one hall. One may begin when another ends.')
    const run = (by: (x: Span) => number) => {
      const kept: Span[] = []
      ;[...p].sort((x, y) => by(x) - by(y)).forEach((x) => {
        if (kept.every((k) => k[2] <= x[1] || x[2] <= k[1])) kept.push(x)
      })
      G.clear()
      p.forEach((x, r) => { for (let h = x[1]; h < x[2]; h++) G.role(r, h - 9, kept.includes(x) ? 'found' : 'dim') })
      return kept.map((x) => x[0])
    }
    const r1 = run((x) => x[1])
    t.step('start1', `Whoever starts first: ${r1.join(', ')}. It lasts all day and blocks the others. Accepted: ${r1.length}.`, { accepted: r1.length })
    const r2 = run((x) => x[2] - x[1])
    t.step('short', `The shortest first: ${r2.join(', ')}. It is short, but it stands exactly in the way of two others. Accepted: ${r2.length}.`, { accepted: r2.length })
    const r3 = run((x) => x[2])
    t.step('end', `Whoever ends first: ${r3.join(' and ')}. An early end leaves the most of the day for the rest. Accepted: ${r3.length}.`, { accepted: r3.length })
  },
)

const docks = scene(
  'iv-docks',
  'How many loading docks does the warehouse need?',
  'Six trucks with fixed times. A truck takes a dock that is free. Only if none is free, a new one must be built.',
  { best: 'truck that arrives', done: 'planned' },
  `
for each truck, by arrival
  dock that is free first:
    already free: use it                 // @use
    still busy: build a new one          // @build
number of docks                          // @done`,
  (t) => {
    const p: Span[] = [
      ['A', 8, 11],
      ['B', 9, 13],
      ['C', 11, 14],
      ['D', 12, 16],
      ['E', 13, 15],
      ['F', 14, 17],
    ]
    const G = plan(t, 'docks', 'columns: the hour that begins', ['dock 1', 'dock 2', 'dock 3'], 8, 17)
    const free: number[] = []
    p.forEach(([n, s, e]) => {
      let d = -1
      free.forEach((x, i) => { if (d < 0 || x < free[d]) d = i })
      const old = d < 0 ? 0 : free[d]
      const build = d < 0 || old > s
      if (build) {
        d = free.length
        free.push(e)
      } else free[d] = e
      for (let r = 0; r < 3; r++) for (let c = 0; c < 9; c++) G.role(r, c, G.rows[r][c] ? 'done' : null)
      for (let h = s; h < e; h++) {
        G.set(d, h - 8, n)
        G.role(d, h - 8, 'best')
      }
      if (build) t.step('build', `Truck ${n} comes at ${s}. ${old ? `The first dock to be free is busy until ${old}, so all are busy.` : 'There is no dock yet.'} Build dock ${free.length}.`, { docks: free.length })
      else t.step('use', `Truck ${n} comes at ${s}. Dock ${d + 1} is free since ${old}. Use it, now until ${e}.`, { docks: free.length })
    })
    for (let r = 0; r < 3; r++) for (let c = 0; c < 9; c++) G.role(r, c, G.rows[r][c] ? 'done' : null)
    t.step('done', 'Three docks. Could two be enough? Look at the column of 13: three trucks stand there at the same time. So no.', { docks: free.length })
  },
)

const door = scene(
  'iv-door',
  'A small museum: when was it fullest?',
  'Four visitors. Nobody counts the people inside. The door only notes who comes (+1) and who goes (−1).',
  { active: 'this moment', done: 'counted' },
  `
note every coming and going, by time     // @list
inside ← 0
for each moment, from early to late
  inside ← inside + change               // @step
the largest number                       // @done`,
  (t) => {
    const v: [string, string][] = [
      ['9:05', '10:10'],
      ['9:20', '9:50'],
      ['9:45', '11:00'],
      ['9:50', '10:30'],
    ]
    const min = (s: string) => Number(s.split(':')[0]) * 60 + Number(s.split(':')[1])
    const ev = v
      .flatMap(([a, b]) => [{ at: a, d: 1 }, { at: b, d: -1 }])
      .sort((x, y) => min(x.at) - min(y.at) || x.d - y.d)
    const G = t.grid('log', ev.map((e) => [e.at, e.d > 0 ? '+1' : '−1', null]) as Scalar[][], { label: 'notes at the door', colLabels: ['time', 'change', 'inside'] })
    t.step('list', 'Eight notes, sorted by time. Between two notes nothing changes, so no other minute matters.')
    let inside = 0
    let best = 0
    let when = ''
    ev.forEach((e, i) => {
      inside += e.d
      G.clear()
      for (let r = 0; r < i; r++) G.role(r, 2, 'done')
      G.set(i, 2, inside)
      G.role(i, 2, 'active')
      if (inside > best) {
        best = inside
        when = e.at
      }
      const tie = ev[i + 1]?.at === e.at
      t.step('step', `${e.at}: somebody ${e.d > 0 ? 'comes' : 'goes'}. Now ${inside} inside.${tie ? ' Another one comes at the same minute. Count the going first, or we would see one person too many.' : ''}`, { inside, most: best })
    })
    G.clear()
    t.step('done', `Never more than ${best}, for the first time at ${when}. In the end nobody is left: that is a good check. We looked at 8 moments, not at 115 minutes.`, { most: best })
  },
)

const road = scene(
  'iv-road',
  'A road of 1,000 km with three building sites',
  'How many kilometres are under repair? Looking at every kilometre is a lot of work, because almost nothing changes from one to the next.',
  { best: 'this team works here', done: 'under repair', dim: 'nobody works here' },
  `
collect only the places where a site
  begins or ends, sort them              // @points
for each team: mark its sections         // @team
add the lengths of marked sections       // @sum`,
  (t) => {
    const s: Span[] = [
      ['A', 20, 400],
      ['B', 300, 900],
      ['C', 950, 1000],
    ]
    const pts = [...new Set(s.flatMap((x) => [x[1], x[2]]))].sort((a, b) => a - b)
    const seg = pts.slice(1).map((x, i) => x - pts[i])
    const P = t.array('points', pts, { label: 'places that matter (km)' })
    t.step('points', `A works from 20 to 400, B from 300 to 900, C from 950 to 1000. So only ${pts.length} places matter. They get the numbers 0 to ${pts.length - 1}.`)
    const G = t.grid('sec', [...s.map(() => seg.map(() => null)), seg.map(() => null)] as Scalar[][], { label: 'sections between two neighbouring places', rowLabels: ['A', 'B', 'C', 'km'], colLabels: seg.map((_, i) => `${i}–${i + 1}`) })
    seg.forEach((x, i) => G.set(3, i, x))
    s.forEach(([n, a, b], r) => {
      G.clear()
      const from = pts.indexOf(a)
      const to = pts.indexOf(b)
      for (let k = from; k < to; k++) {
        G.set(r, k, n)
        G.role(r, k, 'best')
      }
      t.step('team', `Team ${n}: km ${a} is place ${from}, km ${b} is place ${to}. Mark ${to - from} section${to - from > 1 ? 's' : ''} instead of ${b - a} kilometres.`)
    })
    G.clear()
    const used = seg.map((_, k) => s.some(([, a, b]) => a <= pts[k] && pts[k + 1] <= b))
    used.forEach((u, k) => G.role(3, k, u ? 'done' : 'dim'))
    P.clear()
    const sum = seg.filter((_, k) => used[k])
    t.step('sum', `${sum.join(' + ')} = ${sum.reduce((x, y) => x + y, 0)} km. Where A and B both work, the 100 km count only once. Five sections took the place of 1,000 kilometres.`)
  },
)

export const stories: Algorithm[] = [calendars, slot, rules, docks, door, road]
