/*
  Functional dependencies, worked out: closures with the way there, keys, covers. Every figure and every task of chapters 7 and 8 asks
  here, so nothing is typed by hand. Attributes are single letters, or names between commas or spaces.
  tests/database-figures.test.js compares it with content/gate-notes/_checks/dbms/_lib_fd.py.
*/
export interface Fd { left: string[]; right: string[] }

const uniq = (a: string[]) => [...new Set(a)]
/** "AB" is A and B; "roll, name" and "roll name" are two names. */
export function attrs(s: string): string[] {
  const t = s.trim()
  if (!t) return []
  return uniq(/[\s,]/.test(t) || /[a-z]/.test(t) ? t.split(/[\s,]+/).filter(Boolean) : t.match(/[A-Z]\d*'?/g) ?? [])
}
/** "AB -> C" or "AB → C". */
export function fd(s: string): Fd {
  const [l, r, more] = s.split(/->|→/)
  const f = { left: attrs(l ?? ''), right: attrs(r ?? '') }
  if (more !== undefined || !f.left.length || !f.right.length) throw new Error(`Write a dependency like AB -> C, not “${s.trim()}”.`)
  return f
}
/** One dependency on each line, or between semicolons. */
export const fds = (s: string): Fd[] => s.split(/[;\n]+/).filter((x) => x.trim()).map(fd)
/** Letters stand together, names between commas. */
export const show = (a: string[]) => (a.every((x) => /^[A-Z]\d*'?$/.test(x)) ? a.join('') : a.join(', '))
export const showFd = (f: Fd) => `${show(f.left)} → ${show(f.right)}`

const within = (a: string[], b: Set<string>) => a.every((x) => b.has(x))

export interface Move {
  /** Which dependency fired, by its place in the list. */
  fd: number
  /** What it added. */
  gives: string[]
  /** The set after it. */
  set: string[]
}
/** X⁺ and how it grows: the first dependency in the list that gives something new fires next. */
export function closure(x: string[], fs: Fd[]): { set: string[]; moves: Move[] } {
  const have = new Set(x)
  const moves: Move[] = []
  for (;;) {
    const i = fs.findIndex((f) => within(f.left, have) && !within(f.right, have))
    if (i < 0) return { set: [...have], moves }
    const gives = fs[i].right.filter((a) => !have.has(a))
    gives.forEach((a) => have.add(a))
    moves.push({ fd: i, gives, set: [...have] })
  }
}
export const determines = (x: string[], y: string[], fs: Fd[]) => within(y, new Set(closure(x, fs).set))
export const isSuperkey = (x: string[], all: string[], fs: Fd[]) => determines(x, all, fs)

/** All candidate keys, the smallest first, each in the order of the schema. */
export function keys(all: string[], fs: Fd[]): string[][] {
  // What no dependency gives stands in every key; what is only given stands in none.
  const right = new Set(fs.flatMap((f) => f.right.filter((a) => !f.left.includes(a))))
  const left = new Set(fs.flatMap((f) => f.left))
  const must = all.filter((a) => !right.has(a))
  const may = all.filter((a) => right.has(a) && left.has(a))
  const found: string[][] = []
  const sets = Array.from({ length: 1 << may.length }, (_, m) => [...must, ...may.filter((_a, i) => m & (1 << i))])
  for (const s of sets.sort((a, b) => a.length - b.length)) if (!found.some((k) => within(k, new Set(s))) && isSuperkey(s, all, fs)) found.push(all.filter((a) => s.includes(a)))
  return found
}
/** How many sets of attributes are superkeys, by inclusion and exclusion over the keys. */
export function superkeys(all: string[], ks: string[][]): number {
  let n = 0
  for (let m = 1; m < 1 << ks.length; m++) {
    const some = ks.filter((_, i) => m & (1 << i))
    n += (some.length % 2 ? 1 : -1) * 2 ** (all.length - uniq(some.flat()).length)
  }
  return n
}
/** A minimal cover: one attribute on the right, no attribute too many on the left, no dependency too many. */
export function minimal(fs: Fd[]): Fd[] {
  let out: Fd[] = fs.flatMap((f) => f.right.filter((a) => !f.left.includes(a)).map((a) => ({ left: f.left, right: [a] })))
  out = out.map((f) => {
    let left = f.left
    for (const a of f.left) {
      const less = left.filter((x) => x !== a)
      if (less.length && determines(less, f.right, out)) left = less
    }
    return { left, right: f.right }
  })
  for (let i = 0; i < out.length; ) {
    const rest = out.filter((_, k) => k !== i)
    if (determines(out[i].left, out[i].right, rest)) out = rest
    else i++
  }
  return out
}
/** Do both lists say the same? */
export const covers = (f: Fd[], g: Fd[]) => g.every((x) => determines(x.left, x.right, f))
export const equivalent = (f: Fd[], g: Fd[]) => covers(f, g) && covers(g, f)
