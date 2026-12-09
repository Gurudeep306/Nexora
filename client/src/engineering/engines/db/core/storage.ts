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

export interface HeapPage {
  /** this page's number in its relation */
  no: number
  /** line pointers: index slot-1; a dead row keeps its pointer (null) until the page is compacted, as in PostgreSQL */
  rows: (Value[] | null)[]
  sizes: number[]
  /** bytes used: header, line pointers and tuples */
  used: number
}

export const freeSpace = (p: HeapPage) => PAGE_SIZE - p.used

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
    stats: () => ({ hits, misses, frames, resident: slots.filter((s) => s.ref).map((s) => ({ ...s.ref!, usage: s.usage, dirty: s.dirty })) }),
  }
}

export type BufferPool = ReturnType<typeof bufferPool>

// ---------------------------------------------------------------- the heap

/**
  A table's heap. Inserts go to the last page if the row fits (PostgreSQL
  uses its free space map; for a table that only grows this picks the same
  page), else to a new page. Deleting marks the line pointer dead; the space
  comes back only when the page is compacted (VACUUM, not modelled in stage 1).
*/
export function heap(rel: string, types: SqlType[], pool: BufferPool) {
  const pages: HeapPage[] = []

  function insert(values: Value[]): Tid {
    const size = tupleSize(types, values)
    if (size + LINE_POINTER > PAGE_SIZE - PAGE_HEADER) throw new RangeError(`row is too big for a ${PAGE_SIZE}-byte page (${size} bytes)`)
    let p = pages[pages.length - 1]
    if (!p || freeSpace(p) < size + LINE_POINTER) {
      p = { no: pages.length, rows: [], sizes: [], used: PAGE_HEADER }
      pages.push(p)
    }
    pool.write(rel, p.no)
    p.rows.push(values)
    p.sizes.push(size)
    p.used += size + LINE_POINTER
    return { page: p.no, slot: p.rows.length }
  }

  function get(tid: Tid): Value[] | null {
    const p = pages[tid.page]
    if (!p) return null
    pool.read(rel, p.no)
    return p.rows[tid.slot - 1] ?? null
  }

  function remove(tid: Tid): boolean {
    const p = pages[tid.page]
    if (!p || !p.rows[tid.slot - 1]) return false
    pool.write(rel, p.no)
    p.rows[tid.slot - 1] = null
    return true
  }

  /** every live row in page order, reading each page through the pool once */
  function* scan(): Generator<{ tid: Tid; values: Value[] }> {
    for (const p of pages) {
      pool.read(rel, p.no)
      for (let i = 0; i < p.rows.length; i++) {
        const r = p.rows[i]
        if (r) yield { tid: { page: p.no, slot: i + 1 }, values: r }
      }
    }
  }

  return {
    rel,
    insert,
    get,
    remove,
    scan,
    /** live rows without touching the buffer pool (for statistics, which stand for what ANALYZE stored) */
    rawRows: () => pages.flatMap((p) => p.rows.filter((r): r is Value[] => r !== null)),
    pageCount: () => pages.length,
    rowCount: () => pages.reduce((n, p) => n + p.rows.filter(Boolean).length, 0),
    pages: () => pages.map((p) => ({ no: p.no, used: p.used, rows: p.rows.map((r, i) => ({ slot: i + 1, live: r !== null, size: p.sizes[i] })) })),
  }
}

export type Heap = ReturnType<typeof heap>
