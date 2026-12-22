/*
  Nexora Motion, revision: draws the two tables and the class path. Everything
  has its full size from the first step; a step only fills in its part. Ink is
  what is there, the accent is what this step adds, green and red are verdicts
  on the reader's own answer.
*/
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { usePrefersReduced } from '../MotionStage.tsx'
import { GATES, NONE, TABLES, type TableName } from './rules.ts'
import './revision.css'

const CHANGE = 600

/** Is this step a move forward by one (then it is animated)? Tells the Figure when it is over. */
export function useChange(index: number, run: unknown, speed: number, still: boolean, onSettled?: () => void) {
  const cut = usePrefersReduced() || still
  const [at, setAt] = useState({ index, run, moving: false })
  if (at.index !== index || at.run !== run) setAt({ index, run, moving: at.run === run && index === at.index + 1 && !cut })
  const done = useRef(onSettled)
  useLayoutEffect(() => {
    done.current = onSettled
  })
  useEffect(() => {
    const id = window.setTimeout(() => done.current?.(), at.moving ? CHANGE / speed : 0)
    return () => window.clearTimeout(id)
  }, [at, speed])
  return at.moving
}

export type Mark = 'right' | 'wrong'

/** One of the two tables. `marks`: the reader's answers, from memory; cells without one stay hidden. */
export function TableGrid({ table, shown, moving = false, picked, marks, onPick }: { table: TableName; shown: number; moving?: boolean; picked: string | null; marks?: Record<string, Mark>; onPick: (cell: string) => void }) {
  const t = TABLES[table]
  return (
    <table className="rv-table" data-moving={moving || undefined}>
      <thead>
        <tr>
          <td />
          {t.columns.map((c, i) => (
            <th key={c.id} scope="col" data-new={(!marks && i === shown - 1 && shown < t.columns.length) || undefined}>
              <abbr title={c.name}>{c.short}</abbr>
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {t.rows.map((r, ri) => (
          <tr key={r.id}>
            <th scope="row">{r.short}</th>
            {t.columns.map((c, ci) => {
              const id = `${c.id}.${r.id}`
              const [ok] = t.cell(c.id, r.id)
              const seen = marks ? !!marks[id] : ci < shown
              return (
                <td key={c.id}>
                  <button
                    type="button"
                    className="rv-cell"
                    data-no={(seen && !ok) || undefined}
                    data-new={(!marks && ci === shown - 1 && shown < t.columns.length) || undefined}
                    data-mark={marks?.[id]}
                    aria-pressed={picked === id}
                    aria-label={`${seen ? (ok ? 'yes' : 'no') : '?'}, ${c.name}, ${r.name}`}
                    style={{ '--wait': (ri / t.rows.length).toFixed(2) } as CSSProperties}
                    onClick={() => onPick(id)}
                  >
                    {seen ? (ok ? 'yes' : 'no') : '?'}
                  </button>
                </td>
              )
            })}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

/** The questions in order. `passed` are answered; `at` is where the language stops (6: nowhere). */
export function Path({ at, passed, moving = false, asking = false }: { at: number; passed: number; moving?: boolean; asking?: boolean }) {
  const over = passed > at || passed === GATES.length
  return (
    <ol className="rv-path" data-moving={moving || undefined}>
      {GATES.map((g, i) => {
        const state = i >= passed ? (asking && i === passed ? 'asking' : 'wait') : i === at ? 'yes' : 'no'
        return (
          <li key={g.ask} data-state={state} data-new={i === passed - 1 || undefined}>
            <span className="rv-ask">{g.ask}</span>
            <span className="rv-says">{state === 'yes' ? 'yes' : state === 'no' ? 'no' : ''}</span>
            <span className="rv-class">{g.cls}</span>
          </li>
        )
      })}
      <li className="rv-none" data-state={over && at === GATES.length ? 'yes' : 'wait'}>
        <span className="rv-ask">No question answered with yes</span>
        <span className="rv-says" />
        <span className="rv-class">{NONE}</span>
      </li>
    </ol>
  )
}
