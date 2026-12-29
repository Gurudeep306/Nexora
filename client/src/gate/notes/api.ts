/*
  GATE Notes client API (server: src/routes/gate-notes.js) and routes.
  Reading is public to signed-in members; the demo subject is staff-only.
*/
import { api } from '@/lib/api'
import { useApi } from '@/hooks/useApi'
import type { DirectiveNode, LectureScript, LessonPayload, PracticeQuestion, LessonProgress, NotesColor, NotesLang, NotesSubject, SearchResult, SubjectTree } from './types'

export const NOTES_ROUTES = {
  all: '/courses',
  fonts: '/gate/notes/_fonts',
  subject: (s: string) => `/courses/${encodeURIComponent(s)}`,
  lesson: (s: string, l: string) => `/courses/${encodeURIComponent(s)}/${encodeURIComponent(l)}`,
} as const

const enc = encodeURIComponent

/** One entry of a subject's question bank (src/gate/notes-bank.js). */
export interface BankItem {
  kind: 'example' | 'practice' | 'pyq'
  id: string
  lesson: string
  lessonTitle: string
  chapter: number
  title?: string
  level?: string | null
  type?: 'MCQ' | 'MSQ' | 'NAT' | null
  marks?: number | null
  year?: number | null
  preview: string
  /** A worked example's block, drawn with the lesson's renderer. */
  block?: DirectiveNode
  question?: PracticeQuestion
}
type Counts = { example: number; practice: number; pyq: number }
export interface BankPage {
  total: number
  counts: Counts
  totals: Counts
  lessons: { id: string; title: string; chapter: number }[]
  items: BankItem[]
}

export const notesApi = {
  subjects: () => api.get<{ ok: true; subjects: NotesSubject[] }>('/api/gate/notes').then((r) => r.subjects),
  tree: (subject: string) => api.get<{ ok: true } & SubjectTree>(`/api/gate/notes/${enc(subject)}`),
  lesson: (subject: string, lesson: string, lang: NotesLang = 'en') =>
    api.get<{ ok: true } & LessonPayload>(`/api/gate/notes/${enc(subject)}/${enc(lesson)}`, lang === 'en' ? undefined : { query: { lang } }),
  lecture: (subject: string, lesson: string, lang: NotesLang) =>
    api.get<{ ok: true } & LectureScript>(`/api/gate/notes/${enc(subject)}/${enc(lesson)}/lecture`, { query: { lang } }),
  bank: (subject: string, f: { q?: string; kind?: string; lesson?: string; type?: string; offset?: number; limit?: number }) =>
    api.get<{ ok: true } & BankPage>(`/api/gate/notes/${enc(subject)}/bank`, { query: f as Record<string, string | number> }),
  search: (q: string) => api.get<{ ok: true; results: SearchResult[] }>('/api/gate/notes/search', { query: { q } }).then((r) => r.results),
  progress: (subject?: string) =>
    api.get<{ ok: true; progress: Record<string, LessonProgress> }>('/api/gate/me/notes-progress', { query: { subject } }).then((r) => r.progress),
  saveProgress: (
    subject: string,
    lesson: string,
    patch: Partial<Pick<LessonProgress, 'completed' | 'scrollPct' | 'bookmarked'>> & { reachedEnd?: boolean; checked?: string },
    keepalive = false,
  ) =>
    api.put<{ ok: true; progress?: LessonProgress; need?: number; answered?: number }>(
      `/api/gate/me/notes-progress/${enc(subject)}/${enc(lesson)}`,
      patch,
      keepalive ? { keepalive: true } : undefined,
    ),
}

/** Where a lesson of a subject's list opens: one borrowed from another subject keeps this subject's list beside it. */
export const lessonHref = (home: string, l: { id: string; subject?: string }) =>
  l.subject && l.subject !== home ? `${NOTES_ROUTES.lesson(l.subject, l.id)}?in=${enc(home)}` : NOTES_ROUTES.lesson(home, l.id)
/** Does any chapter show another subject's lessons? */
export const borrows = (t?: SubjectTree | null) => !!t?.chapters.some((c) => c.lessons.some((l) => l.subject))

export const useNotesSubjects = () => useApi(notesApi.subjects, [], { cacheKey: 'gate:notes:subjects' })
export const useSubjectTree = (subject: string) => useApi(() => notesApi.tree(subject), [subject], { cacheKey: `gate:notes:tree:${subject}` })
export const useLesson = (subject: string, lesson: string, lang: NotesLang = 'en') =>
  useApi(() => notesApi.lesson(subject, lesson, lang), [subject, lesson, lang], { cacheKey: `gate:notes:lesson:${subject}/${lesson}${lang === 'en' ? '' : `:${lang}`}` })

/** A subject's accent, as a theme colour role (AA on the page in every palette: see notes.css). */
export const SUBJECT_COLOR_VAR: Record<NotesColor, string> = {
  accent: 'var(--color-accent-brand)',
  info: 'var(--color-state-info)',
  success: 'var(--color-state-success)',
  warning: 'var(--color-state-warning)',
  danger: 'var(--color-state-error)',
  'syntax-keyword': 'var(--color-syntax-keyword)',
  'syntax-function': 'var(--color-syntax-function)',
  'syntax-type': 'var(--color-syntax-type)',
  'syntax-string': 'var(--color-syntax-string)',
  'syntax-number': 'var(--color-syntax-number)',
}

/** Style that sets --notes-subject for a subtree. */
export const subjectStyle = (color: NotesColor | undefined) =>
  ({ '--notes-subject': SUBJECT_COLOR_VAR[color ?? 'accent'] ?? SUBJECT_COLOR_VAR.accent }) as React.CSSProperties

export const DIFFICULTY_LABEL = { basic: 'Basic', core: 'Core', advanced: 'Advanced' } as const

/** The practice bank filtered to a lesson's PYQ topics ("subject/topic" keys). */
export function lessonPracticeLink(topics: string[]) {
  if (!topics.length) return '/gate/practice'
  const subjects = [...new Set(topics.map((t) => t.split('/')[0]))]
  const p = new URLSearchParams()
  if (subjects.length === 1) p.set('subject', subjects[0]!)
  p.set('topic', topics.join(','))
  return `/gate/practice?${p.toString()}`
}

export const fmtMinutes = (m: number) => (m >= 60 ? `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ''}` : `${m} min`)
