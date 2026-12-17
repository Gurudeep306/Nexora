import type { GateQuestion } from '../types'

export type QuestionStatus = 'not-visited' | 'not-answered' | 'answered' | 'marked-for-review' | 'answered-marked'
export type CbtResponse = string | string[]

export interface CbtSection {
  id: string
  title: string
  count: number
  marks: number
}

export interface Saved {
  v: 1
  responses: Record<string, CbtResponse>
  statusMap: Record<string, QuestionStatus>
  timeRemaining: number
  timeSpent: Record<string, number>
  currentIndex: number
  /** Every saved change (04 §3.5.9, §3.6 "Changes"); older saves have none. */
  log?: LogEntry[]
}

/** One saved change: the question, the answer before and after (null = none), seconds into the attempt. */
export interface LogEntry {
  q: string
  from: CbtResponse | null
  to: CbtResponse | null
  t: number
}
/** Enough for every change in a 65-question paper several times over, inside the server's 64 KB. */
export const MAX_LOG = 400

const same = (a: unknown, b: unknown) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null)

/** The log after saving `to` on question `q` (nothing when the answer did not change). */
export function logChange(log: LogEntry[], q: string, from: CbtResponse | null | undefined, to: CbtResponse | null | undefined, t: number): LogEntry[] {
  if (same(from, to)) return log
  const next = [...log, { q, from: from ?? null, to: to ?? null, t: Math.max(0, Math.round(t)) }]
  return next.length > MAX_LOG ? next.slice(next.length - MAX_LOG) : next
}

/** The console's state as the server keeps it (PUT /api/gate/attempts/:id/state). */
export interface ServerState {
  responses: Record<string, CbtResponse>
  statuses: Record<string, QuestionStatus>
  timeSpent: Record<string, number>
  current: number
  log: LogEntry[]
}
export function toServerState(s: Omit<Saved, 'v' | 'timeRemaining'>): ServerState {
  return { responses: s.responses, statuses: s.statusMap, timeSpent: s.timeSpent, current: s.currentIndex, log: s.log ?? [] }
}
/** A server attempt's state as a resume point, with the seconds its fixed end leaves; null when there is nothing to resume. */
export function fromServerState(
  state: { responses?: Record<string, unknown>; statuses?: Record<string, QuestionStatus>; timeSpent?: Record<string, number>; current?: number; log?: unknown } | null | undefined,
  secondsLeft: number,
): Saved | null {
  if (!state || secondsLeft <= 0) return null
  // The console answers with strings (a NAT value too); anything else on the server is dropped.
  const responses: Record<string, CbtResponse> = {}
  for (const [id, r] of Object.entries(state.responses ?? {})) {
    if (typeof r === 'string') responses[id] = r
    else if (typeof r === 'number' && Number.isFinite(r)) responses[id] = String(r)
    else if (Array.isArray(r) && r.every((x) => typeof x === 'string')) responses[id] = r as string[]
  }
  return {
    v: 1,
    responses,
    statusMap: state.statuses ?? {},
    timeRemaining: Math.floor(secondsLeft),
    timeSpent: state.timeSpent ?? {},
    currentIndex: Number.isInteger(state.current) ? (state.current as number) : 0,
    log: Array.isArray(state.log) ? (state.log as LogEntry[]) : [],
  }
}

export function loadSaved(key: string): Saved | null {
  try {
    const s = JSON.parse(localStorage.getItem(key) ?? 'null')
    return s && s.v === 1 && s.timeRemaining > 0 ? (s as Saved) : null
  } catch {
    return null
  }
}
export function clearCbtSaved(key: string) {
  try {
    localStorage.removeItem(key)
  } catch {
    /* ignore */
  }
}

export const hasValue = (v: unknown) => v !== undefined && v !== null && v !== '' && !(Array.isArray(v) && v.length === 0)

export const formatHms = (secs: number) => {
  const h = Math.floor(secs / 3600)
  const m = Math.floor((secs % 3600) / 60)
  const s = secs % 60
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

/** Options as answered in the console (old True/False items have none). */
export function cbtOptions(q: GateQuestion) {
  if (q.options.length) return q.options
  if (q.type === 'TF')
    return [
      { l: 'True', t: 'True' },
      { l: 'False', t: 'False' },
    ]
  return []
}

export const STATUS_LABEL: Record<QuestionStatus, string> = {
  answered: 'Answered',
  'not-answered': 'Not answered',
  'not-visited': 'Not visited',
  'marked-for-review': 'Marked for review',
  'answered-marked': 'Answered & marked for review',
}


/** How many questions are in each state. Every question is in exactly one. */
export function countStatuses(ids: string[], statusMap: Record<string, QuestionStatus>) {
  const c: Record<QuestionStatus, number> = { answered: 0, 'not-answered': 0, 'not-visited': 0, 'marked-for-review': 0, 'answered-marked': 0 }
  for (const id of ids) c[statusMap[id] || 'not-visited']++
  return c
}

/**
 * The columns of the submit summary, as the real GATE console shows them: five separate states,
 * nothing counted twice. "Answered and marked for review" is graded, so the summary says so.
 */
export const SUBMIT_COLUMNS: { status: QuestionStatus; label: string; hint?: string }[] = [
  { status: 'answered', label: 'Answered' },
  { status: 'not-answered', label: 'Not answered' },
  { status: 'marked-for-review', label: 'Marked for review' },
  { status: 'answered-marked', label: 'Answered and marked for review', hint: 'These are evaluated.' },
  { status: 'not-visited', label: 'Not visited' },
]
