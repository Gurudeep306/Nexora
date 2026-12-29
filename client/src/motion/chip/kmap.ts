/*
  A Karnaugh map whose groups are gates (docs/ui/chip-figures.md): the reader
  puts groups on the map, and the circuit is built from them. A group is
  written "1-0-", one character for every variable. The minimal answers come
  from the K-map lab's logic, which is checked against minlib.py.
*/
import { classify, cubeCells, cubeOf, literals, minCovers, sumText, termText, type CellValue } from '../../gate/notes/labs/kmapLogic.ts'
import { FAN, read, type Circuit } from './net.ts'
import type { Said } from './say.ts'

export { cubeCells, literals }
/** What is grouped and what it is built from: AND-OR, NAND-NAND, OR-AND, NOR-NOR. */
export type Way = 'sop' | 'nand' | 'pos' | 'nor'
export const WAYS: Way[] = ['sop', 'nand', 'pos', 'nor']
export const LEVELS: Record<Way, string> = { sop: 'AND-OR', nand: 'NAND-NAND', pos: 'OR-AND', nor: 'NOR-NOR' }
/** The value that is grouped. */
export const sideOf = (w: Way): '1' | '0' => (w === 'sop' || w === 'nand' ? '1' : '0')
export const varsOf = (cells: string) => [...'ABCDE'].slice(0, Math.log2(cells.length))
const nOf = (cells: string) => Math.log2(cells.length)
export const wanted = (cells: string, side: string) => [...cells].flatMap((v, m) => (v === side ? [m] : []))
const open = (cells: string) => wanted(cells, 'X')

/** The smallest group that holds both. */
export const join = (a: string, b: string) => [...a].map((c, i) => (c === b[i] ? c : '-')).join('')
export const holds = (big: string, small: string) => [...big].every((c, i) => c === '-' || c === small[i])
/** The cells of a group that do not allow it. */
export const against = (cells: string, side: string, loop: string) => cubeCells(loop).filter((m) => cells[m] !== side && cells[m] !== 'X')
/** The groups that still stand after the cells have changed. */
export const standing = (cells: string, side: string, loops: string[]) => loops.filter((l) => !against(cells, side, l).length && cubeCells(l).some((m) => cells[m] === side))
export const best = (cells: string, side: string) => minCovers(wanted(cells, side), open(cells), nOf(cells))
export const kinds = (cells: string, side: string) => classify(wanted(cells, side), open(cells), nOf(cells))
/** The wanted cells that no group holds: there the lamp is wrong. */
export const missed = (cells: string, side: string, loops: string[]) => { const has = new Set(loops.flatMap(cubeCells)); return wanted(cells, side).filter((m) => !has.has(m)) }
/** Neighbours that are both covered, but by no group together: between them the lamp may flicker. */
export function gaps(cells: string, side: string, loops: string[]): [number, number][] {
  const n = nOf(cells)
  const on = wanted(cells, side)
  const covered = (m: number) => loops.some((l) => holds(l, cubeOf(m, n)))
  return on.flatMap((a) => on.filter((b) => b > a && literals(join(cubeOf(a, n), cubeOf(b, n))) === n - 1 && covered(a) && covered(b) && !loops.some((l) => holds(l, join(cubeOf(a, n), cubeOf(b, n))))).map((b): [number, number] => [a, b]))
}
/** A group twice as large that is still allowed. */
export const larger = (cells: string, side: string, loop: string) => [...loop].flatMap((c, i) => (c === '-' ? [] : [loop.slice(0, i) + '-' + loop.slice(i + 1)])).find((l) => !against(cells, side, l).length)

/** A group as a product, or for the 0s as a sum. */
export const termOf = (loop: string, way: Way) => (sideOf(way) === '1' ? termText(loop, [...'ABCDE']) : sumText(loop, [...'ABCDE']).replace(/^\((\w′?)\)$/, '$1'))
export const textOf = (cells: string, way: Way, loops: string[]) => {
  const v = varsOf(cells)
  if (sideOf(way) === '1') return loops.length ? loops.map((l) => termText(l, v)).join(' + ') : '0'
  if (!loops.length) return '1'
  return loops.length === 1 ? sumText(loops[0], v).replace(/^\((.*)\)$/, '$1') : loops.map((l) => termOf(l, way)).join(' · ')
}

/** The circuit of these groups, one gate for each and one that brings them together; `marks`: the gate of each group. */
export function built(cells: string, way: Way, loops: string[]): Circuit & { marks: Record<string, number> } {
  const vars = varsOf(cells)
  const one = sideOf(way) === '1'
  const whole = loops.some((l) => !literals(l))
  // A bit of the group as it goes into the gate: plain for a 1 in a product, plain for a 0 in a sum.
  const lits = (l: string) => [...l].flatMap((c, i) => (c === '-' ? [] : [{ v: vars[i], plain: (c === '1') === one }]))
  const only = way === 'nand' || way === 'nor'
  const write = (x: { v: string; plain: boolean }) => (x.plain ? x.v : only ? `${way}(${x.v},${x.v})` : `${x.v}'`)
  const lines: string[] = []
  const names: (string | null)[] = []
  if (!loops.length || whole) lines.push(`F = ${one === whole ? 1 : 0}`)
  else {
    const [inner, outer] = { sop: ['and', 'or'], nand: ['nand', 'nand'], pos: ['or', 'and'], nor: ['nor', 'nor'] }[way]
    const parts = loops.map((l, i) => {
      const x = lits(l)
      if (x.length === 1) {
        names.push(null)
        // The last gate expects every part turned round when it is a NAND or a NOR.
        return write(only && loops.length > 1 ? { ...x[0], plain: !x[0].plain } : x[0])
      }
      names.push(`P${i}`)
      lines.push(`P${i} = ${inner}(${x.map(write).join(',')})`)
      return `P${i}`
    })
    lines.push(`F = ${parts.length > 1 ? `${outer}(${parts.join(',')})` : only && names[0] ? `${way}(P0,P0)` : parts[0]}`)
  }
  const c = read(lines.join(' ; '))
  const by = new Map(Object.entries(c.names ?? {}).map(([id, name]) => [name, id]))
  const marks: Record<string, number> = {}
  names.forEach((n, i) => { const id = n && (by.get(n) ?? (loops.length === 1 ? c.outs[0].from : '')); if (id) marks[id] = i })
  return { ins: [...vars], gates: c.gates, outs: c.outs, marks }
}

const cell = (m: number) => `m${m}`
const list = (xs: string[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`)
const some = (ms: number[]) => (ms.length > 4 ? `${ms.slice(0, 3).map(cell).join(', ')} and ${ms.length - 3} more` : list(ms.map(cell)))
/** What to do next, or that there is nothing better. `note`: what the last tap did. `calm`: the lamp must not flicker either. */
export function advice(cells: string, way: Way, loops: string[], note = '', calm = false): Said {
  const side = sideOf(way)
  const all = wanted(cells, side)
  const t = (l: string) => termOf(l, way)
  const say = (title: string, text: string): Said => ({ title, text: note ? `${note} ${text}` : text })
  if (!all.length) return say(`There is no ${side} on this map.`, `F is always ${side === '1' ? 0 : 1}, without any gate.`)
  const left = missed(cells, side, loops)
  if (left.length) return say(`${all.length - left.length} of ${all.length} ${side}s are in a group.`, `${some(left)} ${left.length === 1 ? 'has' : 'have'} none yet, so the lamp shows ${side === '1' ? 0 : 1} there.`)
  for (const l of loops) {
    const big = larger(cells, side, l)
    if (big) return say('Right, but it can be smaller.', loops.some((x) => x !== l && holds(x, l)) ? `${t(l)} lies inside a larger group, so it is not needed.` : `The group ${t(l)} can double and become ${t(big)}: one wire less.`)
  }
  const spare = loops.find((_, i) => !missed(cells, side, loops.filter((_, k) => k !== i)).length)
  const min = best(cells, side).covers
  const size = (ls: string[]) => ls.reduce((s, l) => s + literals(l), 0)
  if (calm && spare && !gaps(cells, side, loops).length) return say(`F stays at ${side}, whichever single switch moves.`, 'Every two neighbours lie in a group together. One more gate than needed, and that is its job.')
  if (spare) return say('Right, but one group is spare.', `Every ${side} of ${t(spare)} lies in another group too. Without it the lamp stays right.`)
  const now = size(loops)
  if (now > size(min[0]) || loops.length > min[0].length) return say('Every group is as large as it can be, and none is spare.', `Still there is a better choice: ${size(min[0])} literals instead of ${now}.`)
  return say('It cannot get smaller.', `${loops.length} ${loops.length === 1 ? 'group' : 'groups'}, ${now} ${now === 1 ? 'literal' : 'literals'}.${min.length > 1 ? ` This is one of ${min.length === 64 ? 'at least 64' : min.length} equally small answers.` : ' It is the only answer of this size.'}`)
}

export interface Tapped { loops: string[]; active: number; note: string }
/** A tap on a cell while groups are drawn: the group in hand grows to hold it, or a new one begins. */
export function tapped(cells: string, side: string, loops: string[], active: number, m: number): Tapped {
  const me = cubeOf(m, nOf(cells))
  if (cells[m] !== side && cells[m] !== 'X') return { loops, active: -1, note: `m${m} is ${cells[m]}: no group may hold it.` }
  const hand = loops[active]
  if (hand !== undefined && holds(hand, me)) return { loops, active, note: `m${m} is in this group already.` }
  let note = ''
  if (hand !== undefined) {
    const big = join(hand, me)
    const bad = against(cells, side, big)
    if (!bad.length) {
      const rest = loops.filter((l, i) => i !== active && !holds(big, l))
      return { loops: [...rest, big], active: rest.length, note: literals(hand) - literals(big) > 1 ? `The smallest group with both takes ${cubeCells(big).length} cells.` : '' }
    }
    note = `m${m} cannot join: that group would also take ${some(bad)}. A new group begins.`
  }
  if (loops.includes(me)) return { loops, active: loops.indexOf(me), note: '' }
  if (loops.length >= FAN) return { loops, active: -1, note: 'Eight groups are the most one gate takes here. Tap one below to remove it.' }
  return { loops: [...loops, me], active: loops.length, note }
}

export function cellProblems(x: { cells?: string; loops?: string[] }): string[] {
  const c = x.cells!
  if (![4, 8, 16, 32].includes(c.length) || /[^01X]/.test(c)) return ['cells: 4, 8, 16 or 32 of 0, 1 and X, in the order of the rows']
  if (x.loops?.some((l) => l.length !== nOf(c) || /[^01-]/.test(l))) return [`loops: ${nOf(c)} characters each, 0, 1 or -`]
  return (x.loops ?? []).filter((l) => against(c, '1', l).length).map((l) => `the group ${l} holds a 0`)
}
export const valueNext: Record<CellValue, CellValue> = { '0': '1', '1': 'X', X: '0' }
