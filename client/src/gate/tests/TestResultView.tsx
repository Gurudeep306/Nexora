import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/sc/button'
import { ErrorRow } from '@/components/page/ErrorRow'
import { GATE_ROUTES, type GateTest } from '../api'
import { GateFrame } from '../ink/GateFrame'
import { MockReport } from '../report/MockReport'
import type { ReportItem } from '../report/reportData'
import type { GateQuestion } from '../types'
import { createTest, savedResponses } from './testsData'

/** The report of a mock you built: the same report as a whole paper's (gate/report/MockReport). */
export function TestResultView({ test, questions, subjectName, topicName }: { test: GateTest; questions: GateQuestion[]; subjectName: (s: string) => string; topicName: (subject: string, topic: string) => string }) {
  const navigate = useNavigate()
  const r = test.result!
  const responses = useMemo(() => savedResponses(test.id), [test.id])
  const byId = useMemo(() => new Map(questions.map((q) => [q.id, q])), [questions])
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState('')

  const items = useMemo(
    () =>
      r.items.flatMap((it): ReportItem[] => {
        const q = byId.get(it.questionId)
        if (!q) return []
        const outcome = it.outcome === 'revealed' ? 'skipped' : it.outcome
        const picked = responses[q.id]
        return [
          {
            id: q.id,
            n: 0,
            subject: q.subject,
            topic: q.topic,
            type: q.type,
            outcome,
            marks: it.marks,
            max: q.marks ?? 1,
            timeMs: it.timeMs,
            picked,
            // Answers live on the device they were given on; elsewhere the row leaves this column out.
            answer: outcome === 'skipped' || picked !== undefined ? q.answer : undefined,
          },
        ]
      }).map((it, i) => ({ ...it, n: i + 1 })),
    [r.items, byId, responses],
  )

  const again = async () => {
    setBusy(true)
    setFailed('')
    try {
      const t = await createTest({ ...test.config, title: test.title })
      navigate(GATE_ROUTES.test(t.id))
    } catch (e) {
      setFailed(e instanceof Error ? e.message : "The mock couldn't be built.")
      setBusy(false)
    }
  }

  const beat = r.percentile == null ? null : Math.round(r.percentile * (r.percentile <= 1 ? 100 : 1))
  const when = new Date(test.submittedAt ?? test.createdAt).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })
  return (
    <GateFrame
      title={test.title}
      fact={`Submitted ${when} · ${items.length} questions · ${test.config.durationMin} min`}
      primary={
        <Button variant="secondary" loading={busy} onClick={() => void again()}>
          New mock like this
        </Button>
      }
    >
      {failed && <ErrorRow message={failed} onRetry={() => void again()} />}
      <MockReport
        items={items}
        score={r.score}
        maxScore={r.maxScore}
        durationMin={test.config.durationMin}
        subjectName={subjectName}
        topicName={topicName}
        facts={beat == null ? [] : [{ label: 'Others beaten', value: `${beat}%`, note: 'on these same questions' }]}
        questionOf={(id) => byId.get(id)}
      />
    </GateFrame>
  )
}
