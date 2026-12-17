/*
  The Data view's picture (lane A's ask 3, HANDOFF.md §4; VISUALS.md §2, a
  store as a table): what each of the server's stores holds after the step,
  one table per store, one row per record, each with what the step did to it
  (new, changed, removed; in words, not only colour). Built from the Sandbox's events
  (db.insert, db.update, db.set, db.remove; db.get and db.list only make a
  store appear), so a lesson can point at the address or order the server
  stored.

  Drawn as plain tables (components/sc/table, shadcn/ui), not a Motion
  picture: a table of six columns scaled to fit a phone is unreadable, while a
  table scrolls inside its own box. Foresighted (VISUALS.md §3): every store
  and every column the run will use is there from the first step, so nothing
  jumps when a row arrives. Pure: the same events always give the same tables.
*/
import type { EngineEvent } from '../../contracts.ts'
import type { Translator } from '../../i18n/t.ts'
import { stepLines, type StepRange } from '../run.ts'

export const DATA_KINDS: ReadonlySet<string> = new Set(['db.insert', 'db.update', 'db.set', 'db.remove', 'db.get', 'db.list'])

/** A value as one table cell: text as written, anything else as compact JSON, cut at 40 characters. */
export function cellText(v: unknown): string {
  const s = typeof v === 'string' ? v : v === undefined ? '' : JSON.stringify(v)
  return s.length > 40 ? `${s.slice(0, 39)}…` : s
}

const keyOf = (e: EngineEvent): string => {
  const d = e.data as Record<string, unknown>
  return String(d.id ?? d.key ?? '')
}

/** Every store the run touches, in order of first use, with every column its rows will have ("id" first). */
export function dataShape(events: readonly EngineEvent[]): { store: string; columns: string[] }[] {
  const out: { store: string; columns: string[] }[] = []
  for (const e of events) {
    if (!DATA_KINDS.has(e.kind)) continue
    const d = e.data as Record<string, unknown>
    const store = String(d.store)
    let s = out.find((x) => x.store === store)
    if (!s) out.push((s = { store, columns: ['id'] }))
    const row = d.row
    if (row && typeof row === 'object' && !Array.isArray(row)) for (const k of Object.keys(row)) if (k !== 'id' && !s.columns.includes(k)) s.columns.push(k)
  }
  return out
}

/** What each store holds after step `step`: rows by id, in the order they were first written. */
export function dataAt(events: readonly EngineEvent[], steps: readonly StepRange[], step: number): Map<string, Map<string, Record<string, unknown>>> {
  const until = steps[step]?.to ?? -1
  const stores = new Map<string, Map<string, Record<string, unknown>>>()
  for (const e of events) {
    if (e.seq > until) break
    if (!DATA_KINDS.has(e.kind)) continue
    const d = e.data as Record<string, unknown>
    const rows = stores.get(String(d.store)) ?? new Map<string, Record<string, unknown>>()
    stores.set(String(d.store), rows)
    if (e.kind === 'db.insert' || e.kind === 'db.update' || e.kind === 'db.set') rows.set(keyOf(e), { ...((d.row as Record<string, unknown>) ?? {}) })
    if (e.kind === 'db.remove' && d.found) rows.delete(keyOf(e))
  }
  return stores
}

export type RowState = 'new' | 'changed' | 'removed' | null

export interface StoreTable {
  store: string
  /** every column the run will use, "id" first (foresighted: the columns never change during a run) */
  columns: string[]
  rows: { id: string; cells: string[]; state: RowState }[]
}

/**
  The tables after step `step`: every store the run touches, each row with
  its cells and what the step did to it (new, changed, or removed: a row
  removed in the step is still listed, marked, and gone from the next).
*/
export function dataView(events: readonly EngineEvent[], steps: readonly StepRange[], step: number): StoreTable[] {
  const shape = dataShape(events)
  const before = step > 0 ? dataAt(events, steps, step - 1) : new Map<string, Map<string, Record<string, unknown>>>()
  const after = dataAt(events, steps, step)
  const r = steps[step]
  const touched = new Map<string, Set<string>>()
  if (r)
    for (const e of events) {
      if (e.seq < r.from || e.seq > r.to || !['db.insert', 'db.update', 'db.set', 'db.remove'].includes(e.kind)) continue
      const store = String((e.data as Record<string, unknown>).store)
      if (!touched.has(store)) touched.set(store, new Set())
      touched.get(store)!.add(keyOf(e))
    }
  return shape.map(({ store, columns }) => {
    const was = before.get(store) ?? new Map<string, Record<string, unknown>>()
    const now = after.get(store) ?? new Map<string, Record<string, unknown>>()
    const hit = touched.get(store) ?? new Set<string>()
    const cellsOf = (id: string, row: Record<string, unknown>) => columns.map((c) => (c === 'id' ? id : cellText(row[c])))
    const rows: StoreTable['rows'] = []
    // in the order rows were first stored; a row removed in this step stays in its place, marked
    const ids = [...new Set([...was.keys(), ...now.keys()])]
    for (const id of ids) {
      const row = now.get(id)
      if (!row) {
        if (hit.has(id)) rows.push({ id, cells: cellsOf(id, was.get(id)!), state: 'removed' })
        continue
      }
      rows.push({ id, cells: cellsOf(id, row), state: !hit.has(id) ? null : was.has(id) ? 'changed' : 'new' })
    }
    return { store, columns, rows }
  })
}

/** The Data view's step list (CONTRACTS.md C5). */
export function stepList(events: readonly EngineEvent[], steps: readonly StepRange[], step: number, t: Translator) {
  return stepLines(events, steps, step, t, DATA_KINDS)
}
