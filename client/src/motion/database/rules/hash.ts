/*
  Hashing: a fixed number of buckets with overflow blocks, and extendible hashing. The hash value is the key itself, read from
  its last bits (extendible) or by mod (static). Twin: content/gate-notes/_checks/dbms/_lib_hash.py.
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
