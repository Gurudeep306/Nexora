/* The extra chapters on PostgreSQL. Every plan, message and number was answered by a real one: ../postgres.data.ts, written by scripts/gate-notes/postgres.mjs. */
import { view, type Views } from '../../compiler/view.ts'
import { POSTGRES } from '../postgres.data.ts'
import { db, type AnyPanel, type PlanNode, type Tone } from '../picture.ts'
import { RAILWAY, type RailTable } from '../railway.ts'

/** One operator of a real plan, as scripts/gate-notes/postgres.mjs keeps it. */
export interface PgPlan {
  node: string
  table?: string
  index?: string
  first: number
  cost: number
  guess: number
  rows?: number
  loops?: number
  removed?: number
  pages?: number
  conds?: string[][]
  kids?: PgPlan[]
}
interface Query { name: string; sql: string; plan?: PgPlan; rows?: (string | number)[][]; error?: string }
interface Slot { slot: number; state: string; at: number; bytes: number; pnr?: number; status?: string; next?: number }

const LIFE = POSTGRES.life as Query[]
const num = (n: number) => n.toLocaleString('en-US')
const rows = (n: number) => `${num(n)} ${n === 1 ? 'row' : 'rows'}`

/** The operators with ids by their place in the tree: p, p0, p00. */
export function planNodes(p: PgPlan, note: (p: PgPlan) => string, tone?: (p: PgPlan) => Tone | undefined, id = 'p'): PlanNode[] {
  const kids = p.kids ?? []
  return [
    { id, label: p.table ? `${p.node}: ${p.table}` : p.node, note: note(p), children: kids.length ? kids.map((_, i) => `${id}${i}`) : undefined, tone: tone?.(p) },
    ...kids.flatMap((k, i) => planNodes(k, note, tone, `${id}${i}`)),
  ]
}
/** The columns of the tables that a text names: what the catalog is asked for. */
function named(sql: string) {
  const words = new Set(sql.match(/[a-z_]+/g))
  return (Object.keys(RAILWAY) as RailTable[]).filter((t) => words.has(t)).flatMap((t) => RAILWAY[t].cols.filter((c) => words.has(c.name)).map((c) => ({ id: `${t}-${c.name}`, cells: [t, c.name, c.type ?? ''] })))
}

const PARTS = ['Parser', 'Analyzer', 'Planner', 'Executor']
const HEAD = 24 // bytes of the page header, before the line pointers

export const views: Views = {
  /** From the text of a query to its rows, or to the part that refuses it. */
  life: view<{ queries: string[] }>({
    controls: (d) => [{ kind: 'choice', key: 'q', label: 'Query', options: d.queries.map((x): [string, string] => [x, x]) }],
    problems: (d) => d.queries.filter((x) => !LIFE.some((q) => q.name === x)).map((x) => `there is no query ${x} in postgres.data.ts`),
    make: (d, input) => {
      const q = LIFE.find((x) => x.name === (input.q ?? d.queries[0]))!
      const n = db('The way of a query')
      const done: string[] = []
      const stops = q.error ? (q.error.startsWith('syntax') ? 0 : q.error.startsWith('column') ? 1 : 3) : 9
      const track = (at: number): AnyPanel => ({ id: 'parts', kind: 'table', beside: true, cols: ['Part', 'What it hands on'], rows: PARTS.map((p, i) => ({ id: p, cells: [p, done[i] ?? ''], tone: i === at ? (i === stops ? 'bad' : 'now') : i < at ? 'done' : undefined })) })
      const text = (tone?: Tone): AnyPanel => ({ id: 'plan', kind: 'plan', root: 'sql', nodes: [{ id: 'sql', label: q.sql, tone }] })
      const refuse = (i: number, title: string, why: string, first: AnyPanel) => {
        done[i] = 'an error'
        n.step(title, why, [first, track(i), { id: 'err', kind: 'table', cols: ['PostgreSQL answers'], rows: [{ id: 'e', cells: [`ERROR: ${q.error}`], tone: 'bad' }] }], { result: `stopped by the ${PARTS[i].toLowerCase()}` })
        return n.done()
      }
      n.step('A line of text arrives', 'It says which rows are wanted. It says nothing about how to find them.', [text('now'), track(-1)])
      if (stops === 0) return refuse(0, 'The parser stops it', 'The parser knows the grammar only. No statement may begin with this word. Nobody has asked yet whether the table exists.', text('bad'))
      done[0] = 'a tree of words'
      n.step('The parser checks the grammar', 'Are these words allowed in this order? The parser does not know which tables exist.', [text(), track(0)])
      const cols = named(q.sql)
      const catalog: AnyPanel = { id: 'cat', kind: 'table', cols: ['Table', 'Column', 'Type'], rows: cols.map((c) => ({ ...c, tone: 'now' as const })) }
      if (stops === 1) return refuse(1, 'The analyzer stops it', 'The grammar is fine: any name could stand there. But the catalog lists the columns of passenger, and this one is not among them.', text('bad'))
      done[1] = 'names with types'
      n.step('The analyzer looks up the names', 'The catalog says which tables and columns there are, and of which type. Now every name in the text means something.', [catalog, track(1)])
      const plan = (tone?: (p: PgPlan) => Tone | undefined): AnyPanel => ({ id: 'plan', kind: 'plan', root: 'p', nodes: planNodes(q.plan!, (p) => `guess: ${rows(p.guess)}`, tone) })
      done[2] = 'a plan'
      n.step('The planner chooses a way', q.plan!.kids ? 'It compares ways to read the tables and to join them, by guessed cost. This is the plan that PostgreSQL really chose.' : 'One table and no condition: the only way is to read all of it. The planner does not compute any value of a row.', [plan(() => 'now'), track(2)], { result: `guessed cost ${q.plan!.cost}` })
      if (stops === 3) {
        const at = RAILWAY.payment.rows.findIndex((r) => r[1] === 4103) + 1
        return refuse(3, 'The executor stops it', `Only here are values read. Row ${at} of payment has the number 4103, so the divisor is 0. Text, names and plan were all right.`, plan(() => 'bad'))
      }
      done[3] = rows(q.rows!.length)
      n.step('The executor runs the plan', 'It asks the top operator for one row after another. The text of the query is not read again.', [plan(() => 'done'), track(3), { id: 'out', kind: 'relations', tables: [{ id: 'answer', name: 'answer', cols: ['name'], rows: q.rows!.map((r, i) => ({ id: `r${i}`, cells: r, tone: 'now' as const })) }] }], { result: `${rows(q.rows!.length)} for the person who asked` })
      return n.done()
    },
  }),
  /** The same text over 8 and over 6000 rows. */
  sizes: view<Record<string, never>>({
    make: () => {
      const n = db('Same text, other plan')
      const seen: { id: string; cells: string[] }[] = []
      for (const s of POSTGRES.sizes as { rows: number; pages: number; plan: PgPlan }[]) {
        const p = s.plan
        seen.push({ id: `s${s.rows}`, cells: [num(s.rows), num(s.pages), p.node, num(p.pages!)] })
        n.step(`${num(s.rows)} passengers`, p.index
          ? `The table has ${s.pages} pages. Now the index pays: PostgreSQL goes down the tree of the primary key and then to the one page with the row.`
          : `The whole table is ${s.pages === 1 ? 'one page' : `${s.pages} pages`}. So the planner reads all of it, and ${p.removed} rows are thrown away. An index would cost more pages than it saves.`,
        [{ id: 'plan', kind: 'plan', root: 'p', nodes: planNodes(p, (x) => `${rows(x.rows!)} out`, () => 'now') },
          { id: 't', kind: 'table', cols: ['Rows', 'Pages', 'Plan', 'Pages used'], rows: seen.map((r, i) => ({ ...r, tone: i === seen.length - 1 ? 'now' as const : undefined })) }], { result: `${p.pages} of ${s.pages} ${s.pages === 1 ? 'page' : 'pages'} used` })
      }
      return n.done()
    },
  }),
  /** The bytes of page 0 of booking: as it is, after a cancellation, after VACUUM. */
  page: view<{ pnr: number }>({
    make: (d) => {
      const n = db('Page 0 of the table booking')
      const from = 7400 // the zoom begins here
      const S = POSTGRES.pages as Record<'start' | 'change' | 'clean', { lower: number; upper: number; size: number; slots: Slot[] }>
      const old = S.change.slots.find((s) => s.next)!
      const at = (p: (typeof S)['start'], hot: (s: Slot) => Tone | undefined): AnyPanel[] => {
        const used = p.slots.filter((s) => s.state === 'used')
        const pick = p.slots.filter((s) => s.slot <= 3 || s.slot >= 12)
        return [
          { id: 'page', kind: 'line', title: 'The whole page, in bytes', max: p.size, rows: [{ id: 'p', name: '', bars: [
            { id: 'head', from: 0, to: p.lower, label: '', tag: '', tone: 'now' },
            { id: 'free', from: p.lower, to: p.upper, label: `${num(p.upper - p.lower)} bytes free`, tag: 'free', tone: 'gone' },
            { id: 'rows', from: p.upper, to: p.size, label: 'rows', tag: '', tone: 'done' },
          ] }], ticks: [{ at: 0, label: '0' }, { at: p.size, label: num(p.size) }] },
          { id: 'end', kind: 'line', title: 'Its last bytes, enlarged', max: p.size - from, rows: [{ id: 'e', name: '', bars: used.map((s) => ({ id: `r${s.pnr ?? 'old'}`, from: s.at - from, to: s.at - from + s.bytes, label: '', tag: '', tone: hot(s) ?? ('done' as const) })) }], ticks: [{ at: 0, label: num(from) }, { at: p.size - from, label: num(p.size) }] },
          { id: 'slots', kind: 'table', title: 'Slots 1 to 3, and from 12 on', cols: ['Slot', 'Begins at', 'Bytes', 'Booking'], rows: pick.map((s) => ({ id: `s${s.slot}`, cells: [`${s.slot}`, s.state === 'used' ? num(s.at) : '', s.state === 'used' ? `${s.bytes}` : '', s.pnr ? `${s.pnr} ${s.status}` : s.next ? `old, see ${s.next}` : 'empty'], tone: hot(s) })) },
        ]
      }
      const last = S.start.slots.at(-1)!
      n.step('A page is 8192 bytes', `In front stand ${HEAD} bytes of header and a slot of 4 bytes for each of the ${S.start.slots.length} rows. The rows themselves fill the page from the end.`, at(S.start, () => undefined), { result: `${num(S.start.upper - S.start.lower)} bytes free` })
      n.step('A slot says where the row begins', `Slot ${last.slot} says: byte ${num(last.at)}, ${last.bytes} bytes. An index stores only “page 0, slot ${last.slot}”, so rows can move inside the page.`, at(S.start, (s) => (s.slot === last.slot ? 'now' : undefined)))
      n.step(`Booking ${d.pnr} is cancelled`, `PostgreSQL does not write over the row. It adds a new version in slot ${old.next}. The old one stays, because another transaction may still need it.`, at(S.change, (s) => (s.pnr === d.pnr ? 'now' : s.next ? 'bad' : undefined)), { result: `${num(S.change.upper - S.change.lower)} bytes free` })
      n.step('VACUUM cleans up', `Nobody can see the old version any more. Slot ${old.slot} becomes empty, and the rows move together. The other slots keep their numbers.`, at(S.clean, (s) => (s.state === 'unused' ? 'gone' : undefined)), { result: `${num(S.clean.upper - S.clean.lower)} bytes free` })
      return n.done()
    },
  }),
  /** The same table read twice: what came from the buffer, and how much of it stays there. */
  scans: view<Record<string, never>>({
    controls: () => [{ kind: 'choice', key: 't', label: 'Table', options: POSTGRES.memory.scans.map((s): [string, string] => [s.name, `${num(s.pages)} pages`]) }],
    make: (_, input) => {
      const M = POSTGRES.memory
      const s = M.scans.find((x) => x.name === input.t) ?? M.scans[0]
      const n = db('One table, read twice')
      const big = s.pages > M.frames / 4
      const at = (k: number): AnyPanel[] => [
        { id: 'l', kind: 'line', title: `The ${num(s.pages)} pages of the table`, max: s.pages, rows: [
          ...s.runs.map((r, i) => ({ id: `r${i}`, name: `read ${i + 1}`, bars: i < k ? [
            ...(r.hit ? [{ id: `h${i}`, from: 0, to: r.hit, label: 'hits', tag: '', tone: 'done' as const }] : []),
            ...(r.read ? [{ id: `m${i}`, from: r.hit, to: s.pages, label: 'from disk', tag: 'disk', tone: 'bad' as const }] : []),
          ] : [] })),
          { id: 'left', name: 'stays', bars: k ? [{ id: 'k', from: 0, to: s.runs[k - 1].held, label: 'in memory', tag: '', tone: 'now' as const }] : [] },
        ], ticks: [{ at: 0, label: '0' }, { at: s.pages, label: num(s.pages) }] },
        { id: 't', kind: 'table', cols: ['', 'Hits', 'From disk', 'Stay'], rows: s.runs.slice(0, k).map((r, i) => ({ id: `t${i}`, cells: [`read ${i + 1}`, num(r.hit), num(r.read), num(r.held)], tone: i === k - 1 ? 'now' : undefined })) },
      ]
      const [a, b] = s.runs
      n.step('Nothing in memory yet', `The buffer of this server has ${num(M.frames)} frames of 8 KB: ${M.shared}. None of them holds a page of this table.`, at(0))
      n.step('The first time', big ? `All ${num(a.read)} pages come from the disk. Yet only ${num(a.held)} of them stay. For a table larger than a quarter of the buffer, PostgreSQL uses the same few frames again and again.` : `All ${num(a.read)} pages come from the disk, and all of them stay.`, at(1), { result: `${num(a.read)} pages from disk` })
      n.step('The second time', big ? `Only ${num(b.hit)} pages are hits. That is the price. The gain: this one scan did not push out the pages of everybody else.` : 'Every page is a hit. The disk is not touched.', at(2), { result: `${num(b.read)} pages from disk` })
      return n.done()
    },
  }),
}
