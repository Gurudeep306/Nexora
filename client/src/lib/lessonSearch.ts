import { useEffect, useMemo, useState } from 'react'
import { api } from '@/lib/api'
import { cachedStructure, fetchStructure, rememberStructure } from '@/components/nexus/data'
import { subjectHref } from '@/components/nexus/course'
import type { NexusWebStructure } from '@/components/nexus/types'
import { DSA_TOPICS } from '@/learn/content/dsa/syllabus'
import type { AiCourse, AiTopicInfo } from '@/learn/content/ai/web.gen'
import type { SearchResult } from '@/gate/notes/types'
import type { IconName } from '@/components/icon/names'
import { engineeringHref } from '@/pages/engineering/href'

/*
 * One "find a lesson" index for the whole site: every written lesson (GATE
 * notes, searched on the server in full text, DSA chapters, and AI course
 * topics with their pages and sections), every
 * subject and every skill in the Nexus. The top bar, the command palette,
 * Learn and Nexus all search through it, so a lesson is found the same way
 * from anywhere.
 */

export type LessonHitKind = 'lesson' | 'subject' | 'skill'
export interface LessonHit {
  id: string
  kind: LessonHitKind
  label: string
  /** Where it lives: "Digital Logic · Chapter 2". */
  hint: string
  to: string
  /** A line of the lesson text around the match (notes only). */
  snippet?: string
}

type Cluster = NexusWebStructure['clusters'][number]

/* The AI courses' topic list is large (web.gen.ts), so it loads the first
   time someone searches, not with every page. */
interface AiIndex {
  courses: AiCourse[]
  topics: Record<string, AiTopicInfo>
  pages: Record<string, { page: string; title: string; sections: string[] }[]>
  /** Where a topic is read (learn/content/courses.ts, which needs the same index). */
  href: (id: string) => string
  base: (id: string) => string
}
let aiIndex: AiIndex | null = null
let aiLoad: Promise<AiIndex> | null = null
function loadAiIndex(): Promise<AiIndex> {
  aiLoad ??= Promise.all([import('@/learn/content/ai/web.gen'), import('@/learn/content/ai/search.gen'), import('@/learn/content/courses')]).then(
    ([w, s, c]) => (aiIndex = { courses: w.AI_COURSES, topics: w.AI_TOPIC_INFO, pages: s.AI_SEARCH, href: c.aiTopicHref, base: c.topicBase }),
  )
  return aiLoad
}
function useAiIndex(enabled: boolean): AiIndex | null {
  const [ix, setIx] = useState<AiIndex | null>(aiIndex)
  useEffect(() => {
    if (!enabled || ix) return
    let live = true
    loadAiIndex()
      .then((v) => live && setIx(v))
      .catch(() => {
        aiLoad = null // try again next time
      })
    return () => {
      live = false
    }
  }, [enabled, ix])
  return ix
}

/* Nexora Engineering's published lessons by title (engineering/lesson/content.ts),
   loaded the first time someone searches. Titles live in each lesson's en.md,
   so this reads those files; see docs/engineering/RISKS.md (R-search). */
interface EngIndex {
  lessons: { id: string; title: string; module: string; to: string }[]
}
let engIndex: EngIndex | null = null
let engLoad: Promise<EngIndex> | null = null
function loadEngIndex(): Promise<EngIndex> {
  engLoad ??= import('@/pages/engineering/player/courseContent').then(async ({ course }) => {
    // a draft waits for the owner's approval: staff open it by its address, nobody finds it here
    const all = course.lessons().filter((l) => !l.draft)
    const modules = [...new Set(all.map((l) => l.module))]
    const titles = Object.assign({}, ...(await Promise.all(modules.map((m) => course.titles(m, 'en')))))
    return (engIndex = {
      lessons: all.map((l) => ({ id: l.id, title: titles[l.id] ?? l.slug, module: `Module ${Number(l.id.slice(0, 2))}`, to: engineeringHref({ lesson: l }) })),
    })
  })
  return engLoad
}
function useEngIndex(enabled: boolean): EngIndex | null {
  const [ix, setIx] = useState<EngIndex | null>(engIndex)
  useEffect(() => {
    if (!enabled || ix) return
    let live = true
    loadEngIndex()
      .then((v) => live && setIx(v))
      .catch(() => {
        engLoad = null // try again next time
      })
    return () => {
      live = false
    }
  }, [enabled, ix])
  return ix
}
/** The course itself, found by its name or what it teaches. */
const ENGINEERING = { label: 'How Software Works', hint: 'From one request to designing whole systems', words: ['how software works', 'system design', 'systems design', 'nexora engineering', 'software engineering', 'engineering'] }

let structureLoad: Promise<NexusWebStructure | null> | null = null
/** The Nexus map: this browser's copy, else fetched once. */
export function useNexusStructure(enabled = true) {
  const [s, setS] = useState<NexusWebStructure | null>(() => cachedStructure())
  useEffect(() => {
    if (!enabled || s) return
    structureLoad ??= fetchStructure()
      .then((x) => {
        rememberStructure(x)
        return x
      })
      .catch(() => null)
    let live = true
    void structureLoad.then((x) => live && x && setS(x))
    return () => {
      live = false
    }
  }, [enabled, s])
  return s
}

/** Rank a label against the query: 0 exact, 1 prefix, 2 word start, 3 inside, -1 none. */
export function matchRank(label: string, q: string): number {
  const l = label.toLowerCase()
  if (l === q) return 0
  if (l.startsWith(q)) return 1
  if (new RegExp(`\\b${q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`).test(l)) return 2
  if (l.includes(q)) return 3
  // Every word of the query somewhere in the label ("graph short" → shortest paths).
  const words = q.split(/\s+/).filter(Boolean)
  return words.length > 1 && words.every((w) => l.includes(w)) ? 4 : -1
}

const nameOf = (c: Pick<Cluster, 'engine' | 'name'>) => (c.engine === 'dsa' ? 'Data Structures & Algorithms' : c.name)

export function useLessonSearch(query: string, { enabled = true, limit = 6 }: { enabled?: boolean; limit?: number } = {}) {
  const q = query.trim().toLowerCase()
  const structure = useNexusStructure(enabled)

  // Full-text notes search on the server, a beat after typing stops.
  const [notes, setNotes] = useState<{ q: string; results: SearchResult[] }>({ q: '', results: [] })
  useEffect(() => {
    if (!enabled || q.length < 2) return
    let live = true
    const t = window.setTimeout(() => {
      api
        .get<{ ok: true; results: SearchResult[] }>('/api/gate/notes/search', { query: { q } })
        .then((r) => live && setNotes({ q, results: r.results ?? [] }))
        .catch(() => live && setNotes({ q, results: [] }))
    }, 180)
    return () => {
      live = false
      window.clearTimeout(t)
    }
  }, [q, enabled])
  // Still waiting for the server's answer to this exact query.
  const loading = enabled && q.length >= 2 && notes.q !== q
  const ai = useAiIndex(enabled && q.length > 0)
  const eng = useEngIndex(enabled && q.length > 0)

  const hits = useMemo<LessonHit[]>(() => {
    if (!enabled || !q) return []
    const clusters = structure?.clusters ?? []
    // The Learn home of a notes subject, by its notes id.
    const homeOfNotes = new Map(clusters.filter((c) => c.gate?.notes).map((c) => [c.gate!.notes!, c]))

    const lessons: { h: LessonHit; r: number }[] = []
    for (const t of DSA_TOPICS) {
      if (!t.load) continue
      const r = matchRank(t.title, q)
      if (r >= 0) lessons.push({ r, h: { id: `dsa:${t.id}`, kind: 'lesson', label: t.title, hint: 'DSA course', to: `/courses/dsa/${t.id}` } })
    }
    // AI courses: every topic by name (written or not), and every page and section of the written ones.
    for (const [id, t] of Object.entries(ai?.topics ?? {})) {
      const course = ai?.courses.find((c) => c.id === t.course)?.title ?? 'AI'
      const r = matchRank(t.title, q)
      if (r >= 0) lessons.push({ r, h: { id: `ai:${id}`, kind: 'lesson', label: t.title, hint: `${course} · ${t.chapter}`, to: ai!.href(id) } })
      for (const p of ai?.pages[id] ?? []) {
        const pr = matchRank(p.title, q)
        if (pr >= 0) lessons.push({ r: pr + 0.5, h: { id: `ai:${id}/${p.page}`, kind: 'lesson', label: p.title, hint: `${course} · ${t.title}`, to: `${ai!.base(id)}/${p.page}` } })
        for (const sec of p.sections) {
          const sr = matchRank(sec, q)
          if (sr >= 0) lessons.push({ r: sr + 1, h: { id: `ai:${id}/${p.page}#${sec}`, kind: 'lesson', label: sec, hint: `${t.title} · ${p.title}`, to: `${ai!.base(id)}/${p.page}` } })
        }
      }
    }
    for (const l of eng?.lessons ?? []) {
      const r = matchRank(l.title, q)
      if (r >= 0) lessons.push({ r, h: { id: `eng:${l.id}`, kind: 'lesson', label: l.title, hint: `How Software Works · ${l.module}`, to: l.to } })
    }
    if (notes.q === q) {
      for (const n of notes.results) {
        const home = homeOfNotes.get(n.subject)
        const r = matchRank(n.title, q)
        lessons.push({
          r: r >= 0 ? r : 5,
          h: {
            id: `notes:${n.subject}/${n.lesson}`,
            kind: 'lesson',
            label: n.title,
            hint: `${home ? nameOf(home) : n.subjectTitle} · ${n.chapter}`,
            to: `/courses/${n.subject}/${n.lesson}`,
            snippet: r >= 0 ? undefined : n.snippet,
          },
        })
      }
    }

    const subjects: { h: LessonHit; r: number }[] = []
    const skills: { h: LessonHit; r: number }[] = []
    for (const c of clusters) {
      const r = Math.min(...[matchRank(nameOf(c), q), matchRank(c.short, q)].map((x) => (x < 0 ? 99 : x)))
      if (r < 99) subjects.push({ r, h: { id: `subject:${c.id}`, kind: 'subject', label: nameOf(c), hint: c.short, to: subjectHref(c) } })
      // One ladder (owner, 2026-12-18): a subject with written lessons (or the DSA course) is searched by its
      // lessons only; elsewhere its topic pages are its lessons, listed as lessons.
      if (c.gate?.notes || c.id === 'dsa') continue
      for (const n of c.nodes) {
        const nr = matchRank(n.n, q)
        if (nr >= 0) lessons.push({ r: nr, h: { id: `topic:${c.id}/${n.id}`, kind: 'lesson', label: n.n, hint: nameOf(c), to: subjectHref(c, n.id) } })
      }
    }
    const er = Math.min(...ENGINEERING.words.map((w) => matchRank(w, q)).map((x) => (x < 0 ? 99 : x)))
    if (er < 99) subjects.push({ r: er, h: { id: 'subject:engineering', kind: 'subject', label: ENGINEERING.label, hint: ENGINEERING.hint, to: engineeringHref() } })
    const top = (xs: { h: LessonHit; r: number }[], n: number) => {
      const seen = new Set<string>()
      return xs
        .sort((a, b) => a.r - b.r || a.h.label.length - b.h.label.length)
        .filter((x) => (seen.has(x.h.id) ? false : (seen.add(x.h.id), true)))
        .slice(0, n)
        .map((x) => x.h)
    }
    // A skill named like a lesson in the same subject is the same idea twice ("Kinds of operating systems"):
    // the lesson is listed, the skill is not.
    const lessonHits = top(lessons, limit)
    const lessonKeys = new Set(lessonHits.map((h) => `${h.label.trim().toLowerCase()}|${h.hint.split(' · ')[0]}`))
    const skillHits = top(
      skills.filter((x) => !lessonKeys.has(`${x.h.label.trim().toLowerCase()}|${x.h.hint}`)),
      limit,
    )
    return [...lessonHits, ...top(subjects, Math.ceil(limit / 2)), ...skillHits]
  }, [q, enabled, structure, notes, limit, ai, eng])

  return { hits, loading, ready: !!structure }
}

export const LESSON_GROUP: Record<LessonHitKind, string> = { lesson: 'Lessons', subject: 'Subjects', skill: 'Skills' }
export const LESSON_ICON: Record<LessonHitKind, IconName> = { lesson: 'book', subject: 'learn', skill: 'nexus' }
