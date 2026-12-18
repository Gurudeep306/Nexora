/*
  Welcome under Nexora Ink (docs/redesign/03-learn.md §B2): the rules behind
  the three steps. Pure, with no imports from the app, so
  tests/settings-focus.test.js can load this file directly. The server keeps
  the same list of focus values (src/member-focus.js).
*/

export const FOCUS_VALUES = ['gate-cse', 'gate-da', 'dsa', 'cs', 'teach'] as const
export type Focus = (typeof FOCUS_VALUES)[number]

export const FOCUS_CHOICES: { id: Focus; title: string; hint: string; year?: boolean }[] = [
  { id: 'gate-cse', title: 'GATE CSE', hint: 'Past papers, notes, timed tests and review.', year: true },
  { id: 'gate-da', title: 'GATE DA', hint: 'The data science and AI paper.', year: true },
  { id: 'dsa', title: 'Placements and DSA', hint: 'The animated course and judged problems.' },
  { id: 'cs', title: 'Learning computer science', hint: 'Every subject as a book of lessons.' },
  { id: 'teach', title: 'Teaching', hint: 'Live lectures, rooms and a teaching board.' },
]

export function isFocus(v: unknown): v is Focus {
  return typeof v === 'string' && (FOCUS_VALUES as readonly string[]).includes(v)
}

/** The GATE years offered: the next three exams (GATE is sat in February). */
export function gateYears(now: Date): number[] {
  const first = now.getMonth() >= 2 ? now.getFullYear() + 1 : now.getFullYear()
  return [first, first + 1, first + 2]
}

/** The step from `?step=`, 1–3 (anything else is step 1). */
export function stepFrom(v: string | null): 1 | 2 | 3 {
  return v === '2' ? 2 : v === '3' ? 3 : 1
}

/** A display name is optional; when given it is 1–40 characters after trimming. */
export function nameProblem(name: string): string | null {
  const n = name.trim()
  if (!n) return null
  return n.length > 40 ? 'Use 1–40 characters.' : null
}

export const PHOTO_MAX_BYTES = 2 * 1024 * 1024

/** The longest side of an uploaded photo after the client resizes it. */
export const PHOTO_SIDE = 512

/** Width and height that fit inside PHOTO_SIDE, keeping the shape (never enlarged). */
export function fitPhoto(w: number, h: number, side = PHOTO_SIDE): { w: number; h: number } {
  const k = Math.min(1, side / Math.max(w, h, 1))
  return { w: Math.max(1, Math.round(w * k)), h: Math.max(1, Math.round(h * k)) }
}

export interface TreeLesson {
  id: string
  title: string
  href: string
  minutes?: number
  pages?: number
}
export interface TreeSubject {
  id: string
  name: string
  written?: boolean
  chapters: { title: string; written?: boolean; lessons: TreeLesson[] }[]
}
export interface CourseTree {
  tracks?: { id: string; subjects: string[] }[]
  subjects: TreeSubject[]
}

export interface StartHere {
  subject: string
  title: string
  to: string
  /** "12 min", "24 pages". */
  size?: string
  /** The button's words. */
  action: string
}

function firstWritten(s: TreeSubject | undefined): TreeLesson | null {
  if (!s) return null
  for (const c of s.chapters) if (c.written !== false && c.lessons.length) return c.lessons[0]
  return null
}

function sizeOf(l: TreeLesson): string | undefined {
  return l.minutes ? `${l.minutes} min` : l.pages ? `${l.pages} pages` : undefined
}

/**
 * The first lesson for what the member came for: the first written lesson of
 * their GATE paper's subjects in syllabus order, or the DSA course's first
 * chapter; teachers start in Live. Null when the tree has nothing to offer.
 */
export function startFor(focus: Focus | null, tree: CourseTree | null): StartHere | null {
  if (focus === 'teach') return { subject: 'Live', title: 'Start a room or a live lecture', to: '/live', action: 'Open Live' }
  const byId = new Map((tree?.subjects ?? []).map((s) => [s.id, s]))
  if (focus === 'gate-cse' || focus === 'gate-da') {
    const track = tree?.tracks?.find((t) => t.id === focus)
    for (const id of track?.subjects ?? []) {
      const s = byId.get(id)
      const l = firstWritten(s)
      if (s && l) return { subject: s.name, title: l.title, to: l.href, size: sizeOf(l), action: 'Start the lesson' }
    }
  }
  const dsa = byId.get('dsa')
  const l = firstWritten(dsa)
  if (dsa && l) return { subject: dsa.name, title: l.title, to: l.href, size: sizeOf(l), action: 'Start the lesson' }
  return null
}
