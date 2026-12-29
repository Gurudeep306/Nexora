/* What a script gave: tables as psql would print them, counts of changed rows, notices, and an error with its place and its cure. */
import type { Outcome, Ran } from '../lab.ts'
import type { SqlError } from '../errors.ts'
import type { Cell, Rows } from '../lens/trace.ts'

export function RowTable({ data, types, label, marks }: { data: Rows; types?: Outcome['types']; label: string; /** A tone for each row: a missing one, or one too many. */ marks?: ('missing' | 'extra' | undefined)[] }) {
  const right = data.cols.map((_, i) => (types ? types[i] === 'number' : data.rows.length > 0 && data.rows.every((r) => r[i] === null || /^-?\d[\d.]*$/.test(r[i]!))))
  return (
    <div className="sp-table" tabIndex={0} role="group" aria-label={label}>
      <table>
        <thead>
          <tr>
            {marks && <th className="sp-mark"><span className="sr-only">What is wrong</span></th>}
            {data.cols.map((c, i) => (
              <th key={i} scope="col" data-right={right[i] || undefined}>{c}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.rows.map((r, k) => (
            <tr key={k} data-mark={marks?.[k]}>
              {marks && <td className="sp-mark">{marks[k] === 'missing' ? 'missing' : marks[k] === 'extra' ? 'too many' : ''}</td>}
              {r.map((v, i) => (
                <td key={i} data-right={right[i] || undefined}>{v === null ? <span className="sp-null">NULL</span> : v}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {!data.rows.length && <p className="sp-none">No rows</p>}
    </div>
  )
}

const n = (k: number, one: string) => `${k} ${one}${k === 1 ? '' : 's'}`

function said(o: Outcome): string {
  const c = o.command.toUpperCase()
  if (/^(INSERT|UPDATE|DELETE|MERGE)/.test(c)) return `${c}: ${n(o.changed ?? 0, 'row')}`
  return `${c || 'Done'}`
}
const isPlan = (o: Outcome) => o.cols.length === 1 && o.cols[0] === 'QUERY PLAN'

export function Results({ ran, onGo }: { ran: Ran; onGo?: (at: number) => void }) {
  return (
    <div className="sp-results">
      {ran.outcomes.map((o, i) =>
        o.cols.length === 0 ? (
          <p key={i} className="sp-said">{said(o)}</p>
        ) : isPlan(o) ? (
          <pre key={i} className="sp-plan" tabIndex={0} aria-label="Query plan">{o.rows.map((r: Cell[]) => r[0]).join('\n')}</pre>
        ) : (
          <div key={i}>
            <RowTable data={o} types={o.types} label={`Result ${i + 1}`} />
            <p className="sp-count">
              {o.total ? `${o.total} rows; the first ${o.rows.length} are shown` : n(o.rows.length, 'row')}
              {/^(INSERT|UPDATE|DELETE|MERGE)/.test(o.command) && `, ${said(o)}`}
            </p>
          </div>
        ),
      )}
      {ran.notices.map((t, i) => (
        <p key={i} className="sp-said">{t}</p>
      ))}
      {ran.error && <ErrorBox error={ran.error} onGo={onGo} />}
      {ran.open && <p className="sp-said">A transaction is open. Finish it with COMMIT or ROLLBACK.</p>}
    </div>
  )
}

export function ErrorBox({ error: e, onGo }: { error: SqlError; onGo?: (at: number) => void }) {
  return (
    <div className="sp-error" role="alert">
      <p className="sp-error-m">{e.message}</p>
      {e.help && <p>{e.help}</p>}
      {e.detail && <p>{e.detail}</p>}
      {e.hint && !e.help && <p>{e.hint}</p>}
      {e.line !== undefined &&
        (onGo ? (
          <button type="button" className="sp-link" onClick={() => onGo(e.at!)}>Line {e.line}, column {e.column}</button>
        ) : (
          <p className="sp-count">Line {e.line}, column {e.column}</p>
        ))}
    </div>
  )
}
