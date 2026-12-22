/*
  One of our own practice questions inside a lesson: answer, check, see
  why a common wrong answer is wrong, then the worked steps. Checking is
  local (these are not exam questions); a later step feeds the result into
  the review queue.
*/
import { useState } from 'react'
import { AnswerField, CheckButton, Masthead, OptionList, OptionRow, QuestionActions, QuestionCard, QuestionHint, QuestionText, SolutionBlock, SolutionSteps, TextAction, Verdict, type OptionState } from '@/components/question/Question'
import type { PracticeQuestion } from '../types'
import { Inlines, Nodes, useNotesContext } from './NotesContent'
import { markChecked } from '../progress'
import { useTest } from './testContext'
import { hasPick as isPick, isCorrect, type Pick } from './testRules'
// The question kit's Ink rules, shared with GATE's questions (scoped by data-check-q here).
import '@/gate/ink/gate-question-ink.css'

function matchWrong(q: PracticeQuestion, pick: Pick) {
  return q.common_wrong.find((w) => {
    if (q.type === 'NAT') return Number(pick) === Number(w.answer)
    const a = [w.answer].flat().map(String).sort().join()
    const p = [pick ?? ''].flat().map(String).sort().join()
    return a === p
  })
}

const fmtAnswer = (q: PracticeQuestion) =>
  Array.isArray(q.answer) ? (q.type === 'NAT' ? `${q.answer[0]} to ${q.answer[1]}` : q.answer.join(', ')) : String(q.answer)

export function PracticeEmbed({ q }: { q: PracticeQuestion }) {
  // In a timed test (TimedTest.tsx) the answer is kept as it is chosen and its verdict waits for the end.
  const test = useTest()
  const running = test?.phase === 'running'
  const kept = test?.answers[q.id]
  const [pick, setPick] = useState<Pick>(kept ?? (q.type === 'MSQ' ? [] : null))
  const [checked, setChecked] = useState(test?.phase === 'done' && isPick(kept))
  const [showSolution, setShowSolution] = useState(false)
  const correct = checked && isCorrect(q, pick)
  const wrong = checked && !correct ? matchWrong(q, pick) : undefined
  const hasPick = isPick(pick)
  const keys = [q.answer].flat().map(String)

  const take = (p: Pick) => {
    setPick(p)
    if (running) test.record(q.id, p)
  }
  const choose = (l: string) => {
    if (checked) return
    if (q.type !== 'MSQ') return take(l)
    const had = Array.isArray(pick) ? pick : []
    take(had.includes(l) ? had.filter((x) => x !== l) : [...had, l])
  }
  const ctx = useNotesContext()
  const check = () => {
    if (!hasPick || running) return
    setChecked(true)
    // An answer (right or wrong) counts towards finishing this lesson (docs/courses/PLAN.md §4).
    if (ctx && !ctx.idPrefix && ctx.lessonId && ctx.practice[q.id]) markChecked(ctx.subject.id, ctx.lessonId, q.id)
    // The reasoning opens by itself on a wrong answer.
    if (!isCorrect(q, pick)) setShowSolution(true)
  }

  return (
    <QuestionCard as="div" className="np" data-check-q="" masthead={<Masthead parts={[<strong key="p">Practice</strong>, q.type, `${q.marks ?? 1} mark${(q.marks ?? 1) === 1 ? '' : 's'}`, test ? 'Mixed test' : 'Check yourself']} />}>
      <QuestionText className="np-text">
        <Nodes nodes={q.text} />
      </QuestionText>

      {q.options && (
        <div className="grid gap-2">
          {q.type === 'MSQ' && !checked && <QuestionHint>Select every option that is true.</QuestionHint>}
          <OptionList multi={q.type === 'MSQ'}>
            {q.options.map((o) => {
              const on = Array.isArray(pick) ? pick.includes(o.l) : pick === o.l
              const key = keys.includes(o.l)
              const state: OptionState = !checked ? 'idle' : key && on ? 'right' : key ? (q.type === 'MSQ' ? 'missed' : 'right') : on ? 'wrong' : 'dim'
              return (
                <OptionRow key={o.l} letter={o.l} multi={q.type === 'MSQ'} selected={on} state={state} disabled={checked} onClick={() => choose(o.l)}>
                  <Nodes nodes={o.c} />
                </OptionRow>
              )
            })}
          </OptionList>
        </div>
      )}

      {q.type === 'NAT' && (
        <form
          onSubmit={(e) => {
            e.preventDefault()
            check()
          }}
        >
          <AnswerField
            type="text"
            inputMode="decimal"
            value={typeof pick === 'string' ? pick : ''}
            disabled={checked}
            onChange={(e) => take(e.target.value.replace(/[^0-9.eE+-]/g, ''))}
            placeholder="0.00"
            state={checked ? (correct ? 'right' : 'wrong') : 'idle'}
          />
        </form>
      )}

      {checked && (
        <Verdict
          tone={correct ? 'right' : 'wrong'}
          detail={
            wrong ? (
              <div className="np-why">
                <Nodes nodes={wrong.why} />
              </div>
            ) : undefined
          }
        >
          {correct ? 'Correct.' : <>Not quite. The answer is {fmtAnswer(q)}.</>}
        </Verdict>
      )}

      {running && (
        <QuestionActions>
          <QuestionHint>{hasPick ? 'Saved. It is marked when you finish the test.' : 'Not answered yet.'}</QuestionHint>
          {hasPick && <TextAction onClick={() => take(q.type === 'MSQ' ? [] : null)}>Clear</TextAction>}
        </QuestionActions>
      )}
      {!running && (
      <QuestionActions>
        {!checked ? (
          <CheckButton disabled={!hasPick} onClick={check}>
            Check
          </CheckButton>
        ) : (
          <TextAction
            onClick={() => {
              setChecked(false)
              setShowSolution(false)
              setPick(q.type === 'MSQ' ? [] : null)
            }}
          >
            Try again
          </TextAction>
        )}
        {!checked && (
          <TextAction aria-expanded={showSolution} onClick={() => setShowSolution((s) => !s)}>
            {showSolution ? 'Hide solution' : 'Show solution'}
          </TextAction>
        )}
      </QuestionActions>
      )}

      {!running && (showSolution || checked) && (
        <SolutionBlock open={showSolution} onToggle={setShowSolution}>
          <p className="m-0">
            <span className="qc-kicker mr-2">Idea</span>
            {q.idea ? <Inlines nodes={q.idea} /> : q.concept}
          </p>
          <div className="mt-4">
            <SolutionSteps
              steps={q.solution.map((step, i) => (
                <Nodes key={i} nodes={step} />
              ))}
            />
          </div>
        </SolutionBlock>
      )}
    </QuestionCard>
  )
}
