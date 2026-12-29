/* Locks on a tree of objects: from the root down with intentions, the real lock at the object. tests/database-concurrency.test.js compares it with _lib_locks.py. */
import { above, compatible, type Mode } from './locks.ts'
export { compatible }

/** The parts of each object. */
export type Tree = Record<string, string[]>
export interface Ask { t: string; node: string; mode: 'S' | 'X' | 'SIX' }
export interface Held { t: string; node: string; mode: Mode }
export interface Walked { t: string; node: string; mode: Mode; goal: Ask; /** In the way here. */ by: Held[]; held: Held[] }

export function pathTo(tree: Tree, node: string): string[] {
  const parent = Object.keys(tree).find((p) => tree[p].includes(node))
  return parent ? [...pathTo(tree, parent), node] : [node]
}
/** The requests one after the other. Who has to wait stops where it stands and keeps what it has. */
export function climb(tree: Tree, asks: Ask[]): { walk: Walked[]; held: Held[] } {
  let held: Held[] = []
  const walk: Walked[] = []
  for (const goal of asks)
    for (const node of pathTo(tree, goal.node)) {
      const mode = node === goal.node ? goal.mode : above(goal.mode)
      const by = held.filter((l) => l.node === node && l.t !== goal.t && !compatible(l.mode, mode))
      if (!by.length) held = [...held, { t: goal.t, node, mode }]
      walk.push({ t: goal.t, node, mode, goal, by, held })
      if (by.length) break
    }
  return { walk, held }
}
