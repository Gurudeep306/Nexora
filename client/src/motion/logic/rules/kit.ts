/*
  Which functions of p and q can be built from a kit of connectives? A function is its column over the worlds
  TT, TF, FT, FF, written as four letters 1 or 0.
*/
export type OpId = 'not' | 'and' | 'or' | 'imp' | 'iff' | 'xor' | 'nand' | 'nor' | 'T' | 'F'
export const OPS: { id: OpId; sign: string; /** Its own column; two letters for ¬, one for a constant. */ col: string }[] = [
  { id: 'not', sign: '¬', col: '01' }, { id: 'and', sign: '∧', col: '1000' }, { id: 'or', sign: '∨', col: '1110' }, { id: 'imp', sign: '→', col: '1011' },
  { id: 'iff', sign: '↔', col: '1001' }, { id: 'xor', sign: '⊕', col: '0110' }, { id: 'nand', sign: '↑', col: '0111' }, { id: 'nor', sign: '↓', col: '0001' },
  { id: 'T', sign: 'T', col: '1' }, { id: 'F', sign: 'F', col: '0' },
]
const opOf = (id: OpId) => OPS.find((o) => o.id === id)!
export interface Made { col: string; text: string; round: number }
const wrap = (s: string) => (/ /.test(s) ? `(${s})` : s)

/** Everything the kit makes from p and q, in the order it appears; each with a shortest way of its round. */
export function grow(kit: OpId[]): Made[] {
  const made = new Map<string, Made>([['1100', { col: '1100', text: 'p', round: 0 }], ['1010', { col: '1010', text: 'q', round: 0 }]])
  for (let round = 1; ; round++) {
    const have = [...made.values()]
    const next = new Map<string, Made>()
    const add = (col: string, text: string) => {
      const was = next.get(col)
      if (!made.has(col) && (!was || text.length < was.text.length)) next.set(col, { col, text, round })
    }
    for (const id of kit) {
      const { sign, col } = opOf(id)
      if (col.length === 1) add(col.repeat(4), sign)
      else if (col.length === 2) for (const a of have) add([...a.col].map((x) => col[x === '1' ? 0 : 1]).join(''), `¬${wrap(a.text)}`)
      else for (const a of have) for (const b of have) add([...a.col].map((x, i) => col[(x === '1' ? 0 : 2) + (b.col[i] === '1' ? 0 : 1)]).join(''), `${wrap(a.text)} ${sign} ${wrap(b.text)}`)
    }
    if (!next.size) return have
    for (const [k, v] of next) made.set(k, v)
  }
}

/** Post's five families. A kit whose members all lie in one of them never gets out of it. */
export const FAMILIES = [
  { id: 'one', name: 'keeps true', says: 'With every input true, everything this kit makes is true.' },
  { id: 'zero', name: 'keeps false', says: 'With every input false, everything this kit makes is false.' },
  { id: 'up', name: 'only grows', says: 'Turning an input from false to true never turns a result from true to false, so ¬p is out of reach.' },
  { id: 'dual', name: 'mirrors', says: 'Turning every input round always turns the result round, so p ∧ q is out of reach.' },
  { id: 'parity', name: 'only counts odd or even', says: 'Each input either always flips the result or never matters, so p ∧ q is out of reach.' },
] as const
export type Family = (typeof FAMILIES)[number]['id']
/** Is a column (of 0, 1 or 2 inputs) in the family? Its first letter is "all true", its last "all false". */
export function inFamily(col: string, fam: Family): boolean {
  const n = Math.log2(col.length)
  const v = (i: number) => col[i] === '1'
  const all = [...col].map((_, i) => i)
  if (fam === 'one') return v(0)
  if (fam === 'zero') return !v(col.length - 1)
  if (fam === 'dual') return n > 0 && all.every((i) => v(i) !== v(col.length - 1 - i))
  // A step from world i to world i with one more input true clears one bit of i.
  const steps = all.flatMap((i) => Array.from({ length: n }, (_, b) => b).filter((b) => (i >> b) & 1).map((b) => [i, i & ~(1 << b), b]))
  if (fam === 'up') return steps.every(([from, to]) => !v(from) || v(to))
  return Array.from({ length: n }, (_, b) => steps.filter((s) => s[2] === b).map(([from, to]) => v(from) !== v(to))).every((f) => f.every((x) => x === f[0]))
}
export const trapped = (kit: OpId[]) => FAMILIES.filter((f) => kit.every((id) => inFamily(opOf(id).col, f.id)))
/** By Post's rule: for each family some member lies outside it. */
export const complete = (kit: OpId[]) => trapped(kit).length === 0
