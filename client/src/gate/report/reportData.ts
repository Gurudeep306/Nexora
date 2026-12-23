/*
  The one report after a mock: the same shape whether it was a mock you built
  (a GateTest) or a whole paper (a paper attempt). Pure rules, tested by
  tests/gate-mock-report.test.js.
*/
export type ReportOutcome = 'correct' | 'wrong' | 'partial' | 'skipped'

export interface ReportItem {
  id: string
  /** Its place in the paper, from 1. */
  n: number
  subject: string
  topic: string
  type: string
  outcome: ReportOutcome
  /** Marks this answer got (below 0 for a wrong MCQ). */
  marks: number
  /** Marks the question was worth. */
  max: number
  timeMs: number
  /** What was answered and the key, as given; `null` when not known. */
  picked?: unknown
  answer?: unknown
}

export interface ReportRow {
  key: string
  subject: string
  topic: string
  questions: number
  attempted: number
  correct: number
  /** Net marks, and the marks there were. */
  score: number
  max: number
}

export interface SubjectRow extends ReportRow {
  topics: ReportRow[]
}

const round2 = (n: number) => Math.round(n * 100) / 100
/** Marks in words people read: a real minus, at most two decimals. */
export const marks = (n: number) => String(round2(n)).replace('-', '−')
export const signed = (n: number) => (round2(n) > 0 ? `+${marks(n)}` : marks(n))

const blank = (key: string, subject: string, topic: string): ReportRow => ({ key, subject, topic, questions: 0, attempted: 0, correct: 0, score: 0, max: 0 })
const add = (r: ReportRow, it: ReportItem) => {
  r.questions++
  if (it.outcome !== 'skipped') r.attempted++
  if (it.outcome === 'correct') r.correct++
  r.score = round2(r.score + it.marks)
  r.max = round2(r.max + it.max)
}
const missed = (r: ReportRow) => r.max - r.score
const byMissed = (a: ReportRow, b: ReportRow) => missed(b) - missed(a) || b.max - a.max

/** Subjects with their topics inside, most marks missed first. */
export function subjectRows(items: ReportItem[]): SubjectRow[] {
  const subjects = new Map<string, SubjectRow>()
  const topics = new Map<string, ReportRow>()
  for (const it of items) {
    const s = subjects.get(it.subject) ?? { ...blank(it.subject, it.subject, ''), topics: [] }
    const key = `${it.subject}/${it.topic}`
    let t = topics.get(key)
    if (!t) {
      t = blank(key, it.subject, it.topic)
      topics.set(key, t)
      s.topics.push(t)
    }
    add(s, it)
    add(t, it)
    subjects.set(it.subject, s)
  }
  const rows = [...subjects.values()]
  for (const r of rows) r.topics.sort(byMissed)
  return rows.sort(byMissed)
}

export interface ReportTotals {
  correct: number
  wrong: number
  skipped: number
  attempted: number
  /** 0 to 1, or null when nothing was answered. */
  accuracy: number | null
  gained: number
  lost: number
  timeMs: number
  avgMs: number
}

export function totals(items: ReportItem[]): ReportTotals {
  const count = (o: ReportOutcome) => items.filter((it) => it.outcome === o).length
  const correct = count('correct')
  const skipped = count('skipped')
  const attempted = items.length - skipped
  const timeMs = items.reduce((a, it) => a + it.timeMs, 0)
  return {
    correct,
    wrong: attempted - correct,
    skipped,
    attempted,
    accuracy: attempted ? correct / attempted : null,
    gained: round2(items.reduce((a, it) => a + Math.max(0, it.marks), 0)),
    lost: round2(items.reduce((a, it) => a + Math.max(0, -it.marks), 0)),
    timeMs,
    avgMs: items.length ? timeMs / items.length : 0,
  }
}

export type NextStep =
  | { kind: 'subject'; subject: string; score: number; max: number }
  | { kind: 'negative'; lost: number; ids: string[] }
  | { kind: 'free'; marks: number; ids: string[] }
  | { kind: 'slow'; count: number; ids: string[] }

/** What to do next, at most three: each is a fact of this paper with somewhere to go. */
export function nextSteps(items: ReportItem[], paceMs: number): NextStep[] {
  const out: NextStep[] = []
  const worst = subjectRows(items).find((r) => r.questions >= 2 && r.score < r.max * 0.6)
  if (worst) out.push({ kind: 'subject', subject: worst.subject, score: worst.score, max: worst.max })
  const cost = items.filter((it) => it.marks < 0)
  const lost = round2(cost.reduce((a, it) => a - it.marks, 0))
  if (lost >= 1) out.push({ kind: 'negative', lost, ids: cost.map((it) => it.id) })
  // Multiple-select and numerical questions never lose marks in GATE, so leaving one blank gains nothing.
  const free = items.filter((it) => it.outcome === 'skipped' && (it.type === 'MSQ' || it.type === 'NAT'))
  if (free.length) out.push({ kind: 'free', marks: round2(free.reduce((a, it) => a + it.max, 0)), ids: free.map((it) => it.id) })
  const slow = items.filter((it) => it.outcome !== 'correct' && it.timeMs > paceMs * 1.5 * it.max)
  if (slow.length) out.push({ kind: 'slow', count: slow.length, ids: slow.map((it) => it.id) })
  return out.slice(0, 3)
}

/** An answer or a key as people read it: "A, C", "42", "0.58 to 0.6"; a dash for none. */
export function answerText(v: unknown): string {
  if (v == null || v === '' || (Array.isArray(v) && !v.length)) return '–'
  if (Array.isArray(v)) return v.map(String).sort().join(', ')
  const s = String(v).trim()
  if (/^MTA$/i.test(s)) return 'Marks to all'
  const range = /^(-?[\d.]+)\s*(?:to|:)\s*(-?[\d.]+)$/i.exec(s)
  if (range) return Number(range[1]) === Number(range[2]) ? range[1]!.replace('-', '−') : `${range[1]} to ${range[2]}`.replace(/-/g, '−')
  if (/^[A-Z](?:\s*[;,]\s*[A-Z])+$/.test(s)) return s.split(/\s*[;,]\s*/).join(', ')
  return s.length > 24 ? `${s.slice(0, 23)}…` : s.replace(/^-/, '−')
}
