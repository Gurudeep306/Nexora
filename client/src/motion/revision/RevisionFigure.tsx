/*
  Nexora Motion, revision: the figures of the last lesson. Both tables can be
  read column by column, or answered from memory one cell at a time; the class
  path can be watched, or walked by the reader.
*/
import { useMemo, useState } from 'react'
import { Figure } from '../Figure.tsx'
import { asLesson, pathFrames, tableFrames, type PathFrame, type TableFrame } from './frames.ts'
import { CASES, GATES, NONE, TABLES, type CaseId, type TableName } from './rules.ts'
import { Path, TableGrid, useChange, type Mark } from './RevisionStage.tsx'
import type { RevisionSpec } from './spec.ts'
import '../automata/automata.css'
import './revision.css'

type Of<K extends RevisionSpec['show']> = Extract<RevisionSpec, { show: K }>

export function RevisionFigure({ spec }: { spec: RevisionSpec }) {
  return spec.show === 'table' ? <Table spec={spec} /> : <ClassPath spec={spec} />
}

function Mode({ label, on, off, value, onChange }: { label: string; on: string; off: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <span className="am-seg" role="group" aria-label={label}>
      {[false, true].map((v) => (
        <button key={String(v)} type="button" aria-pressed={v === value} onClick={() => onChange(v)}>
          {v ? on : off}
        </button>
      ))}
    </span>
  )
}

/* ------------------------------------------------------------------ tables */

/** A capital to start a sentence, but never on a language such as aⁿbⁿ. */
const upper = (s: string) => (/^[a-z]+(?=[\s,.’-]|$)/.test(s) && !/^[a-z]\s*[=+−*]/.test(s) ? s[0].toUpperCase() + s.slice(1) : s)

function Table({ spec }: { spec: Of<'table'> }) {
  const [memory, setMemory] = useState(false)
  return (
    <div className="am nm rv">
      <div className="am-bar">
        <Mode label="How to use the table" off="Read it" on="From memory" value={memory} onChange={setMemory} />
      </div>
      {memory ? <Recall table={spec.table} /> : <ReadTable spec={spec} />}
    </div>
  )
}

/** A reason as a sentence. */
const sentence = (s: string) => (/[.?]$/.test(s) ? upper(s) : `${upper(s)}.`)

/** Why one cell says what it says. */
function Reason({ table, cell }: { table: TableName; cell: string | null }) {
  const t = TABLES[table]
  if (!cell) return <p className="rv-reason">Press any cell to see its reason.</p>
  const [col, row] = cell.split('.')
  const [ok, why] = t.cell(col, row)
  return (
    <p className="rv-reason" aria-live="polite">
      <b>
        {upper(t.columns.find((c) => c.id === col)!.name)}, {t.rows.find((r) => r.id === row)!.name}: {ok ? t.yes : t.no}.
      </b>{' '}
      {sentence(why)}
    </p>
  )
}

function ReadTable({ spec }: { spec: Of<'table'> }) {
  const frames = useMemo(() => tableFrames(spec.table), [spec.table])
  const lesson = useMemo(() => asLesson(spec.title, frames), [spec.title, frames])
  const [picked, setPicked] = useState<string | null>(null)
  return (
    <Figure
      lesson={lesson}
      caption={spec.hint ?? ''}
      width="wide"
      start={frames.length - 1}
      draw={(s) => (
        <TableStage table={spec.table} frames={frames} index={s.step} speed={s.speed} still={s.paused} label={s.label} onSettled={s.onSettled} picked={picked} onPick={(c) => setPicked(c === picked ? null : c)} />
      )}
    />
  )
}

function TableStage({ table, frames, index, speed, still, label, onSettled, picked, onPick }: { table: TableName; frames: TableFrame[]; index: number; speed: number; still: boolean; label: string; onSettled: () => void; picked: string | null; onPick: (c: string) => void }) {
  const moving = useChange(index, frames, speed, still, onSettled)
  const shown = frames[Math.min(index, frames.length - 1)].shown
  const visible = picked && TABLES[table].columns.findIndex((c) => c.id === picked.split('.')[0]) < shown ? picked : null
  return (
    <div className="rv-stage" role="group" aria-label={label}>
      <TableGrid table={table} shown={shown} moving={moving} picked={visible} onPick={(c) => TABLES[table].columns.findIndex((x) => x.id === c.split('.')[0]) < shown && onPick(c)} />
      <Reason table={table} cell={visible} />
    </div>
  )
}

function shuffled(l: string[]): string[] {
  const out = [...l]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

/** One hidden cell at a time: say yes or no, see the reason, go on. */
function Recall({ table }: { table: TableName }) {
  const t = TABLES[table]
  const deal = () => shuffled(t.columns.flatMap((c) => t.rows.map((r) => `${c.id}.${r.id}`)))
  const [order, setOrder] = useState(deal)
  const [marks, setMarks] = useState<Record<string, Mark>>({})
  const [cell, setCell] = useState<string | null>(order[0])
  const done = Object.keys(marks).length
  const right = Object.values(marks).filter((m) => m === 'right').length
  const next = order.find((c) => !marks[c] && c !== cell) ?? null
  const name = (c: string) => {
    const [col, row] = c.split('.')
    return `${upper(t.columns.find((x) => x.id === col)!.name)}, ${t.rows.find((x) => x.id === row)!.name}`
  }
  const say = (yes: boolean) => {
    if (!cell || marks[cell]) return
    const [col, row] = cell.split('.')
    setMarks({ ...marks, [cell]: yes === t.cell(col, row)[0] ? 'right' : 'wrong' })
  }
  return (
    <div className="rv-recall">
      <TableGrid table={table} shown={0} marks={marks} picked={cell} onPick={setCell} />
      <div className="am-result rv-answer" aria-live="polite" data-ok={cell && marks[cell] ? String(marks[cell] === 'right') : undefined}>
        {cell && !marks[cell] && (
          <span>
            <b>{name(cell)}:</b> {t.yes}?
          </span>
        )}
        {cell && marks[cell] && (
          <span>
            <b>{marks[cell] === 'right' ? 'Correct.' : 'No.'}</b> {name(cell)}: {t.cell(...(cell.split('.') as [string, string]))[0] ? t.yes : t.no}. {sentence(t.cell(...(cell.split('.') as [string, string]))[1])}
          </span>
        )}
        <span className="am-actions">
          {cell && !marks[cell] ? (
            <>
              <button type="button" className="am-btn" onClick={() => say(true)}>
                Yes
              </button>
              <button type="button" className="am-btn" onClick={() => say(false)}>
                No
              </button>
            </>
          ) : next ? (
            <button type="button" className="am-btn" onClick={() => setCell(next)}>
              Next cell
            </button>
          ) : null}
        </span>
      </div>
      <p className="rv-score">
        <span>
          {right} right of {done} answered, {order.length - done} left
        </span>
        {done > 0 && (
          <button
            type="button"
            className="am-try"
            onClick={() => {
              const o = deal()
              setOrder(o)
              setMarks({})
              setCell(o[0])
            }}
          >
            Start again
          </button>
        )}
      </p>
    </div>
  )
}

/* -------------------------------------------------------------------- path */

function ClassPath({ spec }: { spec: Of<'path'> }) {
  const [mine, setMine] = useState(false)
  const [id, setId] = useState<CaseId>(spec.cases[0])
  return (
    <div className="am nm rv">
      <div className="am-bar">
        <Mode label="Who answers the questions" off="Watch" on="I answer" value={mine} onChange={setMine} />
      </div>
      <div className="am-run rv-cases" role="group" aria-label="Choose a language">
        {spec.cases.map((c) => (
          <button key={c} type="button" className="am-try" aria-pressed={c === id} onClick={() => setId(c)}>
            {CASES[c].name}
          </button>
        ))}
      </div>
      <p className="am-language" aria-live="polite">
        <b>{CASES[id].name}</b>: {CASES[id].says}
      </p>
      {mine ? <Walk key={id} id={id} /> : <Watch spec={spec} id={id} />}
    </div>
  )
}

function Watch({ spec, id }: { spec: Of<'path'>; id: CaseId }) {
  const frames = useMemo(() => pathFrames(id), [id])
  const lesson = useMemo(() => asLesson(spec.title, frames), [spec.title, frames])
  return (
    <Figure
      lesson={lesson}
      caption={spec.hint ?? ''}
      width="wide"
      start={frames.length - 1}
      draw={(s) => <PathStage id={id} frames={frames} index={s.step} speed={s.speed} still={s.paused} label={s.label} onSettled={s.onSettled} />}
    />
  )
}

function PathStage({ id, frames, index, speed, still, label, onSettled }: { id: CaseId; frames: PathFrame[]; index: number; speed: number; still: boolean; label: string; onSettled: () => void }) {
  const step = Math.min(index, frames.length - 1)
  const moving = useChange(step, frames, speed, still, onSettled)
  return (
    <div className="rv-stage" role="group" aria-label={label}>
      <Path at={CASES[id].at} passed={frames[step].passed} moving={moving} />
    </div>
  )
}

/** The reader answers each question; a wrong answer gets the reason and the walk goes on. */
function Walk({ id }: { id: CaseId }) {
  const c = CASES[id]
  const [passed, setPassed] = useState(0)
  const [slips, setSlips] = useState(0)
  const [last, setLast] = useState<{ ok: boolean } | null>(null)
  const over = passed === c.why.length
  const say = (yes: boolean) => {
    const ok = yes === (passed === c.at)
    if (!ok) setSlips(slips + 1)
    setLast({ ok })
    setPassed(passed + 1)
  }
  const cls = c.at < GATES.length ? GATES[c.at].cls : NONE
  return (
    <div className="rv-recall">
      <Path at={c.at} passed={passed} asking={!over} />
      <div className="am-result rv-answer" aria-live="polite" data-ok={last ? String(last.ok) : undefined}>
        {last && (
          <span>
            <b>{last.ok ? 'Right.' : 'Not so.'}</b> {c.why[passed - 1].replace(/^(Yes|No)\. /, '')}
          </span>
        )}
        {over ? (
          <span>
            The class is <strong>{cls}</strong>. {slips === 0 ? 'No slip on the way.' : slips === 1 ? 'One slip on the way.' : `${slips} slips on the way.`}
          </span>
        ) : (
          <span>{GATES[passed].ask}</span>
        )}
        <span className="am-actions">
          {over ? (
            <button
              type="button"
              className="am-btn"
              onClick={() => {
                setPassed(0)
                setSlips(0)
                setLast(null)
              }}
            >
              Walk again
            </button>
          ) : (
            <>
              <button type="button" className="am-btn" onClick={() => say(true)}>
                Yes
              </button>
              <button type="button" className="am-btn" onClick={() => say(false)}>
                No
              </button>
            </>
          )}
        </span>
      </div>
    </div>
  )
}
