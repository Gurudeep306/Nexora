/* Nexora Motion, discrete, chapter 10: generating functions as rows of coefficients. */
import type { GridApi, Motion } from '../../record.ts'
import { motion } from '../../record.ts'
import { choose, frac, fracText, list, minus, over, plural, range, signed, sum, sup, times, whole, type Frac } from '../inclusion/text.ts'
import { extra, extraText, linearValues, mix, readLinear, readRule, ruleText, solve, values } from './rules.ts'

/** N(x) over a product of factors (1 − c·xᵐ)ᵖ. */
export interface Ratio {
  num: number[]
  den: { c: number; m: number; p: number }[]
}
const mul = (a: number[], b: number[]) => range(a.length + b.length - 1).map((k) => sum(range(k + 1).map((i) => (a[i] ?? 0) * (b[k - i] ?? 0))))
const factorPoly = ({ c, m }: { c: number; m: number }) => [1, ...range(m - 1).map(() => 0), -c]
export function coefficients({ num, den }: Ratio, count: number): number[] {
  let a = range(count).map((i) => num[i] ?? 0)
  for (const f of den)
    for (let k = 0; k < f.p; k++) {
      const b: number[] = []
      a.forEach((x, i) => b.push(x + f.c * (b[i - f.m] ?? 0)))
      a = b
    }
  return a
}
const xp = (i: number) => (i === 0 ? '' : i === 1 ? 'x' : `x${sup(i)}`)
export const polyText = (c: number[]): string => {
  const on = c.map((k, i) => [k, i]).filter(([k]) => k)
  return on.map(([k, i], j) => `${j ? (k < 0 ? ' − ' : ' + ') : k < 0 ? '−' : ''}${Math.abs(k) === 1 && i ? '' : Math.abs(k)}${xp(i)}`).join('') || '0'
}
export function ratioText({ num, den }: Ratio): string {
  const top = polyText(num)
  const parts = den.filter((f) => f.p).map((f) => `(1 ${f.c < 0 ? '+' : '−'} ${Math.abs(f.c) === 1 ? '' : Math.abs(f.c)}${xp(f.m)})${f.p > 1 ? sup(f.p) : ''}`)
  if (!parts.length) return top
  const bottom = parts.length === 1 && parts[0].endsWith(')') ? (den.find((f) => f.p)!.p === 1 ? parts[0] : parts[0]) : parts.length > 1 ? `[${parts.join('')}]` : parts[0]
  return `${num.filter(Boolean).length > 1 ? `(${top})` : top}/${bottom}`
}

/** Rows of coefficients, x⁰ to x⁴. */
function rows(m: Motion, heads: string[], n: number, title = 'Coefficients of x⁰, x¹, x², …'): GridApi {
  const g = m.grid('g', heads.map(() => range(n).map(() => null as string | null)), { title, rowHeads: heads, colHeads: range(n).map((i) => (i ? xp(i) : '1')) })
  g.s.dense = true
  return g
}
const lay = (g: GridApi, r: number, xs: (number | string | null)[], tone: 'active' | 'done' | 'muted' | null = 'active') => xs.forEach((x, c) => g.set(r, c, x === null ? null : typeof x === 'number' ? minus(x) : x).mark(r, c, tone))

/** A sequence cut into known ones: each has its closed form, and the forms add. */
export function pieces(text: string) {
  const r = readRule(text, true)
  const parts: { name: string; f: (n: number) => number; g: Ratio; why: string }[] = []
  const [c0, c1, c2] = r.poly
  const k = (c: number) => (Math.abs(c) === 1 ? (c < 0 ? '−' : '') : minus(c))
  if (c2) parts.push({ name: `${k(c2)}n²`, f: (n) => c2 * n * n, g: { num: [0, c2, c2], den: [{ c: 1, m: 1, p: 3 }] }, why: 'n² comes from x(1 + x)/(1 − x)³.' })
  if (c1) parts.push({ name: `${k(c1)}n`, f: (n) => c1 * n, g: { num: [0, c1], den: [{ c: 1, m: 1, p: 2 }] }, why: '0, 1, 2, 3, … comes from x/(1 − x)². The x in front makes it start with 0.' })
  if (c0) parts.push({ name: minus(c0), f: () => c0, g: { num: [c0], den: [{ c: 1, m: 1, p: 1 }] }, why: '1, 1, 1, … comes from 1/(1 − x).' })
  for (const p of r.pow) parts.push({ name: `${p.k === 1 ? '' : `${minus(p.k)}·`}${p.r}ⁿ`, f: (n) => p.k * p.r ** n, g: { num: [p.k], den: [{ c: p.r, m: 1, p: 1 }] }, why: `1, ${p.r}, ${p.r ** 2}, … comes from 1/(1 − ${p.r}x).` })
  if (!parts.length || parts.length > 3) throw new Error('Write one to three terms, such as 2n + 3 or 3^n − 1.')
  const m = motion({ id: 'recurrences-pieces', eyebrow: 'Generating functions', title: `aₙ = ${extraText(r)}` })
  const g = rows(m, ['aₙ', ...parts.map((p) => p.name)], 5)
  const a = range(5).map((n) => extra(r, n))
  lay(g, 0, a)
  m.step('Write the first terms', `${a.map(minus).join(', ')}, … The term with number n is the coefficient of xⁿ, and n starts at 0.`)
  parts.forEach((p, i) => {
    m.calm()
    lay(g, i + 1, range(5).map(p.f))
    m.step(`The piece ${p.name}: ${ratioText(p.g)}`, p.why)
  })
  m.calm()
  // One fraction: only when every piece is over a power of 1 − x.
  const one = !r.pow.length
  const top = one ? Math.max(...parts.map((p) => p.g.den[0].p)) : 0
  const whole: Ratio | null = one ? { num: parts.map((p) => range(top - p.g.den[0].p).reduce((x) => mul(x, [1, -1]), p.g.num)).reduce((x, y) => range(Math.max(x.length, y.length)).map((i) => (x[i] ?? 0) + (y[i] ?? 0))), den: [{ c: 1, m: 1, p: top }] } : null
  lay(g, 0, a, 'done')
  const sumText = parts.map((p) => ratioText(p.g)).join(' + ').replace(/\+ −/g, '− ')
  m.step('The closed forms add up', whole && parts.length > 1 ? `${sumText} = ${ratioText(whole)}. Check: x = 0 gives ${minus(a[0])}, the first term.` : `${sumText}. Check: x = 0 gives ${minus(a[0])}, the first term.`)
  return m.done()
}

export const MOVES: Record<string, { name: string; row: (a: number[]) => number[]; form: (f: Ratio) => Ratio; why: string }> = {
  shift: { name: '· x', row: (a) => [0, ...a.slice(0, -1)], form: (f) => ({ ...f, num: [0, ...f.num] }), why: 'Times x: every coefficient moves one place on, and a 0 comes first.' },
  spread: { name: 'x² for x', row: (a) => a.map((_, i) => (i % 2 ? 0 : a[i / 2])), form: (f) => ({ num: f.num.flatMap((x, i) => (i ? [0, x] : [x])), den: f.den.map((d) => ({ ...d, m: d.m * 2 })) }), why: 'x² in place of x: the coefficients spread out to the even places, with 0 between them.' },
  add: { name: '÷ (1 − x)', row: (a) => a.map((_, i) => sum(a.slice(0, i + 1))), form: (f) => ({ ...f, den: f.den.some((d) => d.c === 1 && d.m === 1) ? f.den.map((d) => (d.c === 1 && d.m === 1 ? { ...d, p: d.p + 1 } : d)) : [...f.den, { c: 1, m: 1, p: 1 }] }), why: 'Divided by 1 − x: every coefficient becomes the sum of all up to it.' },
  sign: { name: '−x for x', row: (a) => a.map((x, i) => (i % 2 ? -x || 0 : x)), form: (f) => ({ num: f.num.map((x, i) => (i % 2 ? -x || 0 : x)), den: f.den.map((d) => ({ ...d, c: d.m % 2 ? -d.c : d.c })) }), why: '−x in place of x: every coefficient at an odd place changes its sign.' },
  double: { name: '2x for x', row: (a) => a.map((x, i) => x * 2 ** i), form: (f) => ({ num: f.num.map((x, i) => x * 2 ** i), den: f.den.map((d) => ({ ...d, c: d.c * 2 ** d.m })) }), why: '2x in place of x: the coefficient at place n is multiplied by 2ⁿ.' },
  times: {
    name: 'x · d/dx',
    row: (a) => a.map((x, i) => x * i),
    form: ({ num, den: [d] }) => {
      const dn = num.map((x, i) => x * i)
      const a = mul(dn, factorPoly(d))
      const b = mul(num, [...range(d.m).map(() => 0), d.p * d.c * d.m])
      const out = range(Math.max(a.length, b.length)).map((i) => (a[i] ?? 0) + (b[i] ?? 0))
      while (out.length > 1 && !out.at(-1)) out.pop()
      return { num: out, den: [{ ...d, p: d.p + 1 }] }
    },
    why: 'Differentiate, then times x: the coefficient at place n is multiplied by n.',
  },
}
export const movesForm = (names: string[]) => ratioText(names.reduce<Ratio>((f, x) => MOVES[x].form(f), { num: [1], den: [{ c: 1, m: 1, p: 1 }] }))
/** Start from 1/(1 − x) and change it move by move: the row and the closed form change together. */
export function moves(names: string[]) {
  const m = motion({ id: 'recurrences-moves', eyebrow: 'Generating functions', title: 'One move at a time' })
  const n = 5
  const g = rows(m, ['start', ...names.map((x) => MOVES[x].name)], n)
  let a = range(n).map(() => 1)
  let f: Ratio = { num: [1], den: [{ c: 1, m: 1, p: 1 }] }
  lay(g, 0, a)
  m.step(`1, 1, 1, … is ${ratioText(f)}`, 'The series everything starts from: S = 1 + x + x² + …, so S − xS = 1.')
  names.forEach((x, i) => {
    a = MOVES[x].row(a)
    f = MOVES[x].form(f)
    m.calm()
    lay(g, i + 1, a)
    m.step(ratioText(f), `${MOVES[x].why} Now ${a.map(minus).join(', ')}, …`)
  })
  m.calm()
  lay(g, names.length, a, 'done')
  m.step(`${a.map(minus).join(', ')}, …`, `The closed form is ${ratioText(f)}. Put x = 0 into it: ${minus(a[0])}, the first coefficient.`)
  return m.done()
}

/** Two series multiplied: equal powers stand on one diagonal. */
export function product(text: string) {
  const [a, b, more] = text.split(',').map((t) => whole(t, -9, 9))
  if (!a?.length || !b?.length || more || a.length > 4 || b.length > 4) throw new Error('Write two rows of up to four coefficients, such as 1 1 1 1, 1 1 1 1.')
  const m = motion({ id: 'recurrences-product', eyebrow: 'Generating functions', title: 'Multiply, then collect equal powers' })
  const head = (i: number, k: number) => `${k === 1 && i ? '' : minus(k)}${xp(i)}`
  const g = m.grid('g', a.map((x) => b.map((y) => minus(x * y || 0))), { title: 'Every term times every term', rowHeads: a.map((k, i) => head(i, k)), colHeads: b.map((k, i) => head(i, k)) })
  g.s.dense = true
  m.step('A table of products', `The cell of xⁱ and xʲ belongs to the power i + j. Cells with the same power stand on a diagonal.`)
  const c = mul(a, b)
  const shown = Math.min(c.length, 5)
  for (let k = 0; k < shown; k++) {
    m.calm()
    const on = range(k + 1).filter((i) => i < a.length && k - i < b.length)
    on.forEach((i) => g.mark(i, k - i, 'active'))
    m.set({ found: c.slice(0, k + 1).map(minus).join(' ') })
    m.step(`${k ? `Power ${k}` : 'The constant'}: ${minus(c[k])}`, `${on.map((i) => (b[k - i] < 0 && a[i] !== 1 ? `${minus(a[i])}·(${minus(b[k - i])})` : `${minus(a[i])}·${minus(b[k - i])}`)).join(' + ')} = ${minus(c[k])}. ${plural(on.length, 'pair')} of powers ${on.length === 1 ? 'adds' : 'add'} up to ${k}.`)
  }
  m.calm()
  m.set({ found: undefined })
  m.step(`The product: ${polyText(c)}`, a.length === b.length && [...a, ...b].every((x) => x === 1) ? `If the rows go on for ever, the coefficients go on as 1, 2, 3, 4, 5, …: that is 1/(1 − x)². Here the rows stop, so they fall again.` : 'The coefficient of a power is the sum over one diagonal. Nothing else reaches it.')
  return m.done()
}

/** "3+ 3+ 3+ = 12", "0-2 0-2 0-2 = 3", "0,5,10 …": the powers each factor offers. */
interface Pick { sets: { name: string; from: number; has: (n: number) => boolean; endless: boolean }[]; goal: number }
export function readPick(text: string): Pick {
  const [left, right, more] = text.replace(/[−–]/g, '-').split('=')
  const goal = Number(right?.trim() || NaN)
  if (more !== undefined || !Number.isInteger(goal) || goal < 0 || goal > 40) throw new Error('Write the powers of each factor and the power you want, such as 3+ 3+ 3+ = 12.')
  const sets = left.trim().split(/\s+/).filter(Boolean).map((t) => {
    const a = /^(\d+)\+$/.exec(t)
    const b = /^(\d+)-(\d+)$/.exec(t)
    if (a) return { name: `${a[1]} or more`, from: Number(a[1]), has: (n: number) => n >= Number(a[1]), endless: true }
    if (b && Number(b[1]) < Number(b[2])) return { name: `${b[1]} to ${b[2]}`, from: Number(b[1]), has: (n: number) => n >= Number(b[1]) && n <= Number(b[2]), endless: false }
    if (/^\d+(,\d+)*$/.test(t)) {
      const xs = t.split(',').map(Number)
      return { name: xs.join(', '), from: Math.min(...xs), has: (n: number) => xs.includes(n), endless: false }
    }
    throw new Error(`I cannot read “${t}”. Write 3+ for x³ + x⁴ + …, 0-2 for 1 + x + x², or 0,5,10.`)
  })
  if (sets.length < 2 || sets.length > 4) throw new Error('Give two to four factors.')
  return { sets, goal }
}
export const picks = ({ sets, goal }: Pick): number[][] => {
  const go = (i: number, left: number): number[][] => (i === sets.length ? (left ? [] : [[]]) : range(left + 1).filter(sets[i].has).flatMap((k) => go(i + 1, left - k).map((r) => [k, ...r])))
  return go(0, goal)
}
/** One power from each factor so that they add up to the wanted one. */
export function coefficient(text: string) {
  const p = readPick(text)
  const { sets, goal } = p
  const k = sets.length
  const m = motion({ id: 'recurrences-coefficient', eyebrow: 'Generating functions', title: `The coefficient of x${sup(goal)}` })
  const t = m.table('t', ['factor', 'powers'], sets.map((s, i) => [i + 1, s.name]))
  t.s.tight = true
  m.step('What each factor offers', `To get x${sup(goal)}, take one term from each factor. Their powers must add up to ${goal}.`)
  const low = sum(sets.map((s) => s.from))
  const left = goal - low
  if (low) {
    t.ids().forEach((r, i) => t.set(r, 1, sets[i].endless ? '0 or more' : sets[i].name.replace(/\d+/g, (d) => String(Number(d) - sets[i].from))).mark(r, 'active'))
    m.step(`Take x${sup(low)} out: ${goal} − ${low} = ${left}`, left < 0 ? 'The smallest powers are already too much, so the coefficient is 0.' : `Every term holds at least ${list(sets.map((s) => `x${sup(s.from)}`))}. Without them we need x${sup(left)}.`)
    m.calm()
  }
  const all = picks(p).map((w) => w.map((x, i) => x - sets[i].from))
  const cols = k > 3 ? 2 : 3
  if (all.length && all.length <= 15) {
    const g = m.grid('w', range(Math.ceil(all.length / cols)).map((r) => range(cols).map((c) => all[r * cols + c]?.join('+') ?? null)), { title: `Powers that add up to ${left}` })
    g.s.dense = true
    for (let i = all.length; i < g.rows * cols; i++) {
      m.removeBlock(g.at(Math.floor(i / cols), i % cols))
      g.s.cells![Math.floor(i / cols)][i % cols] = null
    }
    all.forEach((_, i) => g.mark(Math.floor(i / cols), i % cols, 'active'))
  }
  m.step(`${plural(all.length, 'way')} to pick`, all.length > 15 ? 'Too many to list, so a formula is needed.' : `Every pick gives one x${sup(left)}. ${all.length ? 'The number of picks is the coefficient.' : 'No pick works, so the coefficient is 0.'}`)
  m.calm(false)
  if (sets.every((s) => s.endless) && left >= 0) m.step(`C(${left} + ${k - 1}, ${k - 1}) = ${choose(left + k - 1, k - 1)}`, `${left} stars and ${k - 1} bars: 1/(1 − x)${sup(k)} has the coefficient C(n + ${k - 1}, ${k - 1}) at xⁿ.`)
  else m.step(`The coefficient is ${all.length}`, 'Some factor stops, so the stars and bars formula counts too many. List the picks, or subtract the ones that go too far.')
  return m.done()
}
/** Factor after factor: the row of coefficients is multiplied out. */
export function convolve(text: string) {
  const { sets, goal } = readPick(text)
  if (goal > 5) throw new Error('Here the wanted power can be at most 5.')
  const m = motion({ id: 'recurrences-convolve', eyebrow: 'Generating functions', title: `Up to x${sup(goal)}, factor by factor` })
  const n = goal + 1
  const g = rows(m, sets.map((_, i) => (i ? `× ${i + 1}` : '1')), n, 'Coefficients after each factor')
  let a: number[] = range(n).map((i) => (sets[0].has(i) ? 1 : 0))
  lay(g, 0, a)
  m.step('The first factor alone', `It offers the powers ${sets[0].name}: a 1 at each of them.`)
  sets.slice(1).forEach((s, i) => {
    const was = a
    a = range(n).map((j) => sum(range(j + 1).filter(s.has).map((x) => was[j - x])))
    m.calm()
    lay(g, i + 1, a)
    const from = range(goal + 1).filter(s.has).map((x) => was[goal - x])
    m.step(`Times factor ${i + 2}`, `It offers ${s.name}. For x${sup(goal)}: ${from.length ? from.join(' + ') : 'nothing'} = ${a[goal]}, read from the row before.`)
  })
  m.calm()
  g.mark(sets.length - 1, goal, 'done')
  m.step(`The coefficient of x${sup(goal)} is ${a[goal]}`, 'One row for each factor. This always works, also when the factors stop or skip powers.')
  return m.done()
}
/** A numerator over (1 − x)ᵏ: shifted copies of one known row. */
export function over1(text: string) {
  const [a, b, more] = text.split(';')
  const num = whole(a, -9, 9)
  const [k, z] = whole(b ?? '', 1, 5)
  if (more !== undefined || !k || z || !num.length || num.length > 4) throw new Error('Write the top and the power below, such as 1 1; 3 for (1 + x)/(1 − x)³.')
  const f: Ratio = { num, den: [{ c: 1, m: 1, p: k }] }
  const m = motion({ id: 'recurrences-over', eyebrow: 'Generating functions', title: ratioText(f) })
  const on = num.map((c, i) => [c, i]).filter(([c]) => c)
  const g = rows(m, [...on.map(([c, i]) => `${Math.abs(c) === 1 && i ? (c < 0 ? '−' : '') : minus(c)}${xp(i)}`), 'sum'], 5)
  const row = range(5).map((n) => choose(n + k - 1, k - 1))
  on.forEach(([c, i], r) => {
    m.calm()
    lay(g, r, range(5).map((n) => (n < i ? 0 : c * row[n - i])))
    m.step(`${c === 1 && !i ? '' : `${polyText(range(i + 1).map((j) => (j === i ? c : 0)))} times `}1/(1 − x)${k > 1 ? sup(k) : ''}`, i ? `The same row, moved ${plural(i, 'place')} on${c === 1 ? '' : ` and multiplied by ${minus(c)}`}.` : `The coefficient of xⁿ is C(n + ${k - 1}, ${k - 1}): ${row.join(', ')}.${c === 1 ? '' : ` Here times ${minus(c)}.`}`)
  })
  m.calm()
  lay(g, on.length, coefficients(f, 5), 'done')
  m.step(`${coefficients(f, 5).map(minus).join(', ')}, …`, 'Add the rows place by place. So each coefficient needs only as many terms as the top has.')
  return m.done()
}

/** The whole recurrence as one equation: shift, subtract, and everything cancels but the beginning. */
export function whole1(text: string) {
  const two = text.includes(',')
  const n = 4
  const m = motion({ id: 'recurrences-whole', eyebrow: 'Generating functions', title: 'Shift and subtract' })
  if (two) {
    const l = readLinear(text)
    const { p, q, s } = l
    const a = linearValues(l, n)
    const name = (k: number, x: string) => `${k > 0 ? '−' : '+'}${Math.abs(k) === 1 ? '' : Math.abs(k)}${x}A`
    const g = rows(m, ['A', ...(p ? [name(p, 'x')] : []), name(q, 'x²'), 'sum'], n)
    lay(g, 0, a)
    m.step('All terms in one series', `A = a₀ + a₁x + a₂x² + …, with aₙ = ${p ? `${minus(p)}aₙ₋₁${signed(q)}aₙ₋₂` : `${minus(q)}aₙ₋₂`}.`)
    if (p) {
      m.calm()
      lay(g, 1, a.map((_, i) => (i ? -p * a[i - 1] || 0 : 0)))
      m.step(`Shift by x, times ${minus(-p)}`, `Under aₙ now stands ${minus(-p)}aₙ₋₁.`)
    }
    m.calm()
    const r2 = p ? 2 : 1
    lay(g, r2, a.map((_, i) => (i > 1 ? -q * a[i - 2] || 0 : 0)))
    m.step(`Shift by x², times ${minus(-q)}`, `Under aₙ stands ${minus(-q)}aₙ₋₂. From x² on, each column is the rule itself.`)
    m.calm()
    const top = [s[0], s[1] - p * s[0]]
    lay(g, r2 + 1, [...top, 0, 0], 'done')
    const bottom = polyText([1, -p, -q])
    m.step(`(${bottom}) A = ${polyText(top)}`, 'All columns from x² on add up to 0. Only the first two values are left.')
    const x = solve(l)
    if (x.kind === 'two') m.step('Split into simple fractions', `${bottom} = ${x.r.map((r) => `(1 ${r < 0 ? '+' : '−'} ${Math.abs(r) === 1 ? '' : Math.abs(r)}x)`).join('')}. So aₙ = ${mix([[x.w[0], x.r[0] === 1 ? '1' : x.r[0] < 0 ? `(${minus(x.r[0])})ⁿ` : `${x.r[0]}ⁿ`], [x.w[1], x.r[1] === 1 ? '1' : x.r[1] < 0 ? `(${minus(x.r[1])})ⁿ` : `${x.r[1]}ⁿ`]])}: each 1/(1 − rx) is the series of rⁿ.`)
    else m.step(`A = ${polyText(top).includes(' ') ? `(${polyText(top)})` : polyText(top)}/(${bottom})`, x.kind === 'root' ? 'The bottom is the characteristic equation read backwards. Its roots are not whole numbers, so the closed form of A is the short answer.' : `The bottom is (1 ${x.r < 0 ? '+' : '−'} ${Math.abs(x.r)}x)², a square: that is where n·rⁿ comes from.`)
    return m.done()
  }
  const r = readRule(text)
  if (r.poly[1] || r.poly[2] || r.pow.length) throw new Error('Here the right side can only hold a number, such as 3a + 2; 1.')
  const [c, d, s] = [r.c, r.poly[0], r.start]
  const a = values(r, n)
  const g = rows(m, ['A', `${c > 0 ? '−' : '+'}${Math.abs(c) === 1 ? '' : Math.abs(c)}xA`, 'sum'], n)
  lay(g, 0, a)
  m.step('All terms in one series', `A = a₀ + a₁x + a₂x² + …, with ${ruleText(r)}.`)
  m.calm()
  lay(g, 1, a.map((_, i) => (i ? -c * a[i - 1] || 0 : 0)))
  m.step(`Shift by x, times ${minus(-c)}`, `Under aₙ now stands ${minus(-c)}aₙ₋₁. The rule says what is left: ${minus(d)}.`)
  m.calm()
  lay(g, 2, [s, d, d, d], 'done')
  const cx = `1 ${c < 0 ? '+' : '−'} ${Math.abs(c) === 1 ? '' : Math.abs(c)}x`
  if (!d) {
    m.step(`(${cx}) A = ${minus(s)}`, `Only the first value is left. So A = ${minus(s)}/(${cx}), the series of ${mix([[frac(s), c < 0 ? `(${minus(c)})ⁿ` : `${c}ⁿ`]])}.`)
    return m.done()
  }
  m.step(`(${cx}) A = ${minus(s)}${signed(d)}x/(1 − x)`, `The first value is ${minus(s)}, and from x on there is ${minus(d)} in every column: that is ${minus(d)}x/(1 − x).`)
  if (c === 1) m.step(`A = ${minus(s)}/(1 − x)${signed(d)}x/(1 − x)²`, `Both are known: aₙ = ${minus(s)}${signed(d)}n.`)
  else {
    const p = frac(d, 1 - c)
    const w: Frac = frac(s * p[1] - p[0], p[1])
    m.step('Split into simple fractions', `Divide by ${cx} and split: ${simple(w, cx)}${p[0] < 0 ? ' − ' : ' + '}${simple([Math.abs(p[0]), p[1]], '1 − x')}. So aₙ = ${mix([[w, c < 0 ? `(${minus(c)})ⁿ` : `${c}ⁿ`], [p, '']])}.`)
  }
  return m.done()
}

const simple = (w: Frac, bottom: string) => (w[1] === 1 ? `${minus(w[0])}/(${bottom})` : `(${fracText(w)})/(${bottom})`)
/** (u + vx)/((1 − ax)(1 − bx)) as two powers. */
export function split(text: string) {
  const [t, b, more] = text.split(';')
  const [u, v = 0, z] = whole(t, -20, 20)
  const rs = whole(b ?? '', -9, 9)
  if (more !== undefined || u === undefined || z !== undefined || rs.length !== 2) throw new Error('Write the top and the two factors, such as 1 0; 2 3 for 1/((1 − 2x)(1 − 3x)).')
  const [p, q] = rs
  if (p === q || !p || !q) throw new Error('The two factors must differ and must not be 0.')
  const A = over(frac(u * p + v), frac(p - q))
  const B = over(frac(u * q + v), frac(q - p))
  const f: Ratio = { num: [u, v], den: [{ c: p, m: 1, p: 1 }, { c: q, m: 1, p: 1 }] }
  const one = (r: number) => `1 ${r < 0 ? '+' : '−'} ${Math.abs(r) === 1 ? '' : Math.abs(r)}x`
  const b1 = (r: number) => (r === 1 ? '1' : r < 0 ? `(${minus(r)})ⁿ` : `${r}ⁿ`)
  const m = motion({ id: 'recurrences-split', eyebrow: 'Generating functions', title: ratioText(f) })
  const n = A[1] === 1 && B[1] === 1 ? 4 : 3
  const g = rows(m, [mix([[A, b1(p)]]), mix([[B, b1(q)]]), 'sum'], n)
  m.step(`Find A/(${one(p)}) + B/(${one(q)})`, 'Each simple fraction is a row of powers. We only need the two weights A and B.')
  const top = (r: number) => frac(u * r + v, r)
  lay(g, 0, range(n).map((i) => fracText(times(A, frac(p ** i)))))
  m.step(`Cover ${one(p)}, put in x = ${fracText(frac(1, p))}`, `That x makes the covered factor 0. The rest gives A = ${fracText(top(p))} ÷ (1 − ${fracText(frac(q, p)).replace(/^−(.*)/, '(−$1)')}) = ${fracText(A)}.`)
  m.calm()
  lay(g, 1, range(n).map((i) => fracText(times(B, frac(q ** i)))))
  m.step(`Cover ${one(q)}, put in x = ${fracText(frac(1, q))}`, `B = ${fracText(top(q))} ÷ (1 − ${fracText(frac(p, q)).replace(/^−(.*)/, '(−$1)')}) = ${fracText(B)}.`)
  m.calm()
  lay(g, 2, coefficients(f, n), 'done')
  m.step(`aₙ = ${mix([[A, b1(p)], [B, b1(q)]])}`, `The two rows add up to ${coefficients(f, n).map(minus).join(', ')}, …, the coefficients of the product.`)
  return m.done()
}
