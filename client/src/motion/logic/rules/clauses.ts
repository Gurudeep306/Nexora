/* Clauses and the one rule of resolution: two clauses that disagree about exactly one letter become one without it. */
export type Clause = string[]
export const flip = (l: string) => (l[0] === '¬' ? l.slice(1) : `¬${l}`)
const letter = (l: string) => l.replace('¬', '')
const order = (a: string, b: string) => letter(a).localeCompare(letter(b)) || a.length - b.length
export const clause = (ls: string[]): Clause => [...new Set(ls)].sort(order)
export const same = (a: Clause, b: Clause) => a.join() === b.join()
export const write = (c: Clause) => (c.length ? c.join(' ∨ ') : '□')
export function read(text: string): Clause {
  const parts = text.replace(/[~!-]/g, '¬').split(/\s*(?:∨|\||,|\bor\b)\s*/).map((s) => s.replace(/[\s()]/g, ''))
  if (parts.some((p) => !/^¬?[a-z]$/.test(p))) throw new Error('Letters joined by ∨, each with or without ¬: for example p ∨ ¬q.')
  const c = clause(parts)
  if (c.some((l) => c.includes(flip(l)))) throw new Error('This clause holds a letter and its opposite, so it is always true and never helps.')
  return c
}
export const clashes = (a: Clause, b: Clause) => a.filter((l) => b.includes(flip(l)))
/** null unless they disagree about exactly one letter. */
export function resolve(a: Clause, b: Clause): Clause | null {
  const c = clashes(a, b)
  return c.length === 1 ? clause([...a.filter((l) => l !== c[0]), ...b.filter((l) => l !== flip(c[0]))]) : null
}
export interface Line { c: Clause; /** The two lines it came from. */ from?: [number, number] }
/** Adds everything that can be made, round by round, until □ comes or nothing new does. */
export function saturate(start: Clause[]): Line[] {
  const lines: Line[] = start.map((c) => ({ c }))
  const seen = new Set(start.map((c) => c.join()))
  for (let from = 0; ;) {
    const end = lines.length
    for (let j = 0; j < end; j++) for (let i = 0; i < j; i++) {
      if (j < from) continue
      const c = resolve(lines[i].c, lines[j].c)
      if (!c || seen.has(c.join())) continue
      seen.add(c.join())
      lines.push({ c, from: [i, j] })
      if (!c.length) return lines
    }
    if (lines.length === end) return lines
    from = end
  }
}
/** Only the lines that □ needs, numbered again; null when □ cannot be made. */
export function refute(start: Clause[]): Line[] | null {
  const all = saturate(start)
  if (all.at(-1)?.c.length !== 0) return null
  const need = new Set<number>()
  const back = (i: number) => { if (!need.has(i)) { need.add(i); all[i].from?.forEach(back) } }
  back(all.length - 1)
  const keep = all.map((_, i) => i).filter((i) => i < start.length || need.has(i))
  return keep.map((i) => ({ c: all[i].c, from: all[i].from?.map((k) => keep.indexOf(k)) as [number, number] | undefined }))
}
export const letters = (cs: Clause[]) => [...new Set(cs.flat().map(letter))].sort()
export const holds = (c: Clause, env: Record<string, boolean>) => c.some((l) => env[letter(l)] === (l[0] !== '¬'))
/** A world in which all clauses hold, or null. */
export function world(cs: Clause[]): Record<string, boolean> | null {
  const ls = letters(cs)
  for (let i = 0; i < 2 ** ls.length; i++) {
    const env = Object.fromEntries(ls.map((l, k) => [l, !((i >> (ls.length - 1 - k)) & 1)]))
    if (cs.every((c) => holds(c, env))) return env
  }
  return null
}
