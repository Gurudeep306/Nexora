/*
  The Courses tree (docs/courses/PLAN.md §3): subjects → chapters → lessons with
  their prerequisite links, laid out at build time (scripts/courses/build-tree.mjs)
  and fetched from /api/courses/tree. Progress is merged in here, on the device:
  a written chapter counts its finished lessons (done only when earned: read to
  the end and the checks answered); any other chapter uses its zone's mastery
  from the Nexus state. Nothing is ever locked: unfinished work is only fainter.
*/
import { useEffect, useMemo, useState } from 'react'
import { useApi } from '@/hooks/useApi'
import { api } from '@/lib/api'
import { useAuth } from '@/context/AuthContext'
import { progressOf, useNotesProgress } from '@/gate/notes/progress'
import { cachedState, loadWeb } from '@/components/nexus/data'
import type { NexusWebState } from '@/components/nexus/types'
import { engineeringHref } from '@/pages/engineering/href'
import { HUB_OPEN } from '@/pages/engineering/release'

export type TreeLesson = { id: string; title: string; href: string; minutes?: number; pages?: number; pyq?: string[]; pyqs?: number }
export type TreeChapter = { id: string; title: string; written: boolean; zone?: number; lessons: TreeLesson[]; at: [number, number] }
export type TreeSubject = {
  id: string
  name: string
  short?: string
  stream: string
  color?: string
  gate?: boolean
  /** Nothing published yet (Nexora Engineering before its first module). */
  soon?: boolean
  at: [number, number]
  lessons: number
  /** Past GATE questions its written lessons cover. */
  pyqs?: number
  written: number
  size: { w: number; h: number }
  links: [string, string][]
  chapters: TreeChapter[]
}
export type CourseTree = {
  version: number
  box: { subject: { w: number; h: number }; chapter: { w: number; h: number } }
  size: { w: number; h: number }
  links: [string, string][]
  streams: { id: string; name: string; hue: string; line?: string }[]
  /** Course tracks: the subjects each GATE paper draws on (content/courses/tracks.json). */
  tracks?: { id: string; name: string; line: string; subjects: string[] }[]
  /** Clusters of related subjects (streams), as boxes on the map's plane. */
  clusters?: { id: string; name: string; line: string; hue: string; x: number; y: number; w: number; h: number; members: number }[]
  subjects: TreeSubject[]
}

/** 0..1 for every chapter, and the subject's share of lessons finished. */
export type SubjectProgress = { chapters: Record<string, number>; done: number; started: boolean }

/** The map without Nexora Engineering while that course is hidden (pages/engineering/release.ts). */
export function visibleTree(t: CourseTree): CourseTree {
  if (HUB_OPEN) return t
  const out = (id: string) => id === 'engineering'
  return {
    ...t,
    subjects: t.subjects.filter((s) => !out(s.id)).map((s) => ({ ...s, links: s.links.filter(([a, b]) => !out(a) && !out(b)) })),
    links: t.links.filter(([a, b]) => !out(a) && !out(b)),
    tracks: t.tracks?.map((k) => ({ ...k, subjects: k.subjects.filter((s) => !out(s)) })),
  }
}

export function useCourseTree() {
  return useApi<CourseTree>(() => api.get<CourseTree>('/api/courses/tree').then(visibleTree), [], { cacheKey: 'courses:tree' })
}

/** Is a written lesson's href (/courses/<subject>/<lesson>, or the older /gate/notes/…)? → [subject, lesson]. */
function notesKey(href: string): [string, string] | null {
  // Not a skill (/courses/<id>/skill/…) and not a DSA lesson (/courses/dsa/…).
  const m = /^\/(?:gate\/notes|courses)\/(?!dsa\/)([^/]+)\/(?!skill(?:\/|$))([^/?#]+)/.exec(href)
  return m ? [m[1], m[2]] : null
}

export function useCourseProgress(tree: CourseTree | null): Record<string, SubjectProgress> {
  const { user } = useAuth()
  const notes = useNotesProgress('*')
  const [state, setState] = useState<NexusWebState | null>(() => (user ? cachedState(user.username) : null))
  useEffect(() => {
    if (!user) return
    let live = true
    loadWeb(false)
      .then(({ state: s }) => live && setState(s))
      .catch(() => {})
    return () => {
      live = false
    }
  }, [user])

  return useMemo(() => {
    const out: Record<string, SubjectProgress> = {}
    if (!tree) return out
    for (const s of tree.subjects) {
      const zones = state?.state.subjects[s.id]?.zones ?? []
      const chapters: Record<string, number> = {}
      let weighted = 0
      let total = 0
      for (const c of s.chapters) {
        let p = 0
        const keys = c.lessons.map((l) => notesKey(l.href)).filter(Boolean) as [string, string][]
        if (keys.length) p = keys.filter(([sub, les]) => progressOf(notes, sub, les).completed).length / keys.length
        else if (c.zone) p = (zones[c.zone - 1]?.[2] ?? 0) / 100
        chapters[c.id] = Math.max(0, Math.min(1, p))
        weighted += chapters[c.id] * Math.max(1, c.lessons.length)
        total += Math.max(1, c.lessons.length)
      }
      const done = total ? weighted / total : 0
      out[s.id] = { chapters, done, started: done > 0 }
    }
    return out
  }, [tree, notes, state])
}

/** Where a subject's page is. */
/** A subject's page. Nexora Engineering lives at /engineering (its /courses address only redirects there). */
export const subjectPage = (id: string) => (id === 'engineering' ? engineeringHref() : `/courses/${encodeURIComponent(id)}`)
