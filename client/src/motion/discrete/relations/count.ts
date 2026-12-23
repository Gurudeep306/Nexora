/* Nexora Motion, discrete: how many relations there are (chapter 4, lesson 4). */
import { view } from '../../compiler/view.ts'
import { motion } from '../../record.ts'
import { Net, type Places } from '../net/net.ts'
import { bellRows, CHOICES, countOf, KIND_NAME, KINDS, partitions, stirling, type Kind } from './rel.ts'

const num = (n: number) => n.toLocaleString('en-IN')
const DIAG: Record<number, string> = { 1: 'no choice', 2: '0 or 1' }
const WHY: Record<Kind, [string, string]> = {
  any: ['Nothing is asked of a loop, so each diagonal cell is 0 or 1.', 'Nothing is asked of the two mirrored cells either: 00, 01, 10 or 11.'],
  reflexive: ['Every loop must be there: the diagonal is fixed to 1.', 'Nothing is asked off the diagonal: 00, 01, 10 or 11.'],
  irreflexive: ['No loop may be there: the diagonal is fixed to 0.', 'Nothing is asked off the diagonal: 00, 01, 10 or 11.'],
  symmetric: ['A loop is its own mirror image, so it is free: 0 or 1.', 'The two mirrored cells must be equal: 00 or 11.'],
  antisymmetric: ['Loops do not matter: 0 or 1.', 'Only 11 is forbidden. That leaves 00, 01 and 10: three choices.'],
  asymmetric: ['A loop is its own way back, so it is forbidden.', 'Only 11 is forbidden: 00, 01 or 10.'],
  'ref-sym': ['Every loop must be there.', 'The two mirrored cells must be equal: 00 or 11.'],
  'ref-anti': ['Every loop must be there.', 'Only 11 is forbidden: 00, 01 or 10.'],
  'sym-anti': ['Loops do not matter: 0 or 1.', 'Equal, and not both 1: only 00 is left. No choice.'],
}
const OPTIONS: Record<number, string> = { 1: '1', 2: '2', 3: '3', 4: '4' }
/** The matrix as cells: diagonal, then one mirrored pair, then all pairs, then the product. */
export const cells = view<{ kinds?: Kind[]; n?: number }>({
  controls: (d) => [
    { kind: 'choice', key: 'k', label: 'Which relations', options: (d.kinds ?? [...KINDS]).map((k): [string, string] => [k, KIND_NAME[k]]) },
    { kind: 'number', key: 'n', label: 'Elements', min: 1, max: 5, value: d.n ?? 3 },
  ],
  make(_, { k, n: size }) {
    const kind = k as Kind
    const n = Number(size)
    const [dc, pc] = CHOICES[kind]
    const pairs = (n * (n - 1)) / 2
    const names = Array.from({ length: n }, (_, i) => String(i + 1))
    const m = motion({ id: 'relations-cells', eyebrow: 'Relations', title: 'Count the free cells' })
    const U = 0.44
    const at: Places = {}
    names.forEach((a, i) => {
      at[`r${a}`] = [0, (i + 1) * U]
      at[`c${a}`] = [(i + 1) * U, 0]
      names.forEach((b, j) => (at[a + b] = [(j + 1) * U, (i + 1) * U]))
    })
    const g = new Net(m, at)
    names.forEach((a) => {
      g.label(`r${a}`, a).label(`c${a}`, a).mark([`r${a}`, `c${a}`], 'seen')
      names.forEach((b) => g.label(a + b, '·'))
    })
    g.step(`${n} × ${n} = ${n * n} ${n === 1 ? 'cell' : 'cells'}`, `A relation on ${n} ${n === 1 ? 'element' : 'elements'} is this matrix filled with 0 and 1. We count the ways to fill it${kind === 'any' ? ', with no condition' : ` so that it is ${KIND_NAME[kind].toLowerCase()}`}.`)
    names.forEach((a) => g.label(a + a, dc === 1 ? (kind === 'irreflexive' || kind === 'asymmetric' ? '0' : '1') : '2').colour(a + a, dc === 1 ? null : 2).mark(a + a, dc === 1 ? 'gone' : null))
    g.step(`Diagonal: ${DIAG[dc]} for each of ${n}`, `${WHY[kind][0]} Factor ${dc}${sup(n)} = ${num(dc ** n)}.`)
    if (pairs) {
      const paint = (a: string, b: string) => {
        g.label(a + b, OPTIONS[pc]).label(b + a, '=').colour(a + b, 1).colour(b + a, 1)
        if (pc === 1) for (const c of [a + b, b + a]) g.label(c, '0').colour(c, null).mark(c, 'gone')
      }
      paint('1', '2')
      if (pc > 1) g.mark(['12', '21'], 'now')
      g.step(`(1, 2) with its mirror (2, 1): ${pc} ${pc === 1 ? 'way' : 'ways'}`, `${WHY[kind][1]}`)
      if (pc > 1) g.mark(['12', '21'], null)
      names.forEach((a, i) => names.slice(i + 1).forEach((b) => paint(a, b)))
      g.step(`${pairs} mirrored ${pairs === 1 ? 'pair' : 'pairs'}, ${pc} ${pc === 1 ? 'way' : 'ways'} each`, `There are n(n − 1)/2 = ${pairs} such pairs. The sign = marks the partner that is counted with its mirror. Factor ${pc}${sup(pairs)} = ${num(pc ** pairs)}.`)
    }
    g.step(`${num(dc ** n)} × ${num(pc ** pairs)} = ${num(countOf(kind, n))}`, `Diagonal times pairs: ${dc}${sup(n)} · ${pc}${sup(pairs)}. The choices never disturb each other, so they multiply.`)
    return g.done()
  },
})
const sup = (n: number) => [...String(n)].map((c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[+c]).join('')

const PLACE = ['one', 'two', 'three', 'four', 'five', 'six']
/** The Bell triangle: a row starts with the end of the last one; then each number is its left neighbour plus the one above that. */
export const bell = view<{ n?: number }>({
  controls: (d) => [{ kind: 'number', key: 'n', label: 'Elements', min: 2, max: 5, value: d.n ?? 4 }],
  make(_, { n: size }) {
    const n = Number(size)
    const rows = bellRows(n)
    const m = motion({ id: 'relations-bell', eyebrow: 'Relations', title: 'The Bell triangle' })
    const id = (r: number, c: number) => `n${r}-${c}`
    const at: Places = {}
    rows.forEach((r, i) => r.forEach((_, j) => (at[id(i, j)] = [j * 0.58, i * 0.52])))
    const g = new Net(m, at)
    rows.forEach((r, i) => r.forEach((_, j) => g.label(id(i, j), '·').mark(id(i, j), 'gone')))
    g.label(id(0, 0), '1').mark(id(0, 0), 'on')
    g.step('One element: 1 partition', 'The last number of row n will be the number of partitions of n elements.')
    for (let i = 1; i < n; i++) {
      g.calm(true)
      for (let a = 0; a < n; a++) for (let b = 0; b <= a; b++) g.mark(id(a, b), a < i ? (a === b ? 'on' : null) : 'gone')
      g.label(id(i, 0), String(rows[i][0])).mark(id(i, 0), 'now').mark(id(i - 1, i - 1), 'on')
      g.step(`Row ${i + 1} starts with ${rows[i][0]}`, `Copy the last number of row ${i}.`)
      for (let j = 1; j <= i; j++) {
        g.mark(id(i, j - 1), 'seen')
        for (let b = 0; b < i; b++) g.mark(id(i - 1, b), b === j - 1 ? 'seen' : b === i - 1 ? 'on' : null)
        g.label(id(i, j), String(rows[i][j])).mark(id(i, j), 'now')
        g.step(`${rows[i][j - 1]} + ${rows[i - 1][j - 1]} = ${rows[i][j]}`, j === i ? `Row ${i + 1} is full. It ends with ${rows[i][j]}: that many partitions of ${PLACE[i]} elements, and that many equivalence relations.` : 'The number before it, plus the number above that one.')
        g.mark(id(i, j - 1), null)
      }
    }
    g.calm(true)
    rows.forEach((_, i) => g.mark(id(i, i), 'on'))
    g.step(`Row ends: ${rows.map((r) => r.at(-1)).join(', ')}`, `The Bell numbers. On ${n} elements there are ${rows[n - 1].at(-1)} equivalence relations.`)
    return g.done()
  },
})

const text = (p: string[][]) => p.map((b) => b.join('')).join('|')
interface Tree { n?: number; keep?: 'together' | 'apart' }
/** Partitions grown one element at a time: into a block that is there, or alone. */
export const grown = view<Tree>({
  controls: (d) => (d.keep ? [] : [{ kind: 'number', key: 'n', label: 'Elements', min: 1, max: 4, value: d.n ?? 3 }]),
  make(d, { n: size = String(d.n ?? 3) }) {
    const n = Number(size)
    const names = ['1', '2', '3', '4'].slice(0, n)
    const m = motion({ id: 'relations-grown', eyebrow: 'Relations', title: 'Into a block, or alone' })
    const all = names.map((_, i) => partitions(names.slice(0, i + 1)))
    const leaves = all[n - 1].length
    const H = 0.42
    const at: Places = {}
    const y = new Map<string, number>()
    all[n - 1].forEach((p, i) => y.set(text(p), i * H))
    for (let k = n - 2; k >= 0; k--)
      for (const p of all[k]) {
        const kids = all[k + 1].filter((q) => text(q.map((b) => b.filter((v) => v !== names[k + 1])).filter((b) => b.length)) === text(p)).map((q) => y.get(text(q))!)
        y.set(text(p), kids.reduce((a, b) => a + b, 0) / kids.length)
      }
    const X = [0, 0.62, 1.42, 2.3]
    all.forEach((ps, k) => ps.forEach((p) => (at[text(p)] = [X[k], y.get(text(p))!])))
    const g = new Net(m, { [text(all[0][0])]: at[text(all[0][0])] })
    g.step('One element: one partition', 'A bar separates the blocks. Each new element joins a block that is there, or starts its own.')
    for (let k = 1; k < n; k++) {
      g.calm(true)
      for (const q of all[k]) {
        const from = text(q.map((b) => b.filter((v) => v !== names[k])).filter((b) => b.length))
        g.add(text(q), at[text(q)], { tone: 'now' }).join(from, text(q))
      }
      g.step(`Element ${names[k]}: ${all[k].length} partitions`, `A partition with b blocks has b + 1 places for ${names[k]}: ${all[k - 1].map((p) => p.length + 1).join(' + ')} = ${all[k].length}.`)
    }
    g.calm(true)
    if (d.keep) {
      const good = all[n - 1].filter((p) => p.some((b) => b.includes('1') && b.includes('2')) === (d.keep === 'together'))
      all[n - 1].forEach((p) => g.mark(text(p), good.includes(p) ? 'on' : 'gone'))
      g.step(`${good.length} of ${leaves} keep 1 and 2 ${d.keep}`, d.keep === 'together' ? `Glue 1 and 2 into one element: partitions of ${n - 1} elements, and there are ${all[n - 2].length}.` : `All ${leaves}, without the ${all[n - 2].length} where they are together.`)
    } else {
      const by = names.map((_, i) => all[n - 1].filter((p) => p.length === i + 1).length)
      g.step(`${leaves} equivalence ${leaves === 1 ? 'relation' : 'relations'} on ${n}`, `Every partition gives exactly one. By number of blocks: ${by.join(' + ')} = ${leaves}.`)
    }
    return g.done()
  },
})

/** S(n, k), one new number from two: k times the one above, plus the one before that. */
export const byBlocks = view<{ n?: number }>({
  controls: (d) => [{ kind: 'number', key: 'n', label: 'Elements', min: 2, max: 5, value: d.n ?? 4 }],
  make(_, { n: size }) {
    const n = Number(size)
    const m = motion({ id: 'relations-blocks-count', eyebrow: 'Relations', title: 'Partitions by number of blocks' })
    const t = m.grid('t', Array.from({ length: n }, () => Array.from({ length: n }, () => '')), { rowHeads: Array.from({ length: n }, (_, i) => `n = ${i + 1}`), colHeads: Array.from({ length: n }, (_, i) => String(i + 1)) })
    t.s.dense = true
    for (let i = 0; i < n; i++) t.set(i, 0, '1')
    for (let i = 0; i < n; i++) t.set(i, i, '1')
    m.step('The columns are the number of blocks', 'One block: 1 way. As many blocks as elements: 1 way. The rest is worked out.')
    for (let i = 2; i < n; i++)
      for (let k = 1; k < i; k++) {
        const v = stirling(i + 1, k + 1)
        t.set(i, k, String(v)).mark(i, k, 'active').mark(i - 1, k, 'focus').mark(i - 1, k - 1, 'focus')
        m.step(`${k + 1} × ${stirling(i, k + 1)} + ${stirling(i, k)} = ${v}`, `The new element joins one of ${k + 1} blocks, or it stands alone beside ${k} ${k === 1 ? 'block' : 'blocks'}.`)
        t.mark(i, k, null).mark(i - 1, k, null).mark(i - 1, k - 1, null)
      }
    const row = Array.from({ length: n }, (_, k) => stirling(n, k + 1))
    for (let k = 0; k < n; k++) t.mark(n - 1, k, 'visited')
    m.step(`${row.join(' + ')} = ${row.reduce((a, b) => a + b, 0)}`, `Add the last row: all partitions of ${n} elements.`)
    return m.done()
  },
})
