/*
  Nexora Motion, discrete: finite sets with one operation, as tables of names.
  The rules of chapter 7 (closed, associative, identity, inverses, orders,
  subgroups, cosets, classes) and the texts a reader types for them. No
  drawing here. The Python twin is content/gate-notes/_checks/dm/_lib07.py;
  tests/discrete-groups.test.js compares the two.
*/

/** What a formula gives, written for people: a real minus sign, at most two decimals. */
export const num = (v: number) => String(Math.round(v * 100) / 100 + 0).replace('-', '−')
const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹'
export const sup = (n: number) => (n < 0 ? '⁻' : '') + [...String(Math.abs(n))].map((d) => SUP[+d]).join('')
export const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a))
export const list = (xs: string[], and = 'and') => (xs.length < 2 ? (xs[0] ?? '') : `${xs.slice(0, -1).join(', ')} ${and} ${xs[xs.length - 1]}`)
export const clip = (s: string, n = 256) => (s.length <= n ? s : `${s.slice(0, n - 1).replace(/[\s,]+\S*$/, '')}…`)

/* ------------------------------------------------------------- formulas */

export type Formula = (x: number, y: number) => number
/** `x + 2y`, `x^2 + y^2`, `max(x, y)`, `(x + y)/2`: a formula in x and y. */
export function readFormula(text: string): Formula {
  const src = text.replace(/[−–]/g, '-').replace(/[×·]/g, '*').replace(/²/g, '^2').replace(/³/g, '^3')
  const toks = src.match(/\d+(?:\.\d+)?|max|min|gcd|lcm|[xy]|[-+*/^(),]|\S/g) ?? []
  let i = 0
  const bad = (t = toks[i]) => new Error(t === undefined ? 'The formula stops too early.' : `“${t}” does not fit here. Use x, y, numbers, + − * / ^, brackets, max, min, gcd or lcm.`)
  const eat = (t: string) => {
    if (toks[i] !== t) throw bad()
    i++
  }
  const atom = (): Formula => {
    const t = toks[i++]
    if (t === undefined) throw bad(t)
    if (/^\d/.test(t)) return () => Number(t)
    if (t === 'x') return (x) => x
    if (t === 'y') return (_, y) => y
    if (t === '(') {
      const f = sum()
      eat(')')
      return f
    }
    if (t === '-') {
      const f = power()
      return (x, y) => -f(x, y)
    }
    if (['max', 'min', 'gcd', 'lcm'].includes(t)) {
      eat('(')
      const f = sum()
      eat(',')
      const g = sum()
      eat(')')
      const h = { max: Math.max, min: Math.min, gcd: (a: number, b: number) => gcd(a, b), lcm: (a: number, b: number) => (a && b ? Math.abs(a * b) / gcd(a, b) : 0) }[t as 'max']
      return (x, y) => h(f(x, y), g(x, y))
    }
    throw bad(t)
  }
  const power = (): Formula => {
    const f = atom()
    if (toks[i] !== '^') return f
    i++
    const g = power()
    return (x, y) => f(x, y) ** g(x, y)
  }
  const product = (): Formula => {
    let f = power()
    for (;;) {
      const t = toks[i]
      if (t === '*' || t === '/') i++
      else if (t === undefined || !/^(\d|max|min|gcd|lcm|[xy(])/.test(t)) return f
      const [g, h] = [f, power()]
      f = t === '/' ? (x, y) => g(x, y) / h(x, y) : (x, y) => g(x, y) * h(x, y)
    }
  }
  const sum = (): Formula => {
    let f = product()
    while (toks[i] === '+' || toks[i] === '-') {
      const minus = toks[i++] === '-'
      const [g, h] = [f, product()]
      f = minus ? (x, y) => g(x, y) - h(x, y) : (x, y) => g(x, y) + h(x, y)
    }
    return f
  }
  if (!toks.length) throw new Error('Write a formula in x and y, such as x + 2y.')
  const f = sum()
  if (i < toks.length) throw bad()
  return f
}
export const prettyFormula = (t: string) => t.trim().replace(/\^(\d+)/g, (_, d: string) => sup(+d)).replace(/\s*-\s*/g, ' − ').replace(/\*/g, '×')
/** The sign written between two elements. */
const signOf = (formula: string) => ({ 'x+y': '+', xy: '×', 'x*y': '×' })[formula.replace(/\s/g, '')] ?? '∘'

/* ------------------------------------------------------------- tables */

/** cells[i][j] is names[i] ∘ names[j]; it may lie outside the set. */
export interface Table {
  names: string[]
  cells: string[][]
  sign: string
  /** Said in titles: “× mod 8”. */
  title: string
}
export const of = (t: Table, a: string, b: string) => t.cells[t.names.indexOf(a)][t.names.indexOf(b)]
export const pairsOf = (t: Table) => t.names.flatMap((a) => t.names.map((b) => [a, b] as [string, string]))
export const make = (names: string[], f: (a: number, b: number) => string, sign: string, title: string): Table => ({ names, cells: names.map((_, i) => names.map((_, j) => f(i, j))), sign, title })

/** The permutations of a triangle's corners: e, two turns r and q, and the flips a, b, c. xy means y first, then x. */
const S3 = { e: [0, 1, 2], r: [1, 2, 0], q: [2, 0, 1], a: [0, 2, 1], b: [2, 1, 0], c: [1, 0, 2] }
function fromPerms(p: Record<string, number[]>, title: string): Table {
  const names = Object.keys(p)
  const find = (v: number[]) => names.find((n) => p[n].join() === v.join())!
  return make(names, (i, j) => find(p[names[j]].map((k) => p[names[i]][k])), '', title)
}
/** The quaternion group: ±1, ±i, ±j, ±k. */
function q8(): Table {
  const unit = ['1', 'i', 'j', 'k']
  const names = unit.flatMap((u) => [u, `−${u}`])
  const times: Record<string, string> = { ij: 'k', jk: 'i', ki: 'j', ji: '−k', kj: '−i', ik: '−j', ii: '−1', jj: '−1', kk: '−1' }
  return make(names, (x, y) => {
    const [a, b] = [names[x], names[y]]
    const [u, v] = [a.replace('−', ''), b.replace('−', '')]
    const p = u === '1' ? v : v === '1' ? u : times[u + v]
    const minus = [a, b, p].filter((s) => s.startsWith('−')).length % 2
    return (minus ? '−' : '') + p.replace('−', '')
  }, '', 'Q8')
}
/** A group by its name: Z6, U15 (the numbers below 15 with an inverse, under ×), Z2xZ4, S3, D4, Q8. Null when it is not one. */
export function named(text: string): Table | null {
  const t = text.trim().replace(/×/g, 'x').replace(/\s/g, '')
  if (/^S3$/i.test(t)) return fromPerms(S3, 'S3')
  if (/^Q8$/i.test(t)) return q8()
  if (/^D4$/i.test(t)) {
    const turn = (k: number) => [0, 1, 2, 3].map((i) => (i + k) % 4)
    const flip = (k: number) => [0, 1, 2, 3].map((i) => (k - i + 4) % 4)
    return fromPerms({ e: turn(0), r: turn(1), h: turn(2), q: turn(3), a: flip(0), b: flip(1), c: flip(2), d: flip(3) }, 'D4')
  }
  const u = /^U\(?(\d+)\)?$/i.exec(t)
  if (u) {
    const n = +u[1]
    if (n < 2 || n > 30) throw new Error('Use U2 to U30.')
    const names = Array.from({ length: n - 1 }, (_, i) => i + 1).filter((a) => gcd(a, n) === 1)
    return make(names.map(String), (i, j) => String((names[i] * names[j]) % n), '×', `U(${n})`)
  }
  if (!/^Z\d+(xZ\d+)*$/i.test(t)) return null
  const sizes = t.split(/x/i).map((s) => +s.slice(1))
  if (sizes.some((n) => n < 1) || sizes.reduce((a, b) => a * b) > 24) throw new Error('Use at most 24 elements.')
  const all = sizes.reduce<number[][]>((rows, n) => rows.flatMap((r) => Array.from({ length: n }, (_, k) => [...r, k])), [[]])
  const name = (v: number[]) => v.join(sizes.length > 1 && sizes.some((n) => n > 10) ? ',' : '')
  return make(all.map(name), (i, j) => name(all[i].map((x, k) => (x + all[j][k]) % sizes[k])), '+', sizes.map((n) => `Z${n}`).join(' × '))
}
/** What the reader types: a group's name, or `xy mod 8 on 1 3 5 7`. */
export function readStructure(text: string, most = 7): Table {
  const known = named(text)
  if (known) {
    if (known.names.length > most) throw new Error(`Use at most ${most} elements here.`)
    return known
  }
  const p = /^(.+?)(?:\s+mod\s+(\d+))?\s+on\s+(.+)$/.exec(text.trim())
  if (!p) throw new Error('Write a rule and a set, such as xy mod 8 on 1 3 5 7, or a group such as Z6.')
  const f = readFormula(p[1])
  const n = p[2] === undefined ? 0 : +p[2]
  if (p[2] !== undefined && n < 2) throw new Error('The modulus must be at least 2.')
  const set = [...new Set(p[3].replace(/[−–]/g, '-').split(/[\s,]+/).filter(Boolean).map(Number))]
  if (set.some((x) => !Number.isInteger(x) || Math.abs(x) > 99)) throw new Error('The set holds whole numbers below 100.')
  if (set.length < 1 || set.length > most) throw new Error(`Use 1 to ${most} elements.`)
  const at = (i: number, j: number) => {
    const v = f(set[i], set[j])
    if (!Number.isFinite(v)) throw new Error(`The rule gives no number for ${num(set[i])} and ${num(set[j])}.`)
    return num(n ? ((v % n) + n) % n : v)
  }
  const s = signOf(p[1])
  return make(set.map(num), at, s, `${s === '∘' ? `x ∘ y = ${prettyFormula(p[1])}` : s}${n ? ` mod ${n}` : ''}`)
}
/** A table typed row by row: first `* a b c`, then `a a b c` for each row. `?` marks an empty cell. */
export function readTable(text: string, most = 6): Table {
  const rows = text.split('\n').map((r) => r.trim().split(/[\s|]+/).filter(Boolean)).filter((r) => r.length)
  const [head, ...body] = rows
  if (!head || body.length !== head.length - 1) throw new Error('Write a first row such as * a b c, then one row for each element.')
  const names = head.slice(1)
  if (names.length > most || new Set(names).size !== names.length) throw new Error(`Use at most ${most} different elements.`)
  body.forEach((r, i) => {
    if (r[0] !== names[i]) throw new Error(`Row ${i + 1} must start with ${names[i]}.`)
    if (r.length !== names.length + 1) throw new Error(`The row of ${r[0]} needs ${names.length} results.`)
    if (r.some((x) => [...x].length > 3)) throw new Error('Use names of at most 3 characters.')
  })
  return { names, cells: body.map((r) => r.slice(1)), sign: head[0] === '*' ? '∘' : head[0], title: 'your table' }
}

/* ------------------------------------------------------------- the four rules, each with its witness */

export const escape = (t: Table) => pairsOf(t).find(([a, b]) => !t.names.includes(of(t, a, b))) ?? null
export function regroup(t: Table): [string, string, string] | null {
  for (const [a, b] of pairsOf(t)) for (const c of t.names) if (of(t, of(t, a, b), c) !== of(t, a, of(t, b, c))) return [a, b, c]
  return null
}
export const rowCopies = (t: Table, e: string) => t.names.find((x) => of(t, e, x) !== x) ?? null
export const columnCopies = (t: Table, e: string) => t.names.find((x) => of(t, x, e) !== x) ?? null
export const identity = (t: Table) => t.names.find((e) => rowCopies(t, e) === null && columnCopies(t, e) === null) ?? null
export const inverse = (t: Table, a: string, e = identity(t)) => (e === null ? null : (t.names.find((b) => of(t, a, b) === e && of(t, b, a) === e) ?? null))
export const swapped = (t: Table) => pairsOf(t).find(([a, b]) => of(t, a, b) !== of(t, b, a)) ?? null
export interface Verdict {
  gate: 'closed' | 'associative' | 'identity' | 'inverses' | null
  who: string[]
}
/** The first of the four rules that fails, and who breaks it; gate null for a group. */
export function firstFault(t: Table): Verdict {
  const out = escape(t)
  if (out) return { gate: 'closed', who: out }
  const three = regroup(t)
  if (three) return { gate: 'associative', who: three }
  const e = identity(t)
  if (e === null) return { gate: 'identity', who: [] }
  const lonely = t.names.filter((a) => inverse(t, a, e) === null)
  return lonely.length ? { gate: 'inverses', who: lonely } : { gate: null, who: [] }
}

/* ------------------------------------------------------------- inside a group */

const mustGroup = (t: Table) => {
  const v = firstFault(t)
  if (v.gate) throw new Error('This is not a group, so the question has no meaning here.')
  return t
}
/** a, a², … up to the identity. */
export function powers(t: Table, a: string): string[] {
  const e = identity(mustGroup(t))
  const out = [a]
  while (out[out.length - 1] !== e) out.push(of(t, out[out.length - 1], a))
  return out
}
export const order = (t: Table, a: string) => powers(t, a).length
export const generated = (t: Table, xs: string[]): string[] => {
  const got = new Set([identity(mustGroup(t))!, ...xs])
  for (let n = 0; n !== got.size; ) {
    n = got.size
    for (const a of [...got]) for (const b of [...got]) got.add(of(t, a, b))
  }
  return t.names.filter((a) => got.has(a))
}
export function cosets(t: Table, h: string[], side: 'left' | 'right' = 'left'): string[][] {
  const seen = new Set<string>()
  return t.names.flatMap((a) => {
    if (seen.has(a)) return []
    const c = h.map((x) => (side === 'left' ? of(t, a, x) : of(t, x, a)))
    c.forEach((x) => seen.add(x))
    return [c]
  })
}
export const conjugate = (t: Table, g: string, b: string) => of(t, of(t, inverse(t, g)!, b), g)
export function classes(t: Table): string[][] {
  const seen = new Set<string>()
  return mustGroup(t).names.flatMap((b) => {
    if (seen.has(b)) return []
    const c = [...new Set(t.names.map((g) => conjugate(t, g, b)))]
    c.forEach((x) => seen.add(x))
    return [c]
  })
}
/** A matching that keeps the operation, or null. */
export function isomorphism(s: Table, t: Table): Map<string, string> | null {
  if (s.names.length !== t.names.length) return null
  const [os, ot] = [s, t].map((g) => new Map(g.names.map((a) => [a, order(g, a)])))
  const go = (map: Map<string, string>): Map<string, string> | null => {
    // Everything the matched elements force.
    for (let n = -1; n !== map.size; ) {
      n = map.size
      for (const [a, x] of [...map])
        for (const [b, y] of [...map]) {
          const [p, q] = [of(s, a, b), of(t, x, y)]
          if (map.has(p) ? map.get(p) !== q : [...map.values()].includes(q)) return null
          map.set(p, q)
        }
    }
    const a = s.names.find((x) => !map.has(x))
    if (!a) return map
    for (const x of t.names) {
      if (os.get(a) !== ot.get(x) || [...map.values()].includes(x)) continue
      const r = go(new Map(map).set(a, x))
      if (r) return r
    }
    return null
  }
  return go(new Map([[identity(s)!, identity(t)!]]))
}

/* ------------------------------------------------------------- numbers */

export const divisors = (n: number) => Array.from({ length: n }, (_, i) => i + 1).filter((d) => n % d === 0)
export function primePowers(n: number): [p: number, k: number][] {
  const out: [number, number][] = []
  for (let p = 2; n > 1; p++) {
    let k = 0
    while (n % p === 0) [n, k] = [n / p, k + 1]
    if (k) out.push([p, k])
  }
  return out
}
/** Ways to write k as a sum, largest part first. */
export const partitions = (k: number, most = k): number[][] => (k === 0 ? [[]] : Array.from({ length: Math.min(k, most) }, (_, i) => Math.min(k, most) - i).flatMap((p) => partitions(k - p, p).map((r) => [p, ...r])))
/** a, a², … mod n until a value comes back: the values, and the place the last step returns to. */
export function walk(a: number, n: number): { vals: number[]; back: number } {
  const vals = [a % n]
  for (;;) {
    const next = (vals[vals.length - 1] * a) % n
    const back = vals.indexOf(next)
    if (back >= 0) return { vals, back }
    vals.push(next)
  }
}
export const power = (a: number, k: number, n: number) => {
  let [r, b] = [1 % n, a % n]
  for (; k; k = Math.floor(k / 2), b = (b * b) % n) if (k % 2) r = (r * b) % n
  return r
}
