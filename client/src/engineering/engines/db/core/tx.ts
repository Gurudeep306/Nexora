/*
  Transactions for NexoraDB stage 2 (ENGINES.md §3), following PostgreSQL:

  - Transaction ids (xids) are given out in order from 3 (PostgreSQL's
    FirstNormalTransactionId), and only when a transaction first writes, as
    PostgreSQL assigns them lazily; a transaction that only reads has none.
  - The commit log keeps each xid's status: in progress, committed, aborted.
  - A snapshot records which transactions had finished when it was taken:
    xmin (the oldest still running), xmax (the next xid to be given out) and
    the list of those in progress. A row version is visible to a snapshot when
    the transaction that created it (xmin) had committed by then and the one
    that ended it (xmax), if any, had not (PostgreSQL's
    HeapTupleSatisfiesMVCC). Within one transaction, command ids (cmin, cmax)
    decide what a statement sees of its own transaction's earlier writes.
  - Serializable transactions take SIRead locks on what they read and record
    read/write dependencies with concurrent serializable transactions; at
    commit, a transaction that has a dependency into it and one out of it to a
    transaction that has already committed is rolled back (PostgreSQL's
    Serializable Snapshot Isolation, simplified: README).
*/
// verbatim-output: PostgreSQL (its error messages)
import { SqlError } from './values.ts'
import type { HeapTuple, Tid } from './storage.ts'

export type Isolation = 'read committed' | 'repeatable read' | 'serializable'
export type XidStatus = 'in progress' | 'committed' | 'aborted'

export const FIRST_XID = 3

export interface Snapshot {
  xmin: number
  xmax: number
  /** transactions in progress when it was taken (not counting the owner) */
  xip: Set<number>
  /** the owner's xid, or 0 when it has none yet */
  xid: number
  /** the owner's current command id */
  cid: number
}

export interface Txn {
  /** a number for the transaction even before it has an xid (PostgreSQL's virtual transaction id) */
  vxid: number
  xid: number
  isolation: Isolation
  readOnly: boolean
  /** the snapshot of a repeatable read or serializable transaction, taken at its first statement */
  snapshot: Snapshot | null
  cid: number
  /** a statement failed: only ROLLBACK (or COMMIT, which rolls back) is accepted */
  failed: boolean
  /** logical times, for "concurrent" in SSI */
  began: number
  committedAt: number | null
  /** SSI: read/write dependencies (this transaction read something the other one wrote, or the reverse) */
  outConflicts: Set<number>
  inConflicts: Set<number>
  /** SSI: what it read: whole relations, and index key ranges */
  siread: { rels: Set<string>; ranges: { index: string; lo: unknown[] | null; hi: unknown[] | null }[]; tuples: Set<string> }
}

export const err = (code: string, msg: string): never => {
  throw new SqlError(code, msg)
}

export function transactions() {
  let nextXid = FIRST_XID
  let nextVxid = 1
  let clock = 0
  const clog = new Map<number, XidStatus>()
  /** every transaction still in progress, and serializable ones kept for SSI after they finish */
  const active = new Map<number, Txn>()
  const finishedSerializable: Txn[] = []

  const status = (xid: number): XidStatus => clog.get(xid) ?? 'aborted'

  function begin(isolation: Isolation, readOnly: boolean): Txn {
    const t: Txn = {
      vxid: nextVxid++,
      xid: 0,
      isolation,
      readOnly,
      snapshot: null,
      cid: 0,
      failed: false,
      began: ++clock,
      committedAt: null,
      outConflicts: new Set(),
      inConflicts: new Set(),
      siread: { rels: new Set(), ranges: [], tuples: new Set() },
    }
    active.set(t.vxid, t)
    return t
  }

  /** the xid of a transaction that is about to write (assigned on first write) */
  function xidFor(t: Txn): number {
    if (!t.xid) {
      t.xid = nextXid++
      clog.set(t.xid, 'in progress')
    }
    return t.xid
  }

  function snapshot(t: Txn): Snapshot {
    const running = [...active.values()].filter((x) => x.xid && status(x.xid) === 'in progress' && x !== t).map((x) => x.xid)
    const xip = new Set(running)
    const xmin = running.length ? Math.min(...running, t.xid || nextXid) : t.xid || nextXid
    return { xmin, xmax: nextXid, xip, xid: t.xid, cid: t.cid }
  }

  /** is a transaction's work visible in a snapshot? (committed, and not running when the snapshot was taken) */
  function committedBefore(xid: number, s: Snapshot): boolean {
    if (xid >= s.xmax || s.xip.has(xid)) return false
    return status(xid) === 'committed'
  }

  /** PostgreSQL's HeapTupleSatisfiesMVCC, for the model's tuples */
  function visible(tup: HeapTuple, s: Snapshot): boolean {
    if (tup.xmin === s.xid && s.xid) {
      if (tup.cmin >= s.cid) return false
    } else if (!committedBefore(tup.xmin, s)) return false
    if (!tup.xmax) return true
    if (tup.xmax === s.xid && s.xid) return tup.cmax >= s.cid
    if (status(tup.xmax) === 'aborted') return true
    return !committedBefore(tup.xmax, s)
  }

  /** a version no snapshot can see any more: ended by a committed transaction before every running one began, or created by an aborted one */
  function deadToAll(tup: HeapTuple): boolean {
    if (status(tup.xmin) === 'aborted') return true
    if (!tup.xmax || status(tup.xmax) !== 'committed') return false
    const oldest = Math.min(nextXid, ...[...active.values()].filter((x) => x.xid && status(x.xid) === 'in progress').map((x) => x.xid))
    // a running transaction without an xid may hold an older snapshot: be careful and keep the version while any transaction runs
    if ([...active.values()].some((x) => x.snapshot && x.snapshot.xmax <= tup.xmax!)) return false
    return tup.xmax < oldest
  }

  function end(t: Txn, how: 'committed' | 'aborted') {
    if (t.xid) clog.set(t.xid, how)
    active.delete(t.vxid)
    t.committedAt = how === 'committed' ? ++clock : null
    if (t.isolation === 'serializable' && how === 'committed') finishedSerializable.push(t)
  }

  // ---------------------------------------------------------------- SSI

  const serializableTxns = () => [...[...active.values()].filter((x) => x.isolation === 'serializable'), ...finishedSerializable]
  const concurrent = (a: Txn, b: Txn) => a !== b && (a.committedAt === null || a.committedAt > b.began) && (b.committedAt === null || b.committedAt > a.began)
  const byVxid = (v: number) => serializableTxns().find((x) => x.vxid === v)

  /** record reader →rw→ writer: the reader read something the writer wrote (or will write) */
  function rwConflict(reader: Txn, writer: Txn) {
    if (reader === writer || reader.isolation !== 'serializable' || writer.isolation !== 'serializable' || !concurrent(reader, writer)) return false
    if (reader.outConflicts.has(writer.vxid)) return false
    reader.outConflicts.add(writer.vxid)
    writer.inConflicts.add(reader.vxid)
    return true
  }

  /** a write to a row of `rel` (with its keys in each index): every concurrent serializable transaction that read it gets a dependency on the writer */
  function onWrite(writer: Txn, rel: string, tid: Tid, keys: { index: string; key: unknown[] }[], cmp: (a: unknown[], b: unknown[]) => number): { reader: number; writer: number }[] {
    const made: { reader: number; writer: number }[] = []
    if (writer.isolation !== 'serializable') return made
    for (const r of serializableTxns()) {
      if (r === writer) continue
      const hit =
        r.siread.rels.has(rel) ||
        r.siread.tuples.has(`${rel}:${tid.page}:${tid.slot}`) ||
        r.siread.ranges.some((g) => keys.some((k) => k.index === g.index && (!g.lo || cmp(k.key, g.lo as unknown[]) >= 0) && (!g.hi || cmp(k.key, g.hi as unknown[]) <= 0)))
      if (hit && rwConflict(r, writer)) made.push({ reader: r.vxid, writer: writer.vxid })
    }
    return made
  }

  /** a serializable reader met a version written by a concurrent transaction that it cannot see */
  function onInvisibleWrite(reader: Txn, writerXid: number) {
    const w = serializableTxns().find((x) => x.xid === writerXid)
    if (w && rwConflict(reader, w)) return { reader: reader.vxid, writer: w.vxid }
    return null
  }

  /** at commit: a transaction with a dependency in, and one out to a transaction that already committed, would break serializability */
  function checkCommit(t: Txn) {
    if (t.isolation !== 'serializable') return
    const outs = [...t.outConflicts].map(byVxid).filter((x): x is Txn => !!x)
    const ins = [...t.inConflicts].map(byVxid).filter((x): x is Txn => !!x)
    if (ins.length && outs.some((o) => o.committedAt !== null)) {
      err('40001', 'could not serialize access due to read/write dependencies among transactions')
    }
  }

  return {
    begin,
    xidFor,
    snapshot,
    visible,
    deadToAll,
    end,
    status,
    committedBefore,
    onWrite,
    onInvisibleWrite,
    checkCommit,
    active: () => [...active.values()],
    nextXid: () => nextXid,
    clog: () => new Map(clog),
    /** after a crash: the commit log as recovery rebuilt it, and nothing running */
    restore(entries: Map<number, XidStatus>, next: number) {
      clog.clear()
      for (const [k, v] of entries) clog.set(k, v)
      nextXid = next
      active.clear()
      finishedSerializable.length = 0
    },
  }
}

export type Transactions = ReturnType<typeof transactions>
