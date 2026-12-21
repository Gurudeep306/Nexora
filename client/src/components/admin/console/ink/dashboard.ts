/*
  The Dashboard's rules (docs/redesign/polish/research/admin-premium.md), free
  of React so they can be tested: the ranges, the change against the days
  before, the axis steps, the chart's paths and the shade of a retention cell.
*/

export type Range = 7 | 30 | 90
export const RANGES: { value: Range; label: string }[] = [
  { value: 7, label: '7 days' },
  { value: 30, label: '30 days' },
  { value: 90, label: '90 days' },
]
export const rangeFrom = (v: string | null): Range => (v === '7' ? 7 : v === '90' ? 90 : 30)

export const sum = (xs: readonly number[]) => xs.reduce((a, b) => a + (b || 0), 0)

export interface Change {
  dir: 'up' | 'down' | 'flat'
  /** "12%", "New" when there was nothing before, "0%" when it is the same. */
  text: string
}
/** How `now` compares with the same number of days before it. */
export function changeOf(now: number, before: number): Change {
  if (now === before) return { dir: 'flat', text: '0%' }
  if (!before) return { dir: 'up', text: 'New' }
  const pct = ((now - before) / before) * 100
  const abs = Math.abs(pct)
  const text = abs >= 10 ? Math.round(abs).toLocaleString('en-IN') : abs < 0.1 ? '<0.1' : String(Math.round(abs * 10) / 10)
  return { dir: pct > 0 ? 'up' : 'down', text: `${text}%` }
}

/** Whole-number axis steps from 0 to at least the largest value: 1, 2 or 5 times a power of ten. */
export function ticks(max: number, count = 4): number[] {
  if (!(max > 0)) return [0, 1]
  const rough = max / count
  const pow = 10 ** Math.floor(Math.log10(rough))
  const step = Math.max(1, [1, 2, 5, 10].map((m) => m * pow).find((s) => s >= rough) ?? 10 * pow)
  const out = [0]
  while (out[out.length - 1]! < max) out.push(out[out.length - 1]! + step)
  return out
}

/** Which days get a label: the same number of days apart, counted back from the last one. */
export function labelDays(n: number, room: number): number[] {
  if (n <= 1) return n ? [0] : []
  const step = Math.ceil((n - 1) / Math.max(1, room - 1))
  const out: number[] = []
  for (let i = n - 1; i >= 0; i -= step) out.unshift(i)
  return out
}

export interface Box {
  w: number
  h: number
  left: number
  right: number
  top: number
  bottom: number
}
export const xAt = (i: number, n: number, b: Box) => b.left + (n > 1 ? (i * (b.w - b.left - b.right)) / (n - 1) : (b.w - b.left - b.right) / 2)
export const yAt = (v: number, max: number, b: Box) => b.top + (1 - v / (max || 1)) * (b.h - b.top - b.bottom)
const r1 = (v: number) => Math.round(v * 10) / 10

/** Straight lines between the days: a curve would draw values that were never counted. */
export function linePath(values: readonly number[], max: number, b: Box): string {
  return values.map((v, i) => `${i ? 'L' : 'M'}${r1(xAt(i, values.length, b))},${r1(yAt(v, max, b))}`).join('')
}
export function areaPath(values: readonly number[], max: number, b: Box): string {
  if (!values.length) return ''
  const base = r1(b.h - b.bottom)
  return `${linePath(values, max, b)}L${r1(xAt(values.length - 1, values.length, b))},${base}L${r1(xAt(0, values.length, b))},${base}Z`
}
/** The day nearest a pointer at `x`. */
export function dayAt(x: number, n: number, b: Box): number {
  if (n <= 1) return 0
  return Math.max(0, Math.min(n - 1, Math.round(((x - b.left) / (b.w - b.left - b.right)) * (n - 1))))
}

/** How strong a retention cell's tint is, 8 to 62 (percent of the hue), so text on it stays readable. */
export const shade = (share: number) => Math.round(8 + Math.min(1, Math.max(0, share)) * 54)
export const percent = (share: number) => `${Math.round(share * 100)}%`

/** The GATE bank's subject ids (gate/insights/subjects.ts reads the same names from the server's meta). */
const SUBJECTS: Record<string, string> = {
  pds: 'Programming and data structures',
  algo: 'Algorithms',
  dm: 'Discrete mathematics',
  os: 'Operating systems',
  toc: 'Theory of computation',
  dl: 'Digital logic',
  ga: 'General aptitude',
  db: 'Databases',
  coa: 'Computer organisation',
  cn: 'Computer networks',
  cd: 'Compiler design',
  prob: 'Probability and statistics',
  la: 'Linear algebra',
  calc: 'Calculus and optimisation',
  pdsa: 'Programming, data structures and algorithms',
  dbw: 'Databases and warehousing',
  ml: 'Machine learning',
  ai: 'Artificial intelligence',
  legacy: 'No longer in the syllabus',
}
/** A subject's name from its id; an unknown id becomes words. */
export function subjectName(id: string): string {
  const s = SUBJECTS[id.toLowerCase()]
  if (s) return s
  const w = id.replace(/[-_]+/g, ' ').trim()
  return w ? w.charAt(0).toUpperCase() + w.slice(1) : id
}
