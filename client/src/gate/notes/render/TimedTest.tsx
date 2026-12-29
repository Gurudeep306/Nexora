/*
  A short test of our own questions inside a lesson (:::mock). A clock at GATE's
  pace, no verdict until it ends, GATE's marking, and then the lessons to open
  again for the questions that were not right. The run is kept for this tab, so a
  reload does not lose it. Without the clock the questions work as usual.
*/
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { NOTES_ROUTES } from '../api'
import { markChecked } from '../progress'
import type { DirectiveNode } from '../types'
import { useNotesContext } from './NotesContent'
import { TestContext, type TestState } from './testContext'
import { clock, hasPick, marksText, score, type Graded, type Outcome, type Pick } from './testRules'
import './timed-test.css'

interface Run {
  phase: 'closed' | 'open' | 'running' | 'done'
  startedAt: number
  endedAt: number
  answers: Record<string, Pick>
}
const FRESH: Run = { phase: 'closed', startedAt: 0, endedAt: 0, answers: {} }

function load(key: string): Run {
  try {
    const v = JSON.parse(sessionStorage.getItem(key) || 'null')
    return v && typeof v === 'object' && v.answers ? (v as Run) : FRESH
  } catch {
    return FRESH
  }
}

const WORD: Record<Outcome, string> = { right: 'right', wrong: 'wrong', skipped: 'not answered' }

export function TimedTest({ node, domId, children }: { node: DirectiveNode; domId: string; children: ReactNode }) {
  const ctx = useNotesContext()
  const minutes = Number(node.attrs.minutes)
  const questions = useMemo(
    () =>
      node.c.flatMap((c): Graded[] => {
        if (c.t !== 'block') return []
        const id = c.attrs.id!
        const [q, p] = [c.name === 'practice' && ctx?.practice[id], c.name === 'solve' && ctx?.solves?.[id]]
        return q ? [q] : p ? [{ id, type: 'SQL', revise: p.revise }] : []
      }),
    [node, ctx],
  )
  // A set of problems to write SQL for, as companies give it: what counts is how many are solved.
  const written = questions.every((q) => q.type === 'SQL')
  const key = `nexora:test:${ctx?.subject.id}/${ctx?.lessonId}/${node.id}`
  const [run, setRun] = useState<Run>(() => load(key))
  const [now, setNow] = useState(() => Date.now())
  const box = useRef<HTMLDivElement>(null)
  const head = useRef<HTMLParagraphElement>(null)
  const endsAt = run.startedAt + minutes * 60_000

  useEffect(() => {
    try {
      sessionStorage.setItem(key, JSON.stringify(run))
    } catch {
      /* storage is blocked: the run lives until the page closes */
    }
  }, [key, run])

  const finish = useCallback(
    (at: number) => {
      setRun((r) => (r.phase === 'running' ? { ...r, phase: 'done', endedAt: at } : r))
      if (ctx && !ctx.idPrefix) for (const q of questions) if (hasPick(run.answers[q.id])) markChecked(ctx.subject.id, ctx.lessonId, q.id)
      requestAnimationFrame(() => head.current?.focus())
    },
    [ctx, questions, run.answers],
  )

  useEffect(() => {
    if (run.phase !== 'running') return
    const tick = () => {
      const t = Date.now()
      setNow(t)
      if (t >= endsAt) finish(endsAt)
    }
    const id = window.setInterval(tick, 500)
    return () => window.clearInterval(id)
  }, [run.phase, endsAt, finish])

  const result = useMemo(() => score(questions, run.answers), [questions, run.answers])
  const state = useMemo<TestState>(
    () => ({
      phase: run.phase === 'closed' ? 'open' : run.phase,
      answers: run.answers,
      outcomes: Object.fromEntries(questions.map((q, i) => [q.id, result.outcomes[i]])),
      record: (id, pick) => setRun((r) => (r.phase === 'running' ? { ...r, answers: { ...r.answers, [id]: pick } } : r)),
    }),
    [run.phase, run.answers, questions, result],
  )

  const start = () => {
    const t = Date.now()
    setNow(t)
    setRun({ phase: 'running', startedAt: t, endedAt: 0, answers: {} })
  }
  const show = (i: number) => {
    const row = box.current?.querySelectorAll<HTMLElement>('.nb-qrow')[i]
    const button = row?.querySelector<HTMLButtonElement>('.nb-qrow-btn')
    if (!row || !button) return
    if (button.getAttribute('aria-expanded') === 'false') button.click()
    button.focus({ preventScroll: true })
    row.scrollIntoView({ block: 'start' })
  }

  const answered = questions.length - result.skipped
  const left = endsAt - now
  const used = Math.max(1, Math.round((run.endedAt - run.startedAt) / 60_000))

  return (
    <div id={domId} ref={box} data-block="mock" data-block-id={node.id} data-depth={node.depth} className="nb nb-bare tt" data-phase={run.phase}>
      <div className="tt-head">
        <p className="tt-title" ref={head} tabIndex={-1}>
          <b>{node.attrs.title}</b>
          <span>
            {run.phase === 'done'
              ? written ? `${result.right} of ${questions.length} solved` : `${marksText(result.thirds)} of ${result.full} marks`
              : written ? `${questions.length} problems · ${minutes} minutes` : `${questions.length} questions · ${result.full} marks · ${minutes} minutes`}
          </span>
        </p>
        {run.phase === 'running' && (
          <span className="tt-clock" role="timer" aria-label={`Time left ${clock(left)}`} data-late={left < 180_000 || undefined}>
            {clock(left)}
          </span>
        )}
        <span className="tt-actions">
          {run.phase === 'running' ? (
            <button type="button" className="tt-btn tt-main" onClick={() => finish(Date.now())}>
              Finish
            </button>
          ) : (
            <button type="button" className={run.phase === 'done' ? 'tt-btn' : 'tt-btn tt-main'} onClick={start}>
              {run.phase === 'done' ? 'Take it again' : 'Start the clock'}
            </button>
          )}
          {run.phase === 'closed' && (
            <button type="button" className="tt-btn" onClick={() => setRun({ ...FRESH, phase: 'open' })}>
              Open without a clock
            </button>
          )}
        </span>
        {(run.phase === 'running' || run.phase === 'done') && (
          <ol className="tt-numbers" aria-label="Questions">
            {questions.map((q, i) => {
              const s = run.phase === 'done' ? result.outcomes[i] : hasPick(run.answers[q.id]) ? 'answered' : 'empty'
              return (
                <li key={q.id}>
                  <button type="button" data-state={s} aria-label={`${i + 1}, ${s === 'answered' ? 'answered' : s === 'empty' ? 'not answered yet' : WORD[s]}`} onClick={() => show(i)}>
                    {i + 1}
                  </button>
                </li>
              )
            })}
          </ol>
        )}
      </div>

      {run.phase === 'running' && (
        <p className="tt-note">
          {written
            ? `${result.right} of ${questions.length} solved. Run and check as often as you like. Hints and solutions open when you finish.`
            : `${answered} of ${questions.length} answered. Your answers are saved as you choose them, and marked when you finish.`}
        </p>
      )}
      {run.phase === 'done' && (
        <div className="tt-result">
          <p>
            {result.right} {written ? 'solved' : 'right'}, {result.wrong} {written ? 'tried' : 'wrong'}, {result.skipped} not {written ? 'tried' : 'answered'}, in {used} {used === 1 ? 'minute' : 'minutes'}.
            {!written && ' A wrong MCQ costs a third of its marks, as in GATE.'}
          </p>
          {result.revise.length > 0 ? (
            <>
              <p className="tt-again">Open these lessons again:</p>
              <ul>
                {result.revise.map((r) => (
                  <li key={r.id}>
                    <Link to={NOTES_ROUTES.lesson(ctx!.subject.id, r.id)}>{r.title}</Link>
                    <span>
                      {r.questions.length === 1 ? 'question' : 'questions'} {r.questions.join(', ')}
                    </span>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p className="tt-again">{written ? 'Every problem is solved.' : 'Every answer is right.'} Nothing to revise from this test.</p>
          )}
        </div>
      )}

      {run.phase !== 'closed' && (
        // A new phase remounts the questions: a finished one opens with its verdict.
        <TestContext.Provider value={state} key={`${run.phase}-${run.startedAt}`}>
          {children}
        </TestContext.Provider>
      )}
    </div>
  )
}
