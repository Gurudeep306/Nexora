/*
  Hashing: a fixed number of buckets with overflow blocks, extendible and linear hashing. The hash value is the key itself, read from
  its last bits (extendible, linear) or by mod (static). Twin: content/gate-notes/_checks/dbms/_lib_hash.py.
*/

/** The last `n` bits of a key: "101". */
export const bits = (v: number, n: number) => (n ? (v % 2 ** n).toString(2).padStart(n, '0') : '')

export const fixed = (keys: number[], buckets: number) => Array.from({ length: buckets }, (_, b) => keys.filter((k) => k % buckets === b))
/** Blocks of a bucket, the first one and its overflow blocks. */
export const chain = <T>(keys: T[], size: number): T[][] => (keys.length ? Array.from({ length: Math.ceil(keys.length / size) }, (_, i) => keys.slice(i * size, (i + 1) * size)) : [[]])

/* ------------------------------------------------------------ extendible */

export interface Bucket { id: string; depth: number; keys: number[] }
export interface Extendible { depth: number; size: number; /** The bucket of each directory entry, 0 to 2^depth − 1. */ dir: string[]; buckets: Record<string, Bucket> }
export interface ExtEvent { what: 'put' | 'full' | 'double' | 'split'; table: Extendible; key: number; at: string; other?: string }

export const extendible = (depth: number, size: number): Extendible => {
  const dir = Array.from({ length: 2 ** depth }, (_, i) => `b${i}`)
  return { depth, size, dir, buckets: Object.fromEntries(dir.map((id) => [id, { id, depth, keys: [] }])) }
}
/** The most bits that a directory may use before we give up: more keys with equal bits than a bucket holds never part. */
const LIMIT = 6
export function extInsert(start: Extendible, key: number): ExtEvent[] {
  const t = structuredClone(start)
  const out: ExtEvent[] = []
  const say = (what: ExtEvent['what'], at: string, other?: string) => out.push({ what, key, at, other, table: structuredClone(t) })
  for (;;) {
    const b = t.buckets[t.dir[key % 2 ** t.depth]]
    if (b.keys.includes(key)) throw new Error(`${key} is there already.`)
    if (b.keys.length < t.size) {
      b.keys.push(key)
      say('put', b.id)
      return out
    }
    say('full', b.id)
    if (b.depth === t.depth) {
      if (t.depth === LIMIT) throw new Error(`These keys agree in ${LIMIT} bits, so no split parts them.`)
      t.dir = [...t.dir, ...t.dir]
      t.depth++
      say('double', b.id)
    }
    b.depth++
    const id = `b${Object.keys(t.buckets).length}`
    const one = 2 ** (b.depth - 1)
    t.buckets[id] = { id, depth: b.depth, keys: b.keys.filter((k) => k & one) }
    b.keys = b.keys.filter((k) => !(k & one))
    t.dir = t.dir.map((d, i) => (d === b.id && i & one ? id : d))
    say('split', b.id, id)
  }
}

/* ---------------------------------------------------------------- linear */

export interface Linear { /** Buckets at the very start. */ first: number; size: number; level: number; next: number; buckets: number[][] }
export interface LinEvent { what: 'put' | 'over' | 'split' | 'round'; table: Linear; key: number; at: number; other?: number }

export const linear = (first: number, size: number): Linear => ({ first, size, level: 0, next: 0, buckets: Array.from({ length: first }, () => []) })
/** Buckets before the split pointer have been split in this round, so they use one bit more. */
export function linAddress(t: Linear, key: number): number {
  const n = t.first * 2 ** t.level
  const b = key % n
  return b < t.next ? key % (2 * n) : b
}
/** A split is made whenever an insert needs a new overflow block. */
export function linInsert(start: Linear, key: number): LinEvent[] {
  const t = structuredClone(start)
  const out: LinEvent[] = []
  const say = (what: LinEvent['what'], at: number, other?: number) => out.push({ what, key, at, other, table: structuredClone(t) })
  const b = linAddress(t, key)
  if (t.buckets[b].includes(key)) throw new Error(`${key} is there already.`)
  const over = t.buckets[b].length >= t.size && t.buckets[b].length % t.size === 0
  t.buckets[b].push(key)
  say(over ? 'over' : 'put', b)
  if (!over) return out
  const n = t.first * 2 ** t.level
  const old = t.buckets[t.next]
  t.buckets.push(old.filter((k) => k % (2 * n) !== t.next))
  t.buckets[t.next] = old.filter((k) => k % (2 * n) === t.next)
  const was = t.next
  t.next++
  say('split', was, was + n)
  if (t.next === n) {
    t.next = 0
    t.level++
    say('round', was)
  }
  return out
}
