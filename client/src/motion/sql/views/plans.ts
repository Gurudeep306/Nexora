/*
  Plans and pages (chapter 12). Every number is measured by PostgreSQL while
  the notes are built, on the tables of sql/data/busy.sql. The function `look`
  in that file asks EXPLAIN ANALYZE and hands the plan out as rows.
    tree    a plan from the inside out, rows flowing up
    pages   the pages of a table, and those a query touches
    looks   nested loop, hash join and merge join on a few rows, looks counted
*/
import type { Answered } from '../../../sql/fill.ts'
import type { Cell, Rows } from '../../../sql/lens/trace.ts'
import { view, type Views } from '../../compiler/view.ts'
import '../../database/panels/register.ts'
import type { AnyPanel, GridPanel, PlanNode, PlanPanel } from '../../database/picture.ts'
import { net, type Panel, type Tone } from '../../network/picture.ts'
import type { RelTable } from '../panels.ts'
import { statement, table, tidy } from '../tables.ts'

type Words = [title: string, why: string]
const num = (n: number) => n.toLocaleString('en-US')
const some = (n: number, one: string) => `${num(n)} ${one}${n === 1 ? '' : 's'}`

/* ------------------------------------------------------------------ plans */

export interface Op { id: string; node: string; on: Cell; by: Cell; cond: string; guess: number; came: number; runs: number; removed: number; /** With those of its children. */ pages: number; own: number; extra: string; kids: string[] }
/** The rows of look() as operators, the top one first. */
export function operators(r: Rows): Op[] {
  const at = (row: Cell[], c: string) => row[r.cols.indexOf(c)]
  const ops = r.rows.map((x): Op => ({
    id: at(x, 'id')!, node: at(x, 'node')!, on: at(x, 'on_table'), by: at(x, 'by'), cond: at(x, 'cond') ?? '', guess: Number(at(x, 'guess')), came: Number(at(x, 'came')),
    runs: Number(at(x, 'runs')), removed: Number(at(x, 'removed') ?? 0), pages: Number(at(x, 'pages')), own: 0, extra: at(x, 'extra') ?? '', kids: [],
  }))
  for (const o of ops) o.kids = ops.filter((k) => k.id.length === o.id.length + 1 && k.id.startsWith(o.id)).map((k) => k.id)
  for (const o of ops) o.own = o.pages - ops.filter((k) => o.kids.includes(k.id)).reduce((s, k) => s + k.pages, 0)
  return ops
}
/** From the inside out: children before their parent. The hash table of a join is filled before the other input is asked. */
const inside = (ops: Op[], id = ops[0].id): Op[] => {
  const o = ops.find((x) => x.id === id)!
  const kids = o.node.startsWith('Hash') && o.kids.length === 2 ? [...o.kids].reverse() : o.kids
  return [...kids.flatMap((k) => inside(ops, k)), o]
}
const rowsOf = (o: Op) => Math.round(o.came * o.runs)
const WHAT: Record<string, string> = {
  'Seq Scan': 'It reads the table from the first page to the last.',
  'Index Scan': 'It finds the place in the index and then goes to the row in the table.',
  'Index Only Scan': 'It reads the index only. All that is asked for stands there.',
  'Bitmap Index Scan': 'It collects from the index on which pages the rows are.',
  'Bitmap Heap Scan': 'It visits each of these pages once, in the order of the table.',
  Hash: 'It puts the rows into a hash table in memory.',
  'Hash Join': 'Each row looks into the hash table for its partner.',
  'Nested Loop': 'For each row of the first input it runs the second one again.',
  'Merge Join': 'Both inputs are sorted. It reads them side by side.',
  Sort: 'It puts the rows in order. For that it must have all of them first.',
  Limit: 'It stops as soon as it has enough rows.',
  Aggregate: 'It works out one value from all the rows that arrive.',
  'Hash Aggregate': 'It keeps one entry for each group in memory.',
  'Group Aggregate': 'The rows arrive sorted, so each group is finished before the next begins.',
  Memoize: 'It remembers the answers it has had, so that no question is asked twice.',
  Materialize: 'It keeps the rows for the next round.',
  Unique: 'It drops equal neighbours.',
  Result: 'It hands out the answer.',
  'CTE Scan': 'It goes through the rows that were kept for the name in WITH.',
  WindowAgg: 'It works out a value for each row from its neighbours.',
  'Incremental Sort': 'The rows arrive half sorted. It sorts one small piece after another.',
  'Hash Join Semi': 'It keeps a row as soon as one partner is found.',
  'Hash Join Anti': 'It keeps a row when no partner is found.',
}
const flow = (n: number): 1 | 2 | 3 | 4 => (n < 50 ? 1 : n < 1000 ? 2 : n < 10000 ? 3 : 4)

interface Tree extends Answered {
  start: string
  /** One plan, or several among which the reader chooses. `ask` is a name in `asks`; `sql` is what stands on the stage. */
  plans: { name: string; ask: string; sql: string; /** By the id of the operator (p, p0, p00 …): words in place of the usual ones. */ say?: Record<string, Words>; end: Words }[]
  label?: string
  /** What stands over an operator: the rows that came, the guess beside them, or the pages it read. */
  show?: 'rows' | 'guess' | 'pages'
}
const treeOf = (ops: Op[], done: Op[], now: Op | undefined, show: Tree['show'], tone?: (o: Op) => Tone | undefined): PlanPanel => ({
  id: 'plan', kind: 'plan', beside: true, root: ops[0].id,
  nodes: ops.map((o): PlanNode => {
    const known = done.includes(o)
    const note = show === 'pages' ? some(o.own, 'page') : show === 'guess' ? `${num(o.guess)} expected, ${num(o.came)} came` : some(rowsOf(o), 'row')
    return { id: o.id, label: o.on ? `${o.node}: ${o.on}` : o.node, note: known ? note : '\u00a0', children: o.kids.length ? o.kids : undefined, flow: known ? flow(rowsOf(o)) : undefined, tone: tone?.(o) ?? (o === now ? 'now' : undefined) }
  }),
})

/* ------------------------------------------------------------------ pages */

interface Pages extends Answered {
  start: string
  /** The table and how many pages it has: asks.size, one number. */
  table: string
  label?: string
  plans: {
    name: string
    sql: string
    /** Names in `asks`: page numbers read, page numbers that hold rows of the answer, and the plan. */
    read: string
    use?: string
    plan: string
    say: Words
    end: Words
  }[]
}
const WIDE = 20
/** Page numbers as rectangles of the grid: neighbours in one line are one. */
function areas(ps: number[], tone: Tone): GridPanel['areas'] {
  const out: GridPanel['areas'] = []
  for (const p of [...ps].sort((a, b) => a - b)) {
    const [r, c] = [Math.floor(p / WIDE), p % WIDE]
    const last = out.at(-1)
    if (last && last.r[0] === r && last.c[1] === c) last.c = [last.c[0], c + 1]
    else out.push({ id: `${tone}.${p}`, c: [c, c + 1], r: [r, r + 1], tone })
  }
  return out
}
const numbers = (r: Rows) => r.rows.map((x) => Number(x[0]))

/* ------------------------------------------------------------------ looks */

interface Looks extends Answered {
  /** asks.a and asks.b: two small tables; the first column of both is the one they are joined by. */
  names: [string, string]
  start: string
}
const WAYS = [['nested', 'Nested loop'], ['hash', 'Hash join'], ['merge', 'Merge join']] as [string, string][]

const choose = <R extends { name: string }>(d: { plans: R[]; label?: string }) => (d.plans.length > 1 ? [{ kind: 'choice' as const, key: 'run', label: d.label ?? 'The query', options: d.plans.map((r): [string, string] => [r.name, r.name]) }] : [])
const chosen = <R extends { name: string }>(d: { plans: R[] }, input: Record<string, string>) => d.plans.find((r) => r.name === input.run) ?? d.plans[0]
const show = (ps: (AnyPanel | false | undefined)[]) => ps.filter(Boolean) as unknown as Panel[]

export const views: Views = {
  tree: view<Tree>({
    problems: (d) => (d.start && d.plans?.length ? d.plans.flatMap((r) => (d.got?.[r.ask] && r.sql && r.end?.length === 2 ? Object.keys(r.say ?? {}).filter((k) => !d.got![r.ask].rows.some((x) => x[0] === k)).map((k) => `run “${r.name}”: there is no operator ${k}`) : [`run “${r.name}” needs "ask" (a name in asks), "sql" and "end"`])) : ['data needs "start" and "plans"']),
    controls: choose,
    make: (d, input) => {
      const f = net('A plan, from the inside out', 'SQL')
      const run = chosen(d, input)
      const ops = operators(d.got![run.ask])
      const list = inside(ops)
      const q = statement('q', tidy(run.sql))
      f.step('The plan stands ready', d.start, show([q, treeOf(ops, [], undefined, d.show)]))
      list.forEach((o, i) => {
        const [title, why] = run.say?.[o.id] ?? [
          o.on ? `${o.node} on ${o.on}` : o.node,
          [WHAT[o.node] ?? '', o.removed && o.runs === 1 ? `${some(o.removed, 'row')} did not fit and ${o.removed === 1 ? 'was' : 'were'} dropped.` : '', o.runs > 1 ? `It ran ${num(o.runs)} times.` : ''].filter(Boolean).join(' '),
        ]
        const result = d.show === 'guess' ? `${num(o.guess)} expected, ${num(o.came)} came` : o.own && d.show === 'pages' ? some(o.own, 'page') : `${some(rowsOf(o), 'row')}${o.own ? `, ${some(o.own, 'page')} read` : ''}`
        f.step(title, why, show([q, treeOf(ops, list.slice(0, i + 1), o, d.show)]), { result })
      })
      // Where to look: the step that read most, or the guesses that were far off.
      const most = list.reduce((a, b) => (b.own > a.own ? b : a))
      const off = (o: Op) => Math.max(o.guess, o.came) >= 2 * Math.max(1, Math.min(o.guess, o.came))
      f.step(run.end[0], run.end[1], show([q, treeOf(ops, list, undefined, d.show, (o) => (d.show === 'guess' ? (off(o) ? 'bad' : 'done') : o === most && o.own > 20 ? 'now' : 'done'))]), d.show === 'guess' ? {} : { result: `${some(ops[0].pages, 'page')} in all` })
      return f.done()
    },
  }),

  pages: view<Pages>({
    problems: (d) => (d.start && d.table && d.got?.size && d.plans?.length ? d.plans.flatMap((r) => (d.got![r.read] && d.got![r.plan] && (!r.use || d.got![r.use]) && r.say?.length === 2 && r.end?.length === 2 ? [] : [`run “${r.name}” needs "read" and "plan" (names in asks), "say" and "end"`])) : ['data needs "start", "table", asks.size and "plans"']),
    controls: choose,
    make: (d, input) => {
      const f = net('The pages of a table', 'SQL')
      const run = chosen(d, input)
      const size = numbers(d.got!.size)[0]
      const ops = operators(d.got![run.plan])
      const read = numbers(d.got![run.read])
      const use = run.use ? numbers(d.got![run.use]) : read
      const index = ops.filter((o) => o.by)
      // An index scan reads the index and the table in one step: what is not a page of the table is one of the index.
      const mine = index.reduce((s, o) => s + o.own, 0) - (index.some((o) => o.node === 'Index Scan') ? Math.min(read.length, index.reduce((s, o) => s + o.own, 0)) : 0)
      const all = ops[0].pages
      const q = statement('q', tidy(run.sql))
      const rows = Math.ceil(size / WIDE)
      const grid = (parts: GridPanel['areas']): GridPanel => ({ id: 'grid', kind: 'grid', beside: true, cols: { name: `${d.table}: ${num(size)} pages`, n: WIDE }, rows: { name: '', n: rows }, areas: [...parts, ...(size % WIDE ? [{ id: 'none', c: [size % WIDE, WIDE] as [number, number], r: [rows - 1, rows] as [number, number], tone: 'gone' as Tone }] : [])] })
      f.step('One square is one page', d.start, show([q, grid([])]))
      const seen = read.filter((p) => !use.includes(p))
      f.step(run.say[0], run.say[1], show([q, grid([...areas(seen, 'seen'), ...areas(use, 'now')])]), { result: index.length ? `${some(mine, 'page')} of the index, ${some(read.length, 'page')} of the table` : `${some(read.length, 'page')} read` })
      f.step(run.end[0], run.end[1], show([q, grid([...areas(seen, 'seen'), ...areas(use, 'done')])]), { result: `${some(all, 'page')} touched${index.length ? ` instead of ${num(size)}` : ''}` })
      return f.done()
    },
  }),

  looks: view<Looks>({
    problems: (d) => (d.got?.a && d.got.b && d.names?.length === 2 && d.start ? (new Set(d.got.b.rows.map((r) => r[0])).size === d.got.b.rows.length ? [] : ['the first column of asks.b must be a key']) : ['data needs asks.a, asks.b, two "names" and "start"']),
    controls: () => [{ kind: 'choice', key: 'way', label: 'The way', options: WAYS }],
    make: (d, input) => {
      const way = input.way ?? 'nested'
      const f = net('Three ways to join', 'SQL')
      const [a, b] = [d.got!.a, d.got!.b]
      const sorted = (r: Rows): Rows => ({ ...r, rows: [...r.rows].sort((x, y) => Number(x[0]) - Number(y[0])) })
      const [left, right] = way === 'merge' ? [sorted(a), sorted(b)] : [a, b]
      const tint = (t: RelTable, now: number[], seen: number[] = []): RelTable => ({ ...t, rows: t.rows.map((r, i) => ({ ...r, tone: now.includes(i) ? 'now' : seen.includes(i) ? 'seen' : undefined })) })
      const L = (now: number[] = [], seen: number[] = []) => tint(table('a', left, d.names[0], [left.cols[1]]), now, seen)
      const R = (now: number[] = [], seen: number[] = []) => tint(table('b', right, d.names[1]), now, seen)
      const found: [Cell, Cell][] = []
      const out = (): RelTable => ({ id: 'out', name: 'joined', cols: [{ name: left.cols[1] }, { name: right.cols[1] }], rows: found.map(([x, y], i) => ({ id: String(x), cells: [x, y], tone: i === found.length - 1 ? 'now' : undefined })) })
      const rel = (tables: RelTable[], links?: [string, string][]) => ({ id: 'rel', kind: 'rel', tables, links: links?.map(([x, y]) => ({ a: x, b: y, tone: 'now' })) }) as unknown as Panel
      const link = (i: number, j: number): [string, string][] => [[`a:${left.rows[i][1]}`, `b:${right.rows[j][0]}`]]
      let looks = 0
      const said = () => ({ result: some(looks, 'look') })
      const [n, m] = [left.rows.length, right.rows.length]
      f.step('Which rows belong together?', d.start, [rel([L(), R(), out()])])
      if (way === 'nested') {
        left.rows.forEach((r, i) => {
          looks += m
          const j = right.rows.findIndex((x) => x[0] === r[0])
          if (j >= 0) found.push([r[1], right.rows[j][1]])
          f.step(`${left.cols[0]} ${r[0]}: look at all ${m} rows`, i ? 'The next row, and again from the top.' : 'Take one row of the left table and go through the whole right table.', [rel([L([i]), R(j >= 0 ? [j] : [], right.rows.map((_, k) => k)), out()], j >= 0 ? link(i, j) : [])], said())
        })
        f.step(`${n} times ${m}`, 'Ten times as many rows on both sides make a hundred times as many looks. With an index on the right side each search is short, and the loop is good again.', [rel([L(), R(), out()])], said())
      } else if (way === 'hash') {
        const drawers = 3
        const drawer = (v: Cell) => Number(v) % drawers
        const H = (upto: number, now?: number): RelTable => ({ id: 'h', name: 'hash table', cols: [{ name: 'drawer' }, { name: right.cols[0] }], rows: Array.from({ length: drawers }, (_, k) => ({ id: String(k), cells: [String(k), right.rows.slice(0, upto).filter((x) => drawer(x[0]) === k).map((x) => x[0]).join(', ')], tone: k === now ? 'now' as const : undefined })) })
        looks += m
        f.step('Fill the drawers', `Each row of ${d.names[1]} goes into a drawer. The number divided by ${drawers} leaves a rest: that is the drawer.`, [rel([L(), R(right.rows.map((_, k) => k)), H(m)])], said())
        left.rows.forEach((r, i) => {
          looks += 1
          const j = right.rows.findIndex((x) => x[0] === r[0])
          if (j >= 0) found.push([r[1], right.rows[j][1]])
          f.step(`${left.cols[0]} ${r[0]}: drawer ${drawer(r[0])}`, i ? 'Work out the drawer, open it, take the partner.' : 'Now the left table. One look into one drawer is enough.', [rel([L([i]), H(m, drawer(r[0])), out()])], said())
        })
        f.step(`${m} plus ${n}`, 'Each table is read once. The price is the memory for the hash table, so PostgreSQL takes the smaller table for it. It works only for =.', [rel([L(), H(m), out()])], said())
      } else {
        let [i, j] = [0, 0]
        while (i < n && j < m) {
          looks += 1
          const [x, y] = [Number(left.rows[i][0]), Number(right.rows[j][0])]
          const both = x === y
          if (both) found.push([left.rows[i][1], right.rows[j][1]])
          f.step(both ? `${x} = ${y}: a pair` : `${x} and ${y}: no pair`, both ? 'Move the left finger. The next booking may be of the same passenger.' : x > y ? 'The right finger stands at the smaller number, so it moves on.' : 'The left finger stands at the smaller number, so it moves on.', [rel([L([i], [...Array(i).keys()]), R([j], [...Array(j).keys()]), out()], both ? link(i, j) : [])], said())
          if (both || x < y) i++
          else j++
        }
        f.step('Both fingers went down once', 'No row is looked at twice. But both tables must be sorted first. That is free if an index already gives this order.', [rel([L(), R(), out()])], said())
      }
      return f.done()
    },
  }),
}
