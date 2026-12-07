/*
  "Learning" on your own profile (owner's ask, 2026-12: the profile shows what
  the site is about): the courses you are in, how far each is, and the lessons
  you have finished. From the same progress the Courses map lights; nothing
  invented. Your own profile only (progress is private to you).
*/
import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { useCourseProgress, useCourseTree, subjectPage } from '@/components/courses/tree'
import { progressOf, useNotesProgress } from '@/gate/notes/progress'
import { Folio } from './Notebook'

const pct = (n: number) => `${Math.round(n * 100)}%`

export function LearningCard({ className }: { className?: string }) {
  const tree = useCourseTree()
  const progress = useCourseProgress(tree.data ?? null)
  const notes = useNotesProgress('*')
  const view = useMemo(() => {
    const t = tree.data
    if (!t) return null
    const going = t.subjects
      .map((s) => ({ s, d: progress[s.id]?.done ?? 0 }))
      .filter((x) => x.d > 0)
      .sort((a, b) => (b.d < 1 ? 1 : 0) - (a.d < 1 ? 1 : 0) || b.d - a.d)
    let lessons = 0
    for (const s of t.subjects)
      for (const c of s.chapters)
        for (const l of c.lessons) {
          const m = /^\/courses\/(?!dsa\/)([^/]+)\/(?!skill(?:\/|$))([^/?#]+)/.exec(l.href)
          if (m && progressOf(notes, m[1], m[2]).completed) lessons++
        }
    return { going, lessons, finished: going.filter((x) => x.d >= 1).length }
  }, [tree.data, progress, notes])

  return (
    <Folio
      kicker="Learning"
      title="Courses"
      className={className}
      action={
        <Link to="/courses" className="pf-panel-action">
          All courses
        </Link>
      }
    >
      {!view ? (
        <p className="text-sm text-text-muted">Loading your courses…</p>
      ) : view.going.length === 0 ? (
        <p className="text-sm text-text-secondary">
          No course started yet. Open any subject in{' '}
          <Link to="/courses" className="text-accent-brand hover:underline">
            Courses
          </Link>{' '}
          and its lessons light up here as you finish them.
        </p>
      ) : (
        <>
          <dl className="pf-learn-figures">
            <div>
              <dt>Courses under way</dt>
              <dd>{view.going.length - view.finished}</dd>
            </div>
            <div>
              <dt>Courses finished</dt>
              <dd>{view.finished}</dd>
            </div>
            <div>
              <dt>Lessons finished</dt>
              <dd>{view.lessons}</dd>
            </div>
          </dl>
          <ul className="pf-learn-list">
            {view.going.slice(0, 5).map(({ s, d }) => (
              <li key={s.id}>
                <Link to={subjectPage(s.id)} className="pf-learn-row" style={{ ['--pf-tone' as string]: s.color || 'var(--color-accent-brand)' }}>
                  <span className="min-w-0 flex-1">
                    <span className="pf-learn-name">{s.name}</span>
                    <span className="pf-learn-bar" aria-hidden="true">
                      <span style={{ width: pct(d) }} />
                    </span>
                  </span>
                  <span className="pf-learn-pct">{pct(d)}</span>
                  <ArrowRight className="size-3.5 shrink-0 text-text-muted" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </Folio>
  )
}
