/* Words and panels that the views of chapter 12 share. */
import type { AnyPanel, GraphPanel, SchedulePanel, Tone } from '../picture.ts'
import { inColumn, transactions, type Edge, type Schedule, type Step } from '../rules/schedule.ts'

export const and = (a: string[]) => (a.length > 1 ? `${a.slice(0, -1).join(', ')} and ${a.at(-1)}` : a[0] ?? '')
export const order = (o: string[]) => o.join(', ')
export const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`
/** "T1 wrote X". */
export const did = (s: Step) => (s.act === 'c' ? `${s.t} committed` : s.act === 'a' ? `${s.t} aborted` : `${s.t} ${s.act === 'r' ? 'read' : 'wrote'} ${s.item}`)
export const numbers = (n: number) => String(n)

export interface Lit { tones?: Map<number, Tone>; arrows?: [number, number, Tone?][]; /** Steps from here on have not happened yet. */ until?: number }
/** The schedule as columns; tones and arrows by place. */
export function columns(s: Schedule, { tones, arrows, until }: Lit = {}, ts = transactions(s)): SchedulePanel {
  return {
    id: 's', kind: 'schedule', ts: ts.map((id) => ({ id })),
    ops: s.map((o, i) => ({ id: o.id, t: o.t, text: inColumn(o), tone: tones?.get(i) ?? (until !== undefined && i > until ? 'gone' : undefined) })),
    arrows: arrows?.map(([a, b, tone]) => ({ a: s[a].id, b: s[b].id, tone })),
  }
}
/** A graph of the transactions beside the schedule. */
export function graphOf(ts: string[], edges: { a: string; b: string; items?: string[]; tone?: Tone }[], title: string, tones: Record<string, Tone | undefined> = {}): GraphPanel {
  return { id: 'g', kind: 'graph', beside: true, title, nodes: ts.map((id) => ({ id, tone: tones[id] })), edges: edges.map((e) => ({ a: e.a, b: e.b, label: e.items?.join(', '), tone: e.tone })) }
}
/** The arrows that lie on a circle. */
export const onCircle = (c: string[], e: Pick<Edge, 'a' | 'b'>) => c.some((t, i) => t === e.a && c[(i + 1) % c.length] === e.b)
export const table = (id: string, cols: string[], rows: { id: string; cells: string[]; tone?: Tone; tones?: (Tone | undefined)[] }[], title?: string): AnyPanel => ({ id, kind: 'table', beside: true, title, cols, rows })
