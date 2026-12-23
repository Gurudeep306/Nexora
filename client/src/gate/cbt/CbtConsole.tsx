import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Bookmark, Calculator, Check, ChevronLeft, ChevronRight, CircleHelp, Clock, Delete, FileText, LayoutGrid, LogOut, type LucideIcon, Maximize, Minimize, User, X } from '@/components/icon/lucide'
import { Button } from '@/components/sc/button'
import { cn } from '@/lib/utils'
import { ErrorRow } from '@/components/page/ErrorRow'
import { PageLoading } from '@/components/page/Loading'
import { Markdown } from '@/learn/md'
import { setTeacher } from '@/voice/teacher/store'
import { useAgentPageContext } from '@/context/AgentContext'
import { useVoiceActions } from '@/voice/actions/useVoiceAction'
import { spokenNumber } from '@/voice/actions/number'
import { VoiceButton } from '@/voice/VoiceButton'
import type { VoiceAction } from '@/voice/actions/types'
import { useAuth } from '@/context/AuthContext'
import { ConfirmDialog, Modal } from '@/components/ui'
import { Icon } from '@/components/icon/Icon'
import { GateCalculator } from '../GateCalculator'
import { ReconstructedDiagram } from '../ReconstructedDiagram'
import { TYPE_LABEL, type GateQuestion } from '../types'

/*
 * The TCS iON-style CBT console shared by the official mock (/gate/cbt/:paper)
 * and custom tests (/gate/tests/:id): instructions first, then a question pane
 * with a section bar, a palette with the five official statuses, Save & Next /
 * Mark for Review & Next / Clear Response, an on-screen calculator and a
 * countdown that submits at zero.
 *
 * As in the real exam a response counts only once it is saved; moving away
 * without saving discards the change. Grading is the caller's job (onSubmit).
 */

import { readLook, writeLook, type CbtLook } from './classic'
import './cbt-ink.css'
import { STATUS_LABEL, SUBMIT_COLUMNS, cbtOptions, countStatuses, clearCbtSaved, formatHms, hasValue, loadSaved, logChange, type CbtResponse, type CbtSection, type LogEntry, type QuestionStatus, type Saved } from './cbtCore'

export type { CbtResponse, CbtSection, QuestionStatus, Saved as CbtSaved } from './cbtCore'

/* ── Palette status chip (shape + colour, like TCS iON) ─────────────────── */

const LookContext = createContext<CbtLook>('calm')

/** Drawn by cbt-ink.css in the chosen look (04 §3.5.3). */
export function StatusChip({ status, children, className }: { status: QuestionStatus; children: ReactNode; className?: string }) {
  const look = useContext(LookContext)
  return (
    <span className={cn('cbt-chip', className)} data-status={status} data-look={look}>
      {children}
      {status === 'answered-marked' && <span className="cbt-chip-tick" aria-hidden="true" />}
    </span>
  )
}

/* ── The console ─────────────────────────────────────────────────────────── */

export interface CbtConsoleProps {
  title: string
  questions: GateQuestion[]
  sections: CbtSection[]
  /** Which section a question belongs to (ids from `sections`). */
  sectionOf: (q: GateQuestion) => string
  durationMinutes: number
  totalMarks: number
  /** localStorage key that keeps the attempt across reloads. */
  storageKey: string
  /** GATE's −1/3 on wrong MCQs (default on). */
  negativeMarking?: boolean
  onExit: () => void
  exitLabel?: string
  /** Grade the attempt; throw to show the error with a retry. `full` adds the statuses, the open question and the change log. */
  onSubmit: (responses: Record<string, CbtResponse>, timeSpent: Record<string, number>, full: Saved) => Promise<void>
  /** Resume from this state (a server attempt) instead of this browser's copy; null starts fresh. */
  resumeFrom?: Saved | null
  /** Each saved state, 1.5 s after the last change (a server attempt mirrors it). */
  onMirror?: (state: Saved) => void
  /** Extra lines at the top of the instructions. */
  intro?: ReactNode
  /** A fixed end (ms since 1970), e.g. a contest's: the clock never runs past it, reloads included. */
  deadline?: number
  /** A full past paper or a custom test: picks the default look under Nexora Ink (Classic or Calm). */
  kind?: 'paper' | 'test'
}

export function CbtConsole({
  title,
  questions,
  sections,
  sectionOf,
  durationMinutes,
  totalMarks,
  storageKey,
  negativeMarking = true,
  onExit,
  exitLabel = 'Back',
  kind = 'test',
  onSubmit,
  intro,
  deadline,
  resumeFrom,
  onMirror,
}: CbtConsoleProps) {
  const { user } = useAuth()
  const [look, setLookState] = useState<CbtLook>(() => readLook(kind))
  const setLook = (l: CbtLook) => {
    setLookState(l)
    writeLook(kind, l)
  }
  const [phase, setPhase] = useState<'instructions' | 'exam' | 'done'>('instructions')
  const [agreed, setAgreed] = useState(false)
  const [resume, setResume] = useState<Saved | null>(() => (resumeFrom !== undefined ? resumeFrom : loadSaved(storageKey)))
  // Every saved change (question, before, after, seconds in): the result page's "Changes" view.
  const logRef = useRef<LogEntry[]>([])
  const mirrorRef = useRef(onMirror)
  mirrorRef.current = onMirror

  const [currentIndex, setCurrentIndex] = useState(0)
  const [responses, setResponses] = useState<Record<string, CbtResponse>>({})
  const [draft, setDraft] = useState<CbtResponse | undefined>(undefined)
  const [statusMap, setStatusMap] = useState<Record<string, QuestionStatus>>({})
  const [timeRemaining, setTimeRemaining] = useState(durationMinutes * 60)
  const capped = useCallback((secs: number) => (deadline ? Math.max(0, Math.min(secs, Math.floor((deadline - Date.now()) / 1000))) : secs), [deadline])
  const [timeSpent, setTimeSpent] = useState<Record<string, number>>({})

  const [showCalc, setShowCalc] = useState(false)
  const [showPaper, setShowPaper] = useState(false)
  const [showInstructions, setShowInstructions] = useState(false)
  const [showSubmit, setShowSubmit] = useState(false)
  const [showExit, setShowExit] = useState(false)
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [isFullscreen, setIsFullscreen] = useState(false)

  const currentQIdRef = useRef<string | null>(null)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const onFs = () => setIsFullscreen(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange', onFs)
    return () => document.removeEventListener('fullscreenchange', onFs)
  }, [])
  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) await document.documentElement.requestFullscreen()
      else await document.exitFullscreen()
    } catch {
      /* not allowed here */
    }
  }

  const currentQuestion = questions[currentIndex]
  useEffect(() => {
    currentQIdRef.current = currentQuestion?.id ?? null
  }, [currentQuestion])
  const running = phase === 'exam'

  const begin = (from: Saved | null) => {
    const initial: Record<string, QuestionStatus> = {}
    questions.forEach((q, idx) => (initial[q.id] = idx === 0 ? 'not-answered' : 'not-visited'))
    logRef.current = from?.log ?? []
    if (from) {
      const at = Math.min(from.currentIndex, questions.length - 1)
      setResponses(from.responses)
      setStatusMap({ ...initial, ...from.statusMap })
      setTimeRemaining(capped(from.timeRemaining))
      setTimeSpent(from.timeSpent)
      setCurrentIndex(at)
      setDraft(from.responses[questions[at]?.id])
    } else {
      setResponses({})
      setStatusMap(initial)
      setTimeSpent({})
      setCurrentIndex(0)
      setDraft(undefined)
      setTimeRemaining(capped(durationMinutes * 60))
    }
    setPhase('exam')
  }

  // Timer (pure updater; auto-submit is a separate effect).
  const timeUp = timeRemaining <= 0
  useEffect(() => {
    if (!running || timeUp) return
    const t = setInterval(() => {
      setTimeRemaining((p) => capped(Math.max(0, p - 1)))
      const id = currentQIdRef.current
      if (id) setTimeSpent((ts) => ({ ...ts, [id]: (ts[id] || 0) + 1 }))
    }, 1000)
    return () => clearInterval(t)
  }, [running, timeUp, capped])

  // Keep the attempt across an accidental reload, and mirror it to the server when there is one.
  // A steady beat, not a wait after the last change: the clock changes every second, so a
  // 1.5 s debounce on it never fired and the attempt was never saved while it ran.
  const latestRef = useRef<Saved | null>(null)
  latestRef.current = running ? { v: 1, responses, statusMap, timeRemaining, timeSpent, currentIndex, log: logRef.current } : null
  useEffect(() => {
    if (!running) return
    let lastKey = ''
    let lastSentAt = 0
    const t = setInterval(() => {
      const s = latestRef.current
      if (!s) return
      try {
        localStorage.setItem(storageKey, JSON.stringify(s))
      } catch {
        /* storage full or blocked: the server copy (if any) still goes */
      }
      // The server gets each change, and the time spent at least every 30 s.
      const key = JSON.stringify([s.responses, s.statusMap, s.currentIndex, s.log?.length ?? 0])
      if (key !== lastKey || Date.now() - lastSentAt > 30_000) {
        lastKey = key
        lastSentAt = Date.now()
        mirrorRef.current?.(s)
      }
    }, 1500)
    return () => clearInterval(t)
  }, [running, storageKey])

  // Warn before closing the tab mid-exam.
  useEffect(() => {
    if (!running) return
    const onBefore = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', onBefore)
    return () => window.removeEventListener('beforeunload', onBefore)
  }, [running])

  // The virtual teacher steps away for the whole exam (and comes back when it closes).
  useEffect(() => {
    setTeacher({ exam: true })
    return () => setTeacher({ exam: false })
  }, [])

  useAgentPageContext({
    examActive: true,
    title,
    gateQuestionId: running ? currentQuestion?.id : undefined,
    gateQuestionText:
      running && currentQuestion
        ? [`Q${currentIndex + 1} (${currentQuestion.type})`, currentQuestion.text, ...currentQuestion.options.map((o) => `(${o.l}) ${o.t}`)].join('\n').slice(0, 3000)
        : undefined,
  })

  /* ── Navigation & responses ── */

  const visit = (index: number, saved: Record<string, CbtResponse>) => {
    const target = questions[index]
    setCurrentIndex(index)
    setDraft(saved[target.id]) // unsaved changes are discarded, as in TCS iON
    setStatusMap((prev) => (prev[target.id] === 'not-visited' || !prev[target.id] ? { ...prev, [target.id]: 'not-answered' } : prev))
    scrollRef.current?.scrollTo({ top: 0 })
  }
  const jumpToQuestion = (index: number) => {
    if (index < 0 || index >= questions.length) return
    visit(index, responses)
    setPaletteOpen(false)
  }

  const commit = (mark: boolean) => {
    if (!currentQuestion) return
    const id = currentQuestion.id
    const has = hasValue(draft)
    const next = { ...responses }
    if (has) next[id] = draft as CbtResponse
    else delete next[id]
    logRef.current = logChange(logRef.current, id, responses[id], has ? (draft as CbtResponse) : null, durationMinutes * 60 - timeRemaining)
    setResponses(next)
    setStatusMap((prev) => ({ ...prev, [id]: mark ? (has ? 'answered-marked' : 'marked-for-review') : has ? 'answered' : 'not-answered' }))
    if (currentIndex < questions.length - 1) visit(currentIndex + 1, next)
  }

  const clearResponse = () => {
    if (!currentQuestion) return
    const id = currentQuestion.id
    setDraft(undefined)
    logRef.current = logChange(logRef.current, id, responses[id], null, durationMinutes * 60 - timeRemaining)
    setResponses((prev) => {
      const next = { ...prev }
      delete next[id]
      return next
    })
    setStatusMap((prev) => ({ ...prev, [id]: 'not-answered' }))
  }

  const selectOption = (l: string) => {
    if (!currentQuestion) return
    if (currentQuestion.type === 'MSQ') {
      const cur = Array.isArray(draft) ? draft : []
      setDraft(cur.includes(l) ? cur.filter((x) => x !== l) : [...cur, l])
    } else setDraft(l)
  }

  /* ── Hands-free: the console by voice ("B chuno", "save and next", "question 12") ── */
  const NUM_WORDS = ['', 'one|ek', 'two|do', 'three|teen', 'four|char|chaar', 'five|paanch', 'six|chhe', 'seven|saat', 'eight|aath', 'nine|nau', 'ten|das']
  const examVoice = useMemo((): VoiceAction[] => {
    if (!running) return []
    const opts = (currentQuestion?.options ?? []).map((o) => `${o.l}|${o.l}|${o.l.toLowerCase()}|${({ A: 'ay|ए', B: 'bee|बी', C: 'see|सी', D: 'dee|डी' } as Record<string, string>)[o.l] ?? o.l}`)
    const nums = questions.map((_, i) => [String(i + 1), String(i + 1), NUM_WORDS[i + 1]].filter(Boolean).join('|'))
    const group = 'Exam'
    return [
      ...(opts.length ? [{ id: 'exam.choose', title: 'Choose an option', group, say: { en: ['option {opt}', 'choose {opt}', 'choose option {opt}', '{opt} choose', 'answer {opt}', 'select {opt}'] }, args: { opt: opts }, risk: 'reversible' as const, run: (a: Record<string, string>) => selectOption(a.opt) }] : []),
      // A numerical answer: "answer 42.5", "minus do point paanch". Typed into the box, not saved.
      ...(currentQuestion?.type === 'NAT'
        ? [{
            id: 'exam.number',
            title: 'Type the answer',
            group,
            say: { en: ['type the answer', 'answer likho'] },
            parse: (u: string) => {
              const v = spokenNumber(u)
              return v == null ? null : { value: v }
            },
            risk: 'reversible' as const,
            run: (a: Record<string, string>) => {
              if (a.value) setDraft(a.value)
              else document.getElementById('nat-input')?.focus()
            },
          }]
        : []),
      { id: 'exam.next', title: 'Save & next', group, say: { en: ['save and next', 'next question', 'save next', 'agla question', 'aage', 'next'] }, risk: 'reversible', run: () => commit(false) },
      { id: 'exam.review', title: 'Mark for review & next', group, say: { en: ['mark for review', 'review later', 'review ke liye', 'mark for review and next'] }, risk: 'reversible', run: () => commit(true) },
      { id: 'exam.clear', title: 'Clear response', group, say: { en: ['clear response', 'clear answer', 'clear my answer', 'answer hatao'] }, risk: 'reversible', run: () => clearResponse() },
      { id: 'exam.prev', title: 'Previous question', group, say: { en: ['previous question', 'go back', 'pichla question', 'peeche'] }, risk: 'safe', run: () => jumpToQuestion(currentIndex - 1) },
      { id: 'exam.goto', title: 'Go to a question', group, say: { en: ['question {n}', 'go to question {n}', 'question number {n}', 'question {n} pe jao'] }, args: { n: nums }, risk: 'safe', run: (a: Record<string, string>) => jumpToQuestion(Number(a.n) - 1) },
      { id: 'exam.calculator', title: 'Calculator', group, say: { en: ['calculator', 'open calculator', 'calculator kholo'] }, risk: 'safe', run: () => setShowCalc((x) => !x) },
      // Opens the summary; submitting itself still needs the on-screen button.
      { id: 'exam.submit', title: 'Submit the test…', group, say: { en: ['submit the test', 'submit exam', 'finish the test', 'test submit karo'] }, risk: 'safe', run: () => setShowSubmit(true) },
    ] as VoiceAction[]
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, currentQuestion?.id, questions.length, currentIndex, draft, responses])
  useVoiceActions(examVoice)

  /* ── Submit ── */

  const handleSubmitExam = async () => {
    setShowSubmit(false)
    setIsSubmitting(true)
    setSubmitError(null)
    try {
      await onSubmit(responses, timeSpent, { v: 1, responses, statusMap, timeRemaining, timeSpent, currentIndex, log: logRef.current })
      clearCbtSaved(storageKey)
      setResume(null)
      setPhase('done')
      if (document.fullscreenElement) void document.exitFullscreen().catch(() => undefined)
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Could not evaluate the attempt.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const submitRef = useRef(handleSubmitExam)
  useEffect(() => {
    submitRef.current = handleSubmitExam
  })
  const autoSubmittedRef = useRef(false)
  useEffect(() => {
    if (!timeUp || !running || isSubmitting || autoSubmittedRef.current) return
    autoSubmittedRef.current = true
    void submitRef.current()
  }, [timeUp, running, isSubmitting])

  /* ── Counts ── */
  const countsFor = (qs: GateQuestion[]) => countStatuses(qs.map((q) => q.id), statusMap)
  const counts = countsFor(questions)
  const bySection = useMemo(() => {
    const m = new Map<string, GateQuestion[]>()
    for (const q of questions) {
      const s = sectionOf(q)
      m.set(s, [...(m.get(s) ?? []), q])
    }
    return m
  }, [questions, sectionOf])
  const activeSectionId = currentQuestion ? sectionOf(currentQuestion) : sections[0]?.id

  /* ── Render ── */

  if (phase === 'done') {
    return (
      <PageLoading label="Preparing your report" />
    )
  }

  const candidate = (user && (typeof user.display_name === 'string' ? user.display_name : user.username)) || 'Candidate'

  if (phase === 'instructions') {
    return createPortal(
      <LookContext.Provider value={look}>
      <div role="dialog" aria-modal="true" aria-label={title} className="cbt" data-cbt data-look={look}>
        <header className="cbt-top">
          <Button variant="ghost" size="icon" onClick={onExit} aria-label={exitLabel} title={exitLabel}>
            <Icon icon={ChevronLeft} size={20} />
          </Button>
          <h1 className="cbt-title">{title}</h1>
          <span className="cbt-who">
            <span className="cbt-face" aria-hidden="true">
              <Icon icon={User} size={16} />
            </span>
            <span className="cbt-who-name">{candidate}</span>
          </span>
        </header>
        <div className="cbt-scroll" tabIndex={0} role="group" aria-label="Instructions">
          <div className="cbt-brief">
            <div className="cbt-brief-main">
              <h2 className="cbt-brief-h">General instructions</h2>
              <dl className="cbt-facts">
                {[
                  ['Time', durationMinutes >= 60 && durationMinutes % 60 === 0 ? `${durationMinutes / 60} ${durationMinutes === 60 ? 'hour' : 'hours'}` : `${durationMinutes} min`],
                  ['Questions', String(questions.length)],
                  ['Marks', String(totalMarks)],
                ].map(([k, v]) => (
                  <div key={k}>
                    <dt>{k}</dt>
                    <dd className="tnum">{v}</dd>
                  </div>
                ))}
              </dl>
              {intro && <div className="cbt-intro">{intro}</div>}
              <InstructionsBody durationMinutes={durationMinutes} totalQuestions={questions.length} totalMarks={totalMarks} sections={sections} negativeMarking={negativeMarking} />
            </div>
            <div className="cbt-start">
              <fieldset className="cbt-looks">
                <legend>Colours of the question list</legend>
                {(
                  [
                    ['classic', 'Classic', 'As in the real GATE exam'],
                    ['calm', 'Calm', 'Shapes in one ink'],
                  ] as const
                ).map(([id, name, hint]) => (
                  <label key={id} className="cbt-look">
                    <input type="radio" name="cbt-look" value={id} checked={look === id} onChange={() => setLook(id)} />
                    <span>
                      <span className="cbt-look-name">{name}</span>
                      <span className="cbt-look-hint">{hint}</span>
                    </span>
                    <span className="cbt-look-chips" aria-hidden="true">
                      {(['answered', 'not-answered', 'marked-for-review'] as QuestionStatus[]).map((st, i) => (
                        <span key={st} className="cbt-chip" data-status={st} data-look={id}>
                          {i + 1}
                        </span>
                      ))}
                    </span>
                  </label>
                ))}
              </fieldset>
              <label className="cbt-agree">
                <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />
                <span>I have read the instructions. Answers and solutions open only after I submit.</span>
              </label>
              {resume && (
                <Button size="lg" disabled={!agreed} onClick={() => begin(resume)}>
                  Resume · {formatHms(resume.timeRemaining)} left
                </Button>
              )}
              <Button
                size="lg"
                variant={resume ? 'secondary' : 'primary'}
                disabled={!agreed}
                onClick={() => {
                  clearCbtSaved(storageKey)
                  setResume(null)
                  begin(null)
                }}
              >
                {resume ? 'Start over' : 'I am ready to begin'}
              </Button>
            </div>
          </div>
        </div>
      </div>
      </LookContext.Provider>,
      document.body,
    )
  }

  const opts = currentQuestion ? cbtOptions(currentQuestion) : []
  const isUrgent = timeRemaining < Math.min(10 * 60, durationMinutes * 6)
  const qNo = currentIndex + 1
  const secLabel = (id: string | undefined) => sections.find((s) => s.id === id)?.title ?? 'Questions'
  const negFor = (q: GateQuestion) => (negativeMarking && q.type === 'MCQ' ? `−${((q.marks ?? 1) / 3).toFixed(2)}` : '−0')

  const palette = (
    <div className="cbt-pal">
      <div className="cbt-pal-who">
        <span className="cbt-face" aria-hidden="true">
          <Icon icon={User} size={16} />
        </span>
        <span className="cbt-who-name">{candidate}</span>
        <Button variant="ghost" size="icon-sm" className="cbt-pal-close" onClick={() => setPaletteOpen(false)} aria-label="Close palette">
          <Icon icon={X} size={16} />
        </Button>
      </div>
      <ul className="cbt-pal-key">
        {(['answered', 'not-answered', 'not-visited', 'marked-for-review', 'answered-marked'] as QuestionStatus[]).map((s) => (
          <li key={s}>
            <StatusChip status={s}>{counts[s]}</StatusChip>
            <span>
              {STATUS_LABEL[s]}
              {s === 'answered-marked' && <span className="cbt-quiet"> (counted)</span>}
            </span>
          </li>
        ))}
      </ul>
      <div className="cbt-pal-list" tabIndex={0} role="group" aria-label="Questions">
        <h2 className="cbt-pal-h">{secLabel(activeSectionId)}</h2>
        <div className="cbt-pal-grid">
          {questions.map((q, idx) => {
            if (sectionOf(q) !== activeSectionId) return null
            const s = statusMap[q.id] || 'not-visited'
            const cur = idx === currentIndex
            return (
              <button key={q.id} type="button" className="cbt-pal-q" onClick={() => jumpToQuestion(idx)} aria-label={`Question ${idx + 1}: ${STATUS_LABEL[s]}`} aria-current={cur ? 'true' : undefined}>
                <StatusChip status={s}>{idx + 1}</StatusChip>
                <span className="cbt-cur" data-on={cur || undefined} />
              </button>
            )
          })}
        </div>
      </div>
      <div className="cbt-pal-foot">
        <Button variant="ghost" className="cbt-pal-help" onClick={() => { setPaletteOpen(false); setShowInstructions(true) }}>
          Instructions
        </Button>
        <Button variant="secondary" size="lg" className="cbt-submit" onClick={() => setShowSubmit(true)}>
          Submit
        </Button>
      </div>
    </div>
  )

  const tool = (label: string, icon: LucideIcon, run: () => void, extra: { pressed?: boolean; className?: string; words?: boolean } = {}) => (
    <Button variant="ghost" className={cn('cbt-tool', extra.className)} onClick={run} aria-pressed={extra.pressed} aria-label={label} title={label}>
      <Icon icon={icon} size={16} />
      {extra.words !== false && <span className="cbt-tool-word">{label}</span>}
    </Button>
  )
  const kindWord = currentQuestion ? (TYPE_LABEL[currentQuestion.type] ?? currentQuestion.type) : ''

  return createPortal(
    <LookContext.Provider value={look}>
    <div role="dialog" aria-modal="true" aria-label={title} className="cbt" data-cbt data-look={look}>
      <header className="cbt-top">
        <Button variant="ghost" size="icon" onClick={() => setShowExit(true)} aria-label="Leave" title="Leave">
          <Icon icon={LogOut} size={16} className="cbt-leave" />
        </Button>
        <h1 className="cbt-title cbt-title-exam">{title}</h1>
        <div className="cbt-tools">
          <VoiceButton layer="top" />
          {tool('Calculator', Calculator, () => setShowCalc((s) => !s), { pressed: showCalc })}
          {tool('Question paper', FileText, () => setShowPaper(true))}
          {tool('Instructions', CircleHelp, () => setShowInstructions(true), { className: 'cbt-wide' })}
          {tool(isFullscreen ? 'Exit full screen' : 'Full screen', isFullscreen ? Minimize : Maximize, () => void toggleFullscreen(), { className: 'cbt-wide', words: false })}
        </div>
        <div className="cbt-clock tnum" data-urgent={isUrgent || undefined} role="timer" aria-label={`Time left ${formatHms(timeRemaining)}`}>
          <Icon icon={Clock} size={16} />
          <span className="cbt-clock-word">Time left</span>
          <span className="cbt-clock-num">{formatHms(timeRemaining)}</span>
        </div>
        <Button variant="secondary" size="icon" className="cbt-narrow" onClick={() => setPaletteOpen(true)} aria-label="Question palette" title="All questions">
          <Icon icon={LayoutGrid} size={16} />
        </Button>
      </header>

      <nav className="cbt-secs" aria-label="Sections">
        {sections.map((sec) => {
          const qs = bySection.get(sec.id) ?? []
          const done = qs.filter((q) => ['answered', 'answered-marked'].includes(statusMap[q.id])).length
          return (
            <button
              key={sec.id}
              type="button"
              className="cbt-sec"
              aria-current={activeSectionId === sec.id ? 'true' : undefined}
              onClick={() => {
                const first = questions.findIndex((q) => sectionOf(q) === sec.id)
                if (first !== -1) jumpToQuestion(first)
              }}
            >
              {sec.title}
              <span className="cbt-quiet tnum">
                {done}/{sec.count}
              </span>
            </button>
          )
        })}
      </nav>
      {/* How far through the paper you are: answered questions out of all of them. */}
      <div className="cbt-through" aria-hidden="true">
        <span style={{ inlineSize: `${((counts.answered + counts['answered-marked']) / Math.max(1, questions.length)) * 100}%` }} />
      </div>

      <div className="cbt-body">
        <div className="cbt-pane">
          {currentQuestion && (
            <>
              <div className="cbt-qhead">
                <h2 className="cbt-qno tnum">
                  Question {qNo} <span className="cbt-quiet">of {questions.length}</span>
                </h2>
                <span className="cbt-qmeta tnum">
                  <span>{kindWord}</span>
                  <span className="cbt-plus" aria-label={`${currentQuestion.marks ?? 1} marks if right`}>+{currentQuestion.marks ?? 1}</span>
                  {negativeMarking && currentQuestion.type === 'MCQ' ? <span className="cbt-minus" aria-label={`${negFor(currentQuestion)} if wrong`}>{negFor(currentQuestion)}</span> : <span>No negative</span>}
                </span>
              </div>

              <div ref={scrollRef} className="cbt-scroll" tabIndex={0} role="group" aria-label={`Question ${qNo}`}>
                <div className="cbt-q">
                  <div className="cbt-stem">
                    <Markdown md={currentQuestion.text} />
                  </div>
                  {currentQuestion.figures?.length > 0 && <ReconstructedDiagram figures={currentQuestion.figures} />}

                  {currentQuestion.type === 'NAT' ? (
                    <NatPad key={currentQuestion.id} value={typeof draft === 'string' ? draft : ''} onChange={(v) => setDraft(v)} />
                  ) : opts.length > 0 ? (
                    <div className="cbt-opts" role={currentQuestion.type === 'MSQ' ? 'group' : 'radiogroup'} aria-label="Options">
                      {currentQuestion.type === 'MSQ' && <p className="cbt-quiet cbt-hint">Select every option that is true.</p>}
                      {opts.map((o, i) => {
                        const multi = currentQuestion.type === 'MSQ'
                        const sel = multi ? Array.isArray(draft) && draft.includes(o.l) : draft === o.l
                        return (
                          <button key={o.l} type="button" className="cbt-opt" data-opt={o.l} data-multi={multi || undefined} role={multi ? 'checkbox' : 'radio'} aria-checked={sel} onClick={() => selectOption(o.l)}>
                            <span className="cbt-letter" aria-hidden="true">
                              {multi && sel ? <Icon icon={Check} size={16} /> : o.l.length === 1 ? o.l : i + 1}
                            </span>
                            <span className="sr-only">{o.l.length === 1 ? `${o.l}. ` : ''}</span>
                            <span className="cbt-opt-text">
                              <Markdown md={o.t} className="[&_p]:!m-0" />
                            </span>
                          </button>
                        )
                      })}
                    </div>
                  ) : (
                    <label className="cbt-long">
                      <span className="cbt-quiet">Your answer (compared loosely with the key)</span>
                      <textarea
                        value={typeof draft === 'string' ? draft : ''}
                        onChange={(e) => setDraft(e.target.value)}
                        rows={3}
                      />
                    </label>
                  )}
                </div>
              </div>

              <footer className="cbt-foot">
                <Button variant="secondary" size="lg" onClick={() => commit(true)}>
                  <Icon icon={Bookmark} size={16} />
                  <span className="cbt-narrow-word">Review</span>
                  <span className="cbt-wide-word">Mark for review &amp; next</span>
                </Button>
                <Button variant="ghost" size="lg" onClick={clearResponse}>
                  Clear <span className="cbt-wide-word">response</span>
                </Button>
                <span className="cbt-foot-gap" />
                <Button variant="secondary" size="icon-lg" onClick={() => jumpToQuestion(currentIndex - 1)} disabled={currentIndex === 0} aria-label="Previous question" title="Previous question">
                  <Icon icon={ChevronLeft} size={16} />
                </Button>
                <Button size="lg" className="cbt-save" onClick={() => commit(false)}>
                  Save &amp; next <Icon icon={ChevronRight} size={16} />
                </Button>
              </footer>
            </>
          )}
        </div>

        {/* Palette: side column on wide screens, drawer on small ones */}
        <aside className="cbt-side">{palette}</aside>
      </div>

      {paletteOpen && (
        <div className="cbt-drawer" role="dialog" aria-modal="true" aria-label="Question palette">
          <button type="button" className="cbt-drawer-off" onClick={() => setPaletteOpen(false)} aria-label="Close palette" tabIndex={-1} />
          <div className="cbt-drawer-in">{palette}</div>
        </div>
      )}

      <GateCalculator isOpen={showCalc} onClose={() => setShowCalc(false)} />

      <Modal open={showPaper} onClose={() => setShowPaper(false)} title="Question paper" description={title} size="xl">
        <div className="space-y-6">
          {questions.map((q, i) => (
            <section key={q.id} className="cbt-sheet-q">
              <div className="flex items-center justify-between text-[12.5px]">
                <button
                  type="button"
                  className="font-semibold text-text-primary underline underline-offset-2"
                  onClick={() => {
                    setShowPaper(false)
                    jumpToQuestion(i)
                  }}
                >
                  Question {i + 1}
                </button>
                <span className="text-text-muted">
                  {TYPE_LABEL[q.type] ?? q.type} · {q.marks ?? 1} mark{q.marks === 1 ? '' : 's'}
                </span>
              </div>
              <Markdown md={q.text} className="text-[14px]" />
              {q.figures?.length > 0 && <ReconstructedDiagram figures={q.figures} compact className="my-2" />}
              {cbtOptions(q).length > 0 && (
                <ol className="space-y-1">
                  {cbtOptions(q).map((o) => (
                    <li key={o.l} className="flex gap-2 text-[13.5px] text-text-secondary">
                      <span className="cbt-sheet-letter">({o.l})</span>
                      <Markdown md={o.t} className="min-w-0 flex-1 [&_p]:!m-0" />
                    </li>
                  ))}
                </ol>
              )}
            </section>
          ))}
        </div>
      </Modal>

      <Modal open={showInstructions} onClose={() => setShowInstructions(false)} title="Instructions" size="lg">
        <InstructionsBody durationMinutes={durationMinutes} totalQuestions={questions.length} totalMarks={totalMarks} sections={sections} negativeMarking={negativeMarking} />
      </Modal>

      <Modal open={showSubmit} onClose={() => setShowSubmit(false)} title="Submit the exam?" description="Once submitted you can’t change your responses." size="md">
        <div className="space-y-4">
          <div className="cbt-sum-wrap" tabIndex={0} role="group" aria-label="Your answers by section">
            <table className="cbt-sum">
              <thead>
                <tr>
                  <th scope="col">
                    <span className="sr-only">Status</span>
                  </th>
                  {sections.map((sec) => (
                    <th key={sec.id} scope="col">
                      {sec.title}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {SUBMIT_COLUMNS.map((row) => (
                  <tr key={row.status}>
                    <th scope="row">
                      <span className="cbt-sum-row">
                        <span className="cbt-sum-chip" aria-hidden="true">
                          <StatusChip status={row.status}>{''}</StatusChip>
                        </span>
                        {row.label}
                      </span>
                    </th>
                    {sections.map((sec) => (
                      <td key={sec.id} className="tnum">
                        {countsFor(bySection.get(sec.id) ?? [])[row.status]}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="cbt-quiet">Answers marked for review are counted too.</p>
          {hasValue(draft) && currentQuestion && !hasValue(responses[currentQuestion.id]) && (
            <p className="cbt-warn">Your answer to question {qNo} is not saved yet, so it won't count.</p>
          )}
          <div className="cbt-sum-go">
            <Button variant="secondary" onClick={() => setShowSubmit(false)}>
              Keep working
            </Button>
            <Button onClick={handleSubmitExam} loading={isSubmitting}>
              Yes, submit
            </Button>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={showExit}
        onClose={() => setShowExit(false)}
        onConfirm={() => {
          setShowExit(false)
          onExit()
        }}
        title="Leave the exam?"
        message="Your attempt is kept on this device — you can resume it later."
        confirmLabel="Leave"
      />

      {(isSubmitting || submitError) && (
        <div className="cbt-note" role="status">
          {isSubmitting ? 'Marking your answers…' : <ErrorRow compact message={submitError ?? ''} onRetry={handleSubmitExam} />}
        </div>
      )}
    </div>
    </LookContext.Provider>,
    document.body,
  )
}

/* ── Pieces ─────────────────────────────────────────────────────────────── */

function InstructionsBody({
  durationMinutes,
  totalQuestions,
  totalMarks,
  sections,
  negativeMarking,
}: {
  durationMinutes: number
  totalQuestions: number
  totalMarks: number
  sections: CbtSection[]
  negativeMarking: boolean
}) {
  return (
    <div className="cbt-rules">
      <section>
        <h3>The paper</h3>
        <ul>
          <li>
            {durationMinutes} minutes, {totalQuestions} questions, {totalMarks} marks. The clock at the top right counts down; the exam is submitted automatically at zero.
          </li>
          {sections.map((s) => (
            <li key={s.id}>
              {s.title}: {s.count} questions, {s.marks} marks.
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h3>Answering</h3>
        <ul>
          <li>
            <strong>Save &amp; next</strong> saves the response and opens the next question. A response that isn’t saved is discarded when you move to another question.
          </li>
          <li>
            <strong>Mark for review &amp; next</strong> saves the response and flags the question. Answered questions that are marked for review are evaluated.
          </li>
          <li>
            <strong>Clear response</strong> removes the saved answer. Numerical answers are typed with the on-screen keypad or the keyboard.
          </li>
        </ul>
      </section>
      <section>
        <h3>Question palette</h3>
        <div className="cbt-rules-key">
          {(['not-visited', 'not-answered', 'answered', 'marked-for-review', 'answered-marked'] as QuestionStatus[]).map((s, i) => (
            <div key={s}>
              <StatusChip status={s}>
                {i + 1}
              </StatusChip>
              <span>{STATUS_LABEL[s]}</span>
            </div>
          ))}
        </div>
      </section>
      <section>
        <h3>Marking</h3>
        <ul>
          {negativeMarking ? (
            <li>Multiple choice (MCQ): a wrong answer costs 1/3 of the question’s marks (−0.33 for 1 mark, −0.67 for 2 marks).</li>
          ) : (
            <li>Multiple choice (MCQ): no negative marking in this test.</li>
          )}
          <li>Multiple select (MSQ): marks only for every right option and no wrong one. No part marks, no negative marks.</li>
          <li>Numerical answers: no negative marks. Any value in the key’s range is right.</li>
        </ul>
      </section>
    </div>
  )
}

export function NatPad({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const press = (k: string) => {
    if (k === '⌫') onChange(value.slice(0, -1))
    else if (k === 'Clear') onChange('')
    else if (k === '-') onChange(value.startsWith('-') ? value.slice(1) : `-${value}`)
    else if (k === '.' && value.includes('.')) return
    else onChange(value + k)
  }
  return (
    <div className="cbt-nat">
      <label className="cbt-quiet" htmlFor="nat-input">
        Your answer
      </label>
      <input id="nat-input" className="cbt-nat-in tnum" value={value} inputMode="decimal" autoComplete="off" onChange={(e) => onChange(e.target.value.replace(/[^0-9.-]/g, ''))} />
      <div className="cbt-keys tnum">
        {['7', '8', '9', '⌫', '4', '5', '6', '-', '1', '2', '3', 'Clear', '0', '.'].map((k) => (
          <button key={k} type="button" className="cbt-key" data-wide={k === '0' || undefined} data-quiet={k === 'Clear' || k === '⌫' || undefined} onClick={() => press(k)} aria-label={k === '⌫' ? 'Backspace' : k === '-' ? 'Toggle sign' : k}>
            {k === '⌫' ? <Icon icon={Delete} size={16} /> : k === '-' ? '±' : k}
          </button>
        ))}
      </div>
    </div>
  )
}
