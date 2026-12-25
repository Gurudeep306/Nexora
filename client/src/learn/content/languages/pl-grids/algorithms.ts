import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import type { PlLang } from '../langs'
import { stories } from './stories'

/*
 * Grids: picking a row and then a column, a grid laid out in memory (one
 * line in some languages, a list of separate rows in others), and walking it
 * in row order and in column order. The code is in in/<language>.ts.
 */

const num = (v: unknown, d: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, Math.trunc(typeof v === 'number' && Number.isFinite(v) ? v : d)))
const labels = (name: string, n: number) => Array.from({ length: n }, (_, k) => `${name} ${k}`)

/** These keep a grid of fixed size as one line of memory; the others keep a list of rows. */
const oneLine = (lang?: PlLang) => lang === 'c' || lang === 'cpp' || lang === 'go' || lang === 'rust'

const G34 = [
  [1, 2, 3, 4],
  [5, 6, 7, 8],
  [9, 10, 11, 12],
]

/* ───────────── First the row, then the column ───────────── */

export const cell: Algorithm = {
  id: 'pl-grid-cell',
  title: 'First the row, then the column',
  blurb: 'Two positions find one item. Both start at 0.',
  legend: { active: 'the item', dim: 'other rows' },
  inputs: [
    { name: 'r', label: 'row', type: 'number', default: '1', min: 0, max: 2 },
    { name: 'c', label: 'column', type: 'number', default: '2', min: 0, max: 3 },
  ],
  random: () => ({ r: String(rint(0, 2)), c: String(rint(0, 3)) }),
  code: {},
  run: (inp) => {
    const r = num(inp.r, 1, 0, 2)
    const c = num(inp.c, 2, 0, 3)
    return trace((t) => {
      const G = t.grid('g', G34, { label: 'g', rowLabels: labels('r', 3), colLabels: labels('c', 4) })
      t.step('start', 'Three rows of four. Every item has a row and a column.')
      for (let k = 0; k < 3; k++) if (k !== r) for (let j = 0; j < 4; j++) G.role(k, j, 'dim')
      t.step('row', `g[${r}] is a whole row: ${G34[r].join(', ')}.`, { r })
      t.ask({ q: `This is g[${r}]. Which item is g[${r}][${c}]?`, answer: String(G34[r][c]), wrong: [String(G34[r][c ? c - 1 : 3]), String(G34[r][c < 3 ? c + 1 : 1])] })
      G.role(r, c, 'active')
      t.print(String(G34[r][c]))
      t.step('item', `Then [${c}] picks from that row: ${G34[r][c]}.`, { r, c })
      t.step('after', r < 3 && c < 3 && r !== c ? `The order matters: g[${c}][${r}] is ${G34[c][r]}, another item.` : 'Always the row first. There are 3 rows and 4 columns, so g[3][0] does not exist.', { r, c })
    })
  },
}

/* ───────────── The grid in memory ───────────── */

export const line: Algorithm = {
  id: 'pl-grid-line',
  title: 'Where a grid lives',
  blurb: 'Memory has no rows and columns. It is one long line.',
  legend: { active: 'the item, or where its row is', compare: 'the same item', window: 'a whole row', dim: 'not filled yet' },
  inputs: [
    { name: 'r', label: 'row', type: 'number', default: '1', min: 0, max: 1 },
    { name: 'c', label: 'column', type: 'number', default: '2', min: 0, max: 2 },
  ],
  random: () => ({ r: String(rint(0, 1)), c: String(rint(0, 2)) }),
  code: {},
  run: (inp, lang) => {
    const g = [
      [7, 2, 9],
      [4, 8, 1],
    ]
    const r = num(inp.r, 1, 0, 1)
    const c = num(inp.c, 2, 0, 2)
    return trace((t) => {
      if (oneLine(lang)) {
        const G = t.grid('g', g, { label: 'g', rowLabels: labels('r', 2), colLabels: labels('c', 3), dense: true })
        const M = t.array('memory', Array.from({ length: 6 }, () => ''), { label: 'in memory', dense: true })
        for (let k = 0; k < 6; k++) M.role(k, 'dim')
        t.step('start', 'Two rows, and one line of memory.')
        g.forEach((row, k) => {
          row.forEach((v, j) => {
            M.set(k * 3 + j, v)
            M.role(k * 3 + j, null)
          })
          M.range([{ from: k * 3, to: k * 3 + 2, role: 'window' as const }])
          t.step('row', k ? 'Row 1 follows right behind it.' : 'Row 0 goes in first.')
        })
        t.ask({ q: `At which position of the line is g[${r}][${c}]?`, answer: String(r * 3 + c), wrong: [String(r * 2 + c + (r ? 0 : 1)), String(r * 3 + c + 1 + (r ? 0 : 1))] })
        M.range(r ? [{ from: 0, to: r * 3 - 1, role: 'window' as const }] : [])
        t.step('where', `Where is g[${r}][${c}]? Skip ${r} row${r === 1 ? '' : 's'} of 3, then ${c} more: ${r} × 3 + ${c} = ${r * 3 + c}.`, { r, c })
        G.role(r, c, 'compare')
        M.role(r * 3 + c, 'active')
        t.print(String(g[r][c]))
        t.step('item', `Position ${r * 3 + c} of the line holds ${g[r][c]}. One sum, whatever the size.`, { r, c })
        return
      }
      // Each row lies at its own address, and g holds the two addresses.
      const AT = [5000, 2400]
      const L = t.array('rows', AT, { label: 'g', inline: true })
      t.step('start', 'In memory, g is a list with two items. Each item says where a row is.')
      const rows = g.map((row, k) => {
        const R = t.array(`row${k}`, row, { label: `at ${AT[k]}`, inline: true })
        t.step('row', k ? 'Row 1 is another list, somewhere else in memory: at 2400. It could even have another length.' : 'Row 0 is a list of its own, at address 5000.')
        return R
      })
      t.ask({ q: `How many steps lead to g[${r}][${c}]?`, answer: 'Two', wrong: ['One', `${r * 3 + c + 3}`] })
      L.role(r, 'active')
      t.step('where', `Where is g[${r}][${c}]? g[${r}] holds ${AT[r]}. Go to that address.`, { r, c })
      L.clear()
      rows[r].role(c, 'active')
      t.print(String(g[r][c]))
      t.step('item', `Then position ${c} of that row: ${g[r][c]}. Two steps, whatever the size.`, { r, c })
    })
  },
}

/* ───────────── Two ways to walk it ───────────── */

export const walk: Algorithm = {
  id: 'pl-grid-walk',
  title: 'Row by row, column by column',
  blurb: 'The same items and the same sum, in another order. Count how often the walk leaves its row.',
  legend: { active: 'looking here', done: 'seen' },
  inputs: [{ name: 'cols', label: 'columns', type: 'number', default: '3', min: 2, max: 4 }],
  random: () => ({ cols: String(rint(2, 4)) }),
  code: {},
  run: (inp) => {
    const R = 2
    const C = num(inp.cols, 3, 2, 4)
    const g = Array.from({ length: R }, (_, r) => Array.from({ length: C }, (_, c) => r * C + c + 1))
    return trace((t) => {
      const G = t.grid('g', g, { label: 'g', rowLabels: labels('r', R), colLabels: labels('c', C) })
      let sum = 0
      let hops = 0
      const counts: number[] = []
      const go = (step: string, order: [number, number][], first: string) => {
        G.clear()
        sum = 0
        hops = 0
        t.step(`${step}Start`, first, { sum, 'row changes': hops })
        order.forEach(([r, c], k) => {
          const from = order[k - 1]
          G.keep('done')
          if (from) G.role(from[0], from[1], 'done')
          G.role(r, c, 'active')
          sum += g[r][c]
          const hop = !!from && from[0] !== r
          if (hop) hops++
          t.step(step, `g[${r}][${c}] is ${g[r][c]}.${hop ? ' Another row.' : from ? ' Its neighbour.' : ''}`, { sum, 'row changes': hops })
        })
        counts.push(hops)
      }
      const cells = g.flatMap((row, r) => row.map((_, c) => [r, c] as [number, number]))
      go('byRow', cells, 'Rows on the outside: finish a row, then take the next.')
      const rowSum = sum
      t.ask({ q: 'How often will it change rows, column by column?', answer: `${2 * C - 1} times`, wrong: ['Once', `${C} times`] })
      go('byCol', [...cells].sort((a, b) => a[1] - b[1] || a[0] - b[0]), 'Now columns on the outside: go down, then one to the right.')
      G.clear()
      t.print(String(sum))
      t.step('after', `Both sums are ${rowSum}. But by columns the walk changed rows ${counts[1]} times, not ${counts[0] === 1 ? 'once' : counts[0]}. In a big grid, each change can mean a slow trip to memory.`, { sum, 'row changes': hops })
    })
  },
}

export const algorithms: Algorithm[] = [...stories, cell, line, walk]
