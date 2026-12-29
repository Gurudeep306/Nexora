/*
  Computer Organisation, beyond, 14-07: two processors with a memory each, and Flynn's four classes as work on a clock. No
  drawing here.
*/

/* ------------------------------------------------ near and far memory */

/** Nanoseconds for one read, rounded from measurements of a server with two processors (docs/gate/coa/BEYOND.md, 14-07). */
export const NEAR = 80
export const FAR = 140
export const PIECES = ['A', 'B', 'C', 'D'] as const
/** Which processor needs a piece: 0 or 1. */
export const needs = (piece: number) => (piece < 2 ? 0 : 1)
export type Homes = number[]
export interface Trip { piece: number; home: number; cpu: number; far: boolean; from: number; to: number }
/** Each memory hands out its pieces one after the other, both memories at the same time. */
export function trips(homes: Homes): Trip[] {
  const free = [0, 0]
  return homes.map((home, piece) => {
    const cpu = needs(piece)
    const far = home !== cpu
    const from = free[home]
    free[home] += far ? FAR : NEAR
    return { piece, home, cpu, far, from, to: free[home] }
  })
}
export const ready = (homes: Homes) => Math.max(...trips(homes).map((t) => t.to))

/* ------------------------------------------------- Flynn's four classes */

export type Class = 'SISD' | 'SIMD' | 'MISD' | 'MIMD'
export interface Work { unit: number; beat: number; does: string; on: string }
/** What each unit does in each beat, on eight numbers a1 to a8. */
export function classWork(kind: Class): Work[] {
  const n = 8
  if (kind === 'SISD') return Array.from({ length: n }, (_, i) => ({ unit: 0, beat: i, does: 'add', on: `a${i + 1}` }))
  if (kind === 'SIMD') return Array.from({ length: n }, (_, i) => ({ unit: i % 4, beat: Math.floor(i / 4), does: 'add', on: `a${i + 1}` }))
  if (kind === 'MISD') return ['program 1', 'program 2', 'program 3'].flatMap((does, unit) => [0, 1].map((beat) => ({ unit, beat, does, on: `a${beat + 1}` })))
  return ['add', 'sort', 'draw', 'copy'].flatMap((does, unit) => [0, 1].map((beat) => ({ unit, beat, does, on: `${'abcd'[unit]}${beat + 1}` })))
}

/* ---------------------------------------------------- one way in, or two */

export interface Port { row: 'code' | 'data'; what: string; from: number }
/** A small pipeline: an instruction is fetched in one cycle, and its data in the next. With one way in, only one of both fits in a cycle. */
export function ports(usesData: boolean[], split: boolean): { jobs: Port[]; cycles: number } {
  const jobs: Port[] = []
  const busy = new Set<number>()
  let t = 0
  usesData.forEach((data, i) => {
    while (!split && busy.has(t)) t++
    jobs.push({ row: 'code', what: `${i + 1}`, from: t })
    busy.add(t)
    if (data) { jobs.push({ row: 'data', what: `${i + 1}`, from: t + 1 }); busy.add(t + 1) }
    t++
  })
  return { jobs, cycles: Math.max(...jobs.map((j) => j.from)) + 1 }
}
