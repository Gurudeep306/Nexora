/*
  Working without locks on reads: validation at the end (optimistic), and many versions of an item (snapshot isolation). And the four
  isolation levels, which are lock rules. tests/database-concurrency.test.js compares it with _checks/dbms/_lib_versions.py.
*/
import { manage, type Run } from './locks.ts'
import { dirtyReads, items, reads, transactions, type Schedule, type Step } from './schedule.ts'

/* ------------------------------------------------------- optimistic */

export interface Phases {
  t: string
  /** Begins to read, validates, has written everything. */
  start: number
  check: number
  end: number
  reads: string[]
  writes: string[]
}
export interface Against {
  /** The one that validated before. */
  other: string
  /** before: it had ended when we began. apart: it had ended when we validate, and we read nothing that it wrote. */
  case: 'before' | 'apart' | 'clash' | 'overlap'
  items: string[]
}
/** Transactions validate in the order of `check`. Only those that passed are compared with. */
export function validate(all: Phases[]): { t: string; ok: boolean; against: Against[] }[] {
  const order = [...all].sort((a, b) => a.check - b.check)
  const passed: Phases[] = []
  return order.map((me) => {
    const against = passed.map((o): Against => {
      if (o.end <= me.start) return { other: o.t, case: 'before', items: [] }
      const items = o.writes.filter((x) => me.reads.includes(x))
      return { other: o.t, case: o.end > me.check ? 'overlap' : items.length ? 'clash' : 'apart', items }
    })
    const ok = against.every((a) => a.case === 'before' || a.case === 'apart')
    if (ok) passed.push(me)
    return { t: me.t, ok, against }
  })
}

/* -------------------------------------------------------- snapshots */

export interface Version {
  item: string
  value: number
  by: string
  /** When it was committed, and when the next one replaced it. */
  from: number
  to?: number
}
export interface Seen {
  step: Step
  at: number
  /** What a read has seen: a version, or the transaction's own write. */
  value?: number
  own?: boolean
  /** The commit came too late: this item has a newer version than the snapshot. */
  beaten?: string
  versions: Version[]
  /** Writes that nobody else can see yet. */
  hidden: Record<string, Record<string, number>>
  since: Record<string, number>
}
/** The version of an item that a snapshot taken at `at` sees. */
export const visible = (all: Version[], item: string, at: number) => all.find((v) => v.item === item && v.from <= at && (v.to === undefined || v.to > at))
/** Snapshot isolation: every read sees what was committed when its transaction began; of two that write the same item, the first to commit wins. */
export function snapshots(s: Schedule, start: Record<string, number>, writes: Record<string, number>): Seen[] {
  let versions: Version[] = Object.entries(start).map(([item, value]) => ({ item, value, by: 'T0', from: 0 }))
  const since: Record<string, number> = {}
  const hidden: Record<string, Record<string, number>> = {}
  return s.map((step, i) => {
    const at = i + 1
    since[step.t] ??= at
    const out: Partial<Seen> = {}
    const mine = (hidden[step.t] ??= {})
    if (step.act === 'r') {
      out.own = step.item! in mine
      out.value = out.own ? mine[step.item!] : visible(versions, step.item!, since[step.t])!.value
    } else if (step.act === 'w') mine[step.item!] = writes[step.id]
    else if (step.act === 'c') {
      out.beaten = Object.keys(mine).find((x) => versions.some((v) => v.item === x && v.from > since[step.t]))
      if (!out.beaten) for (const [item, value] of Object.entries(mine)) versions = [...versions.map((v) => (v.item === item && v.to === undefined ? { ...v, to: at } : v)), { item, value, by: step.t, from: at }]
      delete hidden[step.t]
    } else delete hidden[step.t]
    return { step, at, ...out, versions, hidden: structuredClone(hidden), since: { ...since } }
  })
}

/* ------------------------------------------------- isolation levels */

export type Level = 'read uncommitted' | 'read committed' | 'repeatable read' | 'serializable'
export const LEVELS: Level[] = ['read uncommitted', 'read committed', 'repeatable read', 'serializable']
export type Trouble = 'dirty read' | 'non-repeatable read' | 'phantom'
export const TROUBLES: Trouble[] = ['dirty read', 'non-repeatable read', 'phantom']
/** Items that stand for a range of rows ("all of CS"): a read of it is a query with a condition, a write is a row that comes in. */
export const isRange = (x: string) => /^[a-z]/.test(x)

/** Write locks are always kept to the end. What a level changes is the lock of a read: none, a short one, a long one, and one for ranges. */
export function runAt(s: Schedule, level: Level): Run {
  const n = LEVELS.indexOf(level)
  const held = new Map<string, 'S' | 'X'>()
  const steps = s.flatMap((o, i): Step[] => {
    const has = held.get(o.t + o.item)
    const step = (act: Step['act'], item = o.item): Step => ({ id: `${act}${o.t.slice(1)}${item}.${i}`, t: o.t, act, item })
    if (o.act === 'r') {
      if (has || n === 0 || (isRange(o.item!) && n < 3)) return [o]
      if (n === 1) return [step('s'), o, step('u')]
      held.set(o.t + o.item, 'S')
      return [step('s'), o]
    }
    if (o.act === 'w') {
      // The row that comes in gets a lock, but below serializable nobody has a lock on its range.
      if (has === 'X' || (isRange(o.item!) && n < 3)) return [o]
      held.set(o.t + o.item, 'X')
      return [step('x'), o]
    }
    const mine = items(s).filter((x) => held.has(o.t + x))
    return [o, ...mine.map((x) => step('u', x))]
  })
  return manage(steps, { protocol: 'none', circle: 'youngest' })
}
/** The troubles that a finished run shows, for the transactions that read. */
export function troubles(ran: Step[]): Trouble[] {
  const s = ran.filter((o) => 'rwca'.includes(o.act))
  const out = new Set<Trouble>()
  const all = reads(s)
  if (dirtyReads(s).some((r) => !isRange(s[r.at].item!))) out.add('dirty read')
  for (const t of transactions(s)) for (const r of all) for (const q of all) {
    const [a, b] = [s[r.at], s[q.at]]
    if (a.t === t && b.t === t && a.item === b.item && r.at < q.at && r.from !== q.from && (q.from === null || s[q.from].t !== t)) out.add(isRange(a.item!) ? 'phantom' : 'non-repeatable read')
  }
  return TROUBLES.filter((x) => out.has(x))
}

/** An item that one transaction read, another wrote and committed, and the first then covered: the update in between is lost. None of the three troubles names it. */
export function lostUpdate(ran: Step[]): { item: string; lost: string; by: string } | undefined {
  const s = ran.filter((o) => 'rwca'.includes(o.act))
  const done = (t: string) => s.some((o) => o.t === t && o.act === 'c')
  for (const [k, w] of s.entries()) {
    if (w.act !== 'w' || !done(w.t)) continue
    const read = s.findIndex((o, i) => i < k && o.t === w.t && o.act === 'r' && o.item === w.item)
    const other = s.find((o, i) => read >= 0 && i > read && i < k && o.act === 'w' && o.item === w.item && o.t !== w.t && done(o.t))
    if (other) return { item: w.item!, lost: other.t, by: w.t }
  }
}

/* ------------------------------------------------------------- gaps */

/** What a next-key lock on a range holds: from the key before the first one found up to the next key after the range. */
export function gapsOf(keys: number[], from: number, to: number, max: number): [number, number][] {
  const all = [...keys].sort((a, b) => a - b)
  const next = all.find((k) => k > to) ?? max
  const ends = [...all.filter((k) => k >= from && k <= to), next]
  return ends.map((k) => [all.findLast((q) => q < k) ?? 0, k])
}
