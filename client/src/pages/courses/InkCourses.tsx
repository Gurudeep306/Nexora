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
import { CourseIndex, CourseIndexSkeleton } from '@/components/courses/CourseIndex'
import { useCourseProgress, useCourseTree, type CourseTree, type SubjectProgress } from '@/components/courses/tree'
import { useGateExam } from '@/gate/shell/examStore'
import type { ForgePath } from '@/components/learn/types'
import { STATUS_FILTERS, STATUS_KEY, VIEWS, continueRows, matchesStatus, percent, stateOf, subjectCounts, statusFrom, summaryFact, trackCounts, trackHref, viewFrom, type Position, type StatusFilter } from './coursesData'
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
          <p className="cx-empty">Laying out the map…</p>
        ) : (
          <Suspense fallback={<p className="cx-empty">Laying out the map…</p>}>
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

/** One path (a GATE paper's subjects, or a guided path) as a card: its name, line, size and a bar. */
function PathCard({ title, line, to, facts, share, pct, area }: { title: string; line?: string; to: string; facts: string; share: number | null; pct: string; area: 'gate' | 'learn' }) {
  return (
    <li className="cx-card" data-kind="path" data-area={area}>
      <Link to={to} className="cx-card-link" data-lk-row-link="">
        {title}
      </Link>
      {line && <span className="cx-card-line">{line}</span>}
      <span className="cx-card-facts t-num">
        {facts}
        {share != null && ` · ${pct}`}
      </span>
      {share != null && (
        <span className="cx-bar" aria-hidden>
          <span style={{ inlineSize: `${Math.round(share * 1000) / 10}%` }} />
        </span>
      )}
    </li>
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
  const paths = useApi<ForgePath[]>(() => api.get<{ ok: boolean; paths: ForgePath[] }>('/api/forge/paths').then((r) => r.paths ?? []), [], {
    cacheKey: 'forge:paths',
  })
  const contRef = useRef<HTMLOListElement>(null)
  const pathRef = useRef<HTMLOListElement>(null)
  useRowKeys(contRef)
  useRowKeys(pathRef)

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
                <span className="cx-card-facts t-num">{c.fact}</span>
                <span className="cx-card-go" aria-hidden>
                  Continue
                  <Icon icon={ArrowRight} size={16} />
                </span>
              </li>
            ))}
          </ol>
        </section>
      )}
      <section className="cx-group" aria-labelledby="cx-paths">
        <h2 id="cx-paths" className="cx-h2">
          Paths
        </h2>
        <ol ref={pathRef} className="cx-cards" data-cols="3">
          {(tree.tracks ?? []).map((t) => {
            const c = trackCounts(t.subjects, tree.subjects, progress)
            return (
              <PathCard
                key={t.id}
                title={t.name}
                line={t.line}
                to={trackHref(t.id)}
                facts={`${t.subjects.length} subjects`}
                share={signedIn ? (c.total ? c.done / c.total : 0) : null}
                pct={percent(c.done, c.total)}
                area="gate"
              />
            )
          })}
          {(paths.data ?? []).map((p) => (
            <PathCard
              key={p.id}
              title={p.title}
              line={p.description}
              to={`/courses?view=paths&path=${encodeURIComponent(p.id)}`}
              facts={`${p.milestones.length} steps`}
              share={signedIn ? Math.max(0, Math.min(1, p.progress / 100)) : null}
              pct={`${Math.round(p.progress)}%`}
              area="learn"
            />
          ))}
        </ol>
      </section>
      <div className="cx-subjects-head">
        <h2 className="cx-h2 sr-only">Subjects</h2>
        {signedIn && <Segmented label="Show subjects" size="sm" value={status} onValueChange={setStatus} options={STATUS_FILTERS} />}
      </div>
      {anyShown ? (
        <CourseIndex tree={tree} progress={progress} signedOut={!signedIn} status={signedIn ? status : 'all'} />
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
