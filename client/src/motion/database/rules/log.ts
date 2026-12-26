/*
  Recovery, worked out: a log written as text, the memory and the disk while a run goes on, what a crash leaves, undo and redo with
  or without a checkpoint. Every figure of chapter 14 asks here (ARIES: aries.ts). tests/database-recovery.test.js compares it with
  content/gate-notes/_checks/dbms/_lib_log.py, which works from the definition: only what committed transactions wrote may remain.

  A log: "start T1; T1 A 1000 500; commit T1; checkpoint; start T2; T2 B 200 700; abort T2"
*/
export type LogRec =
  | { kind: 'start' | 'commit' | 'abort'; t: string }
  | { kind: 'write'; t: string; x: string; old: number; new: number }
  | { kind: 'checkpoint'; active: string[] }
export type Write = Extract<LogRec, { kind: 'write' }>
export type Values = Record<string, number>

/** As the course writes a record: ⟨T1, A, 1000, 500⟩. */
export function showRec(r: LogRec): string {
  if (r.kind === 'write') return `⟨${r.t}, ${r.x}, ${r.old}, ${r.new}⟩`
  if (r.kind === 'checkpoint') return '⟨checkpoint⟩'
  return `⟨${r.t}, ${r.kind}⟩`
}

const NAME = /^[A-Za-z]\w{0,3}$/
/** One entry on each line, or between semicolons. Says in plain words what is wrong with a log that could not have been written. */
export function parseLog(text: string): LogRec[] {
  const out: LogRec[] = []
  const state = new Map<string, 'on' | 'over'>()
  const value: Values = {}
  /** Who has written an item and is not finished: nobody else may write it then. */
  const holds = new Map<string, string>()
  const before = new Map<string, Values>()
  for (const s of text.split(/[;\n]+/).map((v) => v.replace(/[<>⟨⟩(),]/g, ' ').trim()).filter(Boolean)) {
    const w = s.split(/\s+/)
    if (/^checkpoint$/i.test(w[0])) {
      out.push({ kind: 'checkpoint', active: [...state].filter(([, v]) => v === 'on').map(([t]) => t) })
      continue
    }
    const word = w.find((v) => /^(start|commit|abort)$/i.test(v))?.toLowerCase() as 'start' | 'commit' | 'abort' | undefined
    const t = (word ? w.find((v) => v.toLowerCase() !== word) : w[0])?.toUpperCase()
    if (!t || !NAME.test(t) || w.length !== (word ? 2 : 4)) throw new Error(`Write “start T1”, “T1 A 1000 500” or “commit T1”, not “${s}”.`)
    if (word === 'start') {
      if (state.has(t)) throw new Error(`${t} starts twice.`)
      state.set(t, 'on')
      before.set(t, {})
      out.push({ kind: 'start', t })
      continue
    }
    if (state.get(t) !== 'on') throw new Error(state.has(t) ? `${t} is finished already, so “${s}” cannot follow.` : `${t} has no start before “${s}”.`)
    if (word) {
      state.set(t, 'over')
      for (const [x, by] of holds) if (by === t) holds.delete(x)
      if (word === 'abort') Object.assign(value, before.get(t))
      out.push({ kind: word, t })
      continue
    }
    const [x, old, now] = [w[1], Number(w[2]), Number(w[3])]
    if (!NAME.test(x) || !Number.isFinite(old) || !Number.isFinite(now)) throw new Error(`A change needs an item, an old and a new number: “T1 A 1000 500”, not “${s}”.`)
    if (x in value && value[x] !== old) throw new Error(`${x} is ${value[x]} at “${s}”, so its old value cannot be ${old}.`)
    if (holds.has(x) && holds.get(x) !== t) throw new Error(`${holds.get(x)} changed ${x} and is not finished. ${t} has to wait for it.`)
    holds.set(x, t)
    before.set(t, { [x]: old, ...before.get(t) })
    value[x] = now
    out.push({ kind: 'write', t, x, old, new: now })
  }
  return out
}

export const items = (log: LogRec[]) => [...new Set(log.flatMap((r) => (r.kind === 'write' ? [r.x] : [])))].sort()
export const transactions = (log: LogRec[]) => log.flatMap((r) => (r.kind === 'start' ? [r.t] : []))
/** The values before the first change. */
export const initial = (log: LogRec[]): Values => Object.fromEntries(items(log).map((x) => [x, (log.find((r) => r.kind === 'write' && r.x === x) as Write).old]))

export type List = 'undo' | 'redo' | 'none'
export interface Fate {
  t: string
  /** Places in the log; `end` is missing when the crash came first. */
  start: number
  end?: number
  how?: 'commit' | 'abort'
  list: List
}
export const lastCheckpoint = (log: LogRec[]) => log.findLastIndex((r) => r.kind === 'checkpoint')

/**
 * The list of every transaction. Committed before the checkpoint, or taken back before it: nothing to do. Committed after it: redo.
 * No commit record: undo.
 */
export function fates(log: LogRec[]): Fate[] {
  const cp = lastCheckpoint(log)
  return log.flatMap((r, start): Fate[] => {
    if (r.kind !== 'start') return []
    const end = log.findIndex((e) => (e.kind === 'commit' || e.kind === 'abort') && e.t === r.t)
    const how = end < 0 ? undefined : (log[end].kind as 'commit' | 'abort')
    return [{ t: r.t, start, end: end < 0 ? undefined : end, how, list: end >= 0 && end < cp ? 'none' : how === 'commit' ? 'redo' : 'undo' }]
  })
}
export const listOf = (log: LogRec[], list: List) => fates(log).filter((f) => f.list === list).map((f) => f.t)

export interface Fix { kind: 'undo' | 'redo'; at: number; x: string; value: number }
/** What the restart writes, in order: undo from the end back, then redo from the checkpoint (or the start) on. */
export function plan(log: LogRec[], order: 'undo' | 'redo' = 'undo'): Fix[] {
  const [undo, redo] = [new Set(listOf(log, 'undo')), new Set(listOf(log, 'redo'))]
  const cp = lastCheckpoint(log)
  const writes = log.flatMap((r, at) => (r.kind === 'write' ? [{ ...r, at }] : []))
  const back = writes.filter((w) => undo.has(w.t)).reverse().map((w): Fix => ({ kind: 'undo', at: w.at, x: w.x, value: w.old }))
  const forth = writes.filter((w) => redo.has(w.t) && w.at > cp).map((w): Fix => ({ kind: 'redo', at: w.at, x: w.x, value: w.new }))
  return order === 'undo' ? [...back, ...forth] : [...forth, ...back]
}
export const apply = (disk: Values, fixes: Fix[]): Values => fixes.reduce((d, f) => ({ ...d, [f.x]: f.value }), { ...disk })
export const recover = (log: LogRec[], disk: Values): Values => apply(disk, plan(log))

/** How far the restart reads: undo goes back to the first change of an undone transaction, redo starts after the checkpoint. */
export function reach(log: LogRec[]): { undo?: number; redo: number } {
  const undo = plan(log).filter((f) => f.kind === 'undo').at(-1)?.at
  return { undo, redo: lastCheckpoint(log) + 1 }
}

/* --------------------------------------------- memory, disk and the log's tail */

export type Event =
  | { kind: 'rec'; rec: Exclude<LogRec, { kind: 'checkpoint' }> }
  /** The tail of the log goes to the disk. */
  | { kind: 'log' }
  /** One page goes to the disk. */
  | { kind: 'page'; x: string }
export interface Policy {
  /** Before a page goes out, its log records go out. */
  ahead: boolean
  /** At a commit all pages of the transaction go out too. */
  force?: boolean
}
export interface Moment {
  memory: Values
  disk: Values
  log: LogRec[]
  /** So many records of the log are on the disk. */
  safe: number
  /** Told “committed” to the user. */
  told: string[]
  /** This event has also sent out: the log (by the rule or a commit), these pages. */
  sent: { log: boolean; pages: string[] }
}
/** "start T1; T1 A 1000 500; page A; log; commit T1": the log's words, and "page A", "log" for what goes to the disk. */
export function parseEvents(text: string): Event[] {
  const lines = text.split(/[;\n]+/).map((s) => s.trim()).filter(Boolean)
  const isOut = (s: string) => /^(log|page\s+\w+)$/i.test(s)
  const recs = parseLog(lines.filter((s) => !isOut(s)).join(';'))
  return lines.map((s): Event => (/^log$/i.test(s) ? { kind: 'log' } : isOut(s) ? { kind: 'page', x: s.split(/\s+/)[1] } : { kind: 'rec', rec: recs.shift() as Exclude<LogRec, { kind: 'checkpoint' }> }))
}
/** Every moment of a run, the first before anything happened. */
export function runs(events: Event[], start: Values, p: Policy): Moment[] {
  let m: Moment = { memory: { ...start }, disk: { ...start }, log: [], safe: 0, told: [], sent: { log: false, pages: [] } }
  const out = [m]
  for (const e of events) {
    m = { ...structuredClone(m), sent: { log: false, pages: [] } }
    const flushLog = () => { if (m.safe < m.log.length) m.sent.log = true; m.safe = m.log.length }
    const flushPage = (x: string) => {
      if (p.ahead) {
        const last = m.log.findLastIndex((r) => r.kind === 'write' && r.x === x)
        if (last >= m.safe) flushLog()
      }
      m.disk[x] = m.memory[x]
      m.sent.pages.push(x)
    }
    if (e.kind === 'log') flushLog()
    else if (e.kind === 'page') flushPage(e.x)
    else {
      m.log.push(e.rec)
      if (e.rec.kind === 'write') m.memory[e.rec.x] = e.rec.new
      if (e.rec.kind === 'abort') for (const w of m.log.filter((r): r is Write => r.kind === 'write' && r.t === (e.rec as { t: string }).t).reverse()) m.memory[w.x] = w.old
      if (e.rec.kind === 'commit') {
        const { t } = e.rec
        flushLog()
        if (p.force) for (const x of new Set(m.log.flatMap((r) => (r.kind === 'write' && r.t === t ? [r.x] : [])))) flushPage(x)
        m.told.push(t)
      }
    }
    out.push(m)
  }
  return out
}
/** After a crash at this moment: the log that is left, who counts as committed, the values after the restart, and those that would be right. */
export function crash(m: Moment, start: Values): { log: LogRec[]; committed: string[]; after: Values; right: Values } {
  const log = m.log.slice(0, m.safe)
  const committed = log.flatMap((r) => (r.kind === 'commit' ? [r.t] : []))
  const right = { ...start }
  for (const r of m.log) if (r.kind === 'write' && m.told.includes(r.t)) right[r.x] = r.new
  return { log, committed, after: recover(log, m.disk), right }
}
