/*
  "Your path" on Home (docs/courses/PLAN.md §7): Home joined to Courses.
  - the subject you are on, drawn as its own chapter web (the same web the
    Courses map shows), lit as you finish chapters;
  - the chapter you are in: lessons done of its lessons, and the next one;
  - today's plan (the steps Home already works out from real data);
  - past GATE questions waiting from lessons you have finished.
  Everything comes from real progress; nothing is invented, nothing locked.
*/
import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ClipboardCheck } from 'lucide-react'
import { useApi } from '@/hooks/useApi'
import { api } from '@/lib/api'
import { useNotesProgress, progressOf } from '@/gate/notes/progress'
import { MiniWeb } from '@/components/courses/MiniWeb'
import { useCourseProgress, useCourseTree, type TreeChapter, type TreeSubject } from '@/components/courses/tree'
import type { Step } from './today-data'

type Waiting = { count: number; lessons: number; items: { id: string; lesson: string; lessonTitle: string }[] }

/** /courses/<subject>[/…] → subject id. */
const subjectOf = (to: string | undefined) => /^\/courses\/([^/?#]+)/.exec(to ?? '')?.[1] ?? null

export function YourPath({ focusTo, steps }: { focusTo?: string; steps: Step[] }) {
  const tree = useCourseTree()
  const progress = useCourseProgress(tree.data ?? null)
  const notes = useNotesProgress()
  const waiting = useApi<Waiting & { ok: boolean }>(() => api.get('/api/gate/me/waiting'), [], { cacheKey: 'gate:waiting' })

  // The subject you are on: the one you are reading now, else the furthest along.
  const subject: TreeSubject | null = useMemo(() => {
    const t = tree.data
    if (!t) return null
    const id = subjectOf(focusTo)
    const byFocus = id ? t.subjects.find((s) => s.id === id) : null
    if (byFocus) return byFocus
    let best: TreeSubject | null = null
    let at = 0
    for (const s of t.subjects) {
      const d = progress[s.id]?.done ?? 0
      if (d > at && d < 1) {
        best = s
        at = d
      }
    }
    return best
  }, [tree.data, focusTo, progress])

  // The chapter you are in: the first not finished; its next lesson not done.
  const chapter: TreeChapter | null = useMemo(() => {
    if (!subject) return null
    const p = progress[subject.id]?.chapters ?? {}
    return subject.chapters.find((c) => (p[c.id] ?? 0) < 1) ?? subject.chapters[subject.chapters.length - 1] ?? null
  }, [subject, progress])
  const lessonDone = (href: string) => {
    const m = /^\/courses\/(?!dsa\/)([^/]+)\/(?!skill(?:\/|$))([^/?#]+)/.exec(href)
    return m ? progressOf(notes, m[1], m[2]).completed : false
  }
  const done = chapter ? chapter.lessons.filter((l) => lessonDone(l.href)).length : 0
  const next = chapter?.lessons.find((l) => !lessonDone(l.href)) ?? null
  const w = waiting.data
  // When the first step is about this subject, it names the real next lesson
  // (the older skill-based guess can point at a lesson already finished).
  const plan = steps.slice(0, 3).map((st, i) =>
    i === 0 && subject && next && subjectOf(st.to) === subject.id ? { line: `Next in ${subject.name}: ${next.title}.`, cta: 'Continue learning', to: next.href } : st,
  )

  if (!subject && !plan.length && !w?.count) return null
  return (
    <section className="yp ui-solid" aria-label="Your path">
      {subject && chapter && (
        <div className="yp-web">
          <p className="hb-kicker">Your path · {subject.name}</p>
          <Link to={`/courses/${subject.id}`} className="yp-web-figure" aria-label={`${subject.name}: its chapters, lit as you finish them`}>
            <MiniWeb subject={subject} progress={progress[subject.id]?.chapters} width={300} height={110} />
          </Link>
          <p className="yp-chapter">
            <span className="yp-chapter-title">{chapter.title}</span>
            <span className="yp-chapter-meta">
              {done} of {chapter.lessons.length} lessons done
            </span>
          </p>
          <div className="yp-bar" aria-hidden="true">
            <span style={{ width: `${chapter.lessons.length ? (done / chapter.lessons.length) * 100 : 0}%` }} />
          </div>
          {next && (
            <Link to={next.href} className="yp-next">
              Next: {next.title} <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          )}
        </div>
      )}
      <div className="yp-side">
        {plan.length > 0 && (
          <div>
            <p className="hb-kicker">Today</p>
            <ol className="yp-plan">
              {plan.map((s, i) => (
                <li key={`${s.to}-${i}`}>
                  <span className="yp-plan-n" aria-hidden="true">
                    {i + 1}
                  </span>
                  <span className="min-w-0 flex-1">{s.line}</span>
                  <Link to={s.to} className="yp-plan-go">
                    {s.cta}
                  </Link>
                </li>
              ))}
            </ol>
          </div>
        )}
        {w && w.count > 0 && (
          <Link to={`/gate/practice?ids=${w.items.map((x) => encodeURIComponent(x.id)).join(',')}`} className="yp-waiting">
            <ClipboardCheck className="size-4" aria-hidden="true" />
            <span className="min-w-0 flex-1">
              <strong>{w.count} past GATE questions</strong> are waiting from {w.lessons === 1 ? 'the lesson' : `the ${w.lessons} lessons`} you finished
            </span>
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        )}
      </div>
    </section>
  )
}
