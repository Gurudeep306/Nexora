/*
  The GATE performance report: what a student is strong at, what is weak, and
  where the next marks are. Plain functions over the numbers the server
  already sends (GET /api/gate/me/summary and the question bank's facets), so
  every judgement can be tested and explained in words.

  Rules (kept simple and stated on the page):
  - A subject needs MIN_SUBJECT graded attempts, a topic MIN_TOPIC, before it
    is called strong or weak. With fewer it is "early": too little to tell.
  - Strong: accuracy ≥ STRONG. Weak: accuracy < WEAK. Between: steady.
  - Weight: a topic's share of all past questions in the bank (how often GATE
    asks it). The next marks are where weight × (1 − accuracy) is largest;
    a topic not yet tried counts as accuracy 0 but is listed apart.
  - GATE pace: 180 minutes for 65 questions.
*/

export const MIN_SUBJECT = 5
export const MIN_TOPIC = 3
export const STRONG = 0.75
export const WEAK = 0.55
/** 180 minutes for 65 questions. */
export const GATE_PACE_MS = Math.round((180 * 60 * 1000) / 65)

export type Standing = 'strong' | 'steady' | 'weak' | 'early' | 'unstarted'

export const STANDING_LABEL: Record<Standing, string> = {
  strong: 'Strong',
  steady: 'Steady',
  weak: 'Needs work',
  early: 'Too early to tell',
  unstarted: 'Not started',
}

/** The numbers a subject or topic carries (SubjectStat / TopicStat from the API). */
export interface Stat {
  attempted: number
  correct: number
  /** A percentage, 0..100. */
  accuracy: number
  avgTimeMs: number
  marksGained: number
  marksLost: number
}

/**
  Share right (0..1). The API sends accuracy as a percentage (0..100); the
  exact count wins when it is there.
*/
export function rightShare(s: { attempted: number; accuracy: number; correct?: number } | undefined): number {
  if (!s || s.attempted <= 0) return 0
  if (typeof s.correct === 'number') return s.correct / s.attempted
  return s.accuracy / 100
}

export function standingOf(s: { attempted: number; accuracy: number; correct?: number } | undefined, min: number): Standing {
  if (!s || s.attempted <= 0) return 'unstarted'
  if (s.attempted < min) return 'early'
  const r = rightShare(s)
  if (r >= STRONG) return 'strong'
  if (r < WEAK) return 'weak'
  return 'steady'
}

/** Speed against GATE pace, said plainly. */
export type Pace = 'fast' | 'on-pace' | 'slow'
export function paceOf(avgTimeMs: number | null | undefined): Pace | null {
  if (!avgTimeMs || avgTimeMs <= 0) return null
  if (avgTimeMs < GATE_PACE_MS * 0.7) return 'fast'
  if (avgTimeMs > GATE_PACE_MS * 1.3) return 'slow'
  return 'on-pace'
}

/**
  A one-line reason for a standing, in words a student understands.
  "8 of 10 right, 1 min 40 s a question" / "2 tried: try 3 more to know".
*/
export function reasonOf(s: Pick<Stat, 'attempted' | 'correct'> | undefined, min: number, fmtTime: (ms: number) => string, avgTimeMs?: number): string {
  if (!s || s.attempted <= 0) return 'Not tried yet'
  if (s.attempted < min) return `${s.attempted} tried: ${min - s.attempted} more to tell`
  const time = avgTimeMs && avgTimeMs > 0 ? `, ${fmtTime(avgTimeMs)} a question` : ''
  return `${s.correct} of ${s.attempted} right${time}`
}

/**
  The paper a question belongs to. Question ids start with their paper's id
  ("cse-2023-cs-17" → "cse-2023", "cse-2026-1-ga-8" → "cse-2026-1"); the
  longest paper id that is a prefix wins.
*/
export function paperOf(questionId: string, paperIds: readonly string[]): string | null {
  let best: string | null = null
  for (const p of paperIds) if (questionId.startsWith(`${p}-`) && (!best || p.length > best.length)) best = p
  return best
}

export interface PaperProgress {
  attempted: number
  correct: number
}

/** Per paper: how many of its questions were tried and how many came out right. */
export function progressByPaper(progress: Record<string, { attempts: number; correct: number; outcome?: string }>, paperIds: readonly string[]): Map<string, PaperProgress> {
  const out = new Map<string, PaperProgress>()
  for (const [id, p] of Object.entries(progress)) {
    if (!p?.attempts) continue
    const paper = paperOf(id, paperIds)
    if (!paper) continue
    const cur = out.get(paper) ?? { attempted: 0, correct: 0 }
    cur.attempted++
    if (p.outcome === 'correct') cur.correct++
    out.set(paper, cur)
  }
  return out
}

export interface TopicPriority {
  subject: string
  topic: string
  /** Share of all past questions in the bank (0..1). */
  weight: number
  /** null when not tried. */
  accuracy: number | null
  attempted: number
  /** weight × (1 − accuracy): how many marks this topic still leaves on the table. */
  score: number
  standing: Standing
}

/**
  Where the next marks are. `counts` is the bank's topic facet ("subject/topic"
  → questions); `stats` are the student's topic stats. Returns the topics tried
  enough to judge, worst first, and the most-asked topics not yet started.
*/
export function nextMarks(
  counts: Record<string, number>,
  stats: { subject: string; topic: string; attempted: number; accuracy: number; correct?: number }[],
  { limit = 6 } = {},
): { weak: TopicPriority[]; unstarted: TopicPriority[] } {
  const total = Object.entries(counts)
    .filter(([k]) => k.includes('/'))
    .reduce((n, [, v]) => n + v, 0)
  if (!total) return { weak: [], unstarted: [] }
  const byKey = new Map(stats.map((s) => [`${s.subject}/${s.topic.includes('/') ? s.topic.split('/').slice(1).join('/') : s.topic}`, s]))
  const all: TopicPriority[] = []
  for (const [key, n] of Object.entries(counts)) {
    if (!key.includes('/')) continue
    const [subject, ...rest] = key.split('/')
    const topic = rest.join('/')
    const s = byKey.get(key)
    const weight = n / total
    const attempted = s?.attempted ?? 0
    const accuracy = attempted ? rightShare(s) : null
    all.push({ subject: subject!, topic, weight, accuracy, attempted, score: weight * (1 - (accuracy ?? 0)), standing: standingOf(s, MIN_TOPIC) })
  }
  const weak = all
    .filter((t) => t.attempted >= MIN_TOPIC && (t.accuracy ?? 0) < STRONG)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
  const unstarted = all
    .filter((t) => t.attempted === 0)
    .sort((a, b) => b.weight - a.weight)
    .slice(0, limit)
  return { weak, unstarted }
}

/** Share of the bank this subject holds (0..1), from the subject facet. */
export function subjectWeight(counts: Record<string, number>, subject: string): number {
  const total = Object.values(counts).reduce((a, b) => a + b, 0)
  return total ? (counts[subject] ?? 0) / total : 0
}

/** Net marks per graded attempt, the number GATE scoring actually rewards. */
export function netPerAttempt(s: Pick<Stat, 'attempted' | 'marksGained' | 'marksLost'>): number | null {
  return s.attempted ? (s.marksGained - s.marksLost) / s.attempted : null
}
