/*
  NexoraDB storage (ENGINES.md §3), following how PostgreSQL stores data:

  - The disk is a set of fixed-size pages (PAGE_SIZE, 4 kB in the model; real
    PostgreSQL uses 8 kB). A table's rows live in its heap: a list of pages,
    each with a page header, line pointers (one per row) and the rows.
  - A row is found by its TID: (page number, line pointer number), as in
    PostgreSQL's ctid.
  - The buffer pool keeps a few pages in memory. Reading a page that is
    there is a hit; otherwise it is a miss and the page is read from disk,
    evicting a page chosen by PostgreSQL's clock-sweep algorithm (each frame
    has a usage count, raised on use and lowered as the clock hand passes).

  Row bytes: a row's size is computed from its values the way PostgreSQL lays
  out a heap tuple (a 23-byte header padded to 24, a null bitmap when a value
  is null, 4 bytes for integer, 8 for bigint and double precision, 1 for
  boolean, and text with a 1- or 4-byte length), so a page holds as many rows
  as it would in PostgreSQL with that page size. The values themselves are
  kept as JavaScript values, not encoded bytes.
*/

export const PAGE_SIZE = 4096
/** PostgreSQL's page header (PageHeaderData) */
export const PAGE_HEADER = 24
/** an ItemIdData line pointer */
export const LINE_POINTER = 4
/** a heap tuple header (HeapTupleHeaderData, 23 bytes) padded to 8 */
export const TUPLE_HEADER = 24

export type SqlType = 'integer' | 'bigint' | 'double' | 'numeric' | 'text' | 'boolean'
export type Value = number | string | boolean | null

/** a row's address: page number within its relation, and line pointer (1-based, as in PostgreSQL) */
export interface Tid {
  page: number
  slot: number
}

const align = (n: number, a: number) => Math.ceil(n / a) * a

/** the bytes one value takes in a heap tuple, after alignment padding is applied by the caller */
function valueBytes(type: SqlType, v: Value): { size: number; align: number } {
  if (v === null) return { size: 0, align: 1 }
  switch (type) {
    case 'integer':
      return { size: 4, align: 4 }
    case 'bigint':
    case 'double':
      return { size: 8, align: 8 }
    case 'boolean':
      return { size: 1, align: 1 }
    case 'numeric':
      // PostgreSQL's numeric is variable length; the model counts a short header plus 2 bytes per 4 decimal digits
      return { size: 2 + 2 * Math.ceil(String(v).replace(/[-.]/g, '').length / 4) + 2, align: 1 }
    case 'text': {
      const bytes = utf8Length(String(v))
      // a short varlena (under 127 bytes) has a 1-byte header; longer ones 4 bytes, 4-aligned
      return bytes < 127 ? { size: 1 + bytes, align: 1 } : { size: 4 + bytes, align: 4 }
    }
  }
}

export function utf8Length(s: string): number {
  let n = 0
  for (const ch of s) {
    const c = ch.codePointAt(0)!
    n += c < 0x80 ? 1 : c < 0x800 ? 2 : c < 0x10000 ? 3 : 4
  }
  return n
}

/** the size of a heap tuple holding these values (without its line pointer) */
export function tupleSize(types: SqlType[], values: Value[]): number {
  const hasNull = values.some((v) => v === null)
  // the null bitmap follows the 23-byte header; the data starts at the next multiple of 8
  let off = align(23 + (hasNull ? Math.ceil(types.length / 8) : 0), 8)
  for (let i = 0; i < types.length; i++) {
    const { size, align: a } = valueBytes(types[i], values[i])
    if (size === 0) continue
    off = align(off, a) + size
  }
  return align(off, 8)
}

// ---------------------------------------------------------------- the buffer pool

export interface PageRef {
  /** the relation: a table or an index name */
  rel: string
  page: number
}

export interface BufferEvent {
  rel: string
  page: number
  hit: boolean
  /** the page that had to leave the pool to make room, if any */
  evicted: PageRef | null
  write: boolean
}

/**
  A fixed number of frames with PostgreSQL's clock-sweep replacement
  (src/backend/storage/buffer/freelist.c): each use raises a frame's usage
  count (up to 5); the clock hand lowers it as it passes and takes the first
  frame at zero.
*/
export function bufferPool(frames: number, onAccess: (e: BufferEvent) => void) {
  if (!Number.isInteger(frames) || frames < 1) throw new RangeError('bufferPool: at least one frame')
  const slots: { ref: PageRef | null; usage: number; dirty: boolean }[] = Array.from({ length: frames }, () => ({ ref: null, usage: 0, dirty: false }))
  let hand = 0
  let hits = 0
  let misses = 0
  const find = (r: PageRef) => slots.findIndex((s) => s.ref !== null && s.ref.rel === r.rel && s.ref.page === r.page)

  function access(rel: string, page: number, write = false) {
    const ref = { rel, page }
    const at = find(ref)
    if (at >= 0) {
      const s = slots[at]
      s.usage = Math.min(5, s.usage + 1)
      if (write) s.dirty = true
      hits += 1
      onAccess({ rel, page, hit: true, evicted: null, write })
      return
    }
    misses += 1
    // a free frame first, then the clock sweep
    let victim = slots.findIndex((s) => s.ref === null)
    if (victim < 0) {
      for (;;) {
        const s = slots[hand]
        if (s.usage === 0) {
          victim = hand
          hand = (hand + 1) % frames
          break
        }
        s.usage -= 1
        hand = (hand + 1) % frames
      }
    }
    const evicted = slots[victim].ref
    slots[victim] = { ref, usage: 1, dirty: write }
    onAccess({ rel, page, hit: false, evicted, write })
  }

  return {
    read: (rel: string, page: number) => access(rel, page, false),
    write: (rel: string, page: number) => access(rel, page, true),
    /** forget a relation's pages (DROP) */
    drop(rel: string) {
      for (const s of slots) if (s.ref?.rel === rel) Object.assign(s, { ref: null, usage: 0, dirty: false })
    },
    /** empty every frame (after a crash) */
    reset() {
      for (const s of slots) Object.assign(s, { ref: null, usage: 0, dirty: false })
      hand = 0
    },
    stats: () => ({ hits, misses, frames, resident: slots.filter((s) => s.ref).map((s) => ({ ...s.ref!, usage: s.usage, dirty: s.dirty })) }),
  }
}

export type BufferPool = ReturnType<typeof bufferPool>

// ---------------------------------------------------------------- the heap

/**
  One row version, as PostgreSQL keeps it: the values, the transaction that
  created it (xmin) and the one that ended it by updating or deleting it
  (xmax, 0 while none has), the command ids within those transactions, and
  for an updated row the TID of its newer version (PostgreSQL's t_ctid chain).
*/
export interface HeapTuple {
  values: Value[]
  xmin: number
  xmax: number
  cmin: number
  cmax: number
  next: Tid | null
}

export interface HeapHooks {
  /** is this version visible to the statement running now? */
  visible(tup: HeapTuple, rel: string, tid: Tid): boolean
  /** does it count as a live row for statistics? */
  live(tup: HeapTuple): boolean
  /** a sequential scan of the whole relation begins (SSI takes a relation-level SIRead lock) */
  onScan?(rel: string): void
}

/**
  A table's heap. Inserts go to the last page if the row fits (PostgreSQL
  uses its free space map; for a table that only grows this picks the same
  page), else to a new page. An update writes a new version and marks the
  old one ended; nothing is removed until VACUUM finds a version no
  transaction can see any more and frees its space.
*/
export function heap(rel: string, types: SqlType[], pool: BufferPool, hooks: HeapHooks) {
  const pages: { no: number; tuples: (HeapTuple | null)[]; sizes: number[]; used: number }[] = []

  function insert(values: Value[], xmin: number, cmin: number): Tid {
    const size = tupleSize(types, values)
    if (size + LINE_POINTER > PAGE_SIZE - PAGE_HEADER) throw new RangeError(`row is too big for a ${PAGE_SIZE}-byte page (${size} bytes)`)
    // the first page with room (after VACUUM a page can take rows again)
    let p = pages.find((x) => PAGE_SIZE - x.used >= size + LINE_POINTER)
    if (!p) {
      p = { no: pages.length, tuples: [], sizes: [], used: PAGE_HEADER }
      pages.push(p)
    }
    pool.write(rel, p.no)
    // reuse a free line pointer if there is one (as PostgreSQL does after pruning)
    let slot = p.tuples.findIndex((x, i) => x === null && p!.sizes[i] === 0)
    const tup: HeapTuple = { values, xmin, xmax: 0, cmin, cmax: 0, next: null }
    if (slot < 0) {
      p.tuples.push(tup)
      p.sizes.push(size)
      p.used += size + LINE_POINTER
      slot = p.tuples.length - 1
    } else {
      p.tuples[slot] = tup
      p.sizes[slot] = size
      p.used += size
    }
    return { page: p.no, slot: slot + 1 }
  }

  /** the version at a TID, whatever its visibility (reading its page) */
  function tuple(tid: Tid): HeapTuple | null {
    const p = pages[tid.page]
    if (!p) return null
    pool.read(rel, p.no)
    return p.tuples[tid.slot - 1] ?? null
  }

  /** the values at a TID if that version is visible to the statement running now */
  function get(tid: Tid): Value[] | null {
    const t = tuple(tid)
    return t && hooks.visible(t, rel, tid) ? t.values : null
  }

  /** end a version: the transaction that updates or deletes it becomes its xmax */
  function end(tid: Tid, xmax: number, cmax: number, next: Tid | null = null) {
    const p = pages[tid.page]
    pool.write(rel, p.no)
    const t = p.tuples[tid.slot - 1]!
    t.xmax = xmax
    t.cmax = cmax
    t.next = next
  }

  /** undo an end that its transaction took back (a failed statement) */
  function unend(tid: Tid) {
    const t = pages[tid.page]?.tuples[tid.slot - 1]
    if (t) {
      t.xmax = 0
      t.cmax = 0
      t.next = null
    }
  }

  /** remove a version outright (VACUUM, or undoing a failed statement's insert) */
  function remove(tid: Tid): boolean {
    const p = pages[tid.page]
    if (!p || !p.tuples[tid.slot - 1]) return false
    pool.write(rel, p.no)
    p.used -= p.sizes[tid.slot - 1]
    p.tuples[tid.slot - 1] = null
    p.sizes[tid.slot - 1] = 0
    return true
  }

  /** put a version back at its exact TID (redo during crash recovery) */
  function place(tid: Tid, tup: HeapTuple) {
    while (pages.length <= tid.page) pages.push({ no: pages.length, tuples: [], sizes: [], used: PAGE_HEADER })
    const p = pages[tid.page]
    const size = tupleSize(types, tup.values)
    while (p.tuples.length < tid.slot) {
      p.tuples.push(null)
      p.sizes.push(0)
      p.used += LINE_POINTER
    }
    p.used += size - p.sizes[tid.slot - 1]
    p.tuples[tid.slot - 1] = { ...tup, values: [...tup.values] }
    p.sizes[tid.slot - 1] = size
  }

  /** every version visible to the statement running now, in page order, each page read once */
  function* scan(): Generator<{ tid: Tid; values: Value[]; tuple: HeapTuple }> {
    hooks.onScan?.(rel)
    for (const p of pages) {
      pool.read(rel, p.no)
      for (let i = 0; i < p.tuples.length; i++) {
        const t = p.tuples[i]
        const tid = { page: p.no, slot: i + 1 }
        if (t && hooks.visible(t, rel, tid)) yield { tid, values: t.values, tuple: t }
      }
    }
  }

  /** every version there is, visible or not, without the buffer pool (VACUUM, checkpoints, statistics) */
  function* all(): Generator<{ tid: Tid; tuple: HeapTuple }> {
    for (const p of pages) for (let i = 0; i < p.tuples.length; i++) if (p.tuples[i]) yield { tid: { page: p.no, slot: i + 1 }, tuple: p.tuples[i]! }
  }

  return {
    rel,
    insert,
    tuple,
    get,
    end,
    unend,
    remove,
    place,
    scan,
    all,
    /** live rows without touching the buffer pool (for statistics, which stand for what ANALYZE stored) */
    rawRows: () => [...all()].filter((x) => hooks.live(x.tuple)).map((x) => x.tuple.values),
    pageCount: () => pages.length,
    rowCount: () => [...all()].filter((x) => hooks.live(x.tuple)).length,
    pages: () => pages.map((p) => ({ no: p.no, used: p.used, rows: p.tuples.map((t, i) => ({ slot: i + 1, live: t !== null && hooks.live(t), size: p.sizes[i], xmin: t?.xmin ?? 0, xmax: t?.xmax ?? 0 })) })),
    /** a deep copy of the pages, for checkpoints */
    copy: () => pages.map((p) => ({ no: p.no, used: p.used, sizes: [...p.sizes], tuples: p.tuples.map((t) => (t ? { ...t, values: [...t.values], next: t.next ? { ...t.next } : null } : null)) })),
    restore(image: { no: number; used: number; sizes: number[]; tuples: (HeapTuple | null)[] }[]) {
      pages.length = 0
      for (const p of image) pages.push({ no: p.no, used: p.used, sizes: [...p.sizes], tuples: p.tuples.map((t) => (t ? { ...t, values: [...t.values], next: t.next ? { ...t.next } : null } : null)) })
    },
  }
}

export type Heap = ReturnType<typeof heap>
