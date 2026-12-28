/*
  Armstrong's axioms: a proof for every dependency that follows, two rows against every one that does not, and what can still be proved
  when an axiom is taken away. tests/database-design.test.js checks each proof line by line.
*/
import { determines, show, type Fd } from './fd.ts'
import { subsets } from './nf.ts'

export type Axiom = 'given' | 'reflexivity' | 'augmentation' | 'transitivity'
export interface Line { fd: Fd; by: Axiom; of: number[]; /** What augmentation adds on both sides. */ add?: string[] }
const has = (a: string[], b: string[]) => b.every((x) => a.includes(x))
const same = (a: string[], b: string[]) => a.length === b.length && has(a, b)
const both = (a: string[], b: string[]) => [...a, ...b.filter((x) => !a.includes(x))].sort()

/** A proof of the goal, or undefined when it does not follow. Unused lines are left out. */
export function prove(goal: Fd, fs: Fd[]): Line[] | undefined {
  if (!determines(goal.left, goal.right, fs)) return undefined
  const out: Line[] = []
  const put = (l: Line) => { const i = out.findIndex((o) => same(o.fd.left, l.fd.left) && same(o.fd.right, l.fd.right)); return i >= 0 ? i : out.push(l) - 1 }
  if (has(goal.left, goal.right)) { put({ fd: goal, by: 'reflexivity', of: [] }); return out }
  const X = [...goal.left].sort()
  // Only the dependencies that are needed, in an order in which they fire.
  let use = fs
  for (const f of fs) { const less = use.filter((x) => x !== f); if (determines(goal.left, goal.right, less)) use = less }
  const order: Fd[] = []
  for (let have = X; order.length < use.length; ) {
    const f = use.find((u) => !order.includes(u) && has(have, u.left))!
    order.push(f)
    have = both(have, f.right)
  }
  let set = X
  let line = -1
  order.forEach((f, n) => {
    const later = [goal, ...order.slice(n + 1).map((o) => ({ left: [], right: o.left }))].flatMap((o) => o.right)
    const rest = set.filter((a) => !f.left.includes(a))
    // Carried along: what the left side has too much, and what a later line still needs.
    const add = [...new Set([...rest, ...set.filter((a) => later.includes(a) && !f.right.includes(a))])].sort()
    const i = put({ fd: { left: [...f.left].sort(), right: [...f.right].sort() }, by: 'given', of: [] })
    const to = both(f.right, add)
    const k = add.length ? put({ fd: { left: set, right: to }, by: 'augmentation', of: [i], add }) : i
    line = line < 0 ? k : put({ fd: { left: X, right: to }, by: 'transitivity', of: [line, k] })
    set = to
  })
  if (!same(set, goal.right)) {
    const r = put({ fd: { left: set, right: [...goal.right].sort() }, by: 'reflexivity', of: [] })
    put({ fd: { left: X, right: [...goal.right].sort() }, by: 'transitivity', of: [line, r] })
  }
  return out
}
/** Two rows that keep all of F and break the goal: the columns in which they agree. */
export const against = (goal: Fd, fs: Fd[], all: string[]) =>
  subsets(all).findLast((s) => has(s, goal.left) && !has(s, goal.right) && fs.every((f) => !has(s, f.left) || has(s, f.right)))

/** Everything that the chosen axioms can derive over a few attributes. */
export function reach(fs: Fd[], all: string[], axioms: Axiom[]): Set<string> {
  const name = (l: string[], r: string[]) => `${[...l].sort().join('')}>${[...r].sort().join('')}`
  const sets = subsets(all)
  const found = new Map<string, Fd>()
  const add = (left: string[], right: string[]) => { const n = name(left, right); if (found.has(n)) return false; found.set(n, { left, right }); return true }
  fs.forEach((f) => add(f.left, f.right))
  if (axioms.includes('reflexivity')) for (const x of sets) for (const y of sets) if (has(x, y)) add(x, y)
  for (let again = true; again; ) {
    again = false
    for (const f of [...found.values()]) {
      if (axioms.includes('augmentation')) for (const w of sets) again = add(both(f.left, w), both(f.right, w)) || again
      if (axioms.includes('transitivity')) for (const g of [...found.values()]) if (same(f.right, g.left)) again = add(f.left, g.right) || again
    }
  }
  return new Set(found.keys())
}
export const reaches = (goal: Fd, fs: Fd[], all: string[], axioms: Axiom[]) => reach(fs, all, axioms).has(`${[...goal.left].sort().join('')}>${[...goal.right].sort().join('')}`)
export const said = (l: Line) => (l.by === 'given' ? 'given' : l.by === 'reflexivity' ? 'reflexivity' : l.by === 'augmentation' ? `augment ${l.of[0] + 1} with ${show(l.add ?? [])}` : `transitivity ${l.of.map((i) => i + 1).join(', ')}`)
