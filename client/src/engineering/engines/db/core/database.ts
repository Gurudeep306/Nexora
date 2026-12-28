/*
  NexoraDB's front door: sessions running SQL against the catalog, the heaps
  and the indexes, reporting what happens inside through `onEvent`.

  Stage 2 (P17) follows PostgreSQL's MVCC ("Concurrency Control" chapter):
  - Every row change writes a row version stamped with transaction ids
    (tx.ts); readers see the versions their snapshot allows, so reading never
    blocks writing and writing never blocks reading.
  - Several sessions run at once, step by step. A statement that must change
    a row another running transaction has changed waits for it (the
    statement pauses where it is); when that transaction ends the statement
    goes on. In Read Committed it then re-checks the row's newer version
    against its WHERE (or skips a deleted row); in Repeatable Read and
    Serializable it fails with "could not serialize access due to concurrent
    update". A wait that would close a circle is a deadlock: the waiting
    statement fails.
  - Changes are written to the write-ahead log first; COMMIT flushes it.
    CHECKPOINT writes the pages; a crash loses everything in memory and
    recovery replays the log from the last checkpoint.
  - VACUUM removes versions no transaction can see any more.

  Outside a transaction block each statement is its own transaction
  (autocommit). An error inside a block fails the transaction: every later
  command but ROLLBACK (or COMMIT, which then rolls back) is refused, as
  PostgreSQL does.
*/
// verbatim-output: PostgreSQL (command tags, error messages and EXPLAIN as it prints them)
import { bufferPool, type HeapTuple, type SqlType, type Tid, type Value } from './storage.ts'
import { catalog, type Table, type TableColumn } from './catalog.ts'
import { parse, type Expr, type Statement } from './parser.ts'
import { cast, compile, typeName, type Column, type Ctx, type ExprType } from './expr.ts'
import { explainText, planSelect, planShape, type PlanContext, type PlanNode } from './planner.ts'
import { compareForSort, compareKeys, SqlError } from './values.ts'
import { transactions, type Isolation, type Snapshot, type Txn, type XidStatus } from './tx.ts'

export interface DbEvent {
  kind: string
  data: Record<string, unknown>
}

export interface Result {
  command: string
  columns: { name: string; type: SqlType }[]
  rows: Value[][]
  /** the plan that ran (SELECT, and the scans inside UPDATE and DELETE) */
  plan?: PlanNode
}

export type Outcome = { status: 'done'; results: Result[]; error: SqlError | null } | { status: 'waiting'; for: number }

export interface DatabaseOptions {
  /** buffer pool frames (pages held in memory) */
  frames?: number
  /** keys per B+tree node; default: as many as fit in a page */
  btreeMaxKeys?: number
  onEvent?: (e: DbEvent) => void
}

const err = (code: string, msg: string): never => {
  throw new SqlError(code, msg)
}

type Wait = { wait: number; /** the row it is about, when it is about one */ row?: { rel: string; values: Value[] } }

interface Session {
  id: number
  txn: Txn | null
  /** inside BEGIN … COMMIT (otherwise each statement is its own transaction) */
  inBlock: boolean
  /** the statement that is waiting, paused */
  pending: Generator<Wait, Result[], unknown> | null
  waitingFor: number | null
  waitingRow: Wait['row'] | null
  /** what the statement sees: set while it runs */
  ctx: { snap: Snapshot | null; txn: Txn | null }
  /** what the last script gave back (filled in when a paused script finishes) */
  outcome: Outcome | null
  results: Result[]
}

interface WalRecord {
  lsn: number
  kind: 'insert' | 'end' | 'remove' | 'commit' | 'abort' | 'ddl'
  xid: number
  rel?: string
  tid?: Tid
  tuple?: HeapTuple
  xmax?: number
  cmax?: number
  next?: Tid | null
  sql?: string
}

export function database(options: DatabaseOptions = {}) {
  const emit = options.onEvent ?? (() => {})
  const txm = transactions()
  /** the statement running now: its snapshot and transaction (heaps read it to decide visibility) */
  let current: { snap: Snapshot | null; txn: Txn | null } = { snap: null, txn: null }

  const pool = bufferPool(options.frames ?? 16, (e) =>
    emit({ kind: e.write ? 'db.page.write' : 'db.page.read', data: { rel: e.rel, page: e.page, hit: e.hit, evicted: e.evicted ? `${e.evicted.rel}:${e.evicted.page}` : null } }),
  )

  const hooks = {
    visible(tup: HeapTuple, rel: string, tid: Tid): boolean {
      const s = current.snap
      // no snapshot: a version is "there" if it is not known to be dead (catalog work, index builds)
      if (!s) return txm.status(tup.xmin) !== 'aborted' && !(tup.xmax && txm.status(tup.xmax) === 'committed')
      const v = txm.visible(tup, s)
      // SSI: a serializable reader that meets a concurrent writer's change it cannot see depends on that writer
      const t = current.txn
      if (t && t.isolation === 'serializable') {
        const hidden = !v ? tup.xmin : tup.xmax && tup.xmax !== s.xid && txm.status(tup.xmax) !== 'aborted' ? tup.xmax : 0
        if (hidden && hidden !== s.xid) {
          const c = txm.onInvisibleWrite(t, hidden)
          if (c) emit({ kind: 'db.ssi.conflict', data: { reader: c.reader, writer: c.writer, rel, page: tid.page, slot: tid.slot } })
        }
        t.siread.tuples.add(`${rel}:${tid.page}:${tid.slot}`)
      }
      return v
    },
    live: (tup: HeapTuple) => txm.status(tup.xmin) === 'committed' && !(tup.xmax && txm.status(tup.xmax) === 'committed'),
    onScan(rel: string) {
      const t = current.txn
      if (t && t.isolation === 'serializable') t.siread.rels.add(rel)
    },
  }

  const btreeEvents = {
    visit: (index: string, node: number, level: number, leaf: boolean) => emit({ kind: 'db.btree.visit', data: { index, node, level, leaf } }),
    split: (index: string, node: number, newNode: number, level: number, separator: Value[]) => emit({ kind: 'db.btree.split', data: { index, node, newNode, level, separator } }),
    merge: (index: string, kept: number, removed: number, level: number) => emit({ kind: 'db.btree.merge', data: { index, kept, removed, level } }),
    newRoot: (index: string, root: number, level: number) => emit({ kind: 'db.btree.root', data: { index, root, level } }),
    range(index: string, lo: Value[] | null, hi: Value[] | null) {
      const t = current.txn
      if (t && t.isolation === 'serializable') t.siread.ranges.push({ index, lo, hi })
    },
  }
  let cat = catalog(pool, btreeEvents, { maxKeys: options.btreeMaxKeys }, hooks)

  const pc = (): PlanContext => ({ catalog: cat, subplans: { n: 0 } })
  const table = (name: string) => cat.tables.get(name) ?? err('42P01', `relation "${name}" does not exist`)
  const subplanCtx = (columns: Column[]): Ctx => ({
    columns,
    outer: null,
    plan: (s, c) => {
      const p = planSelect(s, c, pc())
      return { columns: p.columns, run: (env) => p.run(env), text: 'SubPlan' }
    },
    agg: null,
  })

  // ---------------------------------------------------------------- the write-ahead log

  let wal: WalRecord[] = []
  let flushed = 0
  let nextLsn = 1
  /** what a checkpoint wrote to disk: the DDL so far, every table's pages, the commit log */
  let checkpoint: { lsn: number; ddl: string[]; heaps: Map<string, ReturnType<Table['heap']['copy']>>; clog: Map<number, XidStatus>; nextXid: number } = {
    lsn: 0,
    ddl: [],
    heaps: new Map(),
    clog: new Map(),
    nextXid: 3,
  }
  const ddlLog: { lsn: number; sql: string }[] = []

  function log(r: Omit<WalRecord, 'lsn'>): WalRecord {
    const rec = { ...r, lsn: nextLsn++ } as WalRecord
    wal.push(rec)
    emit({ kind: 'db.wal.append', data: { lsn: rec.lsn, record: rec.kind, xid: rec.xid, rel: rec.rel ?? null } })
    return rec
  }
  function flush() {
    if (flushed === nextLsn - 1) return
    flushed = nextLsn - 1
    emit({ kind: 'db.wal.flush', data: { lsn: flushed } })
  }

  // ---------------------------------------------------------------- sessions and waiting

  const sessions = new Map<number, Session>()
  function session(id: number): Session {
    let s = sessions.get(id)
    if (!s) {
      s = { id, txn: null, inBlock: false, pending: null, waitingFor: null, waitingRow: null, ctx: { snap: null, txn: null }, outcome: null, results: [] }
      sessions.set(id, s)
    }
    return s
  }

  /** rows locked by SELECT … FOR UPDATE and not changed yet: which transaction holds each (PostgreSQL keeps this in the row's xmax) */
  const rowLocks = new Map<string, number>()
  const lockKey = (t: Table, tid: Tid) => `${t.name}:${tid.page}:${tid.slot}`
  /** the running transaction that has locked or changed this version, other than `xid`; 0 for none */
  function heldBy(t: Table, tid: Tid, xid: number): number {
    for (const x of [t.heap.tuple(tid)!.xmax, rowLocks.get(lockKey(t, tid)) ?? 0]) if (x && x !== xid && txm.status(x) === 'in progress') return x
    return 0
  }

  /** the transaction a session is waiting for, through each session's own wait: a circle back to `from` is a deadlock */
  function wouldDeadlock(from: Session, xid: number): boolean {
    const seen = new Set<number>()
    let target = xid
    for (;;) {
      if (seen.has(target)) return false
      seen.add(target)
      const holder = [...sessions.values()].find((s) => s.txn?.xid === target)
      if (!holder) return false
      if (holder === from) return true
      if (holder.waitingFor === null) return false
      target = holder.waitingFor
    }
  }

  /** run a session's paused or new script until it finishes or has to wait */
  function drive(s: Session) {
    const gen = s.pending!
    let input: { throw?: SqlError } = {}
    for (;;) {
      current = s.ctx
      let r: IteratorResult<Wait, Result[]>
      try {
        r = input.throw ? gen.throw(input.throw) : gen.next()
      } catch (e) {
        // the script ended with an error: the generator has already failed the transaction
        s.pending = null
        s.waitingFor = null
        current = { snap: null, txn: null }
        s.outcome = { status: 'done', results: s.results, error: e as SqlError }
        return
      }
      input = {}
      if (r.done) {
        s.pending = null
        s.waitingFor = null
        current = { snap: null, txn: null }
        s.outcome = { status: 'done', results: r.value, error: null }
        return
      }
      const xid = r.value.wait
      if (wouldDeadlock(s, xid)) {
        emit({ kind: 'db.deadlock', data: { session: s.id, xid: s.txn?.xid ?? 0, waitingFor: xid } })
        input = { throw: new SqlError('40P01', 'deadlock detected') }
        continue
      }
      s.waitingFor = xid
      s.waitingRow = r.value.row ?? null
      current = { snap: null, txn: null }
      emit({ kind: 'db.lock.wait', data: { session: s.id, xid: s.txn?.xid ?? 0, waitingFor: xid } })
      s.outcome = { status: 'waiting', for: xid }
      return
    }
  }

  /** a transaction ended: every session waiting for it goes on, in session order */
  function wake(xid: number) {
    for (const s of [...sessions.values()].sort((a, b) => a.id - b.id)) {
      if (s.waitingFor !== xid || !s.pending) continue
      s.waitingFor = null
      emit({ kind: 'db.lock.grant', data: { session: s.id, xid: s.txn?.xid ?? 0, after: xid } })
      drive(s)
      finishOutcome(s)
    }
  }

  // ---------------------------------------------------------------- transactions

  function beginTxn(s: Session, isolation: Isolation, readOnly: boolean, block: boolean) {
    s.txn = txm.begin(isolation, readOnly)
    s.inBlock = block
    if (block) emit({ kind: 'db.begin', data: { session: s.id, isolation, readOnly } })
  }

  function finish(s: Session, how: 'commit' | 'rollback') {
    const t = s.txn!
    if (how === 'commit') {
      txm.checkCommit(t)
      if (t.xid) {
        log({ kind: 'commit', xid: t.xid })
        // a commit is durable once its log record is on disk (synchronous_commit)
        flush()
      }
      txm.end(t, 'committed')
      if (s.inBlock || t.xid) emit({ kind: 'db.commit', data: { session: s.id, xid: t.xid } })
    } else {
      if (!t.failed) abort(t)
      emit({ kind: 'db.rollback', data: { session: s.id, xid: t.xid } })
    }
    s.txn = null
    s.inBlock = false
    if (!t.failed) release(t)
  }

  function abort(t: Txn) {
    if (t.xid) log({ kind: 'abort', xid: t.xid })
    txm.end(t, 'aborted')
  }

  /** a transaction is over: its row locks go, and whoever waited for it goes on */
  function release(t: Txn) {
    for (const [k, x] of rowLocks) if (x === t.xid) rowLocks.delete(k)
    if (t.xid) wake(t.xid)
  }

  /** an error inside a block: the transaction is over at once, as in PostgreSQL; only the block stays open until its ROLLBACK */
  function fail(t: Txn) {
    abort(t)
    t.failed = true
    release(t)
  }

  /** the snapshot a statement uses: a new one each statement in Read Committed, the transaction's first one otherwise */
  function statementSnapshot(s: Session): Snapshot {
    const t = s.txn!
    let snap: Snapshot
    if (t.isolation === 'read committed') snap = txm.snapshot(t)
    else snap = t.snapshot ??= txm.snapshot(t)
    snap = { ...snap, xid: t.xid, cid: t.cid }
    emit({ kind: 'db.snapshot', data: { session: s.id, xmin: snap.xmin, xmax: snap.xmax, xip: [...snap.xip].sort((a, b) => a - b) } })
    return snap
  }

  const myXid = (s: Session) => {
    const before = s.txn!.xid
    const x = txm.xidFor(s.txn!)
    if (!before) {
      s.ctx.snap = s.ctx.snap ? { ...s.ctx.snap, xid: x } : s.ctx.snap
      emit({ kind: 'db.xid', data: { session: s.id, xid: x } })
    }
    return x
  }

  // ---------------------------------------------------------------- rows

  /** a value as a column stores it: assignment casts, range checks, NOT NULL */
  function store(t: Table, col: TableColumn, v: Value, from: ExprType): Value {
    if (v === null) {
      if (col.notNull) err('23502', `null value in column "${col.name}" of relation "${t.name}" violates not-null constraint`)
      return null
    }
    if (from !== col.type && from !== 'unknown') {
      // assignment casts PostgreSQL allows: between number types, and anything to text
      const numeric = ['integer', 'bigint', 'double', 'numeric']
      if (!(numeric.includes(from) && numeric.includes(col.type)) && col.type !== 'text')
        err('42804', `column "${col.name}" is of type ${typeName(col.type)} but expression is of type ${typeName(from)}`)
    }
    return cast(v, from, col.type)
  }

  /** a unique index must have no other live version with this key; a version still being decided means waiting */
  function* checkUnique(s: Session, t: Table, values: Value[], own: Tid | null): Generator<Wait, void, unknown> {
    const xid = s.txn!.xid
    for (const idx of t.indexes) {
      if (!idx.unique) continue
      const key = idx.cols.map((c) => values[c])
      if (key.some((v) => v === null)) continue
      for (;;) {
        let waitFor = 0
        let conflict = false
        for (const tid of idx.tree.lookup(key)) {
          if (own && tid.page === own.page && tid.slot === own.slot) continue
          const tup = t.heap.tuple(tid)
          if (!tup) continue
          const xs = tup.xmin === xid ? 'mine' : txm.status(tup.xmin)
          if (xs === 'aborted') continue
          if (xs === 'in progress') {
            waitFor = tup.xmin
            break
          }
          if (!tup.xmax) {
            conflict = true
            break
          }
          if (tup.xmax === xid) continue
          const es = txm.status(tup.xmax)
          if (es === 'committed') continue
          if (es === 'in progress') {
            waitFor = tup.xmax
            break
          }
          conflict = true
          break
        }
        if (conflict) err('23505', `duplicate key value violates unique constraint "${idx.name}"`)
        if (!waitFor) break
        yield { wait: waitFor }
        current = s.ctx
      }
    }
  }

  function* insertVersion(s: Session, t: Table, values: Value[]): Generator<Wait, Tid, unknown> {
    const xid = myXid(s)
    yield* checkUnique(s, t, values, null)
    const cid = s.txn!.cid
    const tid = t.heap.insert(values, xid, cid)
    log({ kind: 'insert', xid, rel: t.name, tid, tuple: { values: [...values], xmin: xid, xmax: 0, cmin: cid, cmax: 0, next: null } })
    for (const idx of t.indexes) idx.tree.insert(idx.cols.map((c) => values[c]), tid)
    t.version++
    emit({ kind: 'db.row.version', data: { session: s.id, rel: t.name, page: tid.page, slot: tid.slot, xid, action: 'created' } })
    ssiWrite(s, t, tid, values)
    return tid
  }

  function ssiWrite(s: Session, t: Table, tid: Tid, values: Value[]) {
    const keys = t.indexes.map((i) => ({ index: i.name, key: i.cols.map((c) => values[c]) }))
    for (const c of txm.onWrite(s.txn!, t.name, tid, keys, (a, b) => compareKeys(a as Value[], b as Value[])))
      emit({ kind: 'db.ssi.conflict', data: { reader: c.reader, writer: c.writer, rel: t.name, page: tid.page, slot: tid.slot } })
  }

  /**
    Change one row found by a statement (UPDATE or DELETE), as PostgreSQL does
    (the "Read Committed Isolation Level" section): if another running
    transaction has changed it, wait for it to end; if that one committed, a
    Read Committed statement goes on with the newer version (when it still
    matches the WHERE) or skips a deleted row, and a Repeatable Read or
    Serializable one fails.
  */
  function* changeRow(
    s: Session,
    t: Table,
    found: Tid,
    stillMatches: (values: Value[]) => boolean,
    apply: (values: Value[]) => Value[] | null,
  ): Generator<Wait, { old: Value[]; next: Value[] | null; tid: Tid } | null, unknown> {
    const xid = myXid(s)
    let tid = found
    for (;;) {
      const held = heldBy(t, tid, xid)
      if (held) {
        yield { wait: held, row: { rel: t.name, values: t.heap.tuple(tid)!.values } }
        current = s.ctx
        continue
      }
      const tup = t.heap.tuple(tid)!
      if (tup.xmax && tup.xmax !== xid) {
        const st = txm.status(tup.xmax)
        if (st === 'committed') {
          if (s.txn!.isolation !== 'read committed') err('40001', 'could not serialize access due to concurrent update')
          // Read Committed: a deleted row is skipped; an updated one is followed to its newest version and checked again
          if (!tup.next) return null
          tid = tup.next
          const newer = t.heap.tuple(tid)!
          emit({ kind: 'db.recheck', data: { session: s.id, rel: t.name, page: tid.page, slot: tid.slot } })
          if (!stillMatches(newer.values)) return null
          continue
        }
        // the transaction that changed it rolled back: the row is as it was
      }
      if (tup.xmax === xid) return null
      const next = apply(tup.values)
      const cid = s.txn!.cid
      if (next === null) {
        t.heap.end(tid, xid, cid, null)
        log({ kind: 'end', xid, rel: t.name, tid, xmax: xid, cmax: cid, next: null })
        emit({ kind: 'db.row.version', data: { session: s.id, rel: t.name, page: tid.page, slot: tid.slot, xid, action: 'ended' } })
        ssiWrite(s, t, tid, tup.values)
        t.version++
        return { old: tup.values, next: null, tid }
      }
      // mark the old version ended first (it is the row lock), then write the new one
      t.heap.end(tid, xid, cid, null)
      yield* checkUnique(s, t, next, tid)
      const newTid = t.heap.insert(next, xid, cid)
      t.heap.end(tid, xid, cid, newTid)
      log({ kind: 'insert', xid, rel: t.name, tid: newTid, tuple: { values: [...next], xmin: xid, xmax: 0, cmin: cid, cmax: 0, next: null } })
      log({ kind: 'end', xid, rel: t.name, tid, xmax: xid, cmax: cid, next: newTid })
      for (const idx of t.indexes) idx.tree.insert(idx.cols.map((c) => next[c]), newTid)
      emit({ kind: 'db.row.version', data: { session: s.id, rel: t.name, page: tid.page, slot: tid.slot, xid, action: 'ended' } })
      emit({ kind: 'db.row.version', data: { session: s.id, rel: t.name, page: newTid.page, slot: newTid.slot, xid, action: 'created' } })
      ssiWrite(s, t, tid, tup.values)
      ssiWrite(s, t, newTid, next)
      t.version++
      return { old: tup.values, next, tid: newTid }
    }
  }

  /**
    SELECT … FOR UPDATE on one table: the rows are found and sorted as the
    snapshot sees them, then locked one after another until LIMIT is reached,
    as PostgreSQL's LockRows node under Limit does. A row that another
    transaction holds is waited for, skipped (SKIP LOCKED) or refused
    (NOWAIT); after the wait Read Committed takes the newest version.
  */
  function* selectForUpdate(s: Session, st: Extract<Statement, { k: 'select' }>): Generator<Wait, Result, unknown> {
    const f = st.from[0]
    if (st.from.length !== 1 || f.k !== 'table' || st.distinct || st.groupBy.length || st.having || st.offset) return err('0A000', 'FOR UPDATE is supported for one table in this model')
    if (s.txn!.readOnly) err('25006', 'cannot execute SELECT FOR UPDATE in a read-only transaction')
    const t = table(f.name)
    const xid = myXid(s)
    const ctx = subplanCtx(t.cols.map((c) => ({ table: f.alias ?? t.name, name: c.name, type: c.type })))
    const matches = whereFn(t, f.alias, st.where)
    const keys = st.orderBy.map((o) => ({ c: compile(o.e, ctx), desc: o.desc, nullsFirst: o.nullsFirst ?? o.desc }))
    const rows = found(t, f.alias, st.where, s.ctx.snap!).map((r) => ({ ...r, keys: keys.map((k) => k.c.eval({ row: r.values, outer: null })) }))
    rows.sort((a, b) => keys.map((k, i) => compareForSort(a.keys[i], b.keys[i], k.desc, k.nullsFirst)).find((c) => c) ?? 0)
    const most = st.limit ? Number(compile(st.limit, subplanCtx([])).eval({ row: [], outer: null }) ?? Infinity) : Infinity
    const locked: Value[][] = []
    for (const r of rows) {
      if (locked.length >= most) break
      let tid: Tid | null = r.tid
      while (tid) {
        const held = heldBy(t, tid, xid)
        if (held && st.lock === 'skip locked') tid = null
        else if (held && st.lock === 'nowait') err('55P03', `could not obtain lock on row in relation "${t.name}"`)
        else if (held) {
          yield { wait: held, row: { rel: t.name, values: t.heap.tuple(tid)!.values } }
          current = s.ctx
        } else {
          const tup: HeapTuple = t.heap.tuple(tid)!
          if (!tup.xmax || tup.xmax === xid || txm.status(tup.xmax) !== 'committed') break
          if (s.txn!.isolation !== 'read committed') err('40001', 'could not serialize access due to concurrent update')
          tid = tup.next && matches(t.heap.tuple(tup.next)!.values) ? tup.next : null
        }
      }
      if (!tid) continue
      rowLocks.set(lockKey(t, tid), xid)
      locked.push(t.heap.tuple(tid)!.values)
    }
    return { command: `SELECT ${locked.length}`, ...returning(t, f.alias, st.items, locked) }
  }

  /** the rows a statement's WHERE finds, as its snapshot sees them, through the planned scan */
  function found(t: Table, alias: string | null, where: Expr | null, snap: Snapshot): { tid: Tid; values: Value[] }[] {
    const planned = planSelect({ k: 'select', distinct: false, items: [{ e: { k: 'star', table: null }, alias: null }], from: [{ k: 'table', name: t.name, alias }], where, groupBy: [], having: null, orderBy: [], limit: null, offset: null }, null, pc())
    // the planned scan runs for real (its page reads, index visits and SIRead locks are the statement's)
    for (const _ of planned.run(null));
    const matches = whereFn(t, alias, where)
    const out: { tid: Tid; values: Value[] }[] = []
    for (const { tid, tuple } of t.heap.all()) if (txm.visible(tuple, snap) && matches(tuple.values)) out.push({ tid, values: tuple.values })
    return out
  }

  function whereFn(t: Table, alias: string | null, where: Expr | null): (values: Value[]) => boolean {
    if (!where) return () => true
    const c = compile(where, subplanCtx(t.cols.map((col) => ({ table: alias ?? t.name, name: col.name, type: col.type }))))
    return (values) => c.eval({ row: values, outer: null }) === true
  }

  function returning(t: Table, alias: string | null, items: { e: Expr; alias: string | null }[] | null, rows: Value[][]): { columns: Result['columns']; rows: Value[][] } {
    if (!items) return { columns: [], rows: [] }
    const cols: Column[] = t.cols.map((c) => ({ table: alias ?? t.name, name: c.name, type: c.type }))
    const ctx = subplanCtx(cols)
    const expanded = items.flatMap((it) => (it.e.k === 'star' ? cols.map((c) => ({ e: { k: 'col', table: null, name: c.name } as Expr, alias: null })) : [it]))
    const compiled = expanded.map((it) => ({ name: it.alias ?? (it.e.k === 'col' ? it.e.name : '?column?'), c: compile(it.e, ctx) }))
    return {
      columns: compiled.map((x) => ({ name: x.name, type: (x.c.type === 'unknown' ? 'text' : x.c.type) as SqlType })),
      rows: rows.map((r) => compiled.map((x) => x.c.eval({ row: r, outer: null }))),
    }
  }

  // ---------------------------------------------------------------- statements

  const WRITES = new Set(['insert', 'update', 'delete'])
  const DDL = new Set(['create_table', 'create_index', 'drop_table', 'drop_index'])

  function* statement(s: Session, st: Statement, sql: string): Generator<Wait, Result, unknown> {
    switch (st.k) {
      case 'select':
      case 'explain': {
        if (st.k === 'select' && st.lock) return yield* selectForUpdate(s, st)
        const sel = st.k === 'select' ? st : st.stmt
        if (sel.k !== 'select') err('0A000', 'EXPLAIN is supported for SELECT in this model')
        const p = planSelect(sel as Extract<Statement, { k: 'select' }>, null, pc())
        if (st.k === 'explain') {
          if (st.analyze) for (const _ of p.run(null));
          const lines = explainText(p.node, st.analyze)
          emit({ kind: 'db.plan', data: { session: s.id, shape: planShape(p.node), text: lines } })
          return { command: 'EXPLAIN', columns: [{ name: 'QUERY PLAN', type: 'text' }], rows: lines.map((l) => [l]), plan: p.node }
        }
        emit({ kind: 'db.plan', data: { session: s.id, shape: planShape(p.node), text: explainText(p.node) } })
        const rows = [...p.run(null)]
        return { command: `SELECT ${rows.length}`, columns: p.columns.map((c) => ({ name: c.name, type: c.type })), rows, plan: p.node }
      }
      case 'insert': {
        const t = table(st.table)
        const target = st.cols ?? t.cols.map((c) => c.name)
        const positions = target.map((n) => {
          const i = t.cols.findIndex((c) => c.name === n)
          if (i < 0) err('42703', `column "${n}" of relation "${t.name}" does not exist`)
          return i
        })
        if (new Set(positions).size !== positions.length) err('42701', 'column specified more than once')
        const base = subplanCtx([])
        let source: { v: Value; type: ExprType }[][]
        if (st.rows) {
          source = st.rows.map((row) => {
            if (row.length > positions.length) err('42601', 'INSERT has more expressions than target columns')
            return row.map((e) => {
              if (e.k === 'fn' && e.name === '__default') return { v: undefined as unknown as Value, type: 'unknown' as ExprType }
              const c = compile(e, base)
              return { v: c.eval({ row: [], outer: null }), type: c.type }
            })
          })
        } else {
          const p = planSelect(st.select!, null, pc())
          if (p.columns.length > positions.length) err('42601', 'INSERT has more expressions than target columns')
          source = [...p.run(null)].map((r) => r.map((v, i) => ({ v, type: p.columns[i].type as ExprType })))
        }
        const dflt = (c: TableColumn) => {
          if (!c.default) return store(t, c, null, 'unknown')
          const d = compile(c.default, base)
          return store(t, c, d.eval({ row: [], outer: null }), d.type)
        }
        const written: Value[][] = []
        for (const src of source) {
          const values: Value[] = t.cols.map(() => undefined as unknown as Value)
          src.forEach((x, i) => {
            const at = positions[i]
            values[at] = x.v === undefined ? dflt(t.cols[at]) : store(t, t.cols[at], x.v, x.type)
          })
          t.cols.forEach((c, i) => {
            if (values[i] === undefined) values[i] = dflt(c)
          })
          yield* insertVersion(s, t, values)
          written.push(values)
        }
        return { command: `INSERT 0 ${written.length}`, ...returning(t, null, st.returning, written) }
      }
      case 'update':
      case 'delete': {
        const t = table(st.table)
        const alias = st.alias
        const cols: Column[] = t.cols.map((c) => ({ table: alias ?? t.name, name: c.name, type: c.type }))
        const ctx = subplanCtx(cols)
        const sets =
          st.k === 'update'
            ? st.sets.map(([name, e]) => {
                const i = t.cols.findIndex((c) => c.name === name)
                if (i < 0) err('42703', `column "${name}" of relation "${t.name}" does not exist`)
                return { i, c: e.k === 'fn' && e.name === '__default' ? null : compile(e, ctx) }
              })
            : []
        const matches = whereFn(t, alias, st.where)
        const apply = (values: Value[]): Value[] | null => {
          if (st.k === 'delete') return null
          const next = [...values]
          for (const x of sets) {
            const col = t.cols[x.i]
            if (!x.c) {
              const d = col.default ? compile(col.default, ctx) : null
              next[x.i] = store(t, col, d ? d.eval({ row: [], outer: null }) : null, d ? d.type : 'unknown')
            } else next[x.i] = store(t, col, x.c.eval({ row: values, outer: null }), x.c.type)
          }
          return next
        }
        const targets = found(t, alias, st.where, s.ctx.snap!)
        const done: Value[][] = []
        for (const r of targets) {
          const out = yield* changeRow(s, t, r.tid, matches, apply)
          if (out) done.push(out.next ?? out.old)
        }
        return { command: `${st.k === 'update' ? 'UPDATE' : 'DELETE'} ${done.length}`, ...returning(t, alias, st.returning, done) }
      }
      case 'analyze':
        if (st.table) table(st.table)
        return { command: 'ANALYZE', columns: [], rows: [] }
      default:
        return ddl(st, sql)
    }
  }

  function ddl(st: Statement, sql: string, replay = false): Result {
    const done = (command: string) => {
      if (!replay) {
        const rec = log({ kind: 'ddl', xid: 0, sql })
        ddlLog.push({ lsn: rec.lsn, sql })
        flush()
      }
      return { command, columns: [], rows: [] }
    }
    switch (st.k) {
      case 'create_table': {
        if (cat.tables.has(st.name)) {
          if (st.ifNotExists) return { command: 'CREATE TABLE', columns: [], rows: [] }
          err('42P07', `relation "${st.name}" already exists`)
        }
        const names = new Set<string>()
        for (const c of st.cols) {
          if (names.has(c.name)) err('42701', `column "${c.name}" specified more than once`)
          names.add(c.name)
        }
        const pk = st.primaryKey ?? st.cols.filter((c) => c.primaryKey).map((c) => c.name)
        if (st.cols.filter((c) => c.primaryKey).length > 1 || (st.primaryKey && st.cols.some((c) => c.primaryKey))) err('42P16', `multiple primary keys for table "${st.name}" are not allowed`)
        const cols: TableColumn[] = st.cols.map((c) => ({ name: c.name, type: c.type, notNull: c.notNull || pk.includes(c.name), default: c.default }))
        const colIndex = (n: string) => {
          const i = cols.findIndex((c) => c.name === n)
          if (i < 0) err('42703', `column "${n}" named in key does not exist`)
          return i
        }
        const pkCols = pk.map(colIndex)
        const t = cat.createTable(st.name, cols)
        if (pk.length) cat.createIndex(`${st.name}_pkey`, t, pkCols, true, true)
        for (const c of st.cols) if (c.unique && !c.primaryKey) cat.createIndex(`${st.name}_${c.name}_key`, t, [colIndex(c.name)], true, false)
        for (const u of st.uniques) cat.createIndex(`${st.name}_${u.join('_')}_key`, t, u.map(colIndex), true, false)
        return done('CREATE TABLE')
      }
      case 'create_index': {
        const t = table(st.table)
        const name = st.name ?? `${st.table}_${st.cols.join('_')}_idx`
        if (cat.indexes.has(name) || cat.tables.has(name)) err('42P07', `relation "${name}" already exists`)
        const cols = st.cols.map((n) => {
          const i = t.cols.findIndex((c) => c.name === n)
          if (i < 0) err('42703', `column "${n}" does not exist`)
          return i
        })
        if (st.unique) {
          // an existing duplicate among live rows stops the index
          const seen = new Set<string>()
          for (const v of t.heap.rawRows()) {
            const key = cols.map((c) => v[c])
            if (key.some((x) => x === null)) continue
            const k = JSON.stringify(key)
            if (seen.has(k)) err('23505', `could not create unique index "${name}"`)
            seen.add(k)
          }
        }
        cat.createIndex(name, t, cols, st.unique, false)
        return done('CREATE INDEX')
      }
      case 'drop_table': {
        for (const n of st.names) {
          if (!cat.tables.has(n)) {
            if (st.ifExists) continue
            err('42P01', `table "${n}" does not exist`)
          }
          cat.dropTable(n)
        }
        return done('DROP TABLE')
      }
      case 'drop_index': {
        for (const n of st.names) {
          const i = cat.indexes.get(n)
          if (!i) {
            if (st.ifExists) continue
            err('42704', `index "${n}" does not exist`)
          }
          if (i!.primary) err('2BP01', `cannot drop index ${n} because constraint ${n} on table ${i!.table} requires it`)
          cat.dropIndex(n)
        }
        return done('DROP INDEX')
      }
    }
    return err('42601', 'syntax error')
  }

  /** VACUUM: remove the versions no transaction can see any more, and their index entries */
  function vacuum(only: string | null): Result {
    for (const t of only ? [table(only)] : [...cat.tables.values()]) {
      let removed = 0
      for (const { tid, tuple } of [...t.heap.all()]) {
        if (!txm.deadToAll(tuple)) continue
        for (const idx of t.indexes) idx.tree.remove(idx.cols.map((c) => tuple.values[c]), tid)
        t.heap.remove(tid)
        log({ kind: 'remove', xid: 0, rel: t.name, tid })
        removed++
      }
      t.version++
      emit({ kind: 'db.vacuum', data: { rel: t.name, removed } })
    }
    return { command: 'VACUUM', columns: [], rows: [] }
  }

  function doCheckpoint(): Result {
    flush()
    checkpoint = {
      lsn: nextLsn - 1,
      ddl: ddlLog.map((d) => d.sql),
      heaps: new Map([...cat.tables.values()].map((t) => [t.name, t.heap.copy()])),
      clog: txm.clog(),
      nextXid: txm.nextXid(),
    }
    emit({ kind: 'db.checkpoint', data: { lsn: checkpoint.lsn } })
    return { command: 'CHECKPOINT', columns: [], rows: [] }
  }

  // ---------------------------------------------------------------- scripts

  /** one script for a session: statements in order; the first error stops it */
  function* script(s: Session, sql: string): Generator<Wait, Result[], unknown> {
    const stmts = parse(sql)
    emit({ kind: 'db.parse', data: { session: s.id, statements: stmts.length, kinds: stmts.map((x) => x.k) } })
    const results: Result[] = []
    s.results = results
    const texts = splitStatements(sql, stmts.length)
    for (let i = 0; i < stmts.length; i++) {
      const st = stmts[i]
      const r = yield* oneStatement(s, st, texts[i])
      emit({ kind: 'db.result', data: { session: s.id, command: r.command, columns: r.columns.map((c) => c.name), rows: r.rows } })
      results.push(r)
    }
    return results
  }

  function* oneStatement(s: Session, st: Statement, sql: string): Generator<Wait, Result, unknown> {
    const none = (command: string): Result => ({ command, columns: [], rows: [] })
    // transaction control
    if (st.k === 'txn') {
      if (st.what === 'begin') {
        if (s.inBlock) {
          emit({ kind: 'db.notice', data: { session: s.id, code: '25001', message: 'there is already a transaction in progress' } })
          return none('BEGIN')
        }
        beginTxn(s, st.isolation ?? 'read committed', st.readOnly ?? false, true)
        return none('BEGIN')
      }
      if (!s.inBlock) {
        emit({ kind: 'db.notice', data: { session: s.id, code: '25P01', message: 'there is no transaction in progress' } })
        return none(st.what === 'commit' ? 'COMMIT' : 'ROLLBACK')
      }
      if (st.what === 'rollback' || s.txn!.failed) {
        finish(s, 'rollback')
        return none('ROLLBACK')
      }
      try {
        finish(s, 'commit')
      } catch (e) {
        // a serialization failure at commit: the transaction is rolled back
        finish(s, 'rollback')
        throw e
      }
      return none('COMMIT')
    }
    if (st.k === 'set_txn') {
      if (!s.inBlock) {
        emit({ kind: 'db.notice', data: { session: s.id, code: '25P01', message: 'SET TRANSACTION can only be used in transaction blocks' } })
        return none('SET')
      }
      if (s.txn!.failed) err('25P02', 'current transaction is aborted, commands ignored until end of transaction block')
      if (st.isolation && (s.txn!.snapshot || s.txn!.cid > 0)) err('25001', 'SET TRANSACTION ISOLATION LEVEL must be called before any query')
      if (st.isolation) s.txn!.isolation = st.isolation
      if (st.readOnly !== null) s.txn!.readOnly = st.readOnly
      return none('SET')
    }
    if (s.inBlock && s.txn!.failed) err('25P02', 'current transaction is aborted, commands ignored until end of transaction block')
    if (st.k === 'checkpoint') return doCheckpoint()
    if (st.k === 'vacuum' || DDL.has(st.k)) {
      // the model runs these outside transactions (PostgreSQL's DDL is transactional; README)
      if (s.inBlock) {
        if (st.k === 'vacuum') err('25001', 'VACUUM cannot run inside a transaction block')
        err('0A000', 'NexoraDB runs CREATE and DROP outside transaction blocks')
      }
      if (st.k === 'vacuum') return vacuum(st.table)
      return ddl(st, sql)
    }
    const auto = !s.inBlock
    if (auto) beginTxn(s, 'read committed', false, false)
    const t = s.txn!
    try {
      if (t.readOnly && WRITES.has(st.k)) err('25006', `cannot execute ${st.k.toUpperCase()} in a read-only transaction`)
      s.ctx = { snap: statementSnapshot(s), txn: t }
      current = s.ctx
      const r = yield* statement(s, st, sql)
      t.cid++
      s.ctx = { snap: null, txn: t }
      if (auto) finish(s, 'commit')
      return r
    } catch (e) {
      s.ctx = { snap: null, txn: s.txn }
      if (s.txn === t) {
        if (auto) finish(s, 'rollback')
        else fail(t)
      }
      throw e
    }
  }

  function finishOutcome(s: Session) {
    const o = s.outcome
    if (o && o.status === 'done' && o.error) emit({ kind: 'db.error', data: { session: s.id, code: o.error.code, message: o.error.message } })
  }

  /** run SQL in a session: it finishes, or waits for another transaction (and goes on when that one ends) */
  function exec(sessionId: number, sql: string): Outcome {
    const s = session(sessionId)
    if (s.pending) err('55000', `session ${sessionId} is still waiting for its last statement`)
    s.pending = script(s, sql)
    s.outcome = null
    try {
      drive(s)
    } catch (e) {
      s.pending = null
      throw e
    }
    finishOutcome(s)
    return s.outcome!
  }

  /** one session, statements in order, errors thrown (stage 1's interface, used by single-session tests and tools) */
  function query(sql: string): Result[] {
    const o = exec(0, sql)
    if (o.status === 'waiting') return err('55000', 'the statement is waiting for another session')
    if (o.error) throw o.error
    return o.results
  }

  // ---------------------------------------------------------------- crash and recovery

  /**
    A crash: memory is lost (the buffer pool, the pages not yet checkpointed,
    every session and running transaction, log records not yet flushed).
    Recovery starts from the last checkpoint's pages and redoes the flushed
    log after it; transactions with no commit record count as aborted.
  */
  function crash() {
    const lost = wal.filter((r) => r.lsn > flushed).length
    const running = txm.active().filter((t) => t.xid).map((t) => t.xid)
    emit({ kind: 'db.crash', data: { lostRecords: lost, running } })
    wal = wal.filter((r) => r.lsn <= flushed)
    sessions.clear()
    rowLocks.clear()
    current = { snap: null, txn: null }
    // a fresh catalog from the checkpoint: its DDL, then its pages
    cat = catalog(pool, btreeEvents, { maxKeys: options.btreeMaxKeys }, hooks)
    pool.reset()
    for (const sql of checkpoint.ddl) for (const st of parse(sql)) ddl(st, sql, true)
    for (const [name, image] of checkpoint.heaps) cat.tables.get(name)?.heap.restore(image)
    const clog = new Map(checkpoint.clog)
    let next = checkpoint.nextXid
    let replayed = 0
    for (const r of wal) {
      if (r.lsn <= checkpoint.lsn) continue
      replayed++
      if (r.xid) next = Math.max(next, r.xid + 1)
      if (r.kind === 'ddl') for (const st of parse(r.sql!)) ddl(st, r.sql!, true)
      else if (r.kind === 'insert') cat.tables.get(r.rel!)?.heap.place(r.tid!, r.tuple!)
      else if (r.kind === 'end') {
        const h = cat.tables.get(r.rel!)?.heap
        if (h && h.tuple(r.tid!)) h.end(r.tid!, r.xmax!, r.cmax!, r.next ?? null)
      } else if (r.kind === 'remove') cat.tables.get(r.rel!)?.heap.remove(r.tid!)
      else if (r.kind === 'commit') clog.set(r.xid, 'committed')
      else if (r.kind === 'abort') clog.set(r.xid, 'aborted')
      if ((r.kind === 'insert' || r.kind === 'end') && !clog.has(r.xid)) clog.set(r.xid, 'in progress')
    }
    // a transaction whose commit record never reached the log did not happen
    const aborted: number[] = []
    for (const [x, st] of clog) if (st === 'in progress') {
      clog.set(x, 'aborted')
      aborted.push(x)
    }
    txm.restore(clog, next)
    // the model rebuilds indexes from the recovered heap (PostgreSQL logs and redoes index pages too; README)
    for (const t of cat.tables.values()) {
      const defs = t.indexes.map((i) => ({ name: i.name, cols: i.cols, unique: i.unique, primary: i.primary }))
      for (const d of defs) cat.dropIndex(d.name)
      for (const d of defs) cat.createIndex(d.name, t, d.cols, d.unique, d.primary)
    }
    emit({ kind: 'db.recover', data: { fromLsn: checkpoint.lsn, replayed, aborted } })
  }

  return {
    query,
    exec,
    crash,
    get catalog() {
      return cat
    },
    pool,
    txm,
    /** the outcome a session's last script ended with (after it waited and went on) */
    outcome: (id: number) => session(id).outcome,
    /** who holds which rows now: the version everybody else still sees, and the session that locked or changed it */
    locks: () =>
      [...cat.tables.values()].flatMap((t) =>
        [...t.heap.all()].flatMap(({ tid, tuple }) => {
          const x = txm.status(tuple.xmin) === 'committed' ? heldBy(t, tid, 0) : 0
          return x ? [{ rel: t.name, values: tuple.values, session: [...sessions.values()].find((s) => s.txn?.xid === x)!.id }] : []
        }),
      ),
    /** who waits for whom now, and about which row */
    waits: () => [...sessions.values()].filter((s) => s.pending && s.waitingFor !== null).map((s) => ({ session: s.id, on: [...sessions.values()].find((o) => o.txn?.xid === s.waitingFor)!.id, row: s.waitingRow })),
    explain: (sql: string) => query(`EXPLAIN ${sql}`)[0].rows.map((r) => r[0] as string),
    wal: () => wal.map((r) => ({ lsn: r.lsn, kind: r.kind, xid: r.xid, rel: r.rel ?? null })),
  }
}

/** a script's statement texts, in order (for the log's DDL records) */
function splitStatements(sql: string, n: number): string[] {
  const out: string[] = []
  let cur = ''
  let q: string | null = null
  for (let i = 0; i < sql.length; i++) {
    const c = sql[i]
    if (!q && c === '-' && sql[i + 1] === '-') {
      while (i < sql.length && sql[i] !== '\n') i++
      continue
    }
    if (q) {
      if (c === q) q = null
    } else if (c === "'" || c === '"') q = c
    if (!q && c === ';') {
      if (cur.trim()) out.push(cur.trim())
      cur = ''
      continue
    }
    cur += c
  }
  if (cur.trim()) out.push(cur.trim())
  while (out.length < n) out.push('')
  return out
}

export type Database = ReturnType<typeof database>
