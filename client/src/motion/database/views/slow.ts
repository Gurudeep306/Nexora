/* Chapter 17, slow queries: real plans with their guesses beside the truth, an index lab, and the price of a stored copy. All numbers were answered by PostgreSQL: ../postgres.data.ts. */
import { view, type Goal, type Views } from '../../compiler/view.ts'
import { db, type AnyPanel, type PlanNode } from '../picture.ts'
import { POSTGRES } from '../postgres.data.ts'
import { planNodes, type PgPlan } from './postgres.ts'

interface Case { name: string; sql: string; plan: PgPlan }
interface Tried { cols: string; pages: number; plans: PgPlan[]; insert: number }
const BIG = POSTGRES.big
const JOINS = BIG.joins as Case[]
const CASES = [...(BIG.explain as Case[]), ...JOINS]
const LAB = BIG.lab as { queries: { name: string; sql: string }[]; indexes: Tried[] }
const num = (n: number) => n.toLocaleString('en-US')
const pages = (n: number) => `${num(n)} ${n === 1 ? 'page' : 'pages'}`
const rows = (n: number) => `${num(n)} ${n === 1 ? 'row' : 'rows'}`

interface Step { id: string; p: PgPlan; own: number; real: number }
/** The operators from the inside out, each with the pages that it read itself. */
const inner = (p: PgPlan, id = 'p'): Step[] => [
  ...(p.kids ?? []).flatMap((k, i) => inner(k, `${id}${i}`)),
  { id, p, own: p.pages! - (p.kids ?? []).reduce((s, k) => s + k.pages!, 0), real: p.rows! * p.loops! },
]
const NAME: Record<string, string> = { 'Seq Scan': 'It reads every page of the table', 'Index Scan': 'It goes down an index and then to the row', 'Index Only Scan': 'The index holds everything that is asked for', 'Bitmap Index Scan': 'It collects the places of the hits from the index', 'Bitmap Heap Scan': 'It visits each page with a hit once, in the order of the table', Hash: 'It loads the rows into a hash table in memory', 'Hash Join': 'Each row looks up its partner in the hash table', 'Nested Loop': 'For each row of the first input, the second one runs again', 'Merge Join': 'Two sorted lists are read side by side', Sort: 'All rows are put in order', Aggregate: 'It counts the rows that arrive' }
/** The operator that does the reading: below a count, the scan. */
const scan = (p: PgPlan): PgPlan => (p.node === 'Aggregate' ? p.kids![0] : p)
const goes = (p: PgPlan) => scan(p).node

export const views: Views = {
  /** A plan from the inside out, the guess of every step beside what really came. */
  explain: view<{ cases: string[] }>({
    controls: (d) => (d.cases.length > 1 ? [{ kind: 'choice', key: 'c', label: 'Statistics', options: d.cases.map((x, i): [string, string] => [x, i ? 'after ANALYZE' : 'as they are']) }] : []),
    problems: (d) => d.cases.filter((x) => !CASES.some((c) => c.name === x)).map((x) => `there is no plan “${x}”`),
    make: (d, input) => {
      const c = CASES.find((x) => x.name === (input.c ?? d.cases[0]))!
      const list = inner(c.plan)
      const worst = list.reduce((a, b) => (b.own > a.own ? b : a))
      const n = db('Read a plan from the inside')
      const off = (s: Step) => s.p.rows! >= 10 * s.p.guess
      const at = (k: number, end = false): AnyPanel[] => [
        { id: 'plan', kind: 'plan', root: 'p', nodes: planNodes(c.plan, (p) => { const s = list.find((x) => x.p === p)!; return list.indexOf(s) < k ? `${rows(s.real)}` : '' }).map((x) => ({ ...x, tone: end ? (x.id === worst.id ? 'bad' : undefined) : list[k - 1]?.id === x.id ? 'now' : undefined })) },
        { id: 't', kind: 'table', beside: true, cols: ['Step', 'Guess', 'Real', 'Runs', 'Pages'], rows: list.slice(0, k).map((s, i) => ({ id: s.id, cells: [s.p.node, num(s.p.guess), num(s.p.rows!), num(s.p.loops!), num(s.own)], tone: end ? (s === worst ? 'bad' as const : undefined) : i === k - 1 ? 'now' as const : undefined, tones: off(s) ? [undefined, 'bad' as const, 'bad' as const] : undefined })) },
      ]
      n.step('The plan', 'PostgreSQL prints the top step first. Work begins at the bottom, so we read from the inside out.', at(0))
      list.forEach((s, i) => {
        const wrong = off(s) ? ` The guess was ${rows(s.p.guess)}, and ${num(s.p.rows!)} came.` : ''
        n.step(s.p.table ? `${s.p.node} on ${s.p.table}` : s.p.node, `${NAME[s.p.node]}.${s.p.loops! > 1 ? ` It ran ${num(s.p.loops!)} times, once for each row beside it.` : ''}${wrong}`, at(i + 1), { result: `${pages(s.own)} read by this step` })
      })
      const bad = list.find(off)
      n.step('Where do the pages go?', bad ? `${worst.p.node} reads ${num(worst.own)} of ${num(c.plan.pages!)} pages. Its own work is fine. It was chosen because the step beside it was guessed far too small.` : `${d.cases.length > 1 ? 'The guesses are right now, and the plan is another one. ' : 'Every guess was right. '}The largest part is ${worst.p.table ? `reading ${worst.p.table}` : worst.p.node}: ${num(worst.own)} pages.`, at(list.length, true), { result: `${pages(c.plan.pages!)} in all` })
      return n.done()
    },
  }),
  /** One query of the lab with one index. */
  one: view<{ query: number; index: string }>({
    problems: (d) => (LAB.indexes.some((x) => x.cols === d.index) && LAB.queries[d.query] ? [] : ['no such query or index in the lab']),
    make: (d) => {
      const p = LAB.indexes.find((x) => x.cols === d.index)!.plans[d.query]
      const n = db(LAB.queries[d.query].name)
      const list = inner(p)
      const show = (k: number): AnyPanel => ({ id: 'plan', kind: 'plan', root: 'p', nodes: planNodes(p, (x) => (list.findIndex((s) => s.p === x) < k ? rows(x.rows!) : '')).map((x) => ({ ...x, tone: list[k - 1]?.id === x.id ? 'now' : undefined })) })
      list.forEach((s, i) => n.step(s.p.table ? `${s.p.node} on ${s.p.table}` : s.p.node, `${NAME[s.p.node]}.${s.p.removed ? ` ${rows(s.p.removed)} are read and thrown away.` : ''}`, [show(i + 1)], { result: `${pages(s.p.pages!)} so far` }))
      return n.done()
    },
  }),
  /** Three queries and one index: what each of them reads, and what a new booking pays. */
  lab: view<Record<string, never>>({
    controls: () => [{ kind: 'choice', key: 'i', label: 'Index on booking', options: LAB.indexes.map((x): [string, string] => [x.cols || 'none', x.cols ? `(${x.cols})` : 'none']) }],
    goals: (): Goal[] => {
      const of = (i: Record<string, string | undefined>) => LAB.indexes.find((x) => x.cols === i.i) ?? LAB.indexes[0]
      return [
        { ask: 'Make “my bookings” read fewer than 10 pages.', why: 'Its condition is on pid. Only an index that begins with pid leads to the four rows.', solution: { i: 'pid' }, met: (i) => of(i).plans[0].pages! < 10 },
        { ask: 'Find one index with which both counts read 5 pages or fewer.', why: 'The day comes first, because both queries know it. The train narrows the stretch for the second one.', solution: { i: 'day, train_no' }, met: (i) => of(i).plans.slice(1).every((p) => p.pages! <= 5) },
        { ask: 'Find an index that no query uses.', why: 'No query asks for the status. The index only takes room and makes each new booking dearer.', solution: { i: 'status' }, met: (i) => !!of(i).cols && of(i).plans.every((p) => goes(p) === 'Seq Scan') },
      ]
    },
    make: (_, input) => {
      const x = LAB.indexes.find((y) => y.cols === input.i) ?? LAB.indexes[0]
      const none = LAB.indexes[0]
      const n = db(x.cols ? `Index on (${x.cols})` : 'No index but the primary key')
      const at = (k: number): AnyPanel[] => [
        { id: 'sql', kind: 'plan', root: 'q', nodes: [{ id: 'q', label: LAB.queries[Math.min(k, 3) - 1].sql.replace('SELECT count(*) FROM booking', 'count(*)'), tone: k < 4 ? 'now' : undefined }] as PlanNode[] },
        { id: 't', kind: 'table', cols: ['Query', 'How', 'Pages'], rows: [
          ...LAB.queries.slice(0, k).map((q, i) => ({ id: `q${i}`, cells: [q.name, goes(x.plans[i]), num(x.plans[i].pages!)], tone: i === k - 1 ? 'now' as const : undefined })),
          ...(k > 3 ? [{ id: 'add', cells: ['a new booking', 'Insert', num(x.insert)], tone: 'now' as const }] : []),
        ] },
      ]
      LAB.queries.forEach((q, i) => {
        const p = scan(x.plans[i])
        const base = none.plans[i].pages!
        n.step(q.name[0].toUpperCase() + q.name.slice(1), `${NAME[p.node]}.${p.removed ? ` ${rows(p.removed)} are thrown away.` : ''}${p.pages! > base ? ` That is more than without the index: the hits lie on all ${base} pages.` : ''}`, at(i + 1), { result: `${pages(x.plans[i].pages!)}` })
      })
      n.step('Somebody books a ticket', x.cols ? `The row goes into the table and into every index. This index takes ${pages(x.pages)} of its own, and each new booking touches ${x.insert - none.insert} pages more.` : 'The row goes into the table and into the index of the primary key. The passenger is looked up as well.', at(4), { result: `${pages(x.insert)} for a new booking` })
      return n.done()
    },
  }),
  /** One sort with three sizes of memory. */
  sorts: view<Record<string, never>>({
    make: () => {
      const n = db('ORDER BY day')
      BIG.sorts.forEach((s, i) => n.step(`Memory for the sort: ${s.mem}`, s.where === 'Disk' ? `The rows do not fit. PostgreSQL writes sorted runs to temporary files and merges them.${i ? ' More memory makes fewer and longer runs, but the rows still go to the disk.' : ''}` : 'Now everything fits. No run is written, and quicksort does it in memory.',
        [{ id: 't', kind: 'table', cols: ['work_mem', 'Method', 'Where', 'Size'], rows: BIG.sorts.slice(0, i + 1).map((x, k) => ({ id: `s${k}`, cells: [x.mem, x.method, x.where, `${num(x.kb)} kB`], tone: k === i ? 'now' as const : undefined })) }], { result: `${num(s.kb)} kB ${s.where === 'Disk' ? 'on disk' : 'in memory'}` }))
      return n.done()
    },
  }),
  /** The same join as a hash join, a merge join and a nested loop. */
  joins: view<Record<string, never>>({
    make: () => {
      const n = db('One join, three ways')
      const why: Record<string, string> = { hashjoin: 'The 6,000 passengers go into a hash table, and each booking looks up its passenger. Both tables are read once. PostgreSQL chooses this one by itself.', mergejoin: 'The passengers come in order from the index of their primary key. The bookings are sorted first. Then both lists are read side by side.', nestloop: 'For each of the 24,000 bookings, the index of passenger is searched again. Each search touches 3 pages.' }
      JOINS.forEach((j, i) => n.step(j.plan.node, why[j.name], [
        { id: 'plan', kind: 'plan', root: 'p', nodes: planNodes(j.plan, (p) => pages(p.pages!), (p) => (p === j.plan ? 'now' : undefined)) },
        { id: 't', kind: 'table', beside: true, cols: ['Join', 'Pages', 'Guessed cost'], rows: JOINS.slice(0, i + 1).map((x, k) => ({ id: x.name, cells: [x.plan.node, num(x.plan.pages!), num(Math.round(x.plan.cost))], tone: k === i ? 'now' as const : undefined })) },
      ], { result: pages(j.plan.pages!) }))
      return n.done()
    },
  }),
  /** Count at every question, or keep the number up to date at every booking. */
  copy: view<{ reads: number; writes: number; /** One case, nothing to change. */ only?: string }>({
    controls: (d) => (d.only ? [] : [
      { kind: 'choice', key: 'q', label: 'Which number?', options: BIG.copy.map((c): [string, string] => [c.name, c.name]) },
      { kind: 'number', key: 'r', label: 'Questions a day', min: 0, max: 1000, step: 10, value: d.reads },
      { kind: 'number', key: 'w', label: 'Bookings a day', min: 0, max: 1000, step: 10, value: d.writes },
    ]),
    goals: (d): Goal[] => (d.only ? [] : [
      { ask: 'Find a case in which the stored number saves pages, with 100 bookings a day or more.', why: 'Only a count over very many rows is dear. For one train and day, the index is as good as the copy.', solution: { q: 'all tickets', r: '20', w: '100' }, met: (i) => { const c = BIG.copy.find((x) => x.name === i.q) ?? BIG.copy[0]; return Number(i.w) >= 100 && Number(i.r) * (c.count - c.read) > Number(i.w) * c.write } },
    ]),
    make: (d, input) => {
      const [r, w] = [Number(input.r ?? d.reads), Number(input.w ?? d.writes)]
      const c = BIG.copy.find((x) => x.name === (d.only ?? input.q)) ?? BIG.copy[0]
      const [count, copy] = [r * c.count, r * c.read + w * c.write]
      const n = db(`Tickets sold: ${c.name}`)
      const at = (k: number): AnyPanel[] => [{ id: 't', kind: 'table', cols: ['Way', 'Pages', 'A day'], rows: [
        { id: 'a', cells: ['count', `${num(r)} · ${c.count}`, num(count)], tone: k === 1 || (k === 3 && count <= copy) ? 'now' : undefined },
        ...(k > 1 ? [{ id: 'b', cells: ['stored', `${num(r)} · ${c.read} + ${num(w)} · ${c.write}`, num(copy)], tone: k === 2 || (k === 3 && copy < count) ? 'now' as const : undefined }] : []),
      ] }]
      n.step('Count at every question', `${c === BIG.copy[0] ? `With an index on (day, train_no), one count reads ${pages(c.count)}.` : `A count of all rows reads the whole table: ${pages(c.count)}.`} A new booking pays nothing extra.`, at(1), { result: `${pages(count)} a day` })
      n.step('Keep the number in a row', `Now a question reads ${pages(c.read)}. But every booking must also change this row, and that touches ${pages(c.write)}.`, at(2), { result: `${pages(copy)} a day` })
      n.step(copy < count ? 'The stored number pays' : 'The stored number does not pay', copy < count ? 'The updates are paid back. But the number now stands twice in the database, and every program must keep it right.' : c.count <= c.read ? 'The index alone is as fast as the stored row. So every update is work for nothing.' : 'Too few people ask, so the work at every booking is not paid back.', at(3), { result: `${pages(Math.abs(copy - count))} ${copy < count ? 'saved' : 'lost'} a day` })
      return n.done()
    },
  }),
  /** Transactions that change one row wait for each other; with a row for each day, only those of the same day do. */
  queue: view<{ hold: number; days: number[] }>({
    make: (d) => {
      const n = db('Who waits for whom?')
      const lanes = (split: boolean): AnyPanel[] => {
        const free: Record<number, number> = {}
        const bars = d.days.flatMap((day, i) => {
          const row = split ? day : 0
          const from = free[row] ?? 0
          free[row] = from + d.hold
          return [...(from ? [{ id: `w${i}`, row: `t${i}`, from: 0, to: from, name: 'waits', tone: 'gone' as const }] : []), { id: `b${i}`, row: `t${i}`, from, to: from + d.hold, name: split ? `day ${day}` : 'row', tone: 'now' as const }]
        })
        return [{ id: 'l', kind: 'lanes', title: 'The clock, in ms', rows: d.days.map((_, i) => ({ id: `t${i}`, name: `T${i + 1}` })), span: d.days.length * d.hold, bars }]
      }
      const longest = Math.max(...d.days.map((x) => d.days.filter((y) => y === x).length))
      n.step('One counter for all', `Each transaction changes the same row and holds its lock for ${d.hold} ms. So they go one after the other.`, lanes(false), { result: `${d.days.length * d.hold} ms for ${d.days.length} bookings` })
      n.step('One counter for each day', 'Only bookings for the same day still wait for each other.', lanes(true), { result: `${longest * d.hold} ms for ${d.days.length} bookings` })
      return n.done()
    },
  }),
}
