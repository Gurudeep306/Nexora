/* A script that changes tables, one statement after another: new rows, changed cells and rows that go, or the error that stops it. */
import type { Answered } from '../../../sql/fill.ts'
import { view, type Views } from '../../compiler/view.ts'
import { net } from '../../network/picture.ts'
import type { RelTable } from '../panels.ts'
import { statement, table, tidy } from '../tables.ts'

interface Script extends Answered {
  script: string[]
  watch: Record<string, string>
  keys?: Record<string, string[]>
  /** Under the first step, and for each statement: a title and the reason. */
  start: string
  say: [title: string, why: string][]
}

export const views: Views = {
  script: view<Script>({
    problems: (d) => (d.states && d.start && d.say?.length === d.script.length ? [] : ['data needs "script", "watch", "start" and one [title, reason] in "say" for each statement']),
    make: (d) => {
      const f = net('What a script does', 'SQL')
      const names = Object.keys(d.watch)
      const at = (k: number) => names.map((w) => table(w, d.states![k].tables[w], w, d.keys?.[w]))
      f.step('Before', d.start, [statement('q', tidy(d.script[0])), { id: 'rel', kind: 'rel', beside: true, tables: at(0) }])
      d.script.forEach((s, k) => {
        const [was, now, st] = [at(k), at(k + 1), d.states![k + 1]]
        const tables = now.map((t, i): RelTable => {
          const old = new Map(was[i].rows.map((r) => [r.id, r]))
          const here = new Set(t.rows.map((r) => r.id))
          const same = JSON.stringify(t.cols) === JSON.stringify(was[i].cols)
          const rows: RelTable['rows'] = t.rows.map((r) => {
            const o = old.get(r.id)
            if (!o) return { ...r, tone: 'now' }
            return { ...r, cells: r.cells.map((c, j) => (same && c !== o.cells[j] ? { v: c as string | null, tone: 'now' as const } : c)) }
          })
          // A row that has just gone is still seen, in grey, where it stood.
          if (same) was[i].rows.forEach((r, j) => { if (!here.has(r.id)) rows.splice(Math.min(j, rows.length), 0, { ...r, tone: 'gone', mark: 'no' }) })
          return { ...t, rows }
        })
        const q = statement('q', tidy(s))
        f.step(d.say[k][0], d.say[k][1], [{ ...q, lit: st.error ? [{ from: 0, to: q.text.length, tone: 'bad' }] : [] }, { id: 'rel', kind: 'rel', beside: true, tables }], { result: st.error ? `ERROR: ${st.error}` : st.said })
      })
      return f.done()
    },
  }),
}
