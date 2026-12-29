/*
  GATE Notes — what the API serves (src/routes/gate-notes.js), compiled by
  scripts/build-gate-notes.js. Lesson bodies arrive as a small, render-ready
  AST: nothing is HTML except KaTeX output, which the reader renders itself.
*/
import type { VizSpec } from '@/viz/schema'
import type { FigureSpec } from '@/motion/figures'
import type { StringsSpec } from '@/motion/strings/spec'
import type { PatternSpec } from '@/motion/regular/spec'
import type { RegexSpec } from '@/motion/regex/spec'
import type { Ran } from '@/sql/lab'
import type { SolveProblem } from '@/sql/ui/SolveCard'

export type NotesColor =
  | 'accent'
  | 'info'
  | 'success'
  | 'warning'
  | 'danger'
  | 'syntax-keyword'
  | 'syntax-function'
  | 'syntax-type'
  | 'syntax-string'
  | 'syntax-number'

export type Depth = 'quick' | 'standard' | 'deep'
export type Difficulty = 'basic' | 'core' | 'advanced'

/* ── AST ─────────────────────────────────────────────────────────────── */

export type Inline =
  | string
  | { t: 'em' | 'strong' | 'del' | 'key'; c: Inline[] }
  | { t: 'code' | 'im'; v: string }
  | { t: 'a'; href: string; c: Inline[] }
  | { t: 'img'; src: string; alt: string }
  | { t: 'br' }

export type BlockName =
  | 'why'
  | 'terms'
  | 'world'
  | 'intuition'
  | 'definition'
  | 'theorem'
  | 'proof'
  | 'derivation'
  | 'example'
  | 'check'
  | 'step'
  | 'answer'
  | 'trick'
  | 'trap'
  | 'pyq'
  | 'practice'
  | 'viz'
  | 'machine'
  | 'strings'
  | 'mock'
  | 'formulas'
  | 'tricks'
  | 'pattern'
  | 'regex'
  | 'sql'
  | 'solve'
  | 'lab'
  | 'table'
  | 'summary'
  | 'note'
  | 'aside'

export interface DirectiveNode {
  t: 'block'
  name: BlockName
  id: string
  depth: Depth
  attrs: Record<string, string>
  label?: Inline[]
  /** A step's reason, compiled, when it holds maths, code or bold (else read attrs.why). */
  why?: Inline[]
  c: Node[]
  line: number
  /** :::sql only: the statements, what is run before them, and what PostgreSQL answered. */
  sql?: string
  setup?: string
  ran?: Omit<Ran, 'ms'>
  /** :::formulas only: the subject's formulas by chapter. */
  sheet?: SheetChapter<FormulaEntry>[]
  /** :::tricks only: the subject's tricks by chapter. */
  tricks?: SheetChapter<TrickEntry>[]
}

export interface FormulaEntry {
  id: string
  name: string
  tex: string
  /** What must hold for it. */
  when: string
  /** The nearest wrong formula, and what it forgets. */
  wrong: string
  lesson: string
  /** The title of that lesson. */
  title: string
  /** The figure that makes it (a name in the lesson's machines). */
  figure?: string
  /** The id of its worked example in that lesson. */
  example: string
}
export interface TrickEntry {
  id: string
  name: string
  lesson: string
  /** Only for a lesson that belongs to another subject. */
  subject?: string
  /** The title of that lesson. */
  title: string
  /** The move, then its lines: works when, fails when, example. */
  c: Node[]
}
export interface SheetChapter<T> {
  n: number
  title: string
  items: T[]
}

export type Node =
  | { t: 'h'; d: number; id: string; c: Inline[] }
  | { t: 'p'; c: Inline[] }
  | { t: 'ul' | 'ol'; start?: number; tight: boolean; c: { t: 'li'; checked?: boolean; c: Node[] }[] }
  | { t: 'quote'; c: Node[] }
  | { t: 'hr' }
  | { t: 'pre'; lang?: string; v: string }
  | { t: 'math'; v: string }
  | { t: 'table'; align: (string | null)[]; c: { t: 'tr'; c: { t: 'td'; c: Inline[] }[] }[] }
  | DirectiveNode

/* ── API payloads ────────────────────────────────────────────────────── */

export interface NotesSubject {
  id: string
  title: string
  order: number
  icon: string
  color: NotesColor
  description: string
  exam: ('CSE' | 'DA')[]
  hidden?: boolean
  chapterCount: number
  lessonCount: number
  est_minutes: number
  /** PYQs in this subject's scope, and how many are mapped to lesson blocks. */
  coverage: { total: number; covered: number }
  /** The animation that stands for the subject, drawn at its first frame on the notes front page. */
  signature?: { id: string; spec: VizSpec }
}

export interface LessonRef {
  subject: string
  id: string
  title: string
}

export interface LessonSummary {
  id: string
  title: string
  order: number
  est_minutes: number
  difficulty: Difficulty
  status?: 'draft' | 'review'
  prerequisites: LessonRef[]
  pyq_topics: string[]
  pyqCount: number
  practiceCount: number
  /** Set when the lesson belongs to another subject and is shown in this one's chapter (SQL inside Databases). */
  subject?: string
}

export interface ChapterSummary {
  id: string
  n: number
  title: string
  summary?: string
  lessons: LessonSummary[]
}

export interface SubjectTree {
  subject: NotesSubject
  chapters: ChapterSummary[]
}

export interface PracticeQuestion {
  id: string
  type: 'MCQ' | 'MSQ' | 'NAT'
  marks?: 1 | 2
  text: Node[]
  options?: { l: string; c: Node[] }[]
  answer: string | string[] | number | [number, number]
  solution: Node[][]
  concept: string
  /** The concept compiled, when it holds maths, code or bold. */
  idea?: Inline[]
  common_wrong: { answer: string | string[] | number; why: Node[] }[]
  blocks: string[]
  /** The lesson to open again when this question of a mixed test goes wrong. */
  revise?: { id: string; title: string }
  source: 'nexora'
}

export interface Lesson {
  id: string
  subject: string
  chapter: string
  title: string
  order: number
  /** A translation made from an older version of the English lesson. */
  stale?: boolean
  est_minutes: number
  difficulty: Difficulty
  status: 'draft' | 'review' | 'published'
  needs_review?: boolean
  updated: string
  prerequisites: LessonRef[]
  pyq_topics: string[]
  outline: { id: string; text: string; level: number }[]
  blocks: { id: string; name: BlockName; depth: Depth; title?: string }[]
  /** Every PYQ this lesson teaches (embedded or mapped in pyq-map.json), newest first. */
  pyqLinks: PyqLink[]
  pyqs: string[]
  practice: string[]
  /** Problems answered by writing SQL (:::solve). */
  solves?: string[]
  viz: string[]
  /** Automata figures (:::machine). */
  machines?: string[]
  /** Strings and languages (:::strings). */
  strings?: string[]
  /** Regular-or-not figures (:::pattern). */
  patterns?: string[]
  /** Regular expression figures (:::regex). */
  regex?: string[]
  body: Node[]
}

export interface LessonPayload {
  subject: NotesSubject
  lesson: Lesson
  chapter: { id: string; n: number; title: string }
  practice: Record<string, PracticeQuestion>
  solves?: Record<string, SolveProblem<Node[]>>
  viz: Record<string, VizSpec>
  machines?: Record<string, FigureSpec>
  strings?: Record<string, StringsSpec>
  patterns?: Record<string, PatternSpec>
  regex?: Record<string, RegexSpec>
  prev: { id: string; title: string; chapter: string } | null
  next: { id: string; title: string; chapter: string } | null
  /** The language this payload is in, the languages the lesson can be read in, and those with a lecture (docs/lecture/DESIGN.md). */
  lang?: NotesLang
  languages?: NotesLang[]
  lectures?: NotesLang[]
}

/** Reading languages: English, Hinglish (Hindi in Roman letters), Hindi. */
export type NotesLang = 'en' | 'hinglish' | 'hi'

/** One part of a lecture: where in the lesson, what is said, and on an animation the step and the spotlight. */
export interface LecturePart {
  at: string
  say: string
  speak?: string
  step?: number
  spot?: string[]
  quote?: string
}

export interface LectureScript {
  lesson: string
  lang: NotesLang
  parts: LecturePart[]
  /** Recorded audio, when it has been made (phase 3); else the player speaks with the best voice it has. */
  audio: { base: string; parts: { file: string; ms: number; words?: [string, number, number][] }[] } | null
}

export interface PyqLink {
  id: string
  year: number
  marks: number | null
  type: string
  paper: string
  /** Shown as a card in this lesson (else it lives in the practice bank). */
  embedded: boolean
  /** Block / heading ids in this lesson that teach it. */
  tests: string[]
}

export interface SearchResult {
  subject: string
  subjectTitle: string
  lesson: string
  title: string
  chapter: string
  snippet: string
}

export interface LessonProgress {
  completed: boolean
  scrollPct: number
  bookmarked: boolean
  /** Read to the end (docs/courses/PLAN.md §4). */
  read?: boolean
  /** Check questions answered (right or wrong). */
  checked?: string[]
  updatedAt: number
}
