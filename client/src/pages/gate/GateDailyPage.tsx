import { useState } from 'react'
import { api } from '@/lib/api'
import { useApi } from '@/hooks/useApi'
import { ErrorState, LoadingBlock } from '@/components/ui'
import { GateShell } from '@/gate/shell/GateShell'
import { gateApi, type CommunityStats } from '@/gate/api'
import { DailyFacts } from './ink/DailyFacts'
import { dailyRecord } from '@/gate/ink/daily'
import { QuestionView, type AttemptEvent } from '@/gate/QuestionView'
import { todayISO, useQuestionProgress } from '@/gate/progress'
import { fetchQuestions } from '@/gate/tests/testsData'
import type { GateList, GateQuestion } from '@/gate/types'

/*
 * One question a day, the same for everyone (server pick; a date-seeded pick
 * from the bank when the endpoint isn't there). Streak, a countdown to the
 * next one, and a spoiler-free line to share.
 */

const LOG_KEY = 'nexora:gate-daily:v1'
type Log = Record<string, { outcome: string; timeMs: number; questionId: string }>

function readLog(): Log {
  try {
    const v = JSON.parse(localStorage.getItem(LOG_KEY) ?? '{}')
    return v && typeof v === 'object' ? v : {}
  } catch {
    return {}
  }
}
function writeLog(l: Log) {
  try {
    localStorage.setItem(LOG_KEY, JSON.stringify(l))
  } catch {
    /* ignore */
  }
}

function hash(s: string) {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619)
  return h >>> 0
}

async function loadDaily(): Promise<{ date: string; q: GateQuestion; solvedToday?: boolean; stats?: CommunityStats }> {
  try {
    const d = await gateApi.daily()
    const [q] = await fetchQuestions([d.questionId])
    if (q) return { date: d.date, q, solvedToday: d.solvedToday, stats: d.stats }
  } catch {
    /* date-seeded pick below */
  }
  const date = todayISO()
  const base = { exam: 'CSE', type: 'MCQ,MSQ,NAT', answered: 'yes', minYear: 2005 }
  const head = await api.get<GateList>('/api/gate/questions', { query: { ...base, limit: 1 } })
  const offset = hash(`nexora-daily:${date}`) % Math.max(1, head.total)
  const r = await api.get<GateList>('/api/gate/questions', { query: { ...base, limit: 1, offset } })
  if (!r.questions[0]) throw new Error('No question for today.')
  return { date, q: r.questions[0] }
}

/** The question of the day (Nexora Ink, 04 §3.14; the old look was deleted in phase 13b). */
export default function GateDailyPage() {
  return <GateDailyInk />
}

/*
  The question of the day under Nexora Ink: the question, then the facts
  after answering (how members did, your record, this month), no flame,
  streak headline or big countdown (D26).
*/
function GateDailyInk() {
  const res = useApi(loadDaily, [], { cacheKey: `gate:daily:${todayISO()}` })
  const [log, setLog] = useState<Log>(readLog)
  const q = res.data?.q
  const date = res.data?.date ?? todayISO()
  const progress = useQuestionProgress(q?.id ?? '')
  const today = log[date]
  const solvedEarlier = !today && (res.data?.solvedToday || (progress.lastAt != null && todayISO(new Date(progress.lastAt)) === date && progress.outcome === 'correct'))
  const done = !!today || !!solvedEarlier
  const onAttempt = (e: AttemptEvent) => {
    if (log[date]) return
    const next = { ...log, [date]: { outcome: e.outcome, timeMs: e.timeMs, questionId: e.questionId } }
    setLog(next)
    writeLog(next)
  }
  const day = new Date(`${date}T00:00:00Z`).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' })
  return (
    <GateShell title={`Question of the day · ${day}`} subtitle="One past question a day, the same for everyone.">
      <div className="gdi">
        {res.error ? (
          <ErrorState message={res.error} onRetry={res.refetch} />
        ) : !q ? (
          <LoadingBlock rows={6} />
        ) : (
          <QuestionView key={q.id} q={q} mode="daily" keyboard reportToAssistant insights position="Question of the day" onAttempt={onAttempt} />
        )}
        {done && <DailyFacts date={date} today={today ?? (solvedEarlier ? { outcome: 'correct', timeMs: 0 } : undefined)} stats={res.data?.stats} log={log} run={dailyRecord(log)} />}
        <p className="gdi-next">A new question comes every day at midnight, India time.</p>
      </div>
    </GateShell>
  )
}
