/*
  GATE platform API — the shared contract between the server (src/routes/gate-me.js)
  and the GATE pages. Every endpoint requires a signed-in user unless marked public;
  all per-user data is scoped to the session user on the server (never a client id).

  Error shape: non-2xx → { ok: false, error: string }.
*/
import { api } from '@/lib/api'

/* ── Shared types ────────────────────────────────────────────────────────── */

export type AttemptMode = 'practice' | 'test' | 'review' | 'daily' | 'cbt'
export type Outcome = 'correct' | 'wrong' | 'partial' | 'revealed' | 'skipped'

/** One answer submission. `response` is the option letter(s), a number, or text. */
export interface AttemptInput {
  questionId: string
  response: string | string[] | number | null
  /** Milliseconds spent on the question before submitting. */
  timeMs: number
  mode: AttemptMode
  /** When the student revealed the solution without answering. */
  revealed?: boolean
  /** Self-rated confidence 1–3 (used by spaced repetition). */
  confidence?: 1 | 2 | 3
  /** Test id when mode = 'test'. */
  testId?: string
  /** Review grade: 1 forgot, 2 partly recalled, 3 recalled with effort, 4 easily recalled. */
  grade?: 1 | 2 | 3 | 4
}

export interface AttemptResult {
  outcome: Outcome
  /** Marks under GATE rules for this question (negative for wrong MCQ). */
  marks: number
  /** Spaced-repetition schedule after this attempt. */
  review: ReviewState
}

export interface ReviewState {
  /** ISO date (YYYY-MM-DD) the question is next due; null = not in the queue. */
  due: string | null
  intervalDays: number
  ease: number
  streak: number
}

export interface QuestionProgress {
  outcome?: Outcome
  attempts: number
  correct: number
  lastAt?: number
  bookmarked?: boolean
  collections?: string[]
  hasNote?: boolean
  review?: ReviewState
  /** Taken out of the review queue. */
  suspended?: boolean
}

export interface ReviewSettings {
  /** Most reviews a day, 10–200 (default 50). */
  maxPerDay: number
  /** Share of reviews to recall, 0.80–0.97 (default 0.9). */
  retention: number
  /** Four grade words instead of Forgot / Remembered. */
  advancedGrading: boolean
}

export interface ReviewQueue {
  /** Due now, capped by what is left of today's maximum. */
  due: string[]
  /** Every question due now. */
  dueCount: number
  /** How many can still be reviewed today. */
  available: number
  upcoming: Record<string, number>
  today: { reviewed: number; forgotten: number }
  /** Review answers right over the last 30 days; share is null with none. */
  retention: { days: number; answered: number; right: number; share: number | null }
  suspendedCount: number
  settings: ReviewSettings
}

export interface SubjectStat {
  subject: string
  attempted: number
  correct: number
  accuracy: number
  avgTimeMs: number
  marksGained: number
  marksLost: number
}

export interface TopicStat extends SubjectStat {
  topic: string
}

export interface GateSummary {
  totals: {
    attempted: number
    correct: number
    accuracy: number
    avgTimeMs: number
    questionsInBank: number
    papersCompleted: number
    reviewDue: number
    bookmarks: number
    notes: number
  }
  streak: { current: number; best: number; todayDone: boolean }
  /** Last 365 days: YYYY-MM-DD → attempts that day. */
  activity: Record<string, number>
  bySubject: SubjectStat[]
  byTopic: TopicStat[]
  /** Accuracy per GATE year the student has practised. */
  byYear: { year: number; attempted: number; accuracy: number }[]
  /** Types: MCQ/MSQ/NAT/… */
  byType: { type: string; attempted: number; accuracy: number; avgTimeMs: number }[]
  /** Topics with ≥ 3 attempts, lowest accuracy first. */
  weakTopics: TopicStat[]
  /** Recent attempts, newest first (max 50). */
  recent: { questionId: string; outcome: Outcome; timeMs: number; at: number; mode: AttemptMode }[]
}

export interface QuestionStats {
  attempts: number
  /** Distinct users who attempted. */
  users: number
  accuracy: number | null
  avgTimeMs: number | null
  /** Option letter → share of responses (MCQ/MSQ). */
  optionShare: Record<string, number>
  /** 1 (easy) – 5 (hard), from global accuracy and time; null when < 5 attempts. */
  difficulty: number | null
}

export interface TestConfig {
  title?: string
  exam?: 'CSE' | 'DA'
  subjects?: string[]
  /** "os/scheduling". A subject with topics chosen here is narrowed to them; the others stay whole. */
  topics?: string[]
  /** Past papers (the default), our own mock questions, or both. */
  bank?: 'past' | 'mock' | 'both'
  years?: number[]
  papers?: string[]
  types?: string[]
  /** 1..5, from QuestionStats.difficulty (questions without stats count as 3). */
  difficulty?: [number, number]
  /** Prefer questions the user hasn't attempted / got wrong. */
  focus?: 'any' | 'unseen' | 'mistakes' | 'weak'
  /** The builder's "From": keeps only these questions (focus only puts them first). */
  source?: 'all' | 'unseen' | 'mistakes' | 'weak' | 'saved'
  marksEach?: 1 | 2
  figures?: 'with' | 'without'
  /** Share of members right on their first answer: under 30%, 30 to 60%, over 60%. */
  right?: 'low' | 'mid' | 'high'
  /** Our own mock questions of this level (past questions have none). */
  level?: 'easier' | 'medium' | 'harder'
  /** An even share for every chosen topic. */
  spread?: boolean
  /** Total marks, met exactly when the questions allow it; `count` is then only what an old server uses. */
  marks?: number
  count: number
  durationMin: number
  negativeMarking?: boolean
}

export interface TestPreview {
  matching: number
  oneMark: number
  twoMark: number
  /** Under the other filters, whatever subjects and topics are chosen. */
  bySubject: Record<string, number>
  byTopic: Record<string, number>
  /** How many of our own mock questions there are, and questions with a right share. */
  mockQuestions: number
  rated: number
  /** Questions each choice of a filter would leave, with the other filters as they are. */
  byFilter: Record<'bank' | 'years' | 'types' | 'marksEach' | 'figures' | 'level' | 'right' | 'source', Record<string, number>>
  /** What the asked marks or count would give. */
  picked?: { questions: number; marks: number }
  /** Marks per "subject/topic" in one draw of it; starting draws again. */
  mix?: Record<string, number>
}

export interface GateTest {
  id: string
  title: string
  config: TestConfig
  questionIds: string[]
  createdAt: number
  submittedAt?: number
  result?: TestResult
}

/** The exam console's state as the server keeps it (04 §3.5.9; ≤ 64 KB). */
export type ConsoleStatus = 'not-visited' | 'not-answered' | 'answered' | 'marked-for-review' | 'answered-marked'
export interface ConsoleState {
  responses: Record<string, string | string[] | number | null>
  statuses: Record<string, ConsoleStatus>
  /** Seconds per question. */
  timeSpent: Record<string, number>
  /** Index of the open question. */
  current: number
  /** Every saved change: question, answer before and after, seconds into the attempt. */
  log: { q: string; from: unknown; to: unknown; t: number }[]
}

/** POST /api/gate/attempts/:id/submit result: /api/gate/evaluate's summary plus the attempt's own facts. */
export interface PaperAttemptResult {
  paperId: string
  paperTitle: string
  totalScore: number
  maxMarks: number
  positiveMarks: number
  negativeMarks: number
  accuracy: number
  attemptedCount: number
  unattemptedCount: number
  correctCount: number
  incorrectCount: number
  sectionStats: Record<'ga' | 'subject', { score: number; max: number; correct: number; incorrect: number; unattempted: number }>
  subjectStats: Record<string, { score: number; max: number; correct: number; incorrect: number; unattempted: number; accuracy: number }>
  evaluationDetails: {
    id: string
    number: string
    section: string
    subject: string
    topic: string
    type: string
    marks: number
    userAnswer: unknown
    officialAnswer: unknown
    isAttempted: boolean
    isCorrect: boolean
    marksAwarded: number
    timeSpentSeconds: number
  }[]
  timeTakenMs: number
  /** Submitted after the end time: graded from the last mirrored state. */
  late: boolean
  changes: { wrongToRight: string[]; rightToWrong: string[]; wrongToWrong: string[] }
  /** Members who have sat the paper. */
  members?: number
  /** Only from 30 members, always with its count. */
  rank?: { position: number; of: number } | null
  /** Members' median seconds per question (questions 30 members spent time on). */
  membersMedianSeconds?: Record<string, number>
}

export interface PaperAttempt {
  id: string
  paperId: string
  startedAt: number
  /** Fixed when the attempt starts. */
  endsAt: number
  /** The server's clock, to correct the device's. */
  now: number
  state: ConsoleState | null
  stateAt: number | null
  submittedAt?: number
  result?: PaperAttemptResult
}

export interface MyPapers {
  now: number
  papers: {
    paperId: string
    attempts: number
    best: { attemptId: string; score: number; submittedAt: number }
    last: { attemptId: string; score: number; submittedAt: number }
  }[]
  /** Not submitted; overdue ones are graded from their last state when submitted. */
  open: { attemptId: string; paperId: string; startedAt: number; endsAt: number; overdue: boolean }[]
}

export interface TestResult {
  score: number
  maxScore: number
  correct: number
  wrong: number
  skipped: number
  timeMs: number
  /** Per question: outcome, marks, time. */
  items: { questionId: string; outcome: Outcome; marks: number; timeMs: number }[]
  bySubject: SubjectStat[]
  /** Share of other submissions of a test with the same question set that this score beats (null if none). */
  percentile: number | null
}

export interface NoteEntry {
  questionId: string
  text: string
  updatedAt: number
}

export interface Collection {
  id: string
  name: string
  color?: string
  /** Items of every kind. */
  count: number
  /** Items per kind (questions always listed). */
  kinds?: Partial<Record<CollectionItemKind, number>>
}

export type CollectionItemKind = 'question' | 'note' | 'highlight' | 'hand' | 'video'
/** `ref`: a question id (question, note), a highlight id, a handwritten solution id or a video id. */
export interface CollectionItem {
  kind: CollectionItemKind
  ref: string
  /** Null for questions (saved through bookmarks). */
  addedAt: number | null
}

export interface StudyPlan {
  examDate: string | null
  hoursPerDay: number
  /** Subject id → priority 0 (skip) .. 3 (high). */
  priorities: Record<string, number>
  /** Days of the week available (0 = Sunday). */
  days: number[]
  /** The paper being prepared for; left out when saving keeps the saved one, null clears it. */
  exam?: 'CSE' | 'DA' | 'BOTH' | null
  /** The sitting (`examSchedule.ts`), or `other` for a date of one's own. */
  examSession?: 'CS1' | 'CS2' | 'CS3' | 'DA1' | 'DA2' | 'other' | null
  /** Per planner block (`YYYY-MM-DD:<name>`): ticked done, or moved to another day. */
  blocks?: Record<string, { done?: boolean; movedTo?: string }> | null
}

/** Members' numbers for one question; rightShare and medianSeconds are null under 20 members. */
export interface CommunityStats {
  members: number
  rightShare: number | null
  medianSeconds: number | null
}

/** GET /api/gate/medians: members' median share right (0–1), only groups with 30 members. */
export interface MembersMedians {
  exam: 'CSE' | 'DA' | null
  minMembers: number
  computedAt: number
  subjects: Record<string, { members: number; rightShare: number }>
  /** Keyed "subject/topic". */
  topics: Record<string, { members: number; rightShare: number }>
}

export interface LeaderboardRow {
  username: string
  displayName?: string
  avatar?: string
  attempted: number
  correct: number
  accuracy: number
  score: number
  rank: number
  /** Days with a graded answer in the period. */
  activeDays?: number
}

export interface LeaderboardResponse {
  ok: true
  board: 'marks' | 'consistent'
  /** "90d" on the consistent board. */
  period: 'week' | 'month' | 'all' | '90d'
  scope: 'everyone' | 'friends' | 'college'
  /** Members appear with minAnswers graded answers (consistent: over `days`). */
  rule: { minAnswers: number; days?: number }
  /** Members ranked in this scope. */
  eligible: number
  rows: LeaderboardRow[]
  /** Your row, signed in: rank null and `needed` answers when not yet on the board. */
  you?: Omit<LeaderboardRow, 'rank'> & { rank: number | null; eligible: boolean; needed?: number }
  /** Ranked only (the older page). */
  me?: LeaderboardRow
  /** College scope: false until profiles carry a college. */
  collegeSet?: boolean
}

export interface TrendsData {
  /** subject → year → total marks of that subject in that year's papers (all sets averaged). */
  marksBySubjectYear: Record<string, Record<number, number>>
  /** subject → topic → question count across all years. */
  topicCounts: Record<string, Record<string, number>>
  years: number[]
}

/* ── Endpoints ───────────────────────────────────────────────────────────── */

export const gateApi = {
  /** POST /api/gate/attempts — record an answer; returns outcome, marks and new review state. */
  attempt: (a: AttemptInput) => api.post<{ ok: true } & AttemptResult>('/api/gate/attempts', a),

  /** GET /api/gate/me/summary — dashboard and analytics data. */
  summary: () => api.get<{ ok: true; summary: GateSummary }>('/api/gate/me/summary'),

  /** GET /api/gate/me/progress?ids=a,b — per-question progress (omit ids for all). */
  progress: (ids?: string[]) =>
    api.get<{ ok: true; progress: Record<string, QuestionProgress> }>(
      `/api/gate/me/progress${ids?.length ? `?ids=${encodeURIComponent(ids.join(','))}` : ''}`,
    ),

  /** POST /api/gate/me/import — one-time import of the old localStorage progress. */
  importLocal: (progress: Record<string, { outcome?: string; bookmarked?: boolean; at?: number }>) =>
    api.post<{ ok: true; imported: number }>('/api/gate/me/import', { progress }),

  /** Bookmarks + collections. */
  setBookmark: (questionId: string, on: boolean, collections?: string[]) =>
    api.put<{ ok: true }>(`/api/gate/me/bookmarks/${encodeURIComponent(questionId)}`, { on, collections }),
  collections: () => api.get<{ ok: true; collections: Collection[] }>('/api/gate/me/collections'),
  collectionItems: (id: string) =>
    api.get<{ ok: true; items: CollectionItem[] }>(`/api/gate/me/collections/${encodeURIComponent(id)}/items`),
  addToCollection: (id: string, kind: CollectionItemKind, ref: string) =>
    api.post<{ ok: true }>(`/api/gate/me/collections/${encodeURIComponent(id)}/items`, { kind, ref }),
  removeFromCollection: (id: string, kind: CollectionItemKind, ref: string) =>
    api.delete<{ ok: true }>(
      `/api/gate/me/collections/${encodeURIComponent(id)}/items?kind=${kind}&ref=${encodeURIComponent(ref)}`,
    ),
  createCollection: (name: string, color?: string) =>
    api.post<{ ok: true; collection: Collection }>('/api/gate/me/collections', { name, color }),
  deleteCollection: (id: string) => api.delete<{ ok: true }>(`/api/gate/me/collections/${encodeURIComponent(id)}`),

  /** Notes (markdown, ≤ 10 000 chars). */
  note: (questionId: string) =>
    api.get<{ ok: true; note: NoteEntry | null }>(`/api/gate/me/notes/${encodeURIComponent(questionId)}`),
  saveNote: (questionId: string, text: string) =>
    api.put<{ ok: true; note: NoteEntry }>(`/api/gate/me/notes/${encodeURIComponent(questionId)}`, { text }),
  notes: () => api.get<{ ok: true; notes: NoteEntry[] }>('/api/gate/me/notes'),

  /** Spaced repetition: due question ids (oldest due first). */
  reviewQueue: (limit = 20) =>
    api.get<{ ok: true } & ReviewQueue>(`/api/gate/me/review?limit=${limit}`),
  /** Only the counts (the GATE frame's "Review 18"). */
  reviewCount: () => api.get<{ ok: true; dueCount: number; available: number }>('/api/gate/me/review?countOnly=1'),
  reviewSettings: () => api.get<{ ok: true; settings: ReviewSettings }>('/api/gate/me/review/settings'),
  saveReviewSettings: (s: Partial<ReviewSettings>) =>
    api.put<{ ok: true; settings: ReviewSettings }>('/api/gate/me/review/settings', s),
  /** Suspend (or bring back) questions in the review queue. */
  suspendReview: (ids: string[], suspended = true) =>
    api.post<{ ok: true; ids: string[]; suspended: boolean }>('/api/gate/me/review/suspend', { ids, suspended }),
  /** Start questions over: due today, schedule reset, not suspended. */
  resetReview: (ids: string[]) =>
    api.post<{ ok: true; ids: string[]; review: ReviewState }>('/api/gate/me/review/reset', { ids }),

  /** Question-level community stats (public). */
  questionStats: (questionId: string) =>
    api.get<{ ok: true; stats: QuestionStats }>(`/api/gate/questions/${encodeURIComponent(questionId)}/stats`),

  /** Up to 6 questions on the same topic/tags (public). */
  similar: (questionId: string) =>
    api.get<{ ok: true; ids: string[] }>(`/api/gate/questions/${encodeURIComponent(questionId)}/similar`),

  /** Daily challenge: one question per day, the same for everyone (public). */
  daily: () =>
    api.get<{
      ok: true
      date: string
      questionId: string
      solvedToday?: boolean
      stats: CommunityStats
      yesterday?: { date: string; questionId: string; members: number; rightShare: number | null }
    }>('/api/gate/daily'),
  /** Members' medians per subject and topic (public, hourly). */
  medians: (exam?: 'CSE' | 'DA') =>
    api.get<{ ok: true } & MembersMedians>(`/api/gate/medians${exam ? `?exam=${exam}` : ''}`),

  /** Custom / sectional tests. */
  createTest: (config: TestConfig) => api.post<{ ok: true; test: GateTest }>('/api/gate/tests', config),
  /** How many questions the builder's filters and source leave (count and time not needed). */
  previewTest: (config: Partial<TestConfig>) =>
    api.post<{ ok: true } & TestPreview>('/api/gate/tests/preview', config),
  test: (id: string) => api.get<{ ok: true; test: GateTest }>(`/api/gate/tests/${encodeURIComponent(id)}`),
  submitTest: (
    id: string,
    responses: Record<string, string | string[] | number | null>,
    timeMs: Record<string, number>,
  ) => api.post<{ ok: true; result: TestResult }>(`/api/gate/tests/${encodeURIComponent(id)}/submit`, { responses, timeMs }),
  tests: () => api.get<{ ok: true; tests: GateTest[] }>('/api/gate/me/tests'),
  /** Mirror a custom test's console state (GET /api/gate/tests/:id returns it until submit). */
  mirrorTest: (id: string, state: ConsoleState) =>
    api.put<{ ok: true; stateAt: number }>(`/api/gate/tests/${encodeURIComponent(id)}/state`, state),

  /** Past papers kept on the server: start (or resume the open attempt), mirror, submit once. */
  startPaper: (paperId: string) =>
    api.post<{ ok: true; resumed: boolean; attempt: PaperAttempt }>(`/api/gate/papers/${encodeURIComponent(paperId)}/attempts`),
  paperAttempt: (attemptId: string) =>
    api.get<{ ok: true; attempt: PaperAttempt }>(`/api/gate/attempts/${encodeURIComponent(attemptId)}`),
  mirrorPaper: (attemptId: string, state: ConsoleState) =>
    api.put<{ ok: true; stateAt: number; endsAt: number; now: number }>(
      `/api/gate/attempts/${encodeURIComponent(attemptId)}/state`,
      state,
    ),
  /** `key` (8–100 of A–Z a–z 0–9 _ : . -) makes a retried submit return the first result. */
  submitPaper: (attemptId: string, key: string, state?: Partial<ConsoleState>) =>
    api.post<{ ok: true; repeated: boolean; attempt: PaperAttempt }>(
      `/api/gate/attempts/${encodeURIComponent(attemptId)}/submit`,
      { ...state, key },
    ),
  myPapers: () => api.get<{ ok: true } & MyPapers>('/api/gate/me/papers'),

  /** Study plan. */
  plan: () => api.get<{ ok: true; plan: StudyPlan | null }>('/api/gate/me/plan'),
  savePlan: (plan: StudyPlan) => api.put<{ ok: true; plan: StudyPlan }>('/api/gate/me/plan', plan),

  /** Leaderboard (public): period = week | month | all. */
  leaderboard: (
    period: 'week' | 'month' | 'all' = 'week',
    opts: { board?: 'marks' | 'consistent'; scope?: 'everyone' | 'friends' | 'college' } = {},
  ) =>
    api.get<LeaderboardResponse>(
      `/api/gate/leaderboard?period=${period}${opts.board ? `&board=${opts.board}` : ''}${opts.scope ? `&scope=${opts.scope}` : ''}`,
    ),

  /** Subject weightage trends over the years (public, computed from the bank). */
  trends: (exam: 'CSE' | 'DA' = 'CSE') => api.get<{ ok: true; trends: TrendsData }>(`/api/gate/trends?exam=${exam}`),
}

/* ── Routes (client) ─────────────────────────────────────────────────────── */

export const GATE_ROUTES = {
  home: '/gate',
  practice: '/gate/practice',
  pyqs: '/gate/pyqs',
  report: '/gate/report',
  notes: '/gate/lessons',
  review: '/gate/review',
  daily: '/gate/daily',
  tests: '/gate/tests',
  test: (id: string) => `/gate/tests/${id}`,
  /** Build a mock, with any of the builder's address keys filled in. */
  build: (keys: Record<string, string> = {}) => {
    const q = new URLSearchParams(keys).toString()
    return `/gate/tests/build${q ? `?${q}` : ''}`
  },
  cbt: '/gate/cbt',
  analytics: '/gate/analytics',
  syllabus: '/gate/syllabus',
  planner: '/gate/planner',
  notebook: '/gate/notebook',
  leaderboard: '/gate/leaderboard',
} as const
