/*
  The lesson sidebar of the courses made of topics (DSA, programming
  languages, AI courses): the whole course in its own order, chapter by
  chapter, with what is read, and the open topic unfolded into its pages.
  Everything comes from the course's own registry and the reader's progress.
*/
import type { RailGroup, RailRow } from '@/components/reader/ink/LessonRail'
import { pathFor, topicHref, tracksFor, type Stop } from '@/pages/learn-ink/languages/course'
import { pagesRead, topicState } from '@/pages/learn-ink/topicProgress'
import { DSA_TOPICS, DSA_UNITS } from '../content/dsa/syllabus'
import { aiCourseOf, findAiTopic } from '../content/ai/registry'
import { AI_TOPIC_INFO } from '../content/ai/web.gen'
import { topicBase } from '../content/courses'
import { isPlTopic, plPlace, plTopicLangs } from '../content/languages/registry'
import { plInfo, type PlLang } from '../content/languages/langs'
import type { SyllabusEntry } from '../types'

export interface CourseRail {
  /** Where the folds are remembered. */
  id: string
  groups: RailGroup[]
  /** The programming languages course: the language the list is for. */
  lang?: string
  /** Written topics finished, and all written topics. */
  done: number
  total: number
  /** The open topic's place among the written ones, from 0. */
  at: number
}

export function courseRail(topicId: string, lang: PlLang, done: readonly string[], pages: RailRow[]): CourseRail {
  const open = (row: RailRow, id: string): RailRow => (id === topicId ? { ...row, open: true, sub: pages } : row)
  const topicRow = (t: SyllabusEntry, n: string): RailRow =>
    open({ to: topicBase(t.id), n, title: t.title, state: topicState(pagesRead(done, t.id), t.pages), soon: !t.load }, t.id)
  const group = (id: string, title: string, rows: RailRow[], n?: string): RailGroup => {
    const written = rows.filter((r) => !r.soon)
    return {
      id,
      n,
      title,
      rows,
      done: written.filter((r) => r.state === 'done').length,
      total: written.length,
      current: rows.some((r) => r.open),
      writing: written.length === 0,
    }
  }
  const course = (id: string, groups: RailGroup[]): CourseRail => {
    const topics = groups.flatMap((g) => g.rows).filter((r) => !r.soon && r.n)
    const sum = (k: 'done' | 'total') => groups.reduce((n, g) => n + g[k], 0)
    return { id, groups, done: sum('done'), total: sum('total'), at: Math.max(0, topics.findIndex((r) => r.open)) }
  }

  if (isPlTopic(topicId)) {
    // A chapter written for some languages only is shown in one of them.
    const only = plTopicLangs(topicId)
    const l = plPlace(topicId)?.unit.lang ?? lang
    const shown = !only?.length || only.includes(lang) ? lang : only.includes(l) ? l : only[0]
    const stop = (s: Stop) => open({ to: topicHref(s.id), n: String(s.n), title: s.title, state: s.state, soon: !s.pages }, s.id)
    return { lang: plInfo(shown).label, ...course(`languages:${shown}`, [
      ...pathFor(shown, done).map((s, i) => {
        const g = group(s.id, s.title, s.stops.map(stop), String(i + 1))
        // The stage's checkpoint closes it; the count stays the stage's own stops.
        return s.check ? { ...g, rows: [...g.rows, { to: s.check.to, title: `Checkpoint: ${s.check.title}`, state: s.check.done ? ('done' as const) : undefined }] } : g
      }),
      ...tracksFor(shown, plInfo(shown).label, done).map((t) => group(`track-${t.id}`, t.id === 'only' ? t.title : `${plInfo(shown).label}: ${t.title}`, t.stops.map(stop))),
    ]) }
  }

  const ai = topicId in AI_TOPIC_INFO ? aiCourseOf(topicId) : undefined
  if (ai) {
    return course(
      `ai:${ai.id}`,
      ai.chapters.map((c, i) => group(c.title, c.title, c.topics.map((id, k) => topicRow(findAiTopic(id)!, `${i + 1}.${k + 1}`)), String(i + 1))),
    )
  }
  return course(
    'dsa',
    DSA_UNITS.map((u, i) => group(u.id, u.title, DSA_TOPICS.filter((t) => t.unit === u.id).map((t, k) => topicRow(t, `${i + 1}.${k + 1}`)), String(i + 1))),
  )
}
