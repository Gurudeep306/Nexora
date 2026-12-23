/*
  The report of a whole paper (a past paper or one of our mocks). A signed-in
  member's attempt is kept on the server, so its report has an address of its
  own, /gate/tests/<attempt id>, and can be opened again from Tests.
*/
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { AiMarkdown } from '@/components/ai/AiMarkdown'
import { ErrorRow } from '@/components/page/ErrorRow'
import { PageLoading } from '@/components/page/Loading'
import { Button } from '@/components/sc/button'
import { useCrumbs } from '@/components/shell/crumbsStore'
import { useAgentPageContext } from '@/context/AgentContext'
import { useApi } from '@/hooks/useApi'
import { agentTask } from '@/lib/agent'
import { api } from '@/lib/api'
import { GATE_ROUTES, gateApi, type PaperAttemptResult } from '../api'
import { GateFrame } from '../ink/GateFrame'
import { splitName } from '../ink/builderRules'
import type { GateMeta } from '../types'
import { MockReport } from './MockReport'
import { subjectRows, type ReportItem } from './reportData'

const PAPER_MINUTES = 180

/** What /api/gate/evaluate and a submitted attempt share. */
export type PaperResult = Omit<PaperAttemptResult, 'timeTakenMs' | 'late' | 'changes'> & Partial<Pick<PaperAttemptResult, 'timeTakenMs' | 'late' | 'changes'>>

const itemsOf = (r: PaperResult): ReportItem[] =>
  r.evaluationDetails.map((d, i) => ({
    id: d.id,
    n: i + 1,
    subject: d.subject,
    topic: d.topic,
    type: d.type,
    outcome: d.isCorrect ? 'correct' : d.isAttempted ? 'wrong' : 'skipped',
    marks: d.marksAwarded,
    max: d.marks,
    timeMs: d.timeSpentSeconds * 1000,
    picked: d.userAnswer,
    answer: d.officialAnswer,
  }))

/** Names of subjects and topics, as every GATE page writes them. */
export function useGateNames() {
  const meta = useApi<GateMeta>(() => api.get<GateMeta>('/api/gate/meta'), [], { cacheKey: 'gate:meta' })
  const of = useCallback((s: string) => meta.data?.subjects?.CSE?.[s] ?? meta.data?.subjects?.DA?.[s], [meta.data])
  return {
    meta: meta.data ?? null,
    subjectName: useCallback((s: string) => of(s)?.name ?? s.toUpperCase(), [of]),
    topicName: useCallback((s: string, t: string) => splitName(of(s)?.topics[t] ?? t).name, [of]),
  }
}

export function PaperReport({ result: r, submittedAt, fresh }: { result: PaperResult; submittedAt?: number; fresh?: boolean }) {
  const { subjectName, topicName } = useGateNames()
  const items = useMemo(() => itemsOf(r), [r])
  const [said, setSaid] = useState('')

  useAgentPageContext({ examReview: true, title: `${r.paperTitle}: report` })

  // A short written debrief, once, right after the exam; the report never waits for it.
  useEffect(() => {
    if (!fresh || !r.attemptedCount) return
    let live = true
    const rows = subjectRows(items).map((s) => ({ subject: subjectName(s.subject), score: s.score, max: s.max }))
    agentTask<string>(
      'gate_narrative',
      {
        analysis: {
          score: `${r.totalScore}/${r.maxMarks}`,
          accuracy: r.accuracy,
          negativeMarks: r.negativeMarks,
          attempted: r.attemptedCount,
          strengths: rows.filter((s) => s.score >= s.max * 0.6),
          weaknesses: rows.filter((s) => s.score < s.max * 0.3),
          sections: r.sectionStats,
        },
      },
      { timeoutMs: 45_000 },
    )
      .then((text) => live && text && setSaid(text))
      .catch(() => undefined)
    return () => {
      live = false
    }
    // Once per report.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fresh, r])

  const turned = r.changes ? r.changes.wrongToRight.length + r.changes.rightToWrong.length : 0
  const ga = r.sectionStats.ga
  const facts = [
    ...(ga.max > 0 ? [{ label: 'Aptitude', value: String(ga.score).replace('-', '−'), note: `of ${ga.max} marks` }] : []),
    ...(r.rank ? [{ label: 'Rank among members', value: String(r.rank.position), note: `of ${r.rank.of}` }] : []),
    ...(turned > 0 ? [{ label: 'Changed answers', value: `${r.changes!.wrongToRight.length} to right`, note: `${r.changes!.rightToWrong.length} to wrong` }] : []),
  ]
  const when = submittedAt ? new Date(submittedAt).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }) : ''

  return (
    <GateFrame
      title={r.paperTitle}
      fact={`${when ? `Submitted ${when} · ` : ''}${items.length} questions · 3 hours${r.late ? ' · Handed in when the time ran out' : ''}`}
      primary={
        <Button variant="secondary" render={<Link to={`${GATE_ROUTES.cbt}/${encodeURIComponent(r.paperId)}`} />}>
          Sit it again
        </Button>
      }
    >
      <MockReport items={items} score={r.totalScore} maxScore={r.maxMarks} durationMin={PAPER_MINUTES} takenMs={r.timeTakenMs} subjectName={subjectName} topicName={topicName} facts={facts}>
        {said && (
          <div className="pm-card">
            <AiMarkdown text={said} />
          </div>
        )}
      </MockReport>
    </GateFrame>
  )
}

/** /gate/tests/pa_… : a submitted attempt, opened again. */
export function PaperReportPage({ attemptId }: { attemptId: string }) {
  const fresh = (useLocation().state as { fresh?: boolean } | null)?.fresh === true
  const got = useApi(() => gateApi.paperAttempt(attemptId), [attemptId], { cacheKey: `gate:attempt:${attemptId}` })
  const a = got.data?.attempt
  useCrumbs(a?.result ? [{ label: 'Tests', to: GATE_ROUTES.tests }, { label: a.result.paperTitle }] : null)
  if (a?.result) return <PaperReport key={a.id} result={a.result} submittedAt={a.submittedAt} fresh={fresh} />
  return (
    <GateFrame title="Mock report">
      {a ? (
        <ErrorRow message="This paper is still open. Finish it to see its report." />
      ) : got.error ? (
        <ErrorRow message="The report couldn't load." onRetry={got.refetch} />
      ) : (
        <PageLoading label="Loading your report" />
      )}
    </GateFrame>
  )
}
