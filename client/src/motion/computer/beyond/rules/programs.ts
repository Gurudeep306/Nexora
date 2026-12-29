/* The short programs that the lessons on today's CPU run (rules in schedule.ts). No drawing here. */
import type { Instr } from './schedule.ts'

/** Which part of the core does the work of an instruction. */
export type Unit = 'load' | 'alus' | 'vector'
export interface Op extends Instr { unit: Unit }

/** Cycles until a result can be used: a load that hits the nearest cache, a sum, a product. */
export const LAT = { load: 4, add: 1, mul: 3 }
const load = (to: string, what: string, from: string[] = [], lat = LAT.load): Op => ({ text: `${to} = load ${what}`, to, from, lat, unit: 'load' })
const add = (to: string, a: string, b: string): Op => ({ text: `${to} = ${a} + ${b}`, to, from: [a, b], lat: LAT.add, unit: 'alus' })
const mul = (to: string, a: string, b: string): Op => ({ text: `${to} = ${a} × ${b}`, to, from: [a, b], lat: LAT.mul, unit: 'vector' })

export interface Program { name: string; says: string; code: Op[] }
export const PROGRAMS: Record<'free' | 'chain' | 'mixed', Program> = {
  free: {
    name: 'Little depends', says: 'Two sums and a product that have nothing to do with each other.',
    code: [load('r1', 'A'), load('r2', 'B'), load('r3', 'C'), load('r4', 'D'), add('r5', 'r1', 'r2'), add('r6', 'r3', 'r4'), mul('r7', 'r1', 'r3'), add('r8', 'r2', 'r4'), add('r9', 'r5', 'r6'), add('r10', 'r7', 'r8')],
  },
  mixed: {
    name: 'Some depend', says: 'Three short jobs, one after the other.',
    code: [load('r1', 'A'), add('r2', 'r1', 'r1'), add('r3', 'r2', 'r1'), load('r4', 'B'), mul('r5', 'r4', 'r4'), add('r6', 'r5', 'r4'), load('r7', 'C'), add('r8', 'r7', 'r7'), add('r9', 'r8', 'r7'), add('r10', 'r3', 'r6')],
  },
  chain: {
    name: 'Each needs the last', says: 'A running total. Every instruction needs the result of the one before.',
    code: [load('r1', 'A'), ...Array.from({ length: 9 }, (_, i) => add('r1', 'r1', `r${i + 2}`))],
  },
}
/** The first load does not find its number in a cache, so it takes `wait` cycles. */
export const slowFirst = (code: Op[], wait: number): Op[] => code.map((o, i) => (i === 0 ? { ...o, lat: wait } : o))

/** Where an instruction is in a cycle. */
export type Place = 'ahead' | 'icache' | 'decode' | 'window' | Unit | 'ready' | 'left'
export function placeOf(s: { fetch: number; issue: number; done: number; retire: number }, unit: Unit, c: number): Place {
  if (c < s.fetch) return 'ahead'
  if (c === s.fetch) return 'icache'
  if (c === s.fetch + 1) return 'decode'
  if (c < s.issue) return 'window'
  if (c < s.done) return unit
  return c <= s.retire ? 'ready' : 'left'
}
