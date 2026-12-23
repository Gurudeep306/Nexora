import type { Tracer, TTree } from '../../../engine/tracer'
import { trace } from '../../../engine/tracer'
import type { Frame, Role, Structure } from '../../../engine/types'
import { rint } from '../../../algorithms/util'

/*
 * Binary trees: helpers shared by the chapter's animations.
 *
 * A tree is typed the way LeetCode prints it: level order, with `null`
 * (or `-`, `#`, `x`) where a child is missing. "1 2 3 null 5" is
 *
 *        1
 *       / \
 *      2   3
 *       \
 *        5
 */

const MISSING = new Set(['null', 'none', 'nil', '-', '#', 'x', 'n'])

/** Parses a level-order string into values (null = missing child). */
export function parseLevel(x: unknown, maxNodes = 15, lo = -99, hi = 999): (number | null)[] {
  const toks = String(x ?? '')
    .split(/[\s,[\]]+/)
    .filter(Boolean)
  if (!toks.length) throw new Error('Type a tree in level order, for example 1 2 3 null 5.')
  const out: (number | null)[] = []
  for (const tk of toks) {
    if (MISSING.has(tk.toLowerCase())) {
      out.push(null)
      continue
    }
    const v = Number(tk)
    if (!Number.isInteger(v)) throw new Error(`"${tk}" is not a whole number or null.`)
    if (v < lo || v > hi) throw new Error(`Values must be between ${lo} and ${hi}.`)
    out.push(v)
  }
  while (out.length && out[out.length - 1] === null) out.pop()
  if (!out.length || out[0] === null) throw new Error('The root cannot be null: start with a number.')
  if (out.filter((v) => v !== null).length > maxNodes) throw new Error(`At most ${maxNodes} nodes, so the animation stays readable.`)
  return out
}

/** A binary tree on the stage, built from level order. Returns the live tree. */
export function levelTree(t: Tracer, x: unknown, opts: { id?: string; label?: string; max?: number; lo?: number; hi?: number } = {}) {
  const vals = parseLevel(x, opts.max ?? 15, opts.lo, opts.hi)
  const T = t.tree(opts.id ?? 'T', { binary: true, label: opts.label ?? 'tree' })
  T.fromLevelOrder(vals)
  return T
}

/** Node ids in preorder (root, left, right). */
export function preorderIds(T: TTree, id: string | null = T.root): string[] {
  if (!id) return []
  return [id, ...preorderIds(T, T.left(id)), ...preorderIds(T, T.right(id))]
}

/** Node ids in inorder (left, root, right). */
export function inorderIds(T: TTree, id: string | null = T.root): string[] {
  if (!id) return []
  return [...inorderIds(T, T.left(id)), id, ...inorderIds(T, T.right(id))]
}

/** Depth of every node (root = 0). */
export function depths(T: TTree) {
  const d = new Map<string, number>()
  const go = (id: string | null, k: number) => {
    if (!id) return
    d.set(id, k)
    go(T.left(id), k + 1)
    go(T.right(id), k + 1)
  }
  go(T.root, 0)
  return d
}

/** A random binary tree in level order: `n` nodes, values in [lo, hi]. */
export function randomLevel(n = rint(6, 10), lo = 1, hi = 20) {
  // grow a random shape: each new node hangs off a random free slot
  const kids: [number, number][] = [[-1, -1]]
  const free: [number, number][] = [
    [0, 0],
    [0, 1],
  ]
  for (let k = 1; k < n; k++) {
    // prefer shallow slots a little so the tree stays readable
    const pick = Math.min(free.length - 1, Math.floor(Math.random() * Math.random() * free.length * 1.6))
    const [p, side] = free.splice(pick, 1)[0]
    kids[p][side] = k
    kids.push([-1, -1])
    free.push([k, 0], [k, 1])
  }
  const vals = Array.from({ length: n }, () => rint(lo, hi))
  // write it out in level order
  const out: string[] = []
  const q: number[] = [0]
  while (q.length) {
    const k = q.shift()!
    if (k < 0) {
      out.push('null')
      continue
    }
    out.push(String(vals[k]))
    q.push(kids[k][0], kids[k][1])
  }
  while (out[out.length - 1] === 'null') out.pop()
  return out.join(' ')
}

/** A tree with distinct values (for the problems that need them). */
export function randomDistinctLevel(n = rint(6, 10)) {
  const s = randomLevel(n, 1, 99).split(' ')
  const pool = Array.from({ length: 60 }, (_, i) => i + 1).sort(() => Math.random() - 0.5)
  let k = 0
  return s.map((v) => (v === 'null' ? v : String(pool[k++]))).join(' ')
}

/* ── the figure grammar's per-frame limits ─────────────────────────────────
   Every frame may show at most one "current" block, two "compared" and one
   fault (03 §G6). These animations light several structures at once (the
   tree, an output row, a queue), so after a run, each frame is tidied:
   the tree's newest node keeps the one current state, an output cell that
   was just written settles as found, and a structure that would light more
   compared blocks than are left loses those marks (its own panel still
   lists them). Edge roles are lines, not blocks, so they stay. */

type AnyRoles = Record<string | number, Role>
const CURRENT: Role[] = ['new', 'write', 'swap', 'active']
const COMPARED: Role[] = ['compare', 'window']
const FAULT: Role[] = ['removed', 'pivot']
const KIND_ORDER = ['tree', 'graph', 'list', 'grid', 'array', 'hash', 'stack', 'queue', 'map']

export function tidy(frames: Frame[]): Frame[] {
  return frames.map((f) => {
    const structures = f.structures.map((s) => ('roles' in s && s.roles ? { ...s, roles: { ...(s.roles as AnyRoles) } } : s)) as Structure[]
    const withRoles = structures
      .filter((s) => 'roles' in s && s.roles)
      .sort((a, b) => KIND_ORDER.indexOf(a.kind) - KIND_ORDER.indexOf(b.kind))
    const rolesOf = (s: Structure) => (s as { roles: AnyRoles }).roles
    const weight = (s: Structure) => (s.kind === 'map' ? 2 : 1) // a map entry draws a key and a value cell
    // 1. one current block: the highest-priority role in the first structure that has one
    let keeper: [Structure, string] | null = null
    for (const r of CURRENT) {
      for (const s of withRoles) {
        if (s.kind === 'map') continue
        const k = Object.keys(rolesOf(s)).find((key) => rolesOf(s)[key] === r)
        if (k !== undefined) { keeper = [s, k]; break }
      }
      if (keeper) break
    }
    const demoted: [Structure, string][] = []
    for (const s of withRoles) {
      const roles = rolesOf(s)
      for (const k of Object.keys(roles)) {
        if (!CURRENT.includes(roles[k])) continue
        if (keeper && keeper[0] === s && keeper[1] === k) continue
        if (roles[k] === 'new' || roles[k] === 'write' || s.kind === 'map') roles[k] = 'found'
        else demoted.push([s, k])
      }
    }
    // 2. at most two compared blocks, a structure at a time, demoted current blocks first
    let room = 2
    for (const [s, k] of demoted) {
      if (room >= weight(s)) { rolesOf(s)[k] = 'compare'; room -= weight(s) }
      else delete rolesOf(s)[k]
    }
    const faults: [Structure, string][] = []
    for (const s of withRoles) {
      const roles = rolesOf(s)
      const keys = Object.keys(roles).filter((k) => COMPARED.includes(roles[k]) && !demoted.some(([d, dk]) => d === s && dk === k))
      const need = keys.length * weight(s)
      if (need <= room) room -= need
      else for (const k of keys) delete roles[k]
      for (const k of Object.keys(roles)) if (FAULT.includes(roles[k])) faults.push([s, k])
    }
    // 3. one fault: later ones become compared if there is room
    for (const [s, k] of faults.slice(1)) {
      if (room >= weight(s)) { rolesOf(s)[k] = 'compare'; room -= weight(s) }
      else delete rolesOf(s)[k]
    }
    return { ...f, structures }
  })
}

/** Record a run and tidy its frames to the grammar's limits. */
export const traced = (body: (t: Tracer) => void): Frame[] => tidy(trace(body))
