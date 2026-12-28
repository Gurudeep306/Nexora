/*
  What PostgreSQL answers to the queries a figure or a lesson holds. Nobody
  types a result: the notes build (scripts/gate-notes/sql.mjs), the tests and
  /viz-lab all put it in here, from the same database.
*/
import type { Lab } from './lab.ts'
import type { Rows, Trace } from './lens/trace.ts'

/** What a figure file may ask for in its `data`; the answers are put beside the questions. */
export interface Asked {
  /** The tables: a file of sql/data/. */
  db?: string
  /** Statements run after the tables are loaded, before anything is asked. */
  setup?: string
  /** A SELECT to be taken apart. */
  sql?: string
  /** Queries by name. */
  asks?: Record<string, string>
  /** Statements run one after another; after each of them `watch` is asked. */
  script?: string[]
  watch?: Record<string, string>
}
export interface Answered extends Asked {
  trace?: Trace
  got?: Record<string, Rows>
  /** The state before the script, then after each statement. */
  states?: { said?: string; error?: string; tables: Record<string, Rows> }[]
}
/** Fields only this file writes. */
export const FILLED = ['trace', 'got', 'states'] as const

export async function answer(lab: Lab, a: Asked, dataOf: (name: string) => string): Promise<Pick<Answered, 'trace' | 'got' | 'states'>> {
  await lab.open(`${a.db ? dataOf(a.db) : ''}\n;${a.setup ?? ''}`)
  const out: Pick<Answered, 'trace' | 'got' | 'states'> = {}
  const asked = async (qs: Record<string, string>) => {
    const got: Record<string, Rows> = {}
    for (const [k, q] of Object.entries(qs)) {
      const r = await lab.run(q)
      if (r.error) throw new Error(`${k}: ${r.error.message}`)
      const last = r.outcomes.at(-1)!
      got[k] = { cols: last.cols, rows: last.rows }
    }
    return got
  }
  if (a.sql) {
    const t = await lab.trace(a.sql)
    if ('no' in t) throw new Error(`this query cannot be taken apart: ${t.no}`)
    out.trace = t
  }
  if (a.asks) out.got = await asked(a.asks)
  if (a.script) {
    const watch = a.watch ?? {}
    out.states = [{ tables: await asked(watch) }]
    for (const s of a.script) {
      const r = await lab.run(s)
      const last = r.outcomes.at(-1)
      out.states.push({ said: last && (last.changed ? `${last.command} ${last.changed}` : last.command), error: r.error?.message, tables: r.open && r.error ? out.states.at(-1)!.tables : await asked(watch) })
    }
  }
  return out
}
