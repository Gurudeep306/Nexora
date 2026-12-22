/*
  Courses under Nexora Ink (docs/redesign/03-learn.md §C): one header and
  five views in the address (?view=index|map|ranks|tutorials|paths). Index
  is the default on every screen (D28): Continue, Paths, then every subject
  by stream with one progress number each (§C1). Map keeps today's canvas
  until its own pull request (§C2); Ranks, Tutorials and Guided paths are
  §C3–§C5.

  Premium polish (docs/redesign/polish/research/courses-index.md): Continue
  and Paths are cards, and the subjects are cards in a grid (CourseIndex).
*/
import { PageLoading } from '@/components/page/Loading'
import { lazy, Suspense, useEffect, useMemo, useRef } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useApi } from '@/hooks/useApi'
import { api } from '@/lib/api'
import { useAuth } from '@/context/AuthContext'
import { PageHeader } from '@/components/page/PageHeader'
import { ErrorRow } from '@/components/page/ErrorRow'
import { IndexTemplate } from '@/components/page/templates'
import { Segmented } from '@/components/sc/segmented'
import { Button } from '@/components/sc/button'
import { useRowKeys } from '@/components/learn-kit'
import { Link } from 'react-router-dom'
import { Icon } from '@/components/icon/Icon'
import { ArrowRight } from '@/components/icon/lucide'
import { LessonFinder } from '@/components/learn/LessonFinder'
import { CourseIndexSkeleton } from '@/components/courses/CourseIndex'
import { CourseShelf } from '@/components/courses/CourseShelf'
import { useCourseProgress, useCourseTree, type CourseTree, type SubjectProgress } from '@/components/courses/tree'
import { useGateExam } from '@/gate/shell/examStore'
import { STATUS_FILTERS, STATUS_KEY, VIEWS, continueRows, matchesStatus, stateOf, subjectCounts, statusFrom, summaryFact, viewFrom, type Position, type StatusFilter } from './coursesData'
import './courses-ink.css'

const CourseMap = lazy(() => import('@/components/courses/CourseMap'))
const RanksView = lazy(() => import('./RanksView'))
const TutorialsView = lazy(() => import('./TutorialsView'))
const PathsView = lazy(() => import('./PathsView'))

function readStored(): string | null {
  try {
    return localStorage.getItem(STATUS_KEY)
  } catch {
    return null
  }
}

export default function InkCourses() {
  const { user } = useAuth()
  const tree = useCourseTree()
  const progress = useCourseProgress(tree.data ?? null)
  const [params, setParams] = useSearchParams()
  const view = viewFrom(params.get('view'))
  const navigate = useNavigate()

  // A GATE paper's lessons live in GATE (owner, 2026-12): old ?track= links go there.
  const trackId = params.get('track')
  const [, setExam] = useGateExam()
  useEffect(() => {
    if (trackId !== 'gate-cse' && trackId !== 'gate-da') return
    setExam(trackId === 'gate-da' ? 'DA' : 'CSE')
    navigate('/gate/lessons', { replace: true })
  }, [trackId, setExam, navigate])

  const fact = tree.data ? summaryFact(tree.data.subjects) : 'Every subject, chapter and lesson.'
  // Tabs keep nothing but the view: each view's own filters belong to it.
  const tabs = VIEWS.map((v) => ({ label: v.label, to: v.id === 'index' ? '/courses' : `/courses?view=${v.id}`, current: v.id === view }))

  return (
    <IndexTemplate
      variant="default"
      className="cx"
      header={<PageHeader title="Courses" fact={fact} secondary={<LessonFinder className="cx-finder" />} tabs={tabs} />}
    >
      {view === 'index' ? (
        tree.error && !tree.data ? (
          <ErrorRow message="Couldn't load the courses." onRetry={tree.refetch} />
        ) : !tree.data ? (
          <CourseIndexSkeleton />
        ) : (
          <IndexView tree={tree.data} progress={progress} signedIn={!!user} saved={!!tree.error} onRetry={tree.refetch} status={statusFrom(params.get('status'), readStored())} setParams={setParams} />
        )
      ) : view === 'map' ? (
        tree.error && !tree.data ? (
          <ErrorRow message="Couldn't load the courses." onRetry={tree.refetch} />
        ) : !tree.data ? (
          <PageLoading label="Laying out the map" />
        ) : (
          <Suspense fallback={<PageLoading label="Laying out the map" />}>
            <div className="cx-map">
              <CourseMap tree={tree.data} progress={progress} />
            </div>
          </Suspense>
        )
      ) : (
        <Suspense fallback={<CourseIndexSkeleton />}>{view === 'ranks' ? <RanksView /> : view === 'tutorials' ? <TutorialsView /> : <PathsView />}</Suspense>
      )}
    </IndexTemplate>
  )
}

function IndexView({
  tree,
  progress,
  signedIn,
  saved,
  onRetry,
  status,
  setParams,
}: {
  tree: CourseTree
  progress: Record<string, SubjectProgress>
  signedIn: boolean
  saved: boolean
  onRetry: () => void
  status: StatusFilter
  setParams: ReturnType<typeof useSearchParams>[1]
}) {
  const setStatus = (s: StatusFilter) => {
    try {
      localStorage.setItem(STATUS_KEY, s)
    } catch {
      /* private mode: the address still holds it */
    }
    setParams(
      (p) => {
        if (s === 'all') p.delete('status')
        else p.set('status', s)
        return p
      },
      { replace: true },
    )
  }
  const positions = useApi<{ positions: Position[] }>(() => api.get('/api/me/reading-positions', { query: { limit: 8 } }), [], {
    skip: !signedIn,
    cacheKey: 'reading:recent',
  })
  const cont = useMemo(() => continueRows(positions.data?.positions ?? [], tree.subjects), [positions.data, tree.subjects])
  const contRef = useRef<HTMLOListElement>(null)
  useRowKeys(contRef)

  // Does any subject pass the filter? (The index hides empty streams itself.)
  const anyShown = !signedIn || tree.subjects.some((s) => matchesStatus(stateOf(subjectCounts(s, progress[s.id])), status))

  return (
    <div className="cx-index">
      {saved && (
        <p className="cx-saved">
          Saved copy. <Button variant="link" size="sm" onClick={onRetry}>Retry</Button>
        </p>
      )}
      {signedIn && cont.length > 0 && (
        <section className="cx-group" aria-labelledby="cx-continue">
          <h2 id="cx-continue" className="cx-h2">
            Continue
          </h2>
          <ol ref={contRef} className="cx-cards" data-cols="3">
            {cont.map((c) => (
              <li key={c.key} className="cx-card" data-kind="continue">
                <span className="cx-card-kicker">{c.crumb}</span>
                <Link to={c.to} className="cx-card-link" data-lk-row-link="">
                  {c.title}
                </Link>
                {c.place && <span className="cx-card-line">{c.place}</span>}
                <span className="cx-card-read">
                  <span className="cx-bar" aria-hidden>
                    <span style={{ inlineSize: `${Math.round(c.share * 100)}%` }} />
                  </span>
                  <span className="cx-card-facts t-num">{c.fact}</span>
                </span>
                <span className="cx-card-go" aria-hidden>
                  Continue
                  <Icon icon={ArrowRight} size={16} />
                </span>
              </li>
            ))}
          </ol>
        </section>
      )}
      <h2 className="cx-h2 sr-only">Subjects</h2>
      {anyShown ? (
        <CourseShelf tree={tree} progress={progress} signedOut={!signedIn} status={signedIn ? status : 'all'} filter={signedIn ? <Segmented label="Show subjects" size="sm" value={status} onValueChange={setStatus} options={STATUS_FILTERS} /> : undefined} />
      ) : (
        <p className="cx-empty">
          {status === 'going' ? 'No subjects in progress yet. Start one from the list.' : status === 'done' ? 'No subjects finished yet.' : 'Every subject has been started.'}{' '}
          <Button variant="link" size="sm" onClick={() => setStatus('all')}>
            Show all
          </Button>
        </p>
      )}
    </div>
  )
}
