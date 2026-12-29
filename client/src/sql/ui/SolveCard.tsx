/*
  An SQL problem with its editor. The answer is run on the tables of the lesson and
  on harder ones; a wrong one is shown the rows that differ, and the mistake by its
  name when we know it. Hints open one at a time, the solution when it is wanted.
*/
import { useState, type ReactNode } from 'react'
import { Button } from '@/components/sc/button'
import type { Rows } from '../lens/trace.ts'
import type { Problem, Verdict } from '../judge.ts'
import { ErrorBox, RowTable } from './Results.tsx'
import { SqlPad } from './SqlPad.tsx'
import { SqlText } from './SqlText.tsx'

/** N is what the page draws a text with: nodes of a lesson, or a plain string. */
export interface SolveProblem<N> extends Omit<Problem, 'solutions' | 'wrong'> {
  id: string
  title: string
  level: 'easy' | 'medium' | 'hard'
  db: string
  setup?: string
  ask: N
  start?: string
  hints?: N[]
  solutions: { name?: string; sql: string; note?: N }[]
  wrong?: { sql: string; why: N }[]
  /** Where it is asked: "Joins", "Top N per group". */
  tags?: string[]
  /** What the right answer gives on the tables of the lesson. */
  expected?: Rows
  /** The lesson to open again when this problem of a timed test is not solved. */
  revise?: { id: string; title: string }
}

const LEVEL = { easy: 'Easy', medium: 'Medium', hard: 'Hard' }

/** `alone`: a timed test is running, so no topic, no hints, no solution and no word on where the mistake is. */
export function SolveCard<N>({ p, draw, onTried, solved, alone }: { p: SolveProblem<N>; draw: (n: N) => ReactNode; onTried?: (ok: boolean) => void; solved?: boolean; alone?: boolean }) {
  const [hints, setHints] = useState(0)
  const [answer, setAnswer] = useState(false)
  const [want, setWant] = useState(false)
  const [done, setDone] = useState(!!solved)
  const all = p.hints ?? []
  return (
    <section className="sv" aria-label={p.title}>
      <header className="sv-head">
        <p className="sv-title">{p.title}</p>
        <p className="sv-meta">
          {LEVEL[p.level]}
          {!alone && p.tags?.map((t) => <span key={t}> · {t}</span>)}
          {done && <span className="sv-done"> · Solved</span>}
        </p>
      </header>
      <div className="sv-ask">{draw(p.ask)}</div>
      {p.expected && (
        <details className="sv-want" open={want} onToggle={(e) => setWant(e.currentTarget.open)}>
          <summary>What the answer should look like</summary>
          <RowTable data={p.expected} label="The expected answer" />
        </details>
      )}
      <SqlPad
        db={p.db}
        setup={p.setup}
        start={p.start}
        problem={p}
        label={`Your answer: ${p.title}`}
        keep={p.id}
        onVerdict={(v) => {
          if (v.ok) setDone(true)
          onTried?.(v.ok)
        }}
        verdict={(v) => <Said v={v} alone={alone} why={alone || v.known === undefined ? undefined : p.wrong?.[v.known]?.why} draw={draw} />}
      />
      {hints > 0 && (
        <ol className="sv-hints">
          {all.slice(0, hints).map((h, i) => <li key={i}>{draw(h)}</li>)}
        </ol>
      )}
      {!alone && <div className="sp-bar">
        {hints < all.length && <Button size="sm" variant="ghost" onClick={() => setHints(hints + 1)}>{hints ? 'Next hint' : 'Hint'} ({hints + 1} of {all.length})</Button>}
        <Button size="sm" variant="ghost" aria-expanded={answer} onClick={() => setAnswer(!answer)}>{answer ? 'Hide solution' : 'Show solution'}</Button>
      </div>}
      {answer && (
        <div className="sv-answer">
          {p.solutions.map((s, i) => (
            <div key={i}>
              {(s.name || p.solutions.length > 1) && <p className="sv-way">{s.name ?? `Way ${i + 1}`}</p>}
              <SqlText sql={s.sql} />
              {s.note !== undefined && draw(s.note)}
            </div>
          ))}
        </div>
      )}
    </section>
  )
}

function Said<N>({ v, why, draw, alone }: { v: Verdict; alone?: boolean; why?: N; draw: (n: N) => ReactNode }) {
  if (v.ok) return <p className="sv-ok" role="status"><b>Correct.</b> {v.cases > 1 ? `It gives the right rows on all ${v.cases} sets of tables, the hard ones too.` : 'It gives the right rows.'}</p>
  const d = v.diff!
  if (alone && v.at && v.passed > 0 && d.kind !== 'error') return <p className="sv-no" role="status"><b>Not yet.</b> It is right on the tables above, and wrong on others that you do not see.</p>
  const wrong = [...(d.missing ?? []).map((r) => ({ r, m: 'missing' as const })), ...(d.extra ?? []).map((r) => ({ r, m: 'extra' as const }))]
  return (
    <div className="sv-no" role="status">
      {d.kind === 'error' ? null : <p><b>Not yet.</b> {d.say}</p>}
      {v.at && <p>{v.passed > 0 ? 'It is right on the tables above. ' : ''}It goes wrong on other tables: {v.at}.</p>}
      {why !== undefined && draw(why)}
      {d.error && <ErrorBox error={d.error} />}
      {wrong.length > 0 && <RowTable data={{ cols: d.expected!.cols, rows: wrong.slice(0, 8).map((x) => x.r) }} marks={wrong.slice(0, 8).map((x) => x.m)} label="Rows that differ" />}
      {d.kind === 'order' && d.expected && <RowTable data={{ ...d.expected, rows: d.expected.rows.slice(0, 8) }} label="The order asked for" />}
    </div>
  )
}
