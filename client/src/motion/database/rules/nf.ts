/*
  Normal forms and decompositions, worked out: which form a table is in and why, what a part keeps of the dependencies, the chase,
  synthesis into 3NF and splitting into BCNF. tests/database-design.test.js compares it with _checks/dbms/_lib_nf.py, which works from
  the definitions.
*/
import { closure, isSuperkey, keys, minimal, show, type Fd } from './fd.ts'

const inside = (a: string[], b: string[]) => a.every((x) => b.includes(x))
const same = (a: string[], b: string[]) => a.length === b.length && inside(a, b)
export const sorted = (a: string[], all: string[]) => all.filter((x) => a.includes(x))
/** Every subset of a set, the small ones first. */
export function subsets(all: string[]): string[][] {
  return Array.from({ length: 1 << all.length }, (_, m) => all.filter((_a, i) => m & (1 << i))).sort((a, b) => a.length - b.length)
}
export const prime = (all: string[], fs: Fd[]) => { const ks = keys(all, fs).flat(); return all.filter((a) => ks.includes(a)) }

export type Form = 1 | 2 | 3 | 4
/** 4 is BCNF. */
export const FORM = { 1: '1NF', 2: '2NF', 3: '3NF', 4: 'BCNF' } as const
export interface Verdict {
  left: string[]
  /** One attribute on the right. */
  right: string
  superkey: boolean
  prime: boolean
  /** The left side is a proper part of this key. */
  partOf?: string[]
  /** The highest form that this dependency allows. */
  form: Form
}
/** What one dependency X → A does to the table. A in X says nothing and is left out before. */
export function judge(left: string[], right: string, all: string[], fs: Fd[]): Verdict {
  const ks = keys(all, fs)
  const superkey = isSuperkey(left, all, fs)
  const isPrime = ks.some((k) => k.includes(right))
  const partOf = superkey ? undefined : ks.find((k) => left.length < k.length && inside(left, k))
  return { left, right, superkey, prime: isPrime, partOf, form: superkey ? 4 : isPrime ? 3 : partOf ? 1 : 2 }
}
/** Every given dependency, one attribute on the right. Enough for 3NF and BCNF; a partial dependency can also be hidden, see `partial`. */
export const judgeAll = (all: string[], fs: Fd[]): Verdict[] => fs.flatMap((f) => f.right.filter((a) => !f.left.includes(a)).map((a) => judge(f.left, a, all, fs)))
/** The first proper part of a key that gives a non-prime attribute, with everything non-prime that it gives. */
export function partial(all: string[], fs: Fd[]): { key: string[]; part: string[]; gives: string[] } | undefined {
  const p = prime(all, fs)
  for (const key of keys(all, fs)) for (const part of subsets(key)) {
    if (!part.length || part.length === key.length) continue
    const gives = sorted(closure(part, fs).set, all).filter((a) => !p.includes(a) && !part.includes(a))
    if (gives.length) return { key, part, gives }
  }
  return undefined
}
export function form(all: string[], fs: Fd[]): Form {
  if (partial(all, fs)) return 1
  return Math.min(4, ...judgeAll(all, fs).map((v) => (v.form === 1 ? 2 : v.form))) as Form
}

/** What a part of the table sees of the dependencies: a minimal cover of all X → A with X and A inside it. */
export function project(part: string[], fs: Fd[]): Fd[] {
  const found = subsets(part).filter((x) => x.length).flatMap((x) => {
    const right = sorted(closure(x, fs).set, part).filter((a) => !x.includes(a))
    return right.length ? [{ left: x, right }] : []
  })
  return joined(minimal(found))
}
/** X → A and X → B as X → AB. */
export function joined(fs: Fd[]): Fd[] {
  const out: Fd[] = []
  for (const f of fs) {
    const o = out.find((x) => same(x.left, f.left))
    if (o) o.right = [...o.right, ...f.right.filter((a) => !o.right.includes(a))]
    else out.push({ left: f.left, right: [...f.right] })
  }
  return out
}

export interface Look { part: number; sees: string[]; gives: string[]; set: string[] }
/** Can X → Y be checked inside the parts? The set grows by what each part can say about its own columns. */
export function preserved(f: Fd, parts: string[][], fs: Fd[]): { ok: boolean; looks: Look[]; set: string[] } {
  let set = [...f.left]
  const looks: Look[] = []
  for (let again = true; again && !inside(f.right, set); ) {
    again = false
    for (const [i, p] of parts.entries()) {
      const sees = p.filter((a) => set.includes(a))
      const gives = sees.length ? closure(sees, fs).set.filter((a) => p.includes(a) && !set.includes(a)) : []
      if (!gives.length) continue
      set = [...set, ...gives]
      looks.push({ part: i, sees, gives, set })
      again = true
      if (inside(f.right, set)) break
    }
  }
  return { ok: inside(f.right, set), looks, set }
}
export const preserving = (parts: string[][], fs: Fd[]) => fs.every((f) => preserved(f, parts, fs).ok)

export type Tableau = string[][]
export interface ChaseStep { fd: number; rows: number[]; cols: string[]; table: Tableau }
/** One row for each part: a in the columns it has, b with the number of its row elsewhere. */
export const tableau = (all: string[], parts: string[][]): Tableau => parts.map((p, i) => all.map((a) => (p.includes(a) ? 'a' : `b${i + 1}`)))
/** The rows that agree on a left side are made to agree on the right side, until a row is all a or nothing changes. */
export function chase(all: string[], parts: string[][], fs: Fd[]): { start: Tableau; steps: ChaseStep[]; row: number } {
  let t = tableau(all, parts)
  const start = t
  const steps: ChaseStep[] = []
  const full = () => t.findIndex((r) => r.every((c) => c === 'a'))
  const at = (a: string) => all.indexOf(a)
  for (let again = true; again && full() < 0; ) {
    again = false
    for (const [i, f] of fs.entries()) {
      const groups = new Map<string, number[]>()
      t.forEach((r, k) => { const v = f.left.map((a) => r[at(a)]).join(' '); groups.set(v, [...(groups.get(v) ?? []), k]) })
      for (const rows of groups.values()) {
        const cols = f.right.filter((a) => new Set(rows.map((k) => t[k][at(a)])).size > 1)
        if (!cols.length) continue
        t = t.map((r) => [...r])
        for (const a of cols) {
          const vs = rows.map((k) => t[k][at(a)])
          const to = vs.includes('a') ? 'a' : vs.toSorted((x, y) => Number(x.slice(1)) - Number(y.slice(1)))[0]
          // The symbol is replaced in its whole column, not only in these rows.
          t.forEach((r) => { if (vs.includes(r[at(a)])) r[at(a)] = to })
        }
        steps.push({ fd: i, rows, cols, table: t })
        again = true
        if (full() >= 0) return { start, steps, row: full() }
      }
    }
  }
  return { start, steps, row: full() }
}
export const lossless = (all: string[], parts: string[][], fs: Fd[]) => chase(all, parts, fs).row >= 0

export interface Synthesis { cover: Fd[]; groups: Fd[]; tables: string[][]; dropped: string[][]; key?: string[] }
/** A cover, one table for each left side, a key where none is inside, and nothing that lies within another table. */
export function synthesis(all: string[], fs: Fd[]): Synthesis {
  const cover = minimal(fs)
  const groups = joined(cover)
  let tables = groups.map((g) => sorted([...g.left, ...g.right], all))
  const loose = all.filter((a) => !tables.flat().includes(a))
  const ks = keys(all, fs)
  const key = tables.some((t) => ks.some((k) => inside(k, t))) ? undefined : ks[0]
  if (key) tables = [...tables, key]
  if (loose.some((a) => !tables.flat().includes(a))) throw new Error(`${show(loose)} is in no table`)
  const dropped: string[][] = []
  const kept = tables.filter((t, i) => {
    const out = tables.some((o, k) => k !== i && inside(t, o) && (o.length > t.length || k < i))
    if (out) dropped.push(t)
    return !out
  })
  return { cover, groups, tables: kept, dropped, key }
}

export interface Split { part: string[]; by: Fd; left: string[]; right: string[] }
/** Cuts at the first dependency that breaks BCNF, X → everything that X gives, again and again. */
export function toBcnf(all: string[], fs: Fd[]): { splits: Split[]; tables: string[][] } {
  const splits: Split[] = []
  const tables: string[][] = []
  const work = [all]
  while (work.length) {
    const part = work.shift()!
    const bad = project(part, fs).find((f) => !isSuperkey(f.left, part, fs))
    if (!bad) { tables.push(part); continue }
    const gives = sorted(closure(bad.left, fs).set, part)
    const left = gives
    const right = part.filter((a) => bad.left.includes(a) || !gives.includes(a))
    splits.push({ part, by: { left: bad.left, right: gives.filter((a) => !bad.left.includes(a)) }, left, right })
    work.unshift(left, right)
  }
  return { splits, tables }
}
