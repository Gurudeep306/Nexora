/* All candidate keys without trying every set: shrink one, then exchange its members. And a minimal cover with the way there. */
import { closure, determines, isSuperkey, type Fd } from './fd.ts'

const inside = (a: string[], b: string[]) => a.every((x) => b.includes(x))
/** Leaves out what is not needed, one attribute after another. */
export const shrink = (s: string[], all: string[], fs: Fd[]) => s.reduce((k, a) => { const less = k.filter((x) => x !== a); return less.length && isSuperkey(less, all, fs) ? less : k }, s)
/** What stands on which side. */
export function sides(all: string[], fs: Fd[]) {
  const l = new Set(fs.flatMap((f) => f.left))
  const r = new Set(fs.flatMap((f) => f.right.filter((a) => !f.left.includes(a))))
  const pick = (left: boolean, right: boolean) => all.filter((a) => l.has(a) === left && r.has(a) === right)
  return { left: pick(true, false), none: pick(false, false), right: pick(false, true), both: pick(true, true) }
}
export interface Swap { from: number; fd: number; out: string[]; set: string[]; key: string[] }
/** The first key, and each further one with the key and the arrow that it comes from (Lucchesi and Osborn). */
export function exchange(all: string[], fs: Fd[]): { keys: string[][]; swaps: Swap[]; tried: number } {
  const s = sides(all, fs)
  // Try to leave out first what is only given, then the rest from the end.
  const order = [...s.right, ...[...s.both].reverse(), ...s.left, ...s.none]
  const keys = [shrink(order, all, fs)].map((k) => all.filter((a) => k.includes(a)))
  const swaps: Swap[] = []
  let tried = 0
  for (let i = 0; i < keys.length; i++) for (const [n, f] of fs.entries()) {
    const out = keys[i].filter((a) => f.right.includes(a) && !f.left.includes(a))
    if (!out.length) continue
    tried++
    const set = all.filter((a) => f.left.includes(a) || (keys[i].includes(a) && !out.includes(a)))
    if (keys.some((k) => inside(k, set))) continue
    const key = shrink(set, all, fs)
    keys.push(key)
    swaps.push({ from: i, fd: n, out, set, key })
  }
  return { keys, swaps, tried }
}

export interface Shrunk { kind: 'left'; at: number; drop: string; left: string[]; right: string; reach: string[] }
export interface Dropped { kind: 'whole'; at: number; reach: string[] }
export interface Cover { split: Fd[]; steps: (Shrunk | Dropped)[]; cover: Fd[]; /** Places in `split` that stay. */ stay: number[] }
/** One attribute on the right, then shorter left sides, then fewer dependencies, with the closure that allows each step. */
export function coverSteps(fs: Fd[]): Cover {
  const split = fs.flatMap((f) => f.right.filter((a) => !f.left.includes(a)).map((a) => ({ left: f.left, right: [a] })))
  const now = split.map((f) => ({ ...f }))
  const steps: Cover['steps'] = []
  now.forEach((f, at) => {
    for (const a of f.left) {
      const less = f.left.filter((x) => x !== a)
      if (!less.length || !determines(less, f.right, now)) continue
      steps.push({ kind: 'left', at, drop: a, left: less, right: f.right[0], reach: closure(less, now).set })
      f.left = less
    }
  })
  let stay = now.map((_, i) => i)
  for (const at of [...stay]) {
    const rest = stay.filter((i) => i !== at).map((i) => now[i])
    if (!determines(now[at].left, now[at].right, rest)) continue
    steps.push({ kind: 'whole', at, reach: closure(now[at].left, rest).set })
    stay = stay.filter((i) => i !== at)
  }
  return { split, steps, cover: stay.map((i) => now[i]), stay }
}
