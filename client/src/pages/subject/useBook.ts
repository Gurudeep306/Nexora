/*
  A subject's book under Nexora Ink (docs/redesign/03-learn.md §D1): the
  written notes' chapters or the DSA course's units, in one shape, so both
  look identical. Data and progress come from the same places as the old
  book (components/nexus/SubjectBook.tsx).
*/
import { useMemo } from 'react'
import { borrows, lessonHref, notesApi } from '@/gate/notes/api'
import { useApi } from '@/hooks/useApi'
import { progressOf, useNotesProgress } from '@/gate/notes/progress'
import { DSA_TOPICS, DSA_UNITS } from '@/learn/content/dsa/syllabus'
import { isDone, useProgress } from '@/learn/progress'
import { CHECKS_TO_FINISH } from '@/components/learn-kit'
import { pagesRead } from '@/pages/learn-ink/topicProgress'
import type { BookChapter } from './subjectData'

export interface BookData {
  chapters: BookChapter[]
  loading: boolean
  error: string | null
  retry: () => void
}

/** The written lessons of a notes subject (`notesId`), or the DSA course when `dsa`. */
export function useBook(dsa: boolean, notesId: string | null): BookData {
  // The same cache key as useSubjectTree, so the old book and the reader share it; skipped for DSA.
  const tree = useApi(() => notesApi.tree(notesId!), [notesId], { cacheKey: `gate:notes:tree:${notesId}`, skip: dsa || !notesId })
  const notes = useNotesProgress(borrows(tree.data) ? '*' : (notesId ?? undefined))
  const { items } = useProgress()

  const chapters = useMemo<BookChapter[]>(() => {
    if (dsa) {
      const doneKeys = Object.keys(items).filter((k) => isDone(items[k]))
      return DSA_UNITS.map((u, ui) => ({
        id: u.id,
        n: ui + 1,
        title: u.title,
        lessons: DSA_TOPICS.filter((t) => t.unit === u.id).map((t) => {
          const pages = t.pages ?? 0
          const read = pagesRead(doneKeys, t.id)
          return {
            id: t.id,
            title: t.title,
            href: t.load ? `/courses/dsa/${t.id}` : null,
            pages,
            read,
            done: !!t.load && pages > 0 && read >= pages,
            started: read > 0,
          }
        }),
      })).filter((c) => c.lessons.length)
    }
    if (!notesId || !tree.data) return []
    return tree.data.chapters.map((c) => ({
      id: c.id,
      n: c.n,
      title: c.title,
      lessons: c.lessons.map((l) => {
        const p = progressOf(notes, l.subject ?? notesId, l.id)
        return {
          id: l.id,
          title: l.title,
          href: lessonHref(notesId, l),
          minutes: l.est_minutes || undefined,
          // Done only when earned: read to the end and CHECKS_TO_FINISH checks answered (all when fewer).
          checks: Math.min(CHECKS_TO_FINISH, l.practiceCount ?? 0),
          done: p.completed,
          started: p.scrollPct > 3, // as in the lesson sidebar: opening a lesson is not starting it
        }
      }),
    }))
  }, [dsa, notesId, tree.data, notes, items])

  return {
    chapters,
    loading: !dsa && !!notesId && !tree.data && !tree.error,
    error: !dsa && notesId && !tree.data ? (tree.error ?? null) : null,
    retry: tree.refetch,
  }
}
