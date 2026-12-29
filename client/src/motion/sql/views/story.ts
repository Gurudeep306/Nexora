/*
  A story told on tables. The file writes the steps; every value on the stage is
  asked from PostgreSQL (`asks`, or `script` with `watch` for tables that change),
  so a story cannot show a row that does not exist.
*/
import type { Answered } from '../../../sql/fill.ts'
import { view, type Views } from '../../compiler/view.ts'
import { net, type Tone } from '../../network/picture.ts'
import type { RelPanel, RelTable } from '../panels.ts'
import { isTone, statement, table, tidy } from '../tables.ts'

export interface Shown {
  /** The name of a query in `asks` or `watch`. */
  of: string
  /** The id on the stage: the same id on the next step glides there. The query's name when left out. */
  as?: string
  /** Over the table; the query's name when left out, '' for none. */
  name?: string
  /** After which statement of `script` it is read; the last when left out. */
  at?: number
  /** Only these columns, in this order. */
  cols?: string[]
  /** Columns that may go where the stage is narrow. */
  soft?: string[]
  /** Only these rows, by their key. */
  rows?: string[]
  /** A tone for rows, columns and cells ("1.dept_id"). */
  lit?: Record<string, Tone>
  /** What stands at the end of a row. */
  marks?: Record<string, 'yes' | 'no' | 'unknown'>
}
interface Told {
  title: string
  text: string
  result?: string
  sql?: string
  /** Pieces of the statement that this step is about. */
  lit?: string[]
  show: (string | Shown)[]
  /** Lines between rows: ["student:1", "department:CS"]. */
  links?: [string, string, Tone?][]
}
interface Tell extends Answered {
  /** The columns that name a row, by query; its first column when left out. */
  keys?: Record<string, string[]>
  steps: Told[]
}

/** One table of a step, as the file describes it; other views show theirs with it too. */
export function shown(d: Pick<Tell, 'got' | 'states' | 'keys'>, s: string | Shown): RelTable {
  const x: Shown = typeof s === 'string' ? { of: s } : s
  const from = d.got?.[x.of] ?? (d.states ? (x.at === undefined ? d.states.at(-1) : d.states[x.at])?.tables[x.of] : undefined)
  if (!from) throw new Error(`there is no answer "${x.of}"${x.at === undefined ? '' : ` after statement ${x.at}`}`)
  const all = table(x.as ?? x.of, from, x.name === '' ? undefined : (x.name ?? x.of), d.keys?.[x.of], x.soft)
  const pick = x.cols?.map((c) => {
    const i = all.cols.findIndex((y) => y.id === c)
    if (i < 0) throw new Error(`"${x.of}" has no column "${c}"`)
    return i
  }) ?? all.cols.map((_, i) => i)
  const ids = new Set(all.rows.map((r) => r.id))
  for (const r of [...(x.rows ?? []), ...Object.keys(x.marks ?? {})]) if (!ids.has(r)) throw new Error(`"${x.of}" has no row "${r}"`)
  const used = new Set<string>()
  const tone = (k: string) => {
    const t = x.lit?.[k]
    if (t === undefined) return undefined
    if (!isTone(t)) throw new Error(`"${t}" is not a tone`)
    used.add(k)
    return t
  }
  const out: RelTable = {
    ...all,
    cols: pick.map((i) => ({ ...all.cols[i], tone: tone(all.cols[i].id!) })),
    rows: all.rows.filter((r) => !x.rows || x.rows.includes(r.id)).map((r) => ({
      id: r.id,
      tone: tone(r.id),
      mark: x.marks?.[r.id],
      cells: pick.map((i) => {
        const t = tone(`${r.id}.${all.cols[i].id}`)
        return t ? { v: r.cells[i] as string | null, tone: t } : r.cells[i]
      }),
    })),
  }
  for (const k of Object.keys(x.lit ?? {})) if (!used.has(k)) throw new Error(`"${x.of}" has no row, column or cell "${k}" to light`)
  return out
}

export const views: Views = {
  tell: view<Tell>({
    problems: (d) => (Array.isArray(d.steps) && d.steps.length ? [] : ['data needs "steps"']),
    make: (d) => {
      const n = net('A story on tables', 'SQL')
      for (const s of d.steps) {
        const rel: RelPanel[] = s.show.length ? [{ id: 'rel', kind: 'rel', beside: true, tables: s.show.map((x) => shown(d, x)), links: s.links?.map(([a, b, tone]) => ({ a, b, tone: tone ?? 'now' })) }] : []
        n.step(s.title, s.text, [...(s.sql ? [statement('q', tidy(s.sql), s.lit)] : []), ...rel], { result: s.result })
      }
      return n.done()
    },
  }),
}
