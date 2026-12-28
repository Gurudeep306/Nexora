/*
  ARIES, worked out: a run with its pages and their stamps, the crash, and the three passes of the restart. A page holds one value here.
  tests/database-recovery.test.js compares it with content/gate-notes/_checks/dbms/_lib_aries.py.

  A run: "start T1; T1 P1 5 8; flush P1; checkpoint; commit T1; abort T2". Numbers in the log (LSNs) are 10, 20, 30, …
*/
import { parseLog, type Values } from './log.ts'

export interface ARec {
  lsn: number
  kind: 'start' | 'update' | 'clr' | 'commit' | 'end' | 'checkpoint'
  t?: string
  page?: string
  old?: number
  new?: number
  /** The record of the same transaction before this one. */
  prev?: number
  /** Of a CLR: the next record of this transaction that is still to be undone; undefined when nothing is left. */
  next?: number
  /** Of a checkpoint: the two tables as they were. */
  active?: Record<string, number>
  dirty?: Record<string, number>
}
export interface Page { value: number; lsn: number }
export type Pages = Record<string, Page>
export interface Crash { log: ARec[]; disk: Pages; start: Values }

export const showARec = (r: ARec): string =>
  r.kind === 'update' ? `${r.t} ${r.page}: ${r.old} → ${r.new}` : r.kind === 'clr' ? `CLR ${r.t} ${r.page}: ${r.new}` : r.kind === 'checkpoint' ? 'checkpoint' : `${r.t} ${r.kind}`

const STEP = 10
/** Takes back the changes of one transaction from `from` on, writing a CLR for each; `limit` stops early (a crash). */
function rollback(log: ARec[], pages: Pages, t: string, from: number | undefined, note?: (r: ARec) => void) {
  let at = from
  while (at !== undefined) {
    const r = log.find((x) => x.lsn === at)!
    if (r.kind === 'clr') { at = r.next; continue }
    if (r.kind === 'update') {
      const c: ARec = { lsn: (log.at(-1)?.lsn ?? 0) + STEP, kind: 'clr', t, page: r.page, new: r.old, prev: lastOf(log, t), next: nextUpdate(log, r.prev) }
      log.push(c)
      pages[r.page!] = { value: r.old!, lsn: c.lsn }
      note?.(c)
    }
    at = r.prev
  }
}
const lastOf = (log: ARec[], t: string) => log.findLast((r) => r.t === t)?.lsn
/** From this record back: the first change that a rollback still has to take back. */
function nextUpdate(log: ARec[], from: number | undefined): number | undefined {
  let r = log.find((x) => x.lsn === from)
  while (r && r.kind !== 'update') r = log.find((x) => x.lsn === (r!.kind === 'clr' ? r!.next : r!.prev))
  return r?.lsn
}

/** Runs the script until the crash at its end. The log is on the disk; of the pages only what was flushed. */
export function run(text: string): Crash {
  const lines = text.split(/[;\n]+/).map((s) => s.trim()).filter(Boolean)
  const isFlush = (s: string) => /^flush\s+\w+$/i.test(s)
  const recs = parseLog(lines.filter((s) => !isFlush(s)).join(';'))
  const start: Values = {}
  for (const r of recs) if (r.kind === 'write' && !(r.x in start)) start[r.x] = r.old
  const blank = (): Pages => Object.fromEntries(Object.entries(start).sort().map(([p, value]) => [p, { value, lsn: 0 }]))
  const [memory, disk] = [blank(), blank()]
  const log: ARec[] = []
  const dirty: Record<string, number> = {}
  const on = new Set<string>()
  const add = (r: Omit<ARec, 'lsn' | 'prev'>) => {
    const full: ARec = { lsn: (log.at(-1)?.lsn ?? 0) + STEP, ...r, ...(r.t ? { prev: lastOf(log, r.t) } : {}) }
    log.push(full)
    return full
  }
  for (const s of lines) {
    if (isFlush(s)) {
      const p = s.split(/\s+/)[1]
      if (!disk[p]) throw new Error(`No transaction changes ${p}.`)
      disk[p] = { ...memory[p] }
      delete dirty[p]
      continue
    }
    const r = recs.shift()!
    if (r.kind === 'checkpoint') add({ kind: 'checkpoint', active: Object.fromEntries([...on].map((t) => [t, lastOf(log, t)!])), dirty: { ...dirty } })
    else if (r.kind === 'write') {
      const u = add({ kind: 'update', t: r.t, page: r.x, old: r.old, new: r.new })
      memory[r.x] = { value: r.new, lsn: u.lsn }
      dirty[r.x] ??= u.lsn
    } else if (r.kind === 'abort') {
      rollback(log, memory, r.t, lastOf(log, r.t), (c) => { dirty[c.page!] ??= c.lsn })
      add({ kind: 'end', t: r.t })
      on.delete(r.t)
    } else {
      add({ kind: r.kind, t: r.t })
      if (r.kind === 'start') on.add(r.t)
      else on.delete(r.t)
    }
  }
  return { log, disk, start }
}

export interface Look { rec: ARec; active: Record<string, number>; dirty: Record<string, number>; why: 'start' | 'work' | 'over' | 'dirty' | 'known' | 'checkpoint' }
/** Pass 1. From the last checkpoint on: who was at work (with its last record), and which pages may be old on the disk (with the first change they may miss). */
export function analysis(log: ARec[]): { from: number; steps: Look[]; active: Record<string, number>; dirty: Record<string, number> } {
  const at = log.findLastIndex((r) => r.kind === 'checkpoint')
  const active: Record<string, number> = { ...log[at]?.active }
  const dirty: Record<string, number> = { ...log[at]?.dirty }
  const steps: Look[] = []
  for (const rec of log.slice(Math.max(0, at))) {
    let why: Look['why'] = 'checkpoint'
    if (rec.t) {
      active[rec.t] = rec.lsn
      why = rec.kind === 'start' ? 'start' : 'work'
      if (rec.kind === 'commit' || rec.kind === 'end') { delete active[rec.t]; why = 'over' }
      if (rec.page) { why = rec.page in dirty ? 'known' : 'dirty'; dirty[rec.page] ??= rec.lsn }
    }
    steps.push({ rec, active: { ...active }, dirty: { ...dirty }, why })
  }
  return { from: log[Math.max(0, at)].lsn, steps, active, dirty }
}

/** clean: the page is not in the table. later: it became dirty after this change. there: the page's stamp says that it holds the change. */
export type Skip = 'clean' | 'later' | 'there'
export interface Again { rec: ARec; skip?: Skip; pages: Pages }
/** Pass 2. Every change from the smallest entry of the dirty pages on, of losers too, unless the page has it. */
export function redo(log: ARec[], disk: Pages, dirty: Record<string, number>): { from?: number; steps: Again[]; pages: Pages } {
  const pages = structuredClone(disk)
  const all = Object.values(dirty)
  if (!all.length) return { steps: [], pages }
  const from = Math.min(...all)
  const steps = log.filter((r) => r.page && r.lsn >= from).map((rec): Again => {
    const p = rec.page!
    const skip: Skip | undefined = !(p in dirty) ? 'clean' : dirty[p] > rec.lsn ? 'later' : pages[p].lsn >= rec.lsn ? 'there' : undefined
    if (!skip) pages[p] = { value: rec.new!, lsn: rec.lsn }
    return { rec, skip, pages: structuredClone(pages) }
  })
  return { from, steps, pages }
}

export interface Back { undone: ARec; clr: ARec; pages: Pages }
/** Pass 3. The losers' changes from the largest LSN back, each with a CLR. `stop`: the machine crashes after so many CLRs. */
export function undo(log: ARec[], pages: Pages, active: Record<string, number>, stop = Infinity): { log: ARec[]; steps: Back[]; pages: Pages } {
  const out = structuredClone(log)
  const now = structuredClone(pages)
  const todo = new Map<string, number>()
  for (const [t, last] of Object.entries(active)) { const n = nextUpdate(out, last); if (n !== undefined) todo.set(t, n) }
  const steps: Back[] = []
  while (todo.size && steps.length < stop) {
    const [t, at] = [...todo].reduce((a, b) => (b[1] > a[1] ? b : a))
    const r = out.find((x) => x.lsn === at)!
    const next = nextUpdate(out, r.prev)
    const clr: ARec = { lsn: out.at(-1)!.lsn + STEP, kind: 'clr', t, page: r.page, new: r.old, prev: lastOf(out, t), next }
    out.push(clr)
    now[r.page!] = { value: r.old!, lsn: clr.lsn }
    if (next === undefined) { todo.delete(t); out.push({ lsn: clr.lsn + STEP, kind: 'end', t, prev: clr.lsn }) } else todo.set(t, next)
    steps.push({ undone: r, clr, pages: structuredClone(now) })
  }
  return { log: out, steps, pages: now }
}
/** The whole restart. */
export function restart(c: Crash) {
  const a = analysis(c.log)
  const r = redo(c.log, c.disk, a.dirty)
  const u = undo(c.log, r.pages, a.active)
  return { analysis: a, redo: r, undo: u }
}
