import { rint } from '../../../algorithms/util'
import type { Tracer, TTree } from '../../../engine/tracer'
import { traced } from '../binary-trees/shared'

/*
 * Binary search trees: helpers shared by the chapter's animations.
 *
 * A BST on the stage is typed as the keys to insert, in order: "50 30 70 20"
 * puts 50 at the root, 30 to its left, 70 to its right, 20 under 30.
 */

export { levelTree, inorderIds, preorderIds } from '../binary-trees/shared'

/** Distinct whole-number keys from an array input. */
export function keysOf(raw: unknown, max = 15, lo = -99, hi = 999): number[] {
  const arr = (Array.isArray(raw) ? raw : String(raw ?? '').split(/[\s,]+/).filter(Boolean).map(Number)) as number[]
  if (!arr.length) throw new Error('Type some keys, for example 50 30 70 20 40.')
  for (const v of arr) {
    if (!Number.isInteger(v)) throw new Error(`"${v}" is not a whole number.`)
    if (v < lo || v > hi) throw new Error(`Keys must be between ${lo} and ${hi}.`)
  }
  if (new Set(arr).size !== arr.length) throw new Error('Keys must be distinct: a BST here holds each key once.')
  if (arr.length > max) throw new Error(`At most ${max} keys, so the animation stays readable.`)
  return arr
}

/** Insert without recording frames. Returns the new node's id. */
export function insertQuiet(T: TTree, key: number): string {
  const id = T.node(key)
  if (!T.root) {
    T.setRoot(id)
    return id
  }
  let cur: string = T.root
  for (;;) {
    const side = key < (T.v(cur) as number) ? 0 : 1
    const next = side === 0 ? T.left(cur) : T.right(cur)
    if (!next) {
      T.setChild(cur, side, id)
      return id
    }
    cur = next
  }
}

/** A BST built (without frames) by inserting the keys in order. */
export function bstOf(t: Tracer, keys: number[], opts: { id?: string; label?: string } = {}) {
  const T = t.tree(opts.id ?? 'T', { binary: true, label: opts.label ?? 'BST' })
  for (const k of keys) insertQuiet(T, k)
  return T
}

/** Find the node holding `key`, or null. */
export function findKey(T: TTree, key: number): string | null {
  let cur: string | null = T.root
  while (cur && T.v(cur) !== key) cur = key < (T.v(cur) as number) ? T.left(cur) : T.right(cur)
  return cur
}

/** A random insertion order of distinct keys that gives a bushy (not too tall) tree. */
export function randomKeys(n = rint(7, 10), lo = 1, hi = 99, maxHeight = 5): number[] {
  for (let tries = 0; ; tries++) {
    const pool = new Set<number>()
    while (pool.size < n) pool.add(rint(lo, hi))
    const keys = [...pool]
    // height of the BST these keys make
    const h = (ks: number[]): number => (ks.length ? 1 + Math.max(h(ks.slice(1).filter((x) => x < ks[0])), h(ks.slice(1).filter((x) => x > ks[0]))) : 0)
    if (h(keys) <= maxHeight || tries > 50) return keys
  }
}

export const keysText = (ks: number[]) => ks.join(' ')

/** The keys input field. */
export const KEYS = (def: string, max = 15) => ({
  name: 'keys',
  label: 'Keys, inserted in this order',
  type: 'array' as const,
  default: def,
  maxLen: max,
})

/** Record a run and keep every frame to the figure grammar's limits. */
export { traced }
