/*
  The paper's lessons, subject by subject (GATE → Lessons): how far you are,
  each chapter, the next lesson and the subject's past questions. Shared by
  today's page and the Ink page so both show the same numbers. The numbers
  come from the course tree and progress the Courses map uses.
*/
import { useMemo } from 'react'
import { useCourseProgress, useCourseTree, type TreeSubject } from '@/components/courses/tree'
import { subsetTree } from '@/components/courses/subsetTree'
import { progressOf, useNotesProgress } from '@/gate/notes/progress'
import { useTopicCounts } from '@/gate/shell/useGateData'

/** A course subject's past questions in the GATE bank: its lessons' own PYQ topics first, then the paper's naming. */
const GATE_ID: Record<'CSE' | 'DA', Record<string, string>> = {
  CSE: { dsa: 'pds', c: 'pds', dbms: 'db' },
  DA: { dsa: 'pdsa', algo: 'pdsa', python: 'pdsa', dbms: 'dbw' },
}
function gateSubjectOf(s: TreeSubject, exam: 'CSE' | 'DA'): string {
  const fromLessons = s.chapters.flatMap((c) => c.lessons.flatMap((l) => l.pyq ?? [])).map((t) => t.split('/')[0])[0]
  return GATE_ID[exam][s.id] ?? fromLessons ?? s.id
}

export function useGateLessons(exam: 'CSE' | 'DA') {
  const tree = useCourseTree()
  const progress = useCourseProgress(tree.data ?? null)
  const notes = useNotesProgress('*')
  const facets = useTopicCounts(exam)
  const bankData = facets.data?.subject
  const trackIds = useMemo(() => tree.data?.tracks?.find((x) => x.id === (exam === 'DA' ? 'gate-da' : 'gate-cse'))?.subjects ?? [], [tree.data, exam])
  const gateTree = useMemo(() => (tree.data && trackIds.length ? subsetTree(tree.data, trackIds) : null), [tree.data, trackIds])
  const view = useMemo(() => {
    const t = tree.data
    if (!t) return null
    const bank = bankData ?? {}
    const track = t.tracks?.find((x) => x.id === (exam === 'DA' ? 'gate-da' : 'gate-cse'))
    const byId = new Map(t.subjects.map((s) => [s.id, s]))
    const subjects = (track?.subjects ?? []).map((id) => byId.get(id)).filter((s): s is TreeSubject => !!s)
    const rows = subjects.map((s) => {
      const p = progress[s.id]
      const done = p?.done ?? 0
      // Written lessons count one by one; a skill chapter by its share done.
      const isDone = (href: string, chapterId: string) => {
        const m = /^\/courses\/(?!dsa\/)([^/]+)\/(?!skill(?:\/|$))([^/?#]+)/.exec(href)
        return m ? progressOf(notes, m[1], m[2]).completed : (p?.chapters[chapterId] ?? 0) >= 1
      }
      let finished = 0
      let next: { title: string; href: string } | null = null
      const chapters = s.chapters.map((c) => {
        const doneHere = c.lessons.filter((l) => isDone(l.href, c.id)).length
        finished += doneHere
        if (!next) {
          const l = c.lessons.find((x) => !isDone(x.href, c.id))
          if (l) next = { title: l.title, href: l.href }
        }
        return { id: c.id, title: c.title, total: c.lessons.length, done: doneHere, share: p?.chapters[c.id] ?? (c.lessons.length ? doneHere / c.lessons.length : 0) }
      })
      const gid = gateSubjectOf(s, exam)
      return { s, done, finished, total: s.lessons, chapters, next: next as { title: string; href: string } | null, gid, pyqs: bank[gid] ?? 0 }
    })
    const lessons = rows.reduce((n, r) => n + r.total, 0)
    const finished = rows.reduce((n, r) => n + r.finished, 0)
    const started = rows.filter((r) => r.done > 0 && r.done < 1)
    // Where to pick up: the subject you are furthest into that is not finished.
    const resume = [...started].sort((a, b) => b.done - a.done)[0] ?? null
    return { track, rows, lessons, finished, started: started.length, complete: rows.filter((r) => r.done >= 1).length, resume }
  }, [tree.data, progress, notes, exam, bankData])
  return { view, gateTree, progress }
}
