/*
  The constraints of the train bookings (client/src/sql/data/railway.sql) and what happens to one insert, update or delete: which
  constraint stops it, by the name that PostgreSQL gives it. No drawing here. tests/database-foundations.test.js runs the same changes
  on real PostgreSQL and compares the names.
*/
import type { Value } from '../picture.ts'
import { RAILWAY as DATA } from '../railway.data.ts'

export type RailName = keyof typeof DATA
export type Cells = Value[]
export type Data = Record<RailName, Cells[]>
type Get = (col: string) => Value

interface Check { name: string; /** Short enough for one line on a phone. */ rule: string; /** null is unknown, and unknown passes. */ holds: (g: Get) => boolean | null }
interface Unique { name: string; cols: string[] }
interface Foreign { name: string; cols: string[]; to: RailName; cascade?: boolean }
interface Rules { notNull: string[]; checks: Check[]; /** The primary key comes first. */ unique: Unique[]; foreign: Foreign[] }

const among = (col: string, all: string[]) => (g: Get) => (g(col) === null ? null : all.includes(String(g(col))))
export const RULES: Record<RailName, Rules> = {
  station: { notNull: ['code', 'name', 'city'], checks: [], unique: [{ name: 'station_pkey', cols: ['code'] }], foreign: [] },
  train: {
    notNull: ['train_no', 'name', 'from_code', 'to_code', 'departs'],
    checks: [{ name: 'train_check', rule: 'from_code <> to_code', holds: (g) => (g('from_code') === null || g('to_code') === null ? null : g('from_code') !== g('to_code')) }],
    unique: [{ name: 'train_pkey', cols: ['train_no'] }],
    foreign: [{ name: 'train_from_code_fkey', cols: ['from_code'], to: 'station' }, { name: 'train_to_code_fkey', cols: ['to_code'], to: 'station' }, { name: 'train_return_no_fkey', cols: ['return_no'], to: 'train' }],
  },
  fare: {
    notNull: ['train_no', 'class', 'amount'],
    checks: [{ name: 'fare_amount_check', rule: 'amount > 0', holds: (g) => (g('amount') === null ? null : Number(g('amount')) > 0) }, { name: 'fare_class_check', rule: 'class: SL, 3A, 2A, CC', holds: among('class', ['SL', '3A', '2A', 'CC']) }],
    unique: [{ name: 'fare_pkey', cols: ['train_no', 'class'] }],
    foreign: [{ name: 'fare_train_no_fkey', cols: ['train_no'], to: 'train' }],
  },
  seat: {
    notNull: ['train_no', 'seat_no', 'class'], checks: [],
    unique: [{ name: 'seat_pkey', cols: ['train_no', 'seat_no'] }],
    foreign: [{ name: 'seat_train_no_fkey', cols: ['train_no'], to: 'train', cascade: true }, { name: 'seat_train_no_class_fkey', cols: ['train_no', 'class'], to: 'fare' }],
  },
  run: {
    notNull: ['train_no', 'day', 'seats_left'],
    checks: [{ name: 'run_seats_left_check', rule: 'seats_left >= 0', holds: (g) => (g('seats_left') === null ? null : Number(g('seats_left')) >= 0) }],
    unique: [{ name: 'run_pkey', cols: ['train_no', 'day'] }],
    foreign: [{ name: 'run_train_no_fkey', cols: ['train_no'], to: 'train' }],
  },
  passenger: { notNull: ['pid', 'name', 'city'], checks: [], unique: [{ name: 'passenger_pkey', cols: ['pid'] }, { name: 'passenger_phone_key', cols: ['phone'] }], foreign: [] },
  booking: {
    notNull: ['pnr', 'pid', 'train_no', 'day', 'status'],
    checks: [
      { name: 'booking_check', rule: 'CNF has a seat, others none', holds: (g) => (g('status') === null ? null : (g('status') === 'CNF') === (g('seat_no') !== null)) },
      { name: 'booking_status_check', rule: 'status: CNF, WL, CAN', holds: among('status', ['CNF', 'WL', 'CAN']) },
    ],
    unique: [{ name: 'booking_pkey', cols: ['pnr'] }, { name: 'booking_train_no_day_seat_no_key', cols: ['train_no', 'day', 'seat_no'] }],
    foreign: [{ name: 'booking_pid_fkey', cols: ['pid'], to: 'passenger' }, { name: 'booking_train_no_day_fkey', cols: ['train_no', 'day'], to: 'run' }, { name: 'booking_train_no_seat_no_fkey', cols: ['train_no', 'seat_no'], to: 'seat' }],
  },
  payment: {
    notNull: ['pay_id', 'pnr', 'amount', 'method'],
    checks: [{ name: 'payment_method_check', rule: 'method: UPI, Card, Cash', holds: among('method', ['UPI', 'Card', 'Cash']) }],
    unique: [{ name: 'payment_pkey', cols: ['pay_id'] }],
    foreign: [{ name: 'payment_pnr_fkey', cols: ['pnr'], to: 'booking' }],
  },
}
export const TABLES = Object.keys(RULES) as RailName[]
export const colsOf = (t: RailName) => (DATA[t].cols as { name: string; type: string }[])
export const fresh = (): Data => structuredClone(Object.fromEntries(TABLES.map((t) => [t, DATA[t].rows]))) as unknown as Data
const at = (t: RailName, col: string) => colsOf(t).findIndex((c) => c.name === col)
export const get = (t: RailName, row: Cells): Get => (col) => row[at(t, col)]
export const keyOf = (t: RailName, row: Cells) => RULES[t].unique[0].cols.map((c) => get(t, row)(c))

export type Change = { kind: 'insert'; table: RailName; row: Cells } | { kind: 'update'; table: RailName; key: Cells; set: Record<string, Value> } | { kind: 'delete'; table: RailName; key: Cells }

/* --------------------------------------------------- what the reader types */

const MONTH = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec']
/** A typed value in the type of its column; `bad` when it has no such meaning: the domain refuses it. */
export function valued(type: string, text: string): { value: Value; bad?: true } {
  const s = text.trim().replace(/^'(.*)'$/, '$1')
  if (/^null$/i.test(s) || s === '') return { value: null }
  if (type === 'int') return /^[+-]?\d{1,9}$/.test(s) ? { value: Number(s) } : { value: s, bad: true }
  if (type === 'date') {
    const short = /^(\d{1,2}) ([a-z]{3})$/i.exec(s)
    const iso = short ? `2027-${String(MONTH.indexOf(short[2].toLowerCase()) + 1).padStart(2, '0')}-${short[1].padStart(2, '0')}` : s
    const d = /^\d{4}-\d\d-\d\d$/.test(iso) ? new Date(`${iso}T00:00:00Z`) : new Date(NaN)
    return !Number.isNaN(+d) && d.toISOString().slice(0, 10) === iso ? { value: iso } : { value: s, bad: true }
  }
  if (type === 'time') return /^([01]?\d|2[0-3]):[0-5]\d$/.test(s) ? { value: s.padStart(5, '0') } : { value: s, bad: true }
  return { value: s }
}
export interface Typed { change: Change; /** Columns whose value does not fit the type. */ bad: string[] }

const SAMPLE = 'Write “booking: 4114, 8, 29101, 16 Jan, C1-13, CNF”, “booking 4108: seat_no = C1-13” or “delete passenger 8”.'
/** One line: a new row, a change of a row, or a delete. */
export function read(line: string): Typed {
  const text = line.trim()
  const m = /^(delete\s+)?([a-z]+)\s*([^:]*)(?::\s*(.*))?$/i.exec(text)
  if (!m) throw new Error(SAMPLE)
  const table = m[2].toLowerCase() as RailName
  if (!TABLES.includes(table)) throw new Error(`There is no table ${m[2]}. The tables are ${TABLES.join(', ')}.`)
  const cols = colsOf(table)
  const key = RULES[table].unique[0].cols
  const keyed = (s: string) => {
    const parts = s.split(',').map((x) => x.trim()).filter(Boolean)
    if (parts.length !== key.length) throw new Error(`A row of ${table} is named by ${key.join(' and ')}, such as “${keyOf(table, DATA[table].rows[0] as unknown as Cells).join(', ')}”.`)
    const out = parts.map((p, i) => valued(cols.find((c) => c.name === key[i])!.type, p).value)
    if (!fresh()[table].some((r) => String(keyOf(table, r)) === String(out))) throw new Error(`There is no ${table} ${parts.join(', ')}. A change needs a row that is there.`)
    return out
  }
  if (m[1]) return { change: { kind: 'delete', table, key: keyed(m[3]) }, bad: [] }
  if (m[4] === undefined) throw new Error(SAMPLE)
  if (m[3].trim()) {
    const set: Record<string, Value> = {}
    const bad: string[] = []
    const k = keyed(m[3])
    for (const p of m[4].split(',')) {
      const [name, ...v] = p.split('=').map((x) => x.trim())
      const c = cols.find((x) => x.name === name)
      if (!c) throw new Error(`${table} has no column ${name || '…'}. Its columns are ${cols.map((x) => x.name).join(', ')}.`)
      if (v.length !== 1) throw new Error(`Write ${name} = and the new value.`)
      const got = valued(c.type, v[0])
      set[name] = got.value
      if (got.bad) bad.push(name)
    }
    return { change: { kind: 'update', table, key: k, set }, bad }
  }
  const parts = m[4].split(',')
  if (parts.length !== cols.length) throw new Error(`${table} has ${cols.length} columns: ${cols.map((c) => c.name).join(', ')}. You gave ${parts.length} ${parts.length === 1 ? 'value' : 'values'}.`)
  const got = parts.map((p, i) => valued(cols[i].type, p))
  return { change: { kind: 'insert', table, row: got.map((g) => g.value) }, bad: cols.filter((_, i) => got[i].bad).map((c) => c.name) }
}

/* ------------------------------------------------------------ the checks */

export type Stop =
  | { kind: 'type'; col: string }
  | { kind: 'not null'; col: string }
  | { kind: 'check'; name: string; rule: string }
  | { kind: 'unique'; name: string; cols: string[]; primary: boolean; /** The row that has these values already. */ met: Cells }
  | { kind: 'foreign'; name: string; cols: string[]; to: RailName }
  /** Another table points at the row that goes away or gets a new key. */
  | { kind: 'in use'; name: string; from: RailName; cols: string[]; rows: Cells[]; /** The table whose row is in use, and that row: after a cascade not the first one. */ of: RailName }
export interface Verdict { row?: Cells; before?: Cells; stop?: Stop; /** Rows that go too. */ also: { table: RailName; row: Cells }[]; after: Data }

const agree = (a: Cells, b: Cells) => a.every((v, i) => v !== null && v === b[i])
const pick = (t: RailName, row: Cells, cols: string[]) => cols.map((c) => get(t, row)(c))
/** The key that a foreign key meets on the other side. */
const target = (f: Foreign) => RULES[f.to].unique[0].cols

export function judge({ change: c, bad }: Typed): Verdict {
  const data = fresh()
  const t = c.table
  const rules = RULES[t]
  const old = c.kind === 'insert' ? undefined : data[t].find((r) => String(keyOf(t, r)) === String(c.key))
  if (c.kind !== 'insert' && !old) throw new Error(`There is no such row in ${t}.`)
  const row = c.kind === 'insert' ? c.row : c.kind === 'update' ? old!.map((v, i) => { const name = colsOf(t)[i].name; return Object.hasOwn(c.set, name) ? c.set[name] : v }) : undefined
  const no = (stop: Stop): Verdict => ({ row, before: old, stop, also: [], after: fresh() })
  /** Foreign keys of any table that point at rows of `of` which are gone now. */
  const used = (of: RailName, lost: Cells[]): Stop | undefined => {
    for (const from of TABLES) for (const f of RULES[from].foreign) if (f.to === of) {
      const rows = data[from].filter((r) => lost.some((l) => agree(pick(from, r, f.cols), pick(of, l, target(f)))))
      if (rows.length) return { kind: 'in use', name: f.name, from, cols: f.cols, rows, of }
    }
    return undefined
  }
  if (row) {
    if (bad.length) return no({ kind: 'type', col: bad[0] })
    const empty = colsOf(t).find((x) => rules.notNull.includes(x.name) && get(t, row)(x.name) === null)
    if (empty) return no({ kind: 'not null', col: empty.name })
    const broken = rules.checks.find((k) => k.holds(get(t, row)) === false)
    if (broken) return no({ kind: 'check', name: broken.name, rule: broken.rule })
    for (const [i, u] of rules.unique.entries()) {
      const met = data[t].find((r) => r !== old && agree(pick(t, row, u.cols), pick(t, r, u.cols)))
      if (met) return no({ kind: 'unique', name: u.name, cols: u.cols, primary: !i, met })
    }
    if (old) data[t][data[t].indexOf(old)] = row
    else data[t].push(row)
    if (old && String(keyOf(t, old)) !== String(keyOf(t, row))) { const s = used(t, [old]); if (s) return no(s) }
    for (const f of rules.foreign) {
      const want = pick(t, row, f.cols)
      if (!want.includes(null) && !data[f.to].some((r) => agree(want, pick(f.to, r, target(f))))) return no({ kind: 'foreign', name: f.name, cols: f.cols, to: f.to })
    }
    return { row, before: old, also: [], after: data }
  }
  // Delete: with ON DELETE CASCADE the rows that point here go too, then nobody may point at any of them.
  const lost: { table: RailName; row: Cells }[] = [{ table: t, row: old! }]
  for (let i = 0; i < lost.length; i++) {
    data[lost[i].table] = data[lost[i].table].filter((r) => r !== lost[i].row)
    for (const from of TABLES) for (const f of RULES[from].foreign) if (f.to === lost[i].table && f.cascade) for (const r of data[from]) if (agree(pick(from, r, f.cols), pick(f.to, lost[i].row, target(f)))) lost.push({ table: from, row: r })
  }
  for (const name of TABLES) { const s = used(name, lost.filter((l) => l.table === name).map((l) => l.row)); if (s) return no(s) }
  return { before: old, also: lost.slice(1), after: data }
}
