/* Transactions as sessions of a real database: the SQL of each one, what comes back, and the rows of the train bookings under their hands. */
import { view, type Views } from '../../compiler/view.ts'
import { db, type AnyPanel, type Relation, type SessionsPanel, type Tone, type Value } from '../picture.ts'
import { dayText, rail, type RailTable } from '../railway.ts'
import { isSerial, transactions } from '../rules/schedule.ts'
import { run, script, serialEnds, value, type After, type Move, type Store } from '../rules/run.ts'
import { numbers, order } from './words.ts'

/** What an item of the script is in the database: a number in a cell, or a row that has a few states, counted from 0. */
interface Place {
  table: RailTable
  /** The key of the row, as rail() writes it: "29101-15Jan". */
  row: string
  /** The column with the number. */
  col?: string
  /** For each state: the columns that change, or null for "this row is not there". */
  states?: (Record<string, Value> | null)[]
  /** Its name in the last table. */
  name: string
  /** What stands there in the last table, for each state. */
  words?: string[]
  /** The statement that writes it; {v} is the new number. */
  sql: string
  /** What the write does, and why, for a row with states. */
  did?: string
  why?: string
}
interface Told {
  about: string
  /** "Asha": who sits at the session. */
  who?: Record<string, string>
  start: Store
  places: Record<string, Place>
  show: { table: RailTable; cols: string[]; rows: string[] }[]
  /** What must stay true, worked out from the items: "S - T + 2" must be 2. */
  rule?: { name: string; expr: string; want: number }
  /** `end`: the words of the last step, where the values alone do not tell the story. */
  runs: { name: string; script: string; start?: Store; end?: [title: string, why: string]; /** Read and write are one statement: UPDATE … SET n = n - 1. */ one?: boolean }[]
  /** Each statement stands for itself: no BEGIN, and the power fails after the last step. */
  cut?: { title: string; why: string; result: string; need: [title: string, why: string] }
  /** Do not name the trouble on the way. */
  quiet?: boolean
}

const same = (a: Store, b: Store) => Object.keys(a).every((x) => a[x] === b[x])
const shown = (p: Place, v: number) => p.words?.[v] ?? numbers(v)
const where = (p: Place) => `SELECT ${p.col} FROM ${p.table} WHERE\u00a0…`

/** The tables on the stage after a step. */
function tables(d: Told, store: Store, lit?: { item: string; tone: Tone }): Relation[] {
  return d.show.map((s) => {
    const base = rail(s.table, { cols: s.cols, rows: s.rows })
    const rows = s.rows.flatMap((id) => {
      const here = Object.entries(d.places).filter(([, p]) => p.table === s.table && p.row === id)
      let cells = base.rows.find((r) => r.id === id)?.cells
      const tones: (Tone | undefined)[] = s.cols.map(() => undefined)
      for (const [x, p] of here) {
        const now = p.states ? p.states[store[x]] : { [p.col!]: store[x] }
        if (now === null) return []
        cells = s.cols.map((c, i) => (c in now ? now[c] : (cells?.[i] ?? null)))
        if (lit?.item === x) s.cols.forEach((c, i) => { if (c in now) tones[i] = lit.tone })
      }
      if (!cells) throw new Error(`${s.table} has no row ${id}`)
      return [{ id, cells: cells.map((v) => (typeof v === 'string' && /^\d{4}-\d\d-\d\d$/.test(v) ? dayText(v) : v)), tones }]
    })
    return { ...base, rows }
  })
}

/** Where the number of an item stands, for an answer that flies out of it. */
function cell(d: Told, p: Place): string | undefined {
  const at = d.show.find((s) => s.table === p.table && s.rows.includes(p.row) && s.cols.includes(p.col!))
  return at && `r.${rail(at.table, { cols: at.cols, rows: at.rows }).id}.${p.row}.${at.cols.indexOf(p.col!)}`
}

/** The words of a step. */
function tell(d: Told, moves: Move[], i: number, now: After, was: Store, known: Store): [string, string] {
  const m = moves[i]
  if (m.act === 'c') return [`${m.t} commits`, `${m.t} is finished, and its changes count.`]
  if (m.act === 'a') return [`${m.t} rolls back`, `Everything that ${m.t} wrote is taken back. The rows stand as if it had never come.`]
  const p = d.places[m.item!]
  const saw = shown(p, now.value!)
  const by = now.trouble && moves[now.trouble.by]
  if (m.act === 'r') {
    const title = `${m.t} reads ${p.col} = ${saw}`
    if (now.trouble?.kind === 'dirty read') return [`${title}: a dirty read`, `${by!.t} wrote this number and has not committed. If ${by!.t} is taken back, ${m.t} has worked with a number that never counted.`]
    if (now.trouble) return [`${title}: another answer`, `An unrepeatable read. ${m.t} asked the same question twice, and ${by!.t} changed the row in between.`]
    return [title, `The program of ${m.t} remembers ${saw}. From now on it works with this copy and does not look at the row.`]
  }
  if (p.states) return [`${m.t} ${p.did}`, p.why ?? '']
  const sum = m.expr!.replace(m.item!, String(known[m.item!])).replace('-', '−').replace('*', '×')
  const how = known[m.item!] === undefined ? `${m.t} writes without looking.` : `It works out ${sum} = ${now.value} from its own copy.`
  if (now.trouble) return [`${m.t} writes ${p.col} = ${now.value}: a lost update`, `${how} It never saw the ${was[m.item!]} of ${by!.t}, and writes over it.`]
  return [`${m.t} writes ${p.col} = ${now.value}`, `${how} In the row it replaces ${was[m.item!]}.`]
}

export const sessionViews: Views = {
  sessions: view<Told>({
    problems: (d) => [
      ...d.runs.flatMap((r) => (script(r.script).length > 10 ? [`${r.name}: at most 10 steps`] : [])),
      ...Object.entries(d.places).flatMap(([x, p]) => [
        ...(d.start[x] === undefined ? [`${x} has no value at the start`] : []),
        ...(p.col && !p.states && rail(p.table, { cols: [p.col], rows: [p.row] }).rows.length !== 1 ? [`${p.table} has no row ${p.row}`] : []),
        ...(p.col && !p.states && rail(p.table, { cols: [p.col], rows: [p.row] }).rows[0]?.cells[0] !== d.start[x] ? [`${x} starts with ${d.start[x]}, and the database holds another number`] : []),
        ...(p.states && !p.did ? [`${x} needs “did”`] : []),
      ]),
    ],
    controls: (d) => (d.runs.length > 1 ? [{ kind: 'choice', key: 'run', label: 'Story', options: d.runs.map((r, i): [string, string] => [String(i), r.name]) }] : []),
    make: (d, input) => {
      const { script: text, name, start = d.start, end: said, one } = d.runs[Number(input.run ?? 0)]
      const moves = script(text)
      const ts = transactions(moves)
      const states = run(moves, start).map((x) => (d.quiet ? { ...x, trouble: undefined } : x))
      const n = db(name)
      const check = (s: Store, end = false): Relation[] => {
        if (!d.rule) return []
        const v = value(d.rule.expr, s)
        const tone: Tone | undefined = v === d.rule.want ? undefined : end ? 'bad' : 'now'
        return [{ id: 'k', name: 'rule of the train', cols: [d.rule.name, 'must be'], rows: [{ id: 'k', cells: [v, d.rule.want], tones: [tone, undefined] }] }]
      }
      const rows = (s: Store, lit?: { item: string; tone: Tone }, end = false): AnyPanel => ({ id: 'r', kind: 'relations', tables: [...tables(d, s, lit), ...check(s, end)] })
      const talk = (i: number, plain = false): SessionsPanel => ({
        id: 's', kind: 'sessions', beside: true, who: ts.map((t) => ({ id: t, name: d.who?.[t] ? `${t}: ${d.who[t]}` : t, tone: !plain && moves[i]?.t === t ? 'now' : undefined })),
        lines: [
          ...(d.cut ? [] : ts.map((t) => ({ id: `b${t}`, who: t, at: 0, does: 'BEGIN;' }))),
          ...moves.slice(0, i + 1).flatMap((m, k) => {
            if (one && m.act === 'r') return []
            const p = d.places[m.item!]
            const sql = m.act === 'c' ? 'COMMIT;' : m.act === 'a' ? 'ROLLBACK;' : m.act === 'r' ? `${where(p)};` : one && !p.states ? `UPDATE ${p.table} SET ${p.col} = ${m.expr!.replace(m.item!, p.col!)} WHERE\u00a0…;` : `${p.sql.replace('{v}', numbers(states[k].value!))};`
            const bad = states[k].trouble
            const from = m.act === 'r' && p.col && !plain ? cell(d, p) : undefined
            return [{ id: m.id, who: m.t, does: sql, says: m.act === 'r' ? shown(p, states[k].value!) : undefined, from, tone: plain ? undefined : k === i ? (bad ? 'bad' as const : 'now' as const) : states[i].trouble?.by === k ? 'seen' as const : undefined }]
          }),
        ],
      })
      n.step(d.cut ? 'Before' : 'Before the first step', d.about, [rows(start), talk(-1)])
      moves.forEach((m, i) => {
        if (one && m.act === 'r') return
        const was = i ? states[i - 1] : { store: start, known: {} as Record<string, Store> }
        const [title, why] = one && m.act === 'w' && !d.places[m.item!].states ? [`${m.t} takes one seat in one statement`, `The database reads ${was.store[m.item!]} and writes ${states[i].value} in one go. The row is locked until ${m.t} commits, so nobody comes in between.`] : tell(d, moves, i, states[i], was.store, was.known[m.t] ?? {})
        const undone = m.act === 'a' ? moves.findLast((o, k) => k < i && o.t === m.t && o.act === 'w')?.item : undefined
        const tone: Tone = states[i].trouble ? 'bad' : 'now'
        n.step(title, why, [rows(states[i].store, m.item ? { item: m.item, tone } : undone ? { item: undone, tone } : undefined), talk(i)])
      })
      const end = states.at(-1)!.store
      const last = moves.length - 1
      if (d.cut) {
        n.step(d.cut.title, d.cut.why, [rows(end, undefined, true), talk(last, true)], { result: d.cut.result })
        n.step(...d.cut.need, [rows(end, undefined, true), talk(last, true)])
        return n.done()
      }
      const items = Object.keys(d.places)
      const say = (x: string, v: number): Value => d.places[x].words?.[v] ?? v
      const ends = serialEnds(moves, start)
      const good = ends.filter((e) => same(e.store, end))
      const trouble = states.find((s) => s.trouble)?.trouble
      const compare: AnyPanel[] = [rows(end, undefined, true), talk(last, true), { id: 'c', kind: 'relations', tables: [{
        id: 'v', name: 'compare with one after the other', cols: ['order', ...items.map((x) => d.places[x].name)], rows: [
          { id: 'end', cells: ['here', ...items.map((x) => say(x, end[x]))], tone: good.length ? 'done' as const : 'bad' as const },
          ...ends.map((e, i) => ({ id: `o${i}`, cells: [e.order.length > 1 ? order(e.order) : `${e.order[0]} alone`, ...items.map((x) => say(x, e.store[x]))], tone: same(e.store, end) ? 'done' as const : undefined })),
        ],
      }] }]
      if (said) n.step(...said, [rows(end, undefined, true), talk(last, true)])
      else if (ts.length < 2) n.step(moves.at(-1)!.act === 'a' ? 'No trace is left' : 'All of it is done', moves.at(-1)!.act === 'a' ? 'All rows stand as before.' : 'The rule was broken for a moment in the middle. At the end it holds again.', [rows(end, undefined, true), talk(last, true)])
      else if (!good.length) n.step('No serial order gives this', `One after the other, the rows would hold other values.${trouble?.kind === 'lost update' ? ' One update is lost.' : ''}`, compare, { result: 'wrong' })
      else if (ends.length < 2) n.step('The rows are right, the reader is not', trouble ? `The database holds what ${ends[0].order[0]} alone would leave. But ${ends[0].order[0]} has seen a number that never counted, and has told somebody.` : 'The aborted transaction has left no trace.', compare)
      else n.step(isSerial(moves.filter((m) => m.act !== 'c')) ? 'One after the other' : 'The same as a serial run', `These are the values of ${good.map((e) => order(e.order)).join(' and of ')}.${trouble ? ` Still, there was ${trouble.kind === 'unrepeatable read' ? 'an' : 'a'} ${trouble.kind} on the way.` : ''}`, compare)
      return n.done()
    },
  }),
  /** One cancelled ticket and four accidents: memory, disk and log, without a property and with it. */
  letters: view<{ first?: Letter }>({
    controls: (d) => [{ kind: 'choice', key: 'letter', label: 'Take away', options: LETTERS.map(([l, w]): [string, string] => [l, w]), value: d.first ?? 'A' }],
    make: (d, input) => {
      const letter = (input.letter ?? d.first ?? 'A') as Letter
      const n = db(`Without ${LETTERS.find(([l]) => l === letter)![1].toLowerCase()}`)
      const total = (s: State | null) => (s ? String(s.seats + (s.ticket === 'CNF' ? 1 : 0) + 1) : 'lost')
      for (const s of STORIES[letter]) {
        const cell = (f: (x: State) => string) => [s.memory ? f(s.memory) : 'lost', f(s.disk)]
        const row = (id: keyof State, name: string, f: (x: State) => string) => ({ id, cells: [name, ...cell(f)], tone: s.lit?.includes(id) ? (s.dark ? 'bad' as const : s.mended ? 'done' as const : 'now' as const) : undefined })
        n.step(s.title, s.why, [
          { id: 'l', kind: 'bits', rows: [{ id: 'acid', cells: LETTERS.map(([l]) => ({ id: l, v: l, tone: l !== letter ? undefined : s.dark ? 'bad' : 'seen' })) }] },
          { id: 'v', kind: 'table', cols: ['', 'In memory', 'On the disk'], rows: [
            row('ticket', 'Ticket 4101', (x) => x.ticket), row('seats', 'seats_left', (x) => String(x.seats)), row('refund', 'Refund', (x) => (x.refund ? '540' : 'none')),
            { id: 'sum', cells: ['Free + booked', total(s.memory), total(s.disk)] },
          ] },
          { id: 'g', kind: 'table', beside: true, title: 'Log on the disk', cols: ['', 'Record'], rows: s.log.length ? s.log.map((k, i) => ({ id: k, cells: [String(i + 1), LOG[k]], tone: s.read ? 'now' as const : undefined })) : [{ id: 'none', cells: ['', 'empty'] }] },
        ], { result: s.result })
      }
      return n.done()
    },
  }),
}

const LETTERS = [['A', 'Atomicity'], ['C', 'Consistency'], ['I', 'Isolation'], ['D', 'Durability']] as const
type Letter = (typeof LETTERS)[number][0]
interface State { ticket: 'CNF' | 'CAN'; seats: number; refund: boolean }
const LOG = { t: 'T1 ticket 4101: CNF → CAN', s: 'T1 seats_left: 0 → 1', r: 'T1 refund: none → 540', c: 'T1 commit' }
interface Scene { title: string; why: string; memory: State | null; disk: State; lit?: (keyof State)[]; dark?: boolean; mended?: boolean; log: (keyof typeof LOG)[]; /** Recovery reads the log. */ read?: boolean; result?: string }
const OLD: State = { ticket: 'CNF', seats: 0, refund: false }
const HALF: State = { ...OLD, ticket: 'CAN' }
const NEW: State = { ticket: 'CAN', seats: 1, refund: true }
const FORGOT: State = { ...NEW, seats: 0 }
const GO: Scene = { title: 'Asha cancels ticket 4101', why: 'T1 has three changes to make: the ticket, the free seats, the refund. The train has two seats, so free + booked must be 2.', memory: OLD, disk: OLD, log: [] }
const STORIES: Record<Letter, Scene[]> = {
  A: [
    GO,
    { title: 'The ticket is cancelled', why: 'This change is on the disk already. The seat and the refund are still to come.', memory: HALF, disk: HALF, lit: ['ticket'], log: ['t'] },
    { title: 'The power fails', why: 'Memory is empty. On the disk the ticket is gone, the seat is not free, and Asha has no money back. Atomicity is broken.', memory: null, disk: HALF, lit: ['ticket', 'seats', 'refund'], dark: true, log: ['t'], result: 'half a cancellation' },
    { title: 'Recovery takes the half back', why: 'The log has no commit of T1. So the old value in the record is written back: CNF. All or nothing, and here it is nothing.', memory: OLD, disk: OLD, lit: ['ticket'], mended: true, log: ['t'], read: true, result: 'as before' },
  ],
  C: [
    GO,
    { title: 'The program has a mistake', why: 'It cancels the ticket and pays the money back. Its programmer forgot the free seat. It runs alone, and nothing crashes.', memory: FORGOT, disk: OLD, lit: ['ticket', 'refund'], log: ['t', 'r', 'c'] },
    { title: 'The database keeps the mistake', why: 'All of it happened, nobody disturbed it, and it is saved. Still free + booked is 1 for a train with 2 seats. Consistency is broken.', memory: FORGOT, disk: FORGOT, lit: ['seats'], dark: true, log: ['t', 'r', 'c'], result: 'a seat nobody can buy' },
    { title: 'Who guards it?', why: 'The programmer first: a transaction must be right when it runs alone. The database helps with the rules it was told, such as keys, foreign keys and CHECK.', memory: NEW, disk: NEW, lit: ['seats'], mended: true, log: ['t', 's', 'r', 'c'], result: 'the rule holds' },
  ],
  I: [
    GO,
    { title: 'The ticket is cancelled', why: 'T1 is in the middle of its work. That is normal, as long as nobody looks.', memory: HALF, disk: OLD, lit: ['ticket'], log: ['t'] },
    { title: 'T2 counts the seats now', why: 'T2 makes a report between two changes of T1: free + booked is 1. The train never had one seat. Isolation is broken.', memory: HALF, disk: OLD, lit: ['ticket', 'seats'], dark: true, log: ['t'], result: 'T2 reports 1, not 2' },
    { title: 'The database keeps them apart', why: 'With a lock on the rows, T2 reads only after T1 has finished. It sees all of the cancellation or nothing of it.', memory: NEW, disk: OLD, lit: ['ticket', 'seats', 'refund'], mended: true, log: ['t', 's', 'r', 'c'], result: 'T2 reports 2' },
  ],
  D: [
    GO,
    { title: 'Asha reads “cancelled”', why: 'All three changes are done, but only in memory. Suppose the system says “done” before anything is on the disk.', memory: NEW, disk: OLD, lit: ['ticket', 'seats', 'refund'], log: [] },
    { title: 'The power fails', why: 'Memory is empty, and the disk knows nothing of a cancellation that was promised. Durability is broken.', memory: null, disk: OLD, lit: ['ticket', 'seats', 'refund'], dark: true, log: [], result: 'a promise is broken' },
    { title: 'With the log, it is done again', why: 'A good system writes the log to the disk first, and only then says “done”. After the crash it finds the commit and repeats the changes.', memory: NEW, disk: NEW, lit: ['ticket', 'seats', 'refund'], mended: true, log: ['t', 's', 'r', 'c'], read: true, result: 'the cancellation is there' },
  ],
}
