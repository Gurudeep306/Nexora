/*
  A lesson's place in its chapter (PLAN §4: "each lesson shows its chapter's
  tree at the top"): the chapter's lessons in reading order, joined by a thin
  line; finished ones lit in the subject's tone, this one marked, the rest
  quiet. Every lesson is one tap away; nothing is locked.
*/
import { Link } from 'react-router-dom'
import { progressOf, useNotesProgress } from '@/gate/notes/progress'
import { useCourseTree } from './tree'
import './courses.css'

export function ChapterTrail({ subject, lesson, dotsOnly }: { subject: string; lesson: string; dotsOnly?: boolean }) {
  const tree = useCourseTree()
  const notes = useNotesProgress()
  const s = tree.data?.subjects.find((x) => x.id === subject)
  const ci = s?.chapters.findIndex((c) => c.lessons.some((l) => l.id === lesson)) ?? -1
  // Keep the trail's room while the course tree loads, so the lesson's title
  // does not jump down when it arrives (CLS; docs/redesign/perf-budget.md).
  if (!tree.data && tree.loading) return <div className="ct ct-wait" aria-hidden="true" />
  if (!s || ci < 0) return null
  const c = s.chapters[ci]!
  return (
    <nav className="ct" aria-label={`Chapter ${ci + 1}: ${c.title}`} style={{ ['--cm-tone' as string]: s.color || 'var(--color-accent-brand)' }}>
      {!dotsOnly && (
        <Link to={`/courses/${s.id}`} className="ct-chapter">
          Chapter {ci + 1} · {c.title}
        </Link>
      )}
      <ol className="ct-trail">
        {c.lessons.map((l, i) => {
          const done = progressOf(notes, subject, l.id).completed
          const here = l.id === lesson
          return (
            <li key={l.id} data-done={done || undefined} data-here={here || undefined}>
              <Link to={l.href} className="ct-dot" aria-current={here ? 'page' : undefined} title={l.title}>
                <span className="sr-only">
                  Lesson {i + 1}: {l.title}
                  {done ? ', finished' : ''}
                </span>
              </Link>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
