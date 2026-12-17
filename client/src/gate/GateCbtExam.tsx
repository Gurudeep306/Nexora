import { useCallback, useEffect, useRef, useState } from 'react'
import { api } from '@/lib/api'
import { useInk } from '@/lib/ink'
import { useAuth } from '@/context/AuthContext'
import { gateApi, type PaperAttempt } from './api'
import { fromServerState, toServerState, type Saved } from './cbt/cbtCore'
import { agentTask } from '@/lib/agent'
import { useAgentPageContext } from '@/context/AgentContext'
import { Icon } from '@/components/icon/Icon'
import { GateAiReport, type ExamEvaluation, type AiDiagnostic } from './GateAiReport'
import { CbtConsole, type CbtResponse } from './cbt/CbtConsole'
import { paperLabel, type GateQuestion, type GatePaper } from './types'

/*
 * An official past paper as a timed mock, in the TCS iON console
 * (cbt/CbtConsole). The server sends the paper without answers; it grades
 * via /api/gate/evaluate (which also records the attempts — nothing is
 * recorded from here) and the AI report follows.
 *
 * Under Nexora Ink a signed-in member's attempt lives on the server (04
 * §3.5.9): it starts or resumes there with a fixed end, the console's state
 * (with every saved change) is mirrored as it goes, and the submit grades it
 * once from that state. The browser copy stays as a second safety net.
 */

/** Sends the newest state, one request at a time; a failed send is retried with the newest state. */
function useMirrorQueue(attemptId: string | null) {
  const pending = useRef<Saved | null>(null)
  const busy = useRef(false)
  const retry = useRef<number | undefined>(undefined)
  const flush = useCallback(async () => {
    if (!attemptId || busy.current || !pending.current) return
    const state = pending.current
    pending.current = null
    busy.current = true
    try {
      await gateApi.mirrorPaper(attemptId, toServerState(state))
    } catch {
      // Keep the newest state; try again shortly (offline, a slow network). The browser copy is safe meanwhile.
      pending.current ??= state
      window.clearTimeout(retry.current)
      retry.current = window.setTimeout(() => void flush(), 5000)
    } finally {
      busy.current = false
    }
    if (pending.current && retry.current === undefined) void flush()
  }, [attemptId])
  useEffect(() => () => window.clearTimeout(retry.current), [])
  return useCallback(
    (state: Saved) => {
      pending.current = state
      void flush()
    },
    [flush],
  )
}

export type { QuestionStatus } from './cbt/CbtConsole'

export interface CbtPaperData {
  paper: GatePaper
  sections: Array<{ id: string; title: string; count: number; marks: number }>
  totalQuestions: number
  totalMarks: number
  durationMinutes: number
  questions: GateQuestion[]
}

const storeKey = (paperId: string) => `nexora:gate-cbt:${paperId}`

export function GateCbtExam({ paperId, onExit }: { paperId: string; onExit: () => void }) {
  const [data, setData] = useState<CbtPaperData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [attempt, setAttempt] = useState(0)
  const [evalResult, setEvalResult] = useState<ExamEvaluation | null>(null)
  const [aiAnalysis, setAiAnalysis] = useState<AiDiagnostic | null>(null)
  const ink = useInk()
  const { user } = useAuth()
  const onServer = ink && !!user
  // The server attempt: undefined while starting, null when the server can't keep one (the browser copy runs alone).
  const [server, setServer] = useState<PaperAttempt | null | undefined>(onServer ? undefined : null)
  const mirror = useMirrorQueue(server?.id ?? null)

  useEffect(() => {
    if (!onServer) return
    let live = true
    gateApi
      .startPaper(paperId)
      .then((r) => live && setServer(r.attempt))
      .catch(() => live && setServer(null))
    return () => {
      live = false
    }
  }, [onServer, paperId, attempt])

  useEffect(() => {
    let unmounted = false
    api
      .get<CbtPaperData>(`/api/gate/paper/${paperId}`)
      .then((res) => {
        if (unmounted) return
        setData(res)
        setLoading(false)
      })
      .catch((err) => {
        if (unmounted) return
        setError(err.message || 'Failed to load paper.')
        setLoading(false)
      })
    return () => {
      unmounted = true
    }
  }, [paperId])

  useAgentPageContext(evalResult ? { examReview: true, title: `${data?.paper.exam ?? 'GATE'} ${data?.paper.year ?? ''} mock — results` } : null)

  const submit = async (responses: Record<string, CbtResponse>, timeSpent: Record<string, number>, full: Saved) => {
    let evalRes: ExamEvaluation
    if (server) {
      // Graded once on the server; a retried submit with the same key returns the first result.
      const key = `submit:${server.id}`
      const r = await gateApi.submitPaper(server.id, key, toServerState(full))
      if (!r.attempt.result) throw new Error('The attempt was saved, but its result is not ready. Try again.')
      evalRes = r.attempt.result as unknown as ExamEvaluation
    } else evalRes = await api.post<ExamEvaluation>('/api/gate/evaluate', { paperId, responses, timeSpent })
    setEvalResult(evalRes)
    try {
      const diagRes = await api.post<{ ok: true; analysis: AiDiagnostic }>('/api/gate/ai-analysis', { evalResult: evalRes })
      setAiAnalysis(diagRes.analysis)
      const a = diagRes.analysis
      agentTask<string>(
        'gate_narrative',
        {
          analysis: {
            score: `${evalRes.totalScore}/${evalRes.maxMarks}`,
            accuracy: evalRes.accuracy,
            negativeMarks: evalRes.negativeMarks,
            attempted: evalRes.attemptedCount,
            profile: a.speedAccuracyProfile,
            strengths: a.strengths,
            weaknesses: a.vulnerabilities,
            sections: evalRes.sectionStats,
          },
        },
        { timeoutMs: 45000 },
      )
        .then((narrative) => narrative && setAiAnalysis((prev) => (prev ? { ...prev, narrative } : prev)))
        .catch(() => undefined)
    } catch {
      /* the score report works without the diagnostic */
    }
  }

  const ga = data?.sections.find((s) => s.id === 'ga')?.id ?? 'ga'
  const core = data?.sections.find((s) => s.id !== 'ga')?.id ?? 'subject'
  const sectionOf = useCallback((q: GateQuestion) => (q.section === 'ga' ? ga : core), [ga, core])

  if (loading || server === undefined) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3">
        <div className="size-8 animate-spin rounded-full border-2 border-accent-brand border-t-transparent" />
        <p className="text-[14px] text-text-muted">Loading the paper…</p>
      </div>
    )
  }

  if (error || !data) {
    return (
      <div className="mx-auto max-w-md p-8 text-center">
        <Icon name="warning" className="mx-auto size-9 text-state-error" />
        <h3 className="mt-3 text-lg font-semibold text-text-primary">Couldn’t start the mock</h3>
        <p className="mt-1 text-sm text-text-muted">{error}</p>
        <button type="button" onClick={onExit} className="btn-secondary mt-4">
          Back to papers
        </button>
      </div>
    )
  }

  if (evalResult) {
    const questionsMap = new Map(data.questions.map((q) => [q.id, q]))
    return (
      <GateAiReport
        evalResult={evalResult}
        aiAnalysis={aiAnalysis}
        questionsMap={questionsMap}
        onRetake={() => {
          setEvalResult(null)
          setAiAnalysis(null)
          setAttempt((n) => n + 1)
        }}
        onBackToBank={onExit}
      />
    )
  }

  return (
    <CbtConsole
      key={attempt}
      kind="paper"
      title={paperLabel(data.paper)}
      questions={data.questions}
      sections={data.sections.map((s) => ({ ...s, title: s.id === 'ga' ? 'General Aptitude' : s.title }))}
      sectionOf={sectionOf}
      durationMinutes={data.durationMinutes || 180}
      totalMarks={data.totalMarks}
      storageKey={storeKey(paperId)}
      {...(server
        ? {
            // The server's clock fixes the end; the device's clock is corrected by the difference.
            deadline: server.endsAt + (Date.now() - server.now),
            resumeFrom: fromServerState(server.state, (server.endsAt - server.now) / 1000),
            onMirror: mirror,
          }
        : {})}
      onExit={onExit}
      exitLabel="Back to papers"
      onSubmit={submit}
    />
  )
}
