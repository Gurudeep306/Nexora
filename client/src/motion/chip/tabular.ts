/* The tabular method (docs/ui/chip-figures.md): rows that merge two by two, and the chart in which a smallest set of them is chosen. Checked against minlib.py. */
import { cubeCompare, cubeOf, termText } from '../../gate/notes/labs/kmapLogic.ts'
import { best, cellProblems, cubeCells, holds, join, kinds, literals, missed } from './kmap.ts'
import type { Said } from './say.ts'

export const dashes = (c: string) => [...c].filter((x) => x === '-').length
export const weight = (c: string) => [...c].filter((x) => x === '1').length
export const term = (c: string) => termText(c, [...'ABCDE'])
const key = (c: string) => c.replaceAll('-', '2')
const order = (a: string, b: string) => weight(a) - weight(b) || (key(a) < key(b) ? -1 : 1)
export const listOf = (cells: string) => [...cells].flatMap((v, m) => (v === '0' ? [] : [cubeOf(m, Math.log2(cells.length))])).sort(order)

/** What two rows make together, or why they make nothing. */
export function merge(a: string, b: string): { row: string } | { why: string } {
  if (dashes(a) !== dashes(b)) return { why: 'They stand in different columns, so one is larger than the other.' }
  if ([...a].some((c, i) => (c === '-') !== (b[i] === '-'))) return { why: 'Their dashes stand in different places, so together they are not one group.' }
  const n = [...a].filter((c, i) => c !== b[i]).length
  return n === 1 ? { row: join(a, b) } : { why: `They differ in ${n} places. Only one may differ.` }
}
/** Column after column: all rows that can be made, each with the first two rows that make it. */
export function columns(cells: string): { row: string; of?: [string, string] }[][] {
  const out: { row: string; of?: [string, string] }[][] = [listOf(cells).map((row) => ({ row }))]
  for (;;) {
    const now = out.at(-1)!.map((x) => x.row)
    const next = new Map<string, [string, string]>()
    now.forEach((a, i) => now.slice(i + 1).forEach((b) => { const r = merge(a, b); if ('row' in r && !next.has(r.row)) next.set(r.row, [a, b]) }))
    if (!next.size) return out
    out.push([...next].map(([row, of]) => ({ row, of })).sort((a, b) => order(a.row, b.row)))
  }
}
export const ticked = (c: string, made: string[]) => made.some((d) => d !== c && holds(d, c))
/** Rows of the chart, the largest groups first. */
export const chartRows = (cells: string) => kinds(cells, '1').primes.sort(cubeCompare)

const list = (xs: string[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`)
/** What the chart says next. `taken`: the rows that are paid for. */
export function chartSays(cells: string, taken: string[]): Said {
  const rows = chartRows(cells)
  const left = missed(cells, '1', taken)
  const min = best(cells, '1').covers
  const size = (r: string[]) => r.reduce((s, x) => s + literals(x), 0)
  if (!rows.length) return { title: 'There is no 1 to cover.', text: '' }
  if (!left.length) {
    const now = size(taken)
    const spare = taken.find((_, i) => !missed(cells, '1', taken.filter((_, k) => k !== i)).length)
    return spare ? { title: 'Every column is covered, with a row to spare.', text: `${term(spare)} covers nothing that the others leave out.` }
      : now === size(min[0]) && taken.length === min[0].length ? { title: 'Every column is covered, for the lowest price.', text: `F = ${taken.map(term).join(' + ')}, ${now} literals.${min.length > 1 ? ` ${min.length} choices cost the same.` : ''}` }
      : { title: 'Every column is covered, but it costs too much.', text: `${now} literals, and ${size(min[0])} are enough.` }
  }
  const has = (r: string, m: number) => cubeCells(r).includes(m)
  const forced = left.map((m) => ({ m, by: rows.filter((r) => has(r, m)) })).filter((x) => x.by.length === 1)
  if (forced.length) return { title: `${term(forced[0].by[0])} is forced.`, text: `Column ${forced[0].m} has only this one mark.${forced.length > 1 ? ` Columns with one mark: ${list(forced.map((f) => String(f.m)))}.` : ''}` }
  const free = rows.filter((r) => !taken.includes(r))
  const does = (r: string) => left.filter((m) => has(r, m))
  for (const q of free) for (const p of free) {
    if (p === q || !does(q).length || literals(p) > literals(q) || does(q).some((m) => !has(p, m))) continue
    // Of two rows that do the same for the same price, the first one stays.
    if (does(p).length === does(q).length && literals(p) === literals(q) && free.indexOf(p) > free.indexOf(q)) continue
    return { title: `${term(q)} can go.`, text: `${does(q).length === does(p).length ? `${term(p)} covers the same open columns` : `${term(p)} covers all that ${term(q)} still covers, and more`}, for no higher price.` }
  }
  return { title: 'No row is forced and none can go.', text: 'The rows form a ring. Take one, see what follows, then try another one.' }
}

export interface TabularSpec { kind: 'tabular'; title: string; hint?: string; lists: { name: string; cells: string }[]; /** Begin with the chart. */ chart?: boolean }
export function tabularProblems(v: unknown): string[] {
  const s = v as TabularSpec
  const out = Object.keys(s).filter((k) => !['kind', 'title', 'hint', 'lists', 'chart'].includes(k)).map((k) => `there is no field “${k}”`)
  if (!s.title) out.push('title is missing')
  if (!s.lists?.length) return [...out, 'lists is missing']
  return [...out, ...s.lists.flatMap((l) => cellProblems(l).concat(l.cells?.length > 16 ? ['at most four variables'] : []).map((t) => `${l.name}: ${t}`))]
}
