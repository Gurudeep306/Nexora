/* Nexora Motion, discrete: lesson 5.3. How many functions there are, by building them. */
import { view } from '../../compiler/view.ts'
import { motion } from '../../record.ts'
import { choiceTree } from '../choose.ts'

/* ── Which functions ─────────────────────────────────────────────────────── */

export const C = (n: number, r: number): number => (r < 0 || r > n ? 0 : r === 0 ? 1 : (C(n, r - 1) * (n - r + 1)) / r)
const fall = (n: number, m: number) => Array.from({ length: m }, (_, i) => n - i).reduce((a, b) => a * b, 1)
/** Onto functions from m inputs to n targets, by taking away those that miss something. */
export const ontoCount = (m: number, n: number) => Array.from({ length: n + 1 }, (_, j) => (-1) ** j * C(n, j) * (n - j) ** m).reduce((a, b) => a + b, 0)

interface Kind {
  name: string
  ok: (w: number[], n: number) => boolean
  why: string
  rule: (m: number, n: number) => string
  count: (m: number, n: number) => number
}
export const KINDS: Record<string, Kind> = {
  all: { name: 'All', ok: () => true, why: 'Every word is a function: any value may come again.', rule: (m, n) => `${n}^${m}`, count: (m, n) => n ** m },
  one: { name: 'One-one', ok: (w) => new Set(w).size === w.length, why: 'A digit that comes twice means two inputs with the same image.', rule: (m, n) => (m > n ? 'more inputs than targets' : Array.from({ length: m }, (_, i) => n - i).join(' · ')), count: (m, n) => (m > n ? 0 : fall(n, m)) },
  onto: { name: 'Onto', ok: (w, n) => new Set(w).size === n, why: 'A target whose digit is missing is never hit.', rule: (m, n) => (n === 2 ? `2^${m} − 2` : `${n}^${m} minus those that miss a target`), count: ontoCount },
  up: { name: 'Increasing', ok: (w) => w.every((x, i) => !i || w[i - 1] < x), why: 'f(1) < f(2) < …: the digits must rise. Once the values are chosen, their order is fixed.', rule: (m, n) => `C(${n}, ${m})`, count: (m, n) => C(n, m) },
  level: { name: 'Never falling', ok: (w) => w.every((x, i) => !i || w[i - 1] <= x), why: 'f(1) ≤ f(2) ≤ …: equal neighbours are allowed, a fall is not.', rule: (m, n) => `C(${n + m - 1}, ${m})`, count: (m, n) => C(n + m - 1, m) },
  uses: { name: 'Takes the value 1', ok: (w) => w.includes(1), why: 'Take away the functions that never take the value 1: they have one target fewer.', rule: (m, n) => `${n}^${m} − ${n - 1}^${m}`, count: (m, n) => n ** m - (n - 1) ** m },
}
const words = (m: number, n: number): number[][] => (m === 0 ? [[]] : words(m - 1, n).flatMap((w) => Array.from({ length: n }, (_, i) => [...w, i + 1])))

/** "3 2" is 3 inputs and 2 targets. */
const shapesOf = (shapes: string[]) => (shapes.length > 1 ? [{ kind: 'choice' as const, key: 's', label: 'Inputs and targets', options: shapes.map((s): [string, string] => [s, s.replace(' ', ' → ')]) }] : [])

/** Every function written as the word of its values; the ones that break the condition go. */
export const every = view<{ kinds: string[]; shapes: string[] }>({
  problems: (d) => d.kinds.filter((k) => !KINDS[k]).map((k) => `there is no kind “${k}”`),
  controls: (d) => [
    ...(d.kinds.length > 1 ? [{ kind: 'choice' as const, key: 'k', label: 'Which functions', options: d.kinds.map((k): [string, string] => [k, KINDS[k].name]) }] : []),
    ...shapesOf(d.shapes),
  ],
  make(d, i) {
    const [m0, n0] = (i.s ?? d.shapes[0]).split(' ').map(Number)
    const k = KINDS[i.k ?? d.kinds[0]]
    const all = words(m0, n0)
    if (all.length > 32) throw new Error(`${n0}^${m0} = ${all.length} functions are too many to list. Make a number smaller.`)
    const m = motion({ id: 'functions-every', eyebrow: 'Functions', title: `${m0} inputs, ${n0} targets` })
    const cols = all.length < 5 ? all.length : n0 === 3 && m0 > 1 ? 3 : 4
    const g = m.grid('g', Array.from({ length: Math.ceil(all.length / cols) }, (_, r) => all.slice(r * cols, r * cols + cols).map((w) => w.join(''))))
    if (m0 < 4) g.s.dense = true
    const cell = (j: number) => g.at(Math.floor(j / cols), j % cols)
    const ex = all[Math.min(1, all.length - 1)]
    m.step(`All functions: ${n0}^${m0} = ${all.length}`, `Write a function as the row of its values. ${ex.join('')} means ${ex.map((v, x) => `f(${x + 1}) = ${v}`).join(', ')}.`)
    const good = all.map((w) => k.ok(w, n0))
    const bad = good.findIndex((x) => !x)
    if (bad >= 0) {
      m.mark(cell(bad), 'error')
      m.step(`${all[bad].join('')} is out`, k.why)
      m.calm()
    }
    good.forEach((x, j) => m.mark(cell(j), x ? 'done' : 'muted'))
    const num = good.filter(Boolean).length
    m.step(`${k.name}: ${num} of ${all.length}`, bad < 0 ? k.why : 'The filled ones stay. Count them, then compare with the rule.')
    m.step(`The rule: ${k.rule(m0, n0)}${num ? ` = ${num}` : ', so none'}`, `For ${m0} ${m0 === 1 ? 'input' : 'inputs'} and ${n0} ${n0 === 1 ? 'target' : 'targets'} the list and the rule agree. Try other numbers.`)
    return m.done()
  },
})

/** Input after input chooses its value. */
export const tree = view<{ kinds: string[]; shapes: string[] }>({
  problems: (d) => d.kinds.filter((k) => !['all', 'one', 'up'].includes(k)).map((k) => `the tree cannot show “${k}”`),
  controls: (d) => [
    ...(d.kinds.length > 1 ? [{ kind: 'choice' as const, key: 'k', label: 'Which functions', options: d.kinds.map((k): [string, string] => [k, KINDS[k].name]) }] : []),
    ...shapesOf(d.shapes),
  ],
  make(d, i) {
    const [m0, n0] = (i.s ?? d.shapes[0]).split(' ').map(Number)
    const kind = i.k ?? d.kinds[0]
    const k = KINDS[kind]
    const vals = Array.from({ length: n0 }, (_, x) => `${x + 1}`)
    const m = motion({ id: 'functions-tree', eyebrow: 'Functions', title: `${k.name}: ${m0} inputs, ${n0} targets` })
    const why = { all: 'Any target may be used again, so the number of branches is the same every time.', one: 'A target that is used is gone. Each input has one choice fewer than the one before.', up: 'Only a larger value may follow.' }[kind]!
    return choiceTree(
      m,
      Array.from({ length: m0 }, (_, x) => ({ name: `f(${x + 1})`, why: x ? why : `The first input may go to any of the ${n0} targets.` })),
      (p) => vals.filter((v) => (kind === 'one' ? !p.includes(v) : kind === 'up' ? !p.length || v > p[p.length - 1] : true)),
      (p) => p.join(''),
      (ends) => [`${ends.length} functions: ${k.rule(m0, n0)}`, `Each end shows the values in order. ${kind !== 'up' ? 'On each level every branch has the same number of choices, so multiply level by level.' : 'The branches of a level differ, so the choices cannot be multiplied. Count the ends.'}`],
    )
  },
})

/** One-one functions in columns of the same values: each column is all orders of one choice. */
const orders = (w: number[]): number[][] => (w.length < 2 ? [w] : w.flatMap((x, i) => orders([...w.slice(0, i), ...w.slice(i + 1)]).map((r) => [x, ...r])))
export const fold = view<{ shapes: string[] }>({
  controls: (d) => shapesOf(d.shapes),
  make(d, { s = d.shapes[0] }) {
    const [m0, n0] = s.split(' ').map(Number)
    const sets = words(m0, n0).filter((x) => KINDS.up.ok(x, n0))
    const rows = orders(sets[0]).length
    const m = motion({ id: 'functions-fold', eyebrow: 'Functions', title: 'Same values, one column' })
    const table = Array.from({ length: rows }, (_, r) => sets.map((s) => orders(s)[r].join('')))
    const g = m.grid('g', table)
    g.s.dense = true
    m.step(`${fall(n0, m0)} one-one functions`, `${KINDS.one.rule(m0, n0)} = ${fall(n0, m0)}, each written as its values. Functions with the same values stand in one column.`)
    m.mark(table.map((_, r) => g.at(r, 0)), 'active')
    m.step(`One column: ${rows} orders of ${sets[0].join(', ')}`, `${m0} values can stand in ${m0}! = ${rows} orders. All of them use the same targets.`)
    m.calm()
    sets.forEach((_, c) => g.mark(0, c, 'done'))
    m.step(`One of them rises: ${sets.length} in all`, `Exactly one order of each column is increasing. So the increasing functions are ${fall(n0, m0)} / ${rows} = C(${n0}, ${m0}) = ${sets.length}.`)
    return m.done()
  },
})

/** Onto: all functions, minus those that miss a target, plus those taken away twice. */
export const miss = view<{ m: number; n: number }>({
  controls: (d) => [
    { kind: 'number', key: 'm', label: 'Inputs', min: 1, max: 8, value: d.m },
    { kind: 'number', key: 'n', label: 'Targets', min: 2, max: 4, value: d.n },
  ],
  make(_, i) {
    const [m0, n0] = [Number(i.m), Number(i.n)]
    const m = motion({ id: 'functions-miss', eyebrow: 'Functions', title: `Onto ${n0} targets, from ${m0} inputs` })
    const T = m.table('t', ['Miss', 'Which', 'Each', 'Total'], [])
    T.s.tight = true
    const rows = Array.from({ length: n0 }, (_, j) => T.add([j || 'none', '', '', '']))
    let sum = 0
    rows.forEach((row, j) => {
      m.calm()
      const [c, e] = [C(n0, j), (n0 - j) ** m0]
      sum += (-1) ** j * c * e
      T.set(row, 1, c).set(row, 2, `${n0 - j}^${m0}`).set(row, 3, `${j ? (j % 2 ? '−' : '+') : ''}${c * e}`).mark(row, 'active')
      m.step(j === 0 ? `All functions: ${n0}^${m0} = ${e}` : `${j % 2 ? 'Take away' : 'Give back'} ${c} · ${e} = ${c * e}`, j === 0 ? 'Now remove the ones that miss a target.' : j === 1 ? `Choose the target to miss: ${c} ways. The inputs use the other ${n0 - 1}.` : j === 2 ? `A function that misses two targets was taken away twice, once for each. ${c} pairs of targets.` : 'And the ones that miss three were given back too often.')
    })
    m.calm()
    m.step(`Onto: ${sum}`, sum === 0 ? `${m0} ${m0 === 1 ? 'input' : 'inputs'} cannot hit ${n0} targets.` : n0 === 2 ? 'Onto a 2-element set only the two constant functions go: 2^m − 2.' : 'Missing all targets is impossible, so the sum stops here.')
    return m.done()
  },
})

/* ── Functions of functions ──────────────────────────────────────────────── */

/** A size, kept as base^exponent when it is too long to write. */
export interface Size {
  base: bigint
  exp: bigint
}
const LIMIT = 100000n
export const plain = (s: Size): bigint | null => (s.exp < 40n && s.base ** s.exp <= LIMIT ? s.base ** s.exp : null)
export const sizeText = (s: Size) => ((v) => (v !== null ? `${v}` : `${s.base}^${s.exp}`))(plain(s))
const num = (v: bigint): Size => {
  for (const b of [2n, 3n]) {
    let [e, x] = [0n, v]
    while (x > 1n && x % b === 0n) {
      e++
      x /= b
    }
    if (x === 1n && e > 1n) return { base: b, exp: e }
  }
  return { base: v, exp: 1n }
}
const raise = (to: Size, from: Size): Size => {
  const e = plain(from)
  if (e === null) throw new Error(`The exponent ${sizeText(from)} is too long to write. Make a number smaller.`)
  return { base: to.base, exp: to.exp * e }
}
const times = (a: Size, b: Size): Size => {
  const [x, y] = [plain(a), plain(b)]
  if (x !== null && y !== null) return num(x * y)
  if (a.base === b.base) return { base: a.base, exp: a.exp + b.exp }
  throw new Error('That product is too long to write.')
}
interface Part {
  text: string
  size: Size
  why: string
}
/** `(2 x 2 -> 2) -> 2`: a number is a set of that size, x pairs, -> functions, P( ) subsets. The arrow binds last and is read from the right. */
export function readSizes(text: string): Part[] {
  const s = text.replace(/\s/g, '').replace(/→/g, '>').replace(/->/g, '>').replace(/[×*]/g, 'x')
  const out: Part[] = []
  let i = 0
  const note = (t: string, size: Size, why: string) => (out.push({ text: t, size, why }), { t, size })
  type V = { t: string; size: Size }
  const wrap = (v: V) => (/[ ]/.test(v.t) ? `(${v.t})` : v.t)
  const atom = (): V => {
    if (s[i] === 'P' && s[i + 1] === '(') {
      i += 2
      const v = arrow()
      if (s[i++] !== ')') throw new Error('A bracket is not closed.')
      return note(`P(${v.t})`, raise(num(2n), v.size), `A subset says in or out for each of the ${sizeText(v.size)} elements: 2^${sizeText(v.size)}.`)
    }
    if (s[i] === '(') {
      i++
      const v = arrow()
      if (s[i++] !== ')') throw new Error('A bracket is not closed.')
      return v
    }
    const m = /^\d{1,3}/.exec(s.slice(i))
    if (!m) throw new Error(s[i] ? `“${s[i]}” cannot stand there. Use numbers, x, -> and P( ).` : 'Something is missing at the end.')
    i += m[0].length
    if (m[0] === '0') throw new Error('Use sets with at least one element.')
    return { t: m[0], size: num(BigInt(m[0])) }
  }
  const pair = (): V => {
    let v = atom()
    while (s[i] === 'x') {
      i++
      const w = atom()
      v = note(`${wrap(v)} × ${wrap(w)}`, times(v.size, w.size), `A pair needs a first and a second part: ${sizeText(v.size)} · ${sizeText(w.size)}.`)
    }
    return v
  }
  const arrow = (): V => {
    const v = pair()
    if (s[i] !== '>') return v
    i++
    const w = arrow()
    return note(`${wrap(v)} → ${wrap(w)}`, raise(w.size, v.size), `Each of the ${sizeText(v.size)} inputs has ${sizeText(w.size)} choices: target size to the power of input size.`)
  }
  arrow()
  if (i < s.length) throw new Error(`“${s[i]}” is one too many.`)
  if (!out.length) throw new Error('Use at least one of x, -> and P( ).')
  if (out.length > 6) throw new Error('That is too long for the drawing.')
  return out
}
export const inside = view<{ tries: string[] }>({
  controls: (d) => [{ kind: 'text', key: 'e', label: 'Your own, such as (2 x 2 -> 2) -> 2', tries: d.tries, max: 30 }],
  make(_, { e }) {
    const all = readSizes(e)
    if (Math.max(...all.map((p) => p.text.length)) > 34) throw new Error('That is too long for the drawing.')
    const m = motion({ id: 'functions-inside', eyebrow: 'Functions', title: 'From the inside out' })
    const T = m.table('t', ['Set', 'Size'], [])
    T.s.tight = true
    T.s.textMode = 'wrap'
    T.s.wrapMax = 120
    const rows = all.map((p) => T.add([p.text, '']))
    m.step('Which set is the input set?', 'A number stands for a set of that size, × for pairs, → for all functions, P for all subsets. Begin with the innermost set.')
    all.forEach((p, j) => {
      m.calm()
      T.set(rows[j], 1, sizeText(p.size)).mark(rows[j], 'active')
      m.step(`${p.text.length > 34 ? 'The whole' : p.text}: ${sizeText(p.size)}`, p.why)
    })
    m.calm()
    m.step(`Answer: ${sizeText(all[all.length - 1].size)}`, 'Each size went into the next line. Never write the exponent before you know the size of the input set.')
    return m.done()
  },
})

/** Truth tables of k inputs: rows first, then one free bit for each row. */
export const bool = view<{ k: number }>({
  controls: (d) => [{ kind: 'number', key: 'k', label: 'Boolean inputs', min: 1, max: 3, value: d.k }],
  make(_, { k: text }) {
    const k = Number(text)
    const rows = 2 ** k
    const m = motion({ id: 'functions-bool', eyebrow: 'Functions', title: `Boolean functions of ${k} ${k === 1 ? 'input' : 'inputs'}` })
    const T = m.table('t', [...[...'xyz'].slice(0, k), 'f', 'So far'], [])
    T.s.tight = true
    const ids = Array.from({ length: rows }, (_, r) => T.add([...r.toString(2).padStart(k, '0'), '', '']))
    m.step(`${rows} rows: 2^${k}`, `Each input is 0 or 1, so there are 2^${k} rows. A Boolean function is one choice for the column f.`)
    ids.forEach((r, i) => {
      m.calm()
      T.set(r, 'f', '0/1').set(r, 'So far', 2 ** (i + 1)).mark(r, 'active')
      if (i < 3 || i === rows - 1) m.step(`Row ${i + 1}: 0 or 1`, `Two choices, whatever stands in the other rows: ${2 ** (i + 1)} columns so far.`)
    })
    m.calm()
    m.step(`2^(2^${k}) = ${2 ** rows} functions`, `First count the rows, 2^${k} = ${rows}. Then the rows go into the exponent: 2^${rows}.`)
    return m.done()
  },
})
