/*
  Disks, blocks, files and the buffer: what fits, how many blocks are read, who leaves the memory. Twin:
  content/gate-notes/_checks/dbms/_lib_storage.py.
*/

/** One access of a disk, in ms. */
export function access(o: { seek: number; rpm: number; rate: number; /** bytes */ block: number }) {
  const turn = 60000 / o.rpm
  const transfer = (o.block / (o.rate * 1e6)) * 1000
  return { turn, wait: turn / 2, transfer, total: o.seek + turn / 2 + transfer }
}

export const perBlock = (block: number, record: number) => Math.floor(block / record)
/** Blocks of a file; `spanned` lets a record run on in the next block. */
export const blocksOf = (records: number, record: number, block: number, spanned = false) => (spanned ? Math.ceil((records * record) / block) : Math.ceil(records / perBlock(block, record)))
export const lg = (n: number) => Math.ceil(Math.log2(n) - 1e-12)

/** Blocks on each level of an index, the lowest first, up to one block. */
export function indexLevels(entries: number, per: number): number[] {
  const out = [Math.ceil(entries / per)]
  while (out.at(-1)! > 1) out.push(Math.ceil(out.at(-1)! / per))
  return out
}

/** Binary search over blocks that are sorted inside and among each other: the blocks read, and what was still possible. */
export function binary(blocks: number[][], key: number) {
  const reads: { block: number; lo: number; hi: number }[] = []
  let [lo, hi] = [0, blocks.length - 1]
  while (lo <= hi) {
    const m = Math.floor((lo + hi) / 2)
    reads.push({ block: m, lo, hi })
    if (key < blocks[m][0]) hi = m - 1
    else if (key > blocks[m].at(-1)!) lo = m + 1
    else return { reads, found: blocks[m].includes(key) }
  }
  return { reads, found: false }
}

/* ----------------------------------------------------------- slotted page */

export interface Slot { /** Where its record begins; undefined when it was deleted. */ at?: number; size: number; name: string }
export interface Slotted { size: number; head: number; slot: number; slots: Slot[]; /** The records reach down to here. */ low: number }
export const slotted = (size: number, head: number, slot: number): Slotted => ({ size, head, slot, slots: [], low: size })
export const freeIn = (p: Slotted) => p.low - p.head - p.slots.length * p.slot
/** Puts a record in: a slot that is free is used again. Returns the slot, or −1 when it does not fit. */
export function slotIn(p: Slotted, name: string, size: number): { page: Slotted; slot: number } {
  const q = structuredClone(p)
  const old = q.slots.findIndex((s) => s.at === undefined)
  if (freeIn(q) < size + (old < 0 ? q.slot : 0)) return { page: q, slot: -1 }
  q.low -= size
  const s = { at: q.low, size, name }
  if (old < 0) q.slots.push(s)
  else q.slots[old] = s
  return { page: q, slot: old < 0 ? q.slots.length - 1 : old }
}
export function slotOut(p: Slotted, slot: number): Slotted {
  const q = structuredClone(p)
  q.slots[slot] = { size: 0, name: '' }
  return q
}
/** Pushes the records together at the end of the page. The slots keep their numbers. */
export function compact(p: Slotted): Slotted {
  const q = structuredClone(p)
  q.low = q.size
  for (const s of q.slots.filter((x) => x.at !== undefined).sort((a, b) => b.at! - a.at!)) {
    q.low -= s.size
    s.at = q.low
  }
  return q
}

/* ----------------------------------------------------------------- buffer */

export type Policy = 'LRU' | 'FIFO' | 'MRU' | 'CLOCK'
export interface Ask { page: string; /** Changes the page. */ write?: boolean; /** Keeps it pinned afterwards. */ hold?: boolean; /** Gives an earlier pin back; no page is asked for. */ free?: boolean }
export interface Frame { page: string; dirty: boolean; pins: number; bit: boolean; came: number; used: number }
export interface Move { ask: Ask; hit: boolean; /** The page that left, and whether it was written to disk first. */ out?: string; wrote?: boolean; frame: number; frames: (Frame | null)[]; hand: number; /** No frame could be given: all are pinned. */ stuck?: boolean }

/** "A B* A! ~A": B is changed, A stays pinned, then A is given back. */
export const asks = (text: string): Ask[] => text.trim().split(/[\s,]+/).filter(Boolean).map((w) => ({ page: w.replace(/[*!~]/g, ''), write: w.includes('*') || undefined, hold: w.includes('!') || undefined, free: w.includes('~') || undefined }))

export function buffer(list: Ask[], size: number, policy: Policy): { moves: Move[]; reads: number; writes: number } {
  const frames: (Frame | null)[] = Array.from({ length: size }, () => null)
  const moves: Move[] = []
  let hand = 0
  let [reads, writes] = [0, 0]
  list.forEach((ask, now) => {
    const say = (m: Omit<Move, 'ask' | 'frames' | 'hand'>) => moves.push({ ask, hand, frames: structuredClone(frames), ...m })
    let i = frames.findIndex((f) => f?.page === ask.page)
    if (ask.free) {
      if (i >= 0) frames[i]!.pins = Math.max(0, frames[i]!.pins - 1)
      return say({ hit: true, frame: i })
    }
    const touch = (f: Frame) => { f.used = now; f.bit = true; f.dirty ||= !!ask.write; f.pins += ask.hold ? 1 : 0 }
    if (i >= 0) {
      touch(frames[i]!)
      return say({ hit: true, frame: i })
    }
    i = frames.indexOf(null)
    if (i < 0) {
      const free = frames.map((f, k) => ({ f: f!, k })).filter((x) => !x.f.pins)
      if (!free.length) return say({ hit: false, frame: -1, stuck: true })
      if (policy === 'CLOCK') {
        // The hand clears one bit after another until it meets a page that was not used since its last visit.
        while (frames[hand]!.pins || frames[hand]!.bit) {
          if (!frames[hand]!.pins) frames[hand]!.bit = false
          hand = (hand + 1) % size
        }
        i = hand
        hand = (hand + 1) % size
      } else i = free.sort((a, b) => (policy === 'FIFO' ? a.f.came - b.f.came : policy === 'LRU' ? a.f.used - b.f.used : b.f.used - a.f.used))[0].k
    }
    const old = frames[i]
    if (old?.dirty) writes++
    reads++
    const f: Frame = { page: ask.page, dirty: false, pins: 0, bit: true, came: now, used: now }
    touch(f)
    frames[i] = f
    say({ hit: false, frame: i, out: old?.page, wrote: old?.dirty })
  })
  return { moves, reads, writes }
}

/* ------------------------------------------------------ file organisations */

export type Org = 'heap' | 'sorted' | 'hash'
export type FileOp = 'scan' | 'find' | 'range' | 'insert'
/** The records of a file in its blocks: as they came, in order, or by key mod the number of blocks. */
export function organise(keys: number[], per: number, org: Org): number[][] {
  if (org === 'hash') {
    const n = Math.ceil(keys.length / per)
    return Array.from({ length: n }, (_, b) => keys.filter((k) => k % n === b))
  }
  return chunk(org === 'sorted' ? keys.toSorted((a, b) => a - b) : keys, per)
}
const chunk = (keys: number[], per: number) => Array.from({ length: Math.ceil(keys.length / per) }, (_, i) => keys.slice(i * per, (i + 1) * per))
export interface Touch { block: number; how: 'read' | 'write'; why: 'look' | 'half' | 'hit' | 'on' | 'end' | 'shift' }
/** Every block that an operation reads or writes, in order. Insert puts a new key into a file that has room for it. */
export function touches(blocks: number[][], org: Org, op: FileOp, a: number, b = a): Touch[] {
  const all = blocks.map((_, i): Touch => ({ block: i, how: 'read', why: 'look' }))
  if (op === 'scan') return all
  if (org === 'hash') {
    if (op === 'range') return all
    const at = a % blocks.length
    return [{ block: at, how: 'read', why: 'hit' }, ...(op === 'insert' ? [{ block: at, how: 'write', why: 'end' } as Touch] : [])]
  }
  const last = blocks.length - 1
  if (org === 'heap') {
    if (op === 'insert') return [{ block: last, how: 'read', why: 'end' }, { block: last, how: 'write', why: 'end' }]
    if (op === 'range') return all
    const at = blocks.findIndex((x) => x.includes(a))
    return at < 0 ? all : all.slice(0, at + 1).map((t, i) => (i === at ? { ...t, why: 'hit' } : t))
  }
  const { reads } = binary(blocks, a)
  const way = reads.map((r, i): Touch => ({ block: r.block, how: 'read', why: i === reads.length - 1 ? 'hit' : 'half' }))
  if (op === 'find') return way
  // The first block that can hold a key from a on.
  const from = blocks.findIndex((x) => x.at(-1)! >= a)
  if (op === 'range') {
    const seen = new Set(way.map((t) => t.block))
    if (from < 0) return way
    const more: Touch[] = []
    for (let i = from; i <= last && (i === from || blocks[i - 1].at(-1)! < b); i++) if (!seen.has(i)) more.push({ block: i, how: 'read', why: 'on' })
    return [...way, ...more]
  }
  const start = from < 0 ? last : from
  const seen = new Set(way.map((t) => t.block))
  return [...way, ...blocks.slice(start).flatMap((_, i): Touch[] => [...(seen.has(start + i) ? [] : [{ block: start + i, how: 'read', why: 'shift' } as Touch]), { block: start + i, how: 'write', why: 'shift' }])]
}

/* ------------------------------------------------------- numbers as bytes */

/** The smallest usual integer (1, 2, 4 or 8 bytes) for values of so many decimal digits. */
export const intBytes = (digits: number, signed: boolean) => [1, 2, 4, 8].find((b) => 10 ** digits - 1 < 2 ** (8 * b - (signed ? 1 : 0)))!
