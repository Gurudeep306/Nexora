/*
  Courses (/courses): every subject on one map, with its chapters as its own
  small web, lit as you finish them (docs/courses/PLAN.md §2–3). The map is the
  default on wide screens; the list (the same tree as an accessible outline)
  is the default on phones and one tap away everywhere.
*/
import { lazy, Suspense, useEffect, useMemo } from 'react'
import { useInk } from '@/lib/ink'
import { IndexTemplate } from '@/components/page/templates'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { ErrorState, LoadingBlock, PageHeader, Tabs } from '@/components/ui'
import { TutorialsPanel } from '@/components/learn/TutorialsPanel'
import { PathsPanel } from '@/components/learn/PathsPanel'
import { LessonFinder } from '@/components/learn/LessonFinder'
import { RanksPanel } from '@/components/courses/RanksPanel'
import { subjectPage, useCourseProgress, useCourseTree, type CourseTree, type SubjectProgress } from '@/components/courses/tree'
import '@/components/courses/courses.css'
import { useGateExam } from '@/gate/shell/examStore'

// React Flow and the map load as their own chunk, only when the map is shown.
const CourseMap = lazy(() => import('@/components/courses/CourseMap'))
// Courses under Nexora Ink (docs/redesign/03-learn.md §C): its own chunk, only for the new look.
const InkCourses = lazy(() => import('./courses/InkCourses'))

const pct = (n: number) => `${Math.round(n * 100)}%`

function CourseList({ tree, progress, only }: { tree: CourseTree; progress: Record<string, SubjectProgress>; only: Set<string> | null }) {
  const subjects = only ? tree.subjects.filter((s) => only.has(s.id)) : tree.subjects
  const streams = tree.streams.filter((st) => subjects.some((s) => s.stream === st.id))
  return (
    <div>
      {streams.map((st) => (
        <section key={st.id} className="cl-stream" aria-labelledby={`cl-${st.id}`}>
          <h2 id={`cl-${st.id}`}>{st.name}</h2>
          <div className="cl-grid">
            {subjects
              .filter((s) => s.stream === st.id)
              .map((s) => {
                const p = progress[s.id]
                const d = p?.done ?? 0
                return (
                  <article key={s.id} className="cl-subject ui-solid" data-state={d >= 1 ? 'done' : d > 0 ? 'going' : 'new'} style={{ ['--cl-tone' as string]: s.color }}>
                    <div className="cl-subject-head">
                      <Link to={subjectPage(s.id)}>{s.name}</Link>
                      <span className="text-[12px] text-text-muted">{d > 0 ? pct(d) : s.pyqs ? `${s.lessons} lessons · ${s.pyqs} GATE Qs` : `${s.lessons} lessons`}</span>
                    </div>
                    <ol className="cl-chapters" aria-label={`${s.name} chapters`}>
                      {s.chapters.map((c) => {
                        const cp = p?.chapters[c.id] ?? 0
                        return (
                          <li key={c.id} data-done={cp >= 1 || undefined} data-going={(cp > 0 && cp < 1) || undefined}>
                            <span className="cl-dot" aria-hidden="true" />
                            <span className="min-w-0 truncate">{c.title}</span>
                            <span className="sr-only">{cp >= 1 ? ', finished' : cp > 0 ? `, ${pct(cp)} done` : ''}</span>
                          </li>
                        )
                      })}
                    </ol>
                  </article>
                )
              })}
          </div>
        </section>
      ))}
    </div>
  )
}

export default function CoursesPage() {
  const ink = useInk()
  if (ink)
    return (
      <Suspense fallback={<IndexTemplate.Skeleton />}>
        <InkCourses />
      </Suspense>
    )
  return <ClassicCourses />
}

function ClassicCourses() {
  const tree = useCourseTree()
  const progress = useCourseProgress(tree.data ?? null)
  const [params, setParams] = useSearchParams()
  const narrow = typeof window !== 'undefined' && window.matchMedia('(max-width: 640px)').matches
  type View = 'map' | 'list' | 'ranks' | 'tutorials' | 'paths'
  const VIEWS: View[] = ['map', 'list', 'ranks', 'tutorials', 'paths']
  // The view comes from the address every time (not only on first open), so the
  // Dock's Courses, Back and ?view= links always show the view they name.
  const asked = params.get('view') as View | null
  const view: View = asked && VIEWS.includes(asked) ? asked : narrow ? 'list' : 'map'
  const setView = (v: string) => {
    const next = (VIEWS as string[]).includes(v) ? (v as View) : 'map'
    setParams((p) => {
      p.set('view', next)
      return p
    })
  }
  // A GATE paper's lessons live in GATE now (owner, 2026-12: /gate/lessons);
  // an old Courses link filtered to a paper goes there, on that paper.
  const trackId = params.get('track')
  const [, setExam] = useGateExam()
  const navigate = useNavigate()
  useEffect(() => {
    if (trackId !== 'gate-cse' && trackId !== 'gate-da') return
    setExam(trackId === 'gate-da' ? 'DA' : 'CSE')
    navigate('/gate/lessons', { replace: true })
  }, [trackId, setExam, navigate])
  const summary = useMemo(() => {
    const t = tree.data
    if (!t) return null
    const lessons = t.subjects.reduce((n, s) => n + s.lessons, 0)
    const chapters = t.subjects.reduce((n, s) => n + s.chapters.length, 0)
    return `${t.subjects.length} subjects · ${chapters} chapters · ${lessons} lessons, linked by what each needs first.`
  }, [tree.data])

  return (
    <div className="mx-auto w-full max-w-[1400px] px-4 py-6 sm:px-6">
      <PageHeader
        icon="map"
        title="Courses"
        subtitle={summary ?? 'Every subject, chapter and lesson on one map.'}
        actions={<LessonFinder className="w-full sm:w-72" />}
      />
      <Tabs
        className="mb-4"
        variant="pill"
        items={[
          { id: 'map', label: 'Map' },
          { id: 'list', label: 'List' },
          { id: 'ranks', label: 'Ranks' },
          { id: 'tutorials', label: 'Tutorials' },
          { id: 'paths', label: 'Guided paths' },
        ]}
        active={view}
        onChange={setView}
      />
      {view === 'ranks' ? (
        <RanksPanel />
      ) : view === 'tutorials' ? (
        <TutorialsPanel />
      ) : view === 'paths' ? (
        <PathsPanel />
      ) : tree.error ? (
        <ErrorState message="Could not load the courses. Check your connection and try again." onRetry={tree.refetch} />
      ) : !tree.data ? (
        <LoadingBlock rows={8} />
      ) : view === 'map' ? (
        <Suspense fallback={<LoadingBlock rows={8} />}>
          <CourseMap tree={tree.data} progress={progress} />
        </Suspense>
      ) : (
        <CourseList tree={tree.data} progress={progress} only={null} />
      )}
    </div>
  )
}
