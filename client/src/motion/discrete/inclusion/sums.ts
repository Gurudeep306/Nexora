/* Nexora Motion, discrete, chapter 9: sums as pictures. */
import type { GridApi, Motion } from '../../record.ts'
import { motion } from '../../record.ts'
import { add, frac, fracText, range, signed, sum, whole, type Frac } from './text.ts'

const dense = (m: Motion, id: string, cells: (string | number | null)[][], o: Parameters<Motion['grid']>[2] = {}): GridApi => {
  const g = m.grid(id, cells, o)
  g.s.dense = true
  return g
}
/** Takes a cell off the board, so a triangle has no empty boxes. */
const drop = (m: Motion, g: GridApi, r: number, c: number) => {
  m.removeBlock(g.at(r, c))
  g.s.cells![r][c] = null
}

/** Odd numbers wrap round a square. */
export function square(n: number) {
  const m = motion({ id: 'inclusion-square', eyebrow: 'Sums', title: `The first ${n} odd numbers add up to ${n}²` })
  const g = dense(m, 's', range(n).map(() => range(n).map(() => null)))
  for (let k = 1; k <= n; k++) {
    m.calm(false)
    range(k).forEach((i) => {
      for (const [r, c] of [[k - 1, i], [i, k - 1]]) g.set(r, c, 2 * k - 1).mark(r, c, 'active')
    })
    m.set({ sum: k * k })
    m.step(`Add ${2 * k - 1}: a square of side ${k}`, k === 1 ? 'Start with one cell. The next odd number will wrap round two of its sides.' : `Two sides of ${k - 1} and one corner: 2 × ${k - 1} + 1 = ${2 * k - 1}. That is exactly the next odd number.`)
  }
  m.calm(false)
  m.step(`${range(n).map((i) => 2 * i + 1).join(' + ')} = ${n * n}`, `${n} layers fill a square of side ${n}. So the first n odd numbers add up to n², for every n.`)
  return m.done()
}

/** Two equal staircases make a rectangle. */
export function stairs(n: number) {
  const m = motion({ id: 'inclusion-stairs', eyebrow: 'Sums', title: `1 + 2 + … + ${n}` })
  const g = dense(m, 's', range(n).map(() => range(n + 1).map(() => null)))
  for (let r = 0; r < n; r++) range(r + 1).forEach((c) => g.set(r, c, r + 1).mark(r, c, 'active'))
  m.step(`A staircase of 1 + 2 + … + ${n}`, `Row k has k cells. We want to know how many cells there are, without adding.`)
  m.calm(false)
  for (let r = 0; r < n; r++) range(n - r, r + 1).forEach((c) => g.set(r, c, n - r).mark(r, c, 'focus'))
  m.step('The same staircase, turned round', `It fills the empty part exactly: next to k cells there is room for ${n + 1} − k.`)
  m.calm(false)
  m.step(`${n} rows of ${n + 1}: half of ${n * (n + 1)}`, `Two staircases are ${n} × ${n + 1} = ${n * (n + 1)} cells, so one is ${(n * (n + 1)) / 2}. In general n(n + 1)/2.`)
  return m.done()
}

/** Cubes are thicker layers round the same square. */
export function cubes(n: number) {
  const T = (k: number) => (k * (k + 1)) / 2
  const side = T(n)
  const m = motion({ id: 'inclusion-cubes', eyebrow: 'Sums', title: 'Cubes fill a square' })
  const g = dense(m, 's', range(side).map(() => range(side).map(() => null)))
  for (let k = 1; k <= n; k++) {
    m.calm(false)
    for (let r = 0; r < T(k); r++) for (let c = 0; c < T(k); c++) if (Math.max(r, c) >= T(k - 1)) g.set(r, c, k).mark(r, c, 'active')
    m.set({ cells: T(k) ** 2 })
    m.step(`Layer ${k}: ${k === 1 ? 'one cell' : `${k ** 3} cells`}`, k === 1 ? 'One cell is 1³. Every next layer is one cell thicker.' : `It is ${k} thick. Two arms of ${k} × ${T(k - 1)} and a corner of ${k} × ${k}: 2 × ${k * T(k - 1)} + ${k * k} = ${k ** 3} = ${k}³.`)
  }
  m.calm(false)
  m.step(`${range(n, 1).map((k) => `${k}³`).join(' + ')} = ${side}²`, `The side is ${range(n, 1).join(' + ')} = ${side}. So the sum of cubes is the square of 1 + 2 + … + n.`)
  return m.done()
}

/** Three turned copies of a triangle: every cell gets the same total. */
export function turned(n: number) {
  const m = motion({ id: 'inclusion-turned', eyebrow: 'Sums', title: `1² + 2² + … + ${n}²` })
  const g = dense(m, 's', range(n).map((r) => range(n).map((c) => (c <= r ? r + 1 : null))))
  for (let r = 0; r < n; r++) for (let c = r + 1; c < n; c++) drop(m, g, r, c)
  const each = (f: (r: number, c: number) => number) => range(n).forEach((r) => range(r + 1).forEach((c) => g.set(r, c, f(r, c))))
  const S = sum(range(n, 1).map((k) => k * k))
  const cells = (n * (n + 1)) / 2
  m.step(`Row k holds k copies of k: total ${S}`, `k copies of k are k². So the triangle adds up to ${range(n, 1).map((k) => `${k}²`).join(' + ')} = ${S}.`)
  each((r, c) => r + 1 + (n - c))
  m.set({ total: 2 * S })
  m.step('Add a copy, turned once', `The big numbers of the copy stand at another corner. The total is 2 × ${S} = ${2 * S}.`)
  each((r, c) => r + 1 + (n - c) + (n - r + c))
  range(n).forEach((r) => range(r + 1).forEach((c) => g.mark(r, c, 'done')))
  m.set({ total: 3 * S })
  m.step(`Turned twice: ${2 * n + 1} in every cell`, `Now all ${cells} cells hold 2 × ${n} + 1 = ${2 * n + 1}: one third corner made up for every difference.`)
  m.step(`${cells} × ${2 * n + 1} ÷ 3 = ${S}`, `Three triangles together are n(n + 1)/2 × (2n + 1). So 1² + … + n² = n(n + 1)(2n + 1)/6.`)
  return m.done()
}

/** An arithmetic row added from both ends. */
export function ends(text: string) {
  const xs = whole(text, -99, 999)
  if (xs.length < 3 || xs.length > 6) throw new Error('Write 3 to 6 numbers with equal steps.')
  const d = xs[1] - xs[0]
  if (xs.some((x, i) => i && x - xs[i - 1] !== d)) throw new Error('The steps are not equal, so the pairs would not match.')
  const m = motion({ id: 'inclusion-ends', eyebrow: 'Sums', title: 'Add from both ends' })
  const n = xs.length
  const t = m.table('t', ['forward', 'back', 'both'], xs.map((x) => [x, '', '']), {})
  t.s.tight = true
  const rows = t.ids()
  m.step(`${n} numbers, each step ${signed(d).trim().replace(' ', '')}`, 'Equal steps are all we need.')
  rows.forEach((r, i) => t.set(r, 1, xs[n - 1 - i]))
  m.step('Write the same sum backwards', 'One column grows by the step while the other falls by the same step.')
  rows.forEach((r) => t.set(r, 2, xs[0] + xs[n - 1]).mark(r, 'active', 2))
  m.step(`Every row gives ${xs[0] + xs[n - 1]}`, `First + last = ${xs[0]} + ${xs[n - 1]} = ${xs[0] + xs[n - 1]}, and it never changes.`)
  m.calm()
  m.step(`${n} × ${xs[0] + xs[n - 1]} ÷ 2 = ${sum(xs)}`, `Number of terms × (first + last) ÷ 2. For ${n} terms from ${xs[0]} to ${xs[n - 1]}: ${sum(xs)}.`)
  return m.done()
}

interface Tele { title: string; term: (k: number) => string; plus: (k: number) => Frac | string; minus: (k: number) => Frac | string; gap: number; product?: boolean; split: string }
const TELE: Record<string, Tele> = {
  near: { title: '1/(k(k + 1))', term: (k) => `1/${k * (k + 1)}`, plus: (k) => frac(1, k), minus: (k) => frac(1, k + 1), gap: 1, split: '1/(k(k + 1)) = 1/k − 1/(k + 1)' },
  two: { title: '2/(k(k + 2))', term: (k) => fracText(frac(2, k * (k + 2))), plus: (k) => frac(1, k), minus: (k) => frac(1, k + 2), gap: 2, split: '2/(k(k + 2)) = 1/k − 1/(k + 2)' },
  squares: { title: '2k + 1', term: (k) => String(2 * k + 1), plus: (k) => frac((k + 1) ** 2), minus: (k) => frac(k * k), gap: -1, split: '2k + 1 = (k + 1)² − k²' },
  factorials: { title: 'k · k!', term: (k) => String(k * fact(k)), plus: (k) => frac(fact(k + 1)), minus: (k) => frac(fact(k)), gap: -1, split: 'k · k! = (k + 1)! − k!' },
  product: { title: '1 + 1/k', term: (k) => `${k + 1}/${k}`, plus: (k) => frac(k + 1), minus: (k) => frac(k), gap: -1, product: true, split: '1 + 1/k = (k + 1)/k' },
}
const fact = (n: number): number => (n < 2 ? 1 : n * fact(n - 1))
/** Neighbouring pieces cancel; the ends stay. */
export function telescope(kind: string, n: number) {
  const K = TELE[kind]
  const [p, q] = K.product ? ['above', 'below'] : ['plus', 'minus']
  const m = motion({ id: 'inclusion-telescope', eyebrow: 'Sums', title: `${K.product ? 'Multiply' : 'Add'} ${K.title} for k = 1 to ${n}` })
  const t = m.table('t', ['k', 'term', p, q], range(n, 1).map((k) => [k, K.term(k), '', '']))
  t.s.tight = true
  const rows = t.ids()
  const show = (f: Frac | string) => (typeof f === 'string' ? f : fracText(f))
  m.step(`${n} terms`, `${K.product ? 'Multiplying' : 'Adding'} them one by one is slow. Look for a way to write each term with two neighbours.`)
  range(n, 1).forEach((k) => t.set(rows[k - 1], p, show(K.plus(k))).set(rows[k - 1], q, show(K.minus(k))).mark(rows[k - 1], 'active', p).mark(rows[k - 1], 'active', q))
  m.step('Split every term', `${K.split}. Each piece will meet its opposite in another row.`)
  m.calm()
  const goneP = new Set<number>()
  const goneQ = new Set<number>()
  for (let k = 1; k <= n; k++) {
    // The minus of row k is the plus of row k + gap.
    const other = k + K.gap
    if (other >= 1 && other <= n) {
      goneQ.add(k)
      goneP.add(other)
      if (goneQ.size === 1) {
        t.mark(rows[k - 1], 'focus', q).mark(rows[other - 1], 'focus', p)
        m.step(`${show(K.minus(k))} meets ${show(K.plus(other))}`, `Row ${k} ${K.product ? 'divides by' : 'takes away'} what row ${other} ${K.product ? 'multiplies with' : 'adds'}. The two cancel.`)
      }
    }
  }
  m.calm()
  range(n, 1).forEach((k) => {
    t.mark(rows[k - 1], goneP.has(k) ? 'muted' : 'done', p)
    t.mark(rows[k - 1], goneQ.has(k) ? 'muted' : 'done', q)
  })
  const leftP = range(n, 1).filter((k) => !goneP.has(k))
  const leftQ = range(n, 1).filter((k) => !goneQ.has(k))
  const val = (f: Frac | string) => (typeof f === 'string' ? frac(0) : f)
  const total = K.product ? frac(leftP.reduce((x, k) => x * val(K.plus(k))[0], 1), leftQ.reduce((x, k) => x * val(K.minus(k))[0], 1)) : [...leftP.map((k) => val(K.plus(k))), ...leftQ.map((k) => val(K.minus(k))).map(([a, b]): Frac => [-a, b])].reduce(add, frac(0))
  m.step(`Left over: ${K.product ? `${show(K.plus(leftP[0]))} above, ${show(K.minus(leftQ[0]))} below` : [...leftP.map((k) => show(K.plus(k))), ...leftQ.map((k) => `−${show(K.minus(k))}`)].join(', ')}`, Math.abs(K.gap) > 1 ? `The partner is ${K.gap} rows away, so ${K.gap} pieces stay at each end.` : 'The partner is one row away, so one piece stays at each end.')
  m.step(`The ${K.product ? 'product' : 'sum'} is ${fracText(total)}`, K.product ? `${show(K.plus(n))} ÷ ${show(K.minus(1))} = ${fracText(total)}. In general the product is n + 1.` : `${leftP.map((k) => show(K.plus(k))).join(' + ')} − ${leftQ.map((k) => show(K.minus(k))).join(' − ')} = ${fracText(total)}.`)
  return m.done()
}

interface Tri { title: string; cell: (r: number, c: number) => string; value: (r: number, c: number) => Frac; row: string; rows: string; label?: (r: number) => string; col: string; end: (n: number) => string }
const TRI: Record<string, Tri> = {
  harmonic: { title: 'H₁ + H₂ + … + Hₙ', cell: (_, c) => (c === 1 ? '1' : `1/${c}`), value: (_, c) => frac(1, c), row: 'Row j holds the terms of Hⱼ', rows: 'Each row is a harmonic number, and those have no closed form to add.', label: (r) => `H${'₀₁₂₃₄₅₆₇₈₉'[r]}`, col: 'Column k holds 1/k, and it is there n − k + 1 times', end: (n) => `Column k gives (n + 1 − k)/k = (n + 1)/k − 1. Together (n + 1)Hₙ − n, here ${n + 1} × H${'₀₁₂₃₄₅₆₇₈₉'[n]} − ${n}.` },
  count: { title: 'for i, for j ≤ i', cell: () => '1', value: () => frac(1), row: 'Row i is one run of the inner loop, j = 1 to i', rows: 'Row i counts i runs, so the total is 1 + 2 + … + n.', col: 'Column j is there for i = j to n', end: (n) => `Both ways count the same runs: 1 + 2 + … + n = n(n + 1)/2 = ${(n * (n + 1)) / 2}.` },
  second: { title: 'Σ of all j ≤ i', cell: (_, c) => String(c), value: (_, c) => frac(c), row: 'Row i adds 1 + 2 + … + i', rows: 'Row i gives i(i + 1)/2. Adding those needs the sum of squares.', col: 'Column j holds j, and it is there n − j + 1 times', end: (n) => `The total is C(n + 2, 3) = ${(n * (n + 1) * (n + 2)) / 6}: choose 3 of n + 2.` },
  powers: { title: '1·2 + 2·2² + … + n·2ⁿ', cell: (r) => String(2 ** r), value: (r) => frac(2 ** r), row: 'Row k holds 2ᵏ, k times', rows: 'Row k gives k · 2ᵏ, which is just the question again.', col: 'Column j adds 2ʲ + … + 2ⁿ = 2ⁿ⁺¹ − 2ʲ', end: (n) => `n columns of 2ⁿ⁺¹, less 2 + 4 + … + 2ⁿ = 2ⁿ⁺¹ − 2. Total (n − 1)2ⁿ⁺¹ + 2 = ${(n - 1) * 2 ** (n + 1) + 2}.` },
}
/** A double sum stands in a triangle: added by rows, then by columns. */
export function triangle(kind: string, n: number) {
  const K = TRI[kind]
  const m = motion({ id: 'inclusion-triangle', eyebrow: 'Double sums', title: K.title })
  const g = dense(m, 'g', range(n + 1).map((r) => range(n + 1).map((c) => (r < n && c <= r ? K.cell(r + 1, c + 1) : null))))
  for (let r = 0; r <= n; r++) for (let c = 0; c <= n; c++) if (r < n && c < n && c > r) drop(m, g, r, c)
  drop(m, g, n, n)
  for (let i = 0; i < n; i++) {
    drop(m, g, i, n)
    drop(m, g, n, i)
  }
  const make = (r: number, c: number, v: string) => void (g.s.cells![r][c] = g.make(r, c, v))
  const total = (xs: Frac[]) => xs.reduce(add, frac(0))
  const rowSum = (r: number) => total(range(r, 1).map((c) => K.value(r, c)))
  const colSum = (c: number) => total(range(n - c + 1, c).map((r) => K.value(r, c)))
  m.step('Every term has a place', `${K.row}. The inner sum stops at the row's own number, so the terms stand in a triangle.`)
  for (let r = 1; r <= n; r++) make(r - 1, n, K.label?.(r) ?? fracText(rowSum(r)))
  range(n).forEach((r) => m.mark(g.at(r, n), 'active'))
  m.step('Added by rows', `This is the order of the question. ${K.rows}`)
  for (let i = 0; i < n; i++) drop(m, g, i, n)
  for (let c = 1; c <= n; c++) make(n, c - 1, fracText(colSum(c)))
  range(n).forEach((c) => m.mark(g.at(n, c), 'active'))
  m.step('Added by columns', `${K.col}. ${kind === 'powers' ? 'A geometric sum is quick.' : 'Equal terms are quick to add.'}`)
  m.calm()
  const all = total(range(n, 1).map(rowSum))
  m.step(`The total is ${fracText(all)}`, K.end(n))
  return m.done()
}

/** Groups that double in length: each adds at least one half, and less than one. */
export function halves(k: number) {
  const m = motion({ id: 'inclusion-halves', eyebrow: 'Harmonic numbers', title: 'How fast does H grow?' })
  const t = m.table('t', ['terms', 'at least', 'at most'], [])
  t.s.tight = true
  let done = 1
  t.mark(t.add(['1', '1', '1']), 'active')
  m.step('The first term is 1', 'Cut the rest into groups that double in length: 1 term, 2 terms, 4 terms, …')
  for (let i = 1; i <= k; i++) {
    m.calm()
    const [a, b] = [done + 1, done * 2]
    t.mark(t.add([a === b ? `1/${a}` : `1/${a} … 1/${b}`, '1/2', i === 1 ? '1/2' : '1']), 'active')
    m.step(`${done === 1 ? 'One term' : `${done} terms`} up to 1/${b}`, `${done === 1 ? 'It is 1/2 itself.' : `Each is at least 1/${b}, so together at least ${done}/${b} = 1/2. Each is less than 1/${done}, so together less than 1.`}`)
    done = b
  }
  m.calm()
  m.step(`H of ${done} is at least 1 + ${k}/2`, `Doubling n adds between 1/2 and 1. So Hₙ grows like log n: it passes every bound, but slowly.`)
  return m.done()
}

/** Evens against odds, pair by pair. */
export function oddEven(k: number) {
  const m = motion({ id: 'inclusion-odd-even', eyebrow: 'Sums', title: `Odd and even numbers up to ${2 * k}` })
  const t = m.table('t', ['odd', 'even', 'more'], [])
  t.s.tight = true
  let [p, q] = [0, 0]
  for (let i = 1; i <= k; i++) {
    m.calm()
    p += 2 * i - 1
    q += 2 * i
    t.mark(t.add([2 * i - 1, 2 * i, 1]), 'active')
    m.set({ odd: p, even: q })
    m.step(`Pair ${i}: ${2 * i - 1} and ${2 * i}`, i === 1 ? 'Pair every odd number with the even number after it. The even one is larger by 1.' : `Again 1 more. The odd ones so far make ${i}² = ${p}, the even ones ${q}.`)
  }
  m.calm()
  m.step(`${k} pairs: even is ahead by ${k}`, `Odd: k² = ${p}. Even: k² + k = ${q}. No long addition is needed.`)
  return m.done()
}
