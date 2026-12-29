/* A page table cut into pages of its own. The reader decides which pages are used; only the tables they need exist. */
import type { Control, Input } from '../../compiler/view.ts'
import type { BitsPanel, Tone } from '../../network/picture.ts'
import { system, type NetLesson, type SharedPanel } from '../picture.ts'
import { split, tables } from '../rules/tables.ts'

export interface Cut { used: number[]; most: number }
export const BITS: Record<string, number[]> = { 1: [6], 2: [3, 3], 3: [2, 2, 2] }
const ALL = 64
export const controls = (d: Cut): Control[] => [
  { kind: 'choice', key: 'k', label: 'Levels', options: [['1', 'one table'], ['2', 'two levels'], ['3', 'three levels']], value: '2' },
  { kind: 'tap', key: 'used', label: 'Pages in use', options: [''], value: d.used.join('.') },
]
/** Frames are given in the order in which the pages came. */
export function levels(d: Cut, input: Input): NetLesson {
  const bits = BITS[input.k]
  const used = input.used.split('.').filter(Boolean).map(Number)
  const all = tables(used, bits)
  const size = 1 << bits[0]
  const count = all.reduce((a, x) => a + x.length, 0)
  const lines = count * size
  const last = used.at(-1)
  const way = last === undefined ? [] : split(last, bits)
  const toggled = (p: number) => (used.includes(p) ? used.filter((x) => x !== p) : [...used, p].slice(-d.most)).join('.')
  const view = (k: number): [BitsPanel, BitsPanel, SharedPanel] => {
    /** How far the walk has come: the table read at each level. */
    const lit = (level: number, name: string, i: number): Tone | undefined => (level < k && way.slice(0, level).join('.') === name && way[level] === i ? (level === k - 1 ? 'now' : 'seen') : undefined)
    return [
      {
        id: 'space', kind: 'bits', title: 'All 64 pages. Tap one to use or drop it',
        rows: Array.from({ length: ALL / 8 }, (_, r) => ({ id: `r${r}`, cells: Array.from({ length: 8 }, (_, c) => { const p = r * 8 + c; return { v: String(p), tone: (used.includes(p) ? (p === last && k > 0 ? 'now' : 'done') : 'gone') as Tone, tap: { label: `${used.includes(p) ? 'Drop' : 'Use'} page ${p}`, set: { key: 'used', value: toggled(p) } } } }) })),
      },
      {
        id: 'tabs', kind: 'bits', beside: true, title: bits.length === 1 ? 'The page table' : 'The tables that exist', wrap: bits.length === 1 ? 8 : undefined, group: 4,
        heads: bits.length === 1 ? undefined : Array.from({ length: size }, (_, i) => String(i)),
        rows: all.flatMap((names, level) => names.map((name) => ({
          id: `t${level}.${name}`, name: level === 0 ? (bits.length === 1 ? 'Table' : 'Outer') : level === bits.length - 1 ? `Inner ${name}` : `Middle ${name}`,
          cells: Array.from({ length: size }, (_, i) => {
            const path = name ? `${name}.${i}` : String(i)
            const there = used.filter((p) => split(p, bits).slice(0, level + 1).join('.') === path)
            const end = level === bits.length - 1
            return { v: there.length ? (end ? `f${used.indexOf(there[0]) + 1}` : '↓') : bits.length === 1 ? '' : '–', tone: lit(level, name, i) ?? (there.length ? undefined : ('gone' as const)) }
          }),
        }))),
      },
      { id: 'sum', kind: 'shared', cells: [{ id: 't', name: 'tables', v: String(count), own: true }, { id: 'l', name: 'lines in memory', v: String(lines), tone: lines < ALL ? 'done' : lines > ALL ? 'bad' : undefined }, { id: 'o', name: 'one large table', v: String(ALL), own: true }] },
    ]
  }
  const c = system('Leave out what is empty')
  if (last === undefined) {
    c.step('No page is used', `Only the first table has to exist. It says ${size} times that there is nothing.`, view(0), { result: `${size} lines` })
    return c.done()
  }
  const digits = bits.map((b, i) => way[i].toString(2).padStart(b, '0'))
  c.step(`Page ${last} is ${digits.join(' | ')} in binary`, bits.length === 1 ? 'The whole number chooses one of 64 lines. So all 64 lines have to exist, although most of them are empty.' : `The number is cut into ${bits.length} parts of ${bits[0]} bits: ${way.join(', ')}. Each part chooses a line in one table, so a table has only ${size} lines.`, view(0))
  bits.forEach((_, i) => {
    const end = i === bits.length - 1
    c.step(end ? `Line ${way[i]}${bits.length > 1 ? ' of the last table' : ''}: frame ${used.length}` : `Line ${way[i]} of the ${i ? 'middle' : 'outer'} table leads on`, end ? (lines < ALL ? `${count} tables of ${size} lines are ${lines} lines. One large table would need ${ALL}, with a line for every empty page.` : lines === ALL ? `That makes ${ALL} lines${bits.length > 1 ? ', as many as one large table. Drop some pages, or use pages closer together' : '. Now choose two or three levels'}.` : `${count} tables of ${size} lines are ${lines} lines, more than one large table. The pages are spread too widely: every table is needed for a page or two.`) : `It does not hold a frame, but the place of the next table. Where a line says “–”, there is no next table at all, and that saves the memory.`, view(i + 1), { result: end ? bits.length === 1 ? `${lines} lines` : `${lines} lines instead of ${ALL}` : undefined })
  })
  return c.done()
}
