/*
  Two people on one database (chapter 10), drawn as "sessions/run". PostgreSQL in
  the browser has a single connection, so NexoraDB runs the script: two sessions,
  row versions, locks and waits, step by step. Nobody types what a session sees:
  after every step the run is repeated on a fresh database and each open
  transaction is asked. content/gate-notes/_checks/sql/ch10_sessions.py runs the
  same scripts in two connections of a real PostgreSQL.
*/
import { database, type Database, type Outcome } from '../../../engineering/engines/db/core/database.ts'
import type { Value } from '../../../engineering/engines/db/core/storage.ts'
import { view, type Views } from '../../compiler/view.ts'
import { net, type LaneBar, type Panel, type StatesPanel } from '../../network/picture.ts'
import type { RelTable } from '../panels.ts'
import { statement } from '../tables.ts'

export type Level = 'read committed' | 'repeatable read' | 'serializable'
interface Said { title: string; why: string }
interface Turn extends Said {
  /** 0 or 1: a place in `who`. */
  by: number
  /** "CRASH": the server stops and starts again; every open transaction is gone. */
  sql: string
  /** Other words where another level makes another thing happen. */
  at?: Partial<Record<Level, Said>>
}
export interface Sessions {
  setup: string
  who: string[]
  /** One table, read by everybody after every step; ORDER BY its key. */
  watch: string
  /** The level of every BEGIN; with several the reader chooses, and the first is shown first. */
  levels?: Level[]
  /** What stands under the clock: the rows (at first), or the circle of who holds and who waits. */
  show?: 'rows' | 'circle'
  /** Rows show who has locked them. */
  locks?: boolean
  start: string
  steps: Turn[]
}
const NAME: Record<Level, string> = { 'read committed': 'Read Committed', 'repeatable read': 'Repeatable Read', serializable: 'Serializable' }

/** The statement as it is sent: the level is written into BEGIN. */
export const sent = (sql: string, level: Level) => (level === 'read committed' ? sql : sql.replace(/^BEGIN\b(?! ISOLATION)/i, `BEGIN ISOLATION LEVEL ${level.toUpperCase()}`))
const CRASH = 'CRASH'
const run = (db: Database, t: Turn, level: Level): Outcome => {
  if (t.sql !== CRASH) return db.exec(t.by + 1, sent(t.sql, level))
  db.crash()
  return { status: 'done', results: [{ command: 'the server starts again', columns: [], rows: [] }], error: null }
}
const written = (d: Sessions, t: Turn, level: Level) => (t.sql === CRASH ? '-- the power fails\n-- the server starts again' : `-- ${d.who[t.by]}\n${sent(t.sql, level)}`)
const text = (v: Value) => (v === null ? null : String(v))

export interface Now {
  outcome: Outcome
  /** Sessions whose waiting statement ended during this step. */
  woke: { by: number; outcome: Extract<Outcome, { status: 'done' }> }[]
  /** Transactions open after it: their own view of the table, null when they cannot be asked (waiting, or failed). */
  open: Map<number, string[][] | null>
  waiting: Set<number>
  cols: string[]
  committed: (string | null)[][]
  locks: ReturnType<Database['locks']>
  waits: ReturnType<Database['waits']>
}
const fresh = (d: Sessions) => {
  const db = database()
  db.query(d.setup)
  return db
}

/** The whole run: what each step does, and what everybody sees after it. */
export function play(d: Sessions, level: Level): Now[] {
  const db = fresh(d)
  const open = new Set<number>()
  const failed = new Set<number>()
  let before = new Set<number>()
  return d.steps.map((t, k) => {
    const outcome = run(db, t, level)
    const waiting = new Set(db.waits().map((w) => w.session - 1))
    const woke = [...before].filter((i) => !waiting.has(i)).map((by) => ({ by, outcome: db.outcome(by + 1) as Extract<Outcome, { status: 'done' }> }))
    if (t.sql === CRASH) [open, failed].forEach((s) => s.clear())
    if (/^BEGIN/i.test(t.sql)) open.add(t.by)
    if (/^(COMMIT|ROLLBACK)/i.test(t.sql)) [open, failed].forEach((s) => s.delete(t.by))
    for (const o of [{ by: t.by, outcome }, ...woke]) if (o.outcome.status === 'done' && o.outcome.error && open.has(o.by)) failed.add(o.by)
    before = waiting
    // Asking changes what a transaction may see later (its snapshot), so a copy of the run is asked.
    const ask = (s: number) => {
      const copy = fresh(d)
      for (const x of d.steps.slice(0, k + 1)) run(copy, x, level)
      const o = copy.exec(s, d.watch)
      if (o.status !== 'done' || o.error) throw new Error(`“${d.watch}” cannot be asked after step ${k + 1}`)
      return o.results[0]
    }
    const all = ask(99)
    return {
      outcome, woke, waiting,
      open: new Map([...open].map((i) => [i, waiting.has(i) || failed.has(i) ? null : (ask(i + 1).rows.map((r) => r.map(text)) as string[][])])),
      cols: all.columns.map((c) => c.name),
      committed: all.rows.map((r) => r.map(text)),
      locks: db.locks(),
      waits: db.waits(),
    }
  })
}

/** The word on a statement's bar: what it does, not the BEGIN before it. */
const short = (sql: string) => /^\s*(?:BEGIN\s*;\s*)?(\w+)/i.exec(sql)![1].toUpperCase()
/** One statement's end in a few words. */
export function told(name: string, o: Outcome): string {
  if (o.status === 'waiting') return `${name} waits`
  if (o.error) return `ERROR: ${o.error.message}`
  const r = o.results.at(-1)!
  if (!r.columns.length) return `${name}: ${r.command}`
  if (!r.rows.length) return `${name} gets no rows`
  if (r.rows.length === 1) return `${name} reads ${r.rows[0].map((v) => text(v) ?? 'NULL').join(', ')}`
  return `${name} gets ${r.rows.length} rows${r.columns.length === 1 ? `: ${r.rows.map((x) => text(x[0])).join(', ')}` : ''}`
}

const levelsOf = (d: Sessions): Level[] => d.levels ?? ['read committed']

export const views: Views = {
  run: view<Sessions>({
    problems: (d) => (d.setup && d.watch && d.start && d.who?.length === 2 && d.steps?.length ? (d.steps.flatMap((s, i) => (s.title && s.why && s.sql && (s.by === 0 || s.by === 1) ? [] : [`step ${i + 1} needs "by" (0 or 1), "sql", "title" and "why"`]))) : ['data needs "setup", "watch", "start", two names in "who", and "steps"']),
    controls: (d) => (levelsOf(d).length > 1 ? [{ kind: 'choice', key: 'level', label: 'Both transactions run at', options: levelsOf(d).map((l) => [l, NAME[l]]) }] : []),
    make: (d, input) => {
      const level = levelsOf(d).find((l) => l === input.level) ?? levelsOf(d)[0]
      const f = net('Two sessions', 'SQL')
      const ran = play(d, level)
      const n = d.steps.length
      const first = fresh(d).query(d.watch)[0]
      const start = { cols: first.columns.map((c) => c.name), rows: first.rows.map((r) => r.map(text)) }

      /** Bars of the clock: each statement in its tick; between them the transaction that is open, or the wait. */
      const bars: LaneBar[] = ran.flatMap((x, k) => d.who.flatMap((_, i): LaneBar[] => {
        const id = `${i}.${k}`
        const at = { id, row: String(i), from: k, to: k + 1 }
        if (d.steps[k].sql === CRASH) return [{ ...at, name: 'crash', short: 'x', tone: 'bad' }]
        if (d.steps[k].by === i) return [{ ...at, name: short(d.steps[k].sql), short: short(d.steps[k].sql).slice(0, 3), tone: x.outcome.status === 'done' && x.outcome.error ? 'bad' : undefined }]
        if (x.woke.some((w) => w.by === i)) return [{ ...at, name: 'goes on', short: 'on', tone: x.woke.find((w) => w.by === i)!.outcome.error ? 'bad' : 'done' }]
        if (x.waiting.has(i)) return [{ ...at, name: 'waits', hatch: true }]
        return x.open.has(i) ? [{ ...at, name: '', tone: 'seen' }] : []
      }))
      const clock = (k: number): Panel => ({
        id: 'clock', kind: 'lanes', span: n, now: k, ticks: [],
        rows: d.who.map((w, i) => ({ id: String(i), name: w, tone: k && d.steps[k - 1].by === i ? 'now' : undefined })),
        bars: bars.map((b) => (k && b.id === `${d.steps[k - 1].by}.${k - 1}` && !b.tone ? { ...b, tone: 'now' as const } : b)),
      })

      const base = (k: number) => (k ? ran[k - 1].committed : start.rows)
      const rows = (k: number): Panel => {
        const x = k ? ran[k - 1] : undefined
        const make = (id: string, name: string, all: (string | null)[][], was: (string | null)[][] | undefined, other?: (string | null)[][]): RelTable => {
          const old = new Map(was?.map((r) => [r[0], r]))
          const ref = new Map(other?.map((r) => [r[0], r]))
          return {
            id, name, cols: start.cols.map((c) => ({ name: c })),
            rows: all.map((r) => ({
              id: String(r[0]),
              tone: was && !old.has(r[0]) ? 'now' : other && !ref.has(r[0]) ? 'seen' : undefined,
              cells: r.map((v, j) => (old.has(r[0]) && old.get(r[0])![j] !== v ? { v, tone: 'now' as const } : ref.has(r[0]) && ref.get(r[0])![j] !== v ? { v, tone: 'seen' as const } : v)),
            })),
          }
        }
        const all = make('all', 'committed', base(k), k ? base(k - 1) : undefined)
        if (d.locks) {
          all.cols.push({ name: 'locked by' })
          for (const r of all.rows) {
            const by = x?.locks.find((l) => String(l.values[0]) === r.id)
            const was = k > 1 && ran[k - 2].locks.find((l) => String(l.values[0]) === r.id)
            r.cells.push(by ? { v: d.who[by.session - 1], tone: was && was.session === by.session ? 'seen' : 'now' } : '-')
          }
        }
        const own = d.locks ? [] : [...(x?.open ?? [])].sort((a, b) => a[0] - b[0]).flatMap(([i, seen]) => (seen ? [make(`own${i}`, `${d.who[i]} sees`, seen, (k > 1 && ran[k - 2].open.get(i)) || undefined, base(k))] : []))
        return { id: 'rel', kind: 'rel', beside: true, tables: [all, ...own] }
      }

      /** Rows and sessions in a ring: an arrow from a row to its holder, and from a session to the row it waits for. */
      const circle = (k: number): Panel => {
        const x = k ? ran[k - 1] : undefined
        const row = (v: unknown) => `row ${String(v)}`
        const [r1, r2] = start.rows.map((r) => row(r[0]))
        const waits = x?.waits ?? []
        const arrows: StatesPanel['arrows'] = [
          ...(x?.locks ?? []).map((l) => ({ a: row(l.values[0]), b: d.who[l.session - 1] })),
          ...waits.map((w) => ({ a: d.who[w.session - 1], b: row(w.row!.values[0]), tone: 'now' as const })),
        ]
        const dead = x?.outcome.status === 'done' && x.outcome.error?.code === '40P01'
        // The wait that closed the ring is refused at once, so it is no longer among the waits.
        if (dead) {
          const [me, held] = [d.who[d.steps[k - 1].by], ran[k - 2].locks]
          const other = held.find((l) => d.who[l.session - 1] !== me)!
          arrows.length = 0
          for (const l of held) arrows.push({ a: row(l.values[0]), b: d.who[l.session - 1], tone: 'bad' })
          arrows.push({ a: me, b: row(other.values[0]), tone: 'bad' })
          for (const w of ran[k - 2].waits) arrows.push({ a: d.who[w.session - 1], b: row(w.row!.values[0]), tone: 'bad' })
        }
        return {
          id: 'ring', kind: 'states', beside: true, arrows, markers: [],
          boxes: [{ id: d.who[0], at: [0, 0] }, { id: r2, at: [1, 0] }, { id: d.who[1], at: [1, 1] }, { id: r1, at: [0, 1] }].map((b) => ({ ...b, at: b.at as [number, number], tone: k && b.id === d.who[d.steps[k - 1].by] ? (dead ? 'bad' as const : 'now' as const) : undefined })),
        }
      }
      const under = d.show === 'circle' ? circle : rows

      f.step(level === 'read committed' ? 'Before' : `Before, at ${NAME[level]}`, d.start, [{ ...statement('q', written(d, d.steps[0], level)) }, under(0), clock(0)])
      d.steps.forEach((t, i) => {
        const [x, say] = [ran[i], t.at?.[level] ?? t]
        const results = [...(x.woke.length && !(x.outcome.status === 'done' && x.outcome.error) ? [] : [t.sql === CRASH ? (ran[i - 1]?.open.size ? 'The open transaction is gone' : 'The server starts again') : told(d.who[t.by], x.outcome)]), ...x.woke.map((w) => told(d.who[w.by], w.outcome))]
        const q = statement('q', written(d, t, level))
        const error = x.outcome.status === 'done' && x.outcome.error
        f.step(say.title, say.why, [{ ...q, lit: error ? [{ from: q.text.indexOf('\n') + 1, to: q.text.length, tone: 'bad' }] : [] }, under(i + 1), clock(i + 1)], { result: results.join(' · ') })
      })
      return f.done()
    },
  }),
}
