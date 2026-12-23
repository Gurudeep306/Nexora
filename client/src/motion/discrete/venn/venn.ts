/*
  Nexora Motion, discrete: two or three sets as circles, sized for a phone.
  Regions are named by the sets they are in: "A", "AB", "ABC", and "-" for
  outside all. Used like Net:

    const v = new Venn(m, { A: 'Plays chess', B: 'Plays cards' })
    v.text('AB', '5').shade('AB', 'now')
    v.step('Five do both', 'They were counted twice.')
    return v.done()
*/
import type { Lesson } from '../../model.ts'
import type { Motion } from '../../record.ts'

/** now: what this step is about. on: in the set being built. ok, bad: a verdict. */
export type VennTone = 'now' | 'on' | 'ok' | 'bad'
export interface VennPicture {
  sets: { id: string; label: string }[]
  text: Record<string, string>
  shade: Record<string, VennTone>
}
export interface VennLesson extends Lesson {
  venns: VennPicture[]
}
export const isVenn = (l: Lesson): l is VennLesson => 'venns' in l

export const WIDTH = 238
export const RADIUS = 66
type Pt = [number, number]
export function placeVenn(n: number): { h: number; at: Pt[]; names: { at: Pt; end: boolean }[]; spot: (region: string, ids: string[]) => Pt } {
  const mid = WIDTH / 2
  const at: Pt[] = n > 2 ? [[mid - 36, 98], [mid + 36, 98], [mid, 160]] : [[mid - 38, 98], [mid + 38, 98]]
  const names: { at: Pt; end: boolean }[] = [{ at: [8, 18], end: false }, { at: [WIDTH - 8, 18], end: true }, { at: [WIDTH - 8, 216], end: true }]
  const g: Pt = [mid, n > 2 ? 118 : 98]
  return {
    h: n > 2 ? 236 : 178,
    at,
    names: names.slice(0, n),
    spot: (region, ids) => {
      if (region === '-') return [20, n > 2 ? 216 : 164]
      const inn = ids.flatMap((id, i) => (region.includes(id) ? [i] : []))
      if (inn.length === n) return g
      const c: Pt = [inn.reduce((s, i) => s + at[i][0], 0) / inn.length, inn.reduce((s, i) => s + at[i][1], 0) / inn.length]
      const l = Math.hypot(c[0] - g[0], c[1] - g[1]) || 1
      const d = inn.length === 1 ? 68 : 46
      if (n === 2) return [c[0] + Math.sign(c[0] - mid) * 28, c[1]]
      return [g[0] + ((c[0] - g[0]) / l) * d, g[1] + ((c[1] - g[1]) / l) * d]
    },
  }
}
export const regions = (ids: string[]): string[] => ['-', ...Array.from({ length: 2 ** ids.length - 1 }, (_, i) => ids.filter((_, k) => ((i + 1) >> k) & 1).join(''))]

export class Venn {
  readonly m: Motion
  readonly now: VennPicture
  private readonly venns: VennPicture[] = []
  constructor(m: Motion, sets: Record<string, string>) {
    this.m = m
    this.now = { sets: Object.entries(sets).map(([id, label]) => ({ id, label })), text: {}, shade: {} }
  }
  /** The regions inside or outside a set, as a filter for shade: v.where((has) => has.A && !has.B). */
  where(f: (has: Record<string, boolean>) => boolean): string[] {
    const ids = this.now.sets.map((s) => s.id)
    return regions(ids).filter((r) => f(Object.fromEntries(ids.map((id) => [id, r.includes(id)]))))
  }
  text(region: string, t: string | number | null) {
    if (t === null) delete this.now.text[region]
    else this.now.text[region] = String(t)
    return this
  }
  shade(region: string | string[], tone: VennTone | null) {
    for (const r of [region].flat())
      if (tone) this.now.shade[r] = tone
      else delete this.now.shade[r]
    return this
  }
  clear() {
    this.now.shade = {}
    return this
  }
  step(...note: Parameters<Motion['step']>) {
    this.venns.push(JSON.parse(JSON.stringify(this.now)) as VennPicture)
    this.m.step(...note)
    return this
  }
  done(): VennLesson {
    return { ...this.m.done(), venns: this.venns }
  }
}

/** What is wrong with the pictures of a run. A region holds one or two short lines ("\n" between them). */
export function vennProblems(pics: VennPicture[]): string[] {
  const out = new Set<string>()
  for (const p of pics) {
    const ids = p.sets.map((s) => s.id)
    if (ids.length < 2 || ids.length > 3 || ids.some((x) => x.length !== 1)) out.add('a Venn diagram has two or three sets, each named by one letter')
    for (const s of p.sets) if (s.label.length > 15) out.add(`the set name “${s.label}” is longer than 15 characters`)
    const all = regions(ids)
    for (const r of [...Object.keys(p.text), ...Object.keys(p.shade)]) if (!all.includes(r)) out.add(`there is no region “${r}”; there are ${all.join(', ')}`)
    for (const [r, t] of Object.entries(p.text)) {
      const most = r === '-' ? 3 : r.length === ids.length ? 6 : r.length === 1 ? 7 : 4
      if (t.split('\n').length > 2 || t.split('\n').some((x) => x.length > most)) out.add(`“${t}” does not fit the region ${r}: at most two lines of ${most} characters`)
    }
  }
  return [...out]
}
