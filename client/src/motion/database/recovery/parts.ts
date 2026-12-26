/* What the figures of chapter 14 share: the log as a table, values as pages on the disk, the words for a list. */
import type { PagesPanel, Tone } from '../picture.ts'
import type { TablePanel } from '../../network/picture.ts'
import { showRec, type LogRec, type Values } from '../rules/log.ts'

export const and = (a: string[]) => (a.length > 1 ? `${a.slice(0, -1).join(', ')} and ${a.at(-1)}` : (a[0] ?? 'nobody'))
export const set = (a: string[]) => a.join(', ') || 'none'
export const same = (a: Values, b: Values) => Object.keys(b).every((x) => a[x] === b[x])
export const say = (v: Values) => Object.entries(v).map(([x, n]) => `${x} = ${n}`).join(', ')

export interface Mark { tone?: Tone; cells?: string[] }
/** The log, one record on a line. `more` names further columns; `mark` fills them. */
export const logTable = (log: LogRec[], mark: (i: number, r: LogRec) => Mark = () => ({}), more: string[] = [], beside = false): TablePanel => ({
  id: 'log', kind: 'table', title: 'Log', beside, cols: ['', 'Record', ...more],
  rows: log.map((r, i) => {
    const m = mark(i, r)
    return { id: `r${i}`, cells: [String(i + 1), showRec(r), ...more.map((_, c) => m.cells?.[c] ?? '')], tone: m.tone }
  }),
})
const page = (x: string, v: number, tone?: Tone, note?: string) => ({ id: x, name: x, cells: [{ id: 'v', v }], tone, note })
/** One page for each item. */
export const pages = (values: Values, tones: Record<string, Tone | undefined> = {}, notes?: Record<string, string>) => Object.entries(values).map(([x, v]) => page(x, v, tones[x], notes?.[x]))
export const diskPanel = (values: Values, tones: Record<string, Tone | undefined> = {}, beside = true): PagesPanel => ({ id: 'p', kind: 'pages', beside, size: 1, places: [{ id: 'disk', name: 'Disk', pages: pages(values, tones) }] })
