/*
  GATE → Lessons (owner's ask, 2026-12: the paper's lessons live inside GATE,
  not as a filter on Courses). Every subject of the chosen paper (GATE CSE or
  DA, content/courses/tracks.json) in syllabus order, each with how far you
  are, its chapters, the next lesson one click away and its past questions.
  The lessons themselves open in the reader; the numbers come from the same
  course tree and progress the Courses map uses, so they always agree.
*/
import { useInk } from '@/lib/ink'
import GateLessonsInk from './ink/GateLessonsInk'
import { lazy, Suspense } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowRight, BookOpen, CheckCircle2 } from 'lucide-react'
import { LoadingBlock, Skeleton, Tabs } from '@/components/ui'
import { GateShell } from '@/gate/shell/GateShell'
import { useGateExam } from '@/gate/shell/examStore'
import { practiceLink } from '@/gate/shell/links'
import { subjectPage } from '@/components/courses/tree'
import { useGateLessons } from '@/gate/lessons/useGateLessons'
import './gate-lessons.css'

// The map (React Flow) loads only when its view is opened.
const CourseMap = lazy(() => import('@/components/courses/CourseMap'))

const pct = (x: number) => `${Math.round(x * 100)}%`

/** Nexora Ink (04 §3.12) or today's look, by the site switch. */
export default function GateLessonsPage() {
  return useInk() ? <GateLessonsInk /> : <GateLessonsOld />
}

function GateLessonsOld() {
  const [exam] = useGateExam()
  const { view, gateTree, progress } = useGateLessons(exam)
  // Two ways to see the paper: its subjects as cards, or the Courses map cut
  // down to just them and the links between them (?view=map).
  const [params, setParams] = useSearchParams()
  const mapView = params.get('view') === 'map'
  const setMapView = (on: boolean) =>
    setParams((p) => {
      if (on) p.set('view', 'map')
      else p.delete('view')
      return p
    })

  return (
    <GateShell title="Lessons" subtitle={view?.track?.line ?? 'Every subject on your paper, chapter by chapter.'}>
      {!view ? (
        <div className="gl-grid">
          {Array.from({ length: 6 }, (_, i) => (
            <Skeleton key={i} className="h-56 rounded-2xl" />
          ))}
        </div>
      ) : (
        <>
          <section className="gl-top" aria-label="Your lessons">
            <div className="gl-figure ui-solid">
              <p className="gl-kicker">Lessons finished</p>
              <p className="gl-n">
                {view.finished}
                <span> / {view.lessons}</span>
              </p>
              <span className="gl-bar" aria-hidden="true">
                <span style={{ width: pct(view.lessons ? view.finished / view.lessons : 0) }} />
              </span>
            </div>
            <div className="gl-figure ui-solid">
              <p className="gl-kicker">Subjects</p>
              <p className="gl-n">
                {view.complete}
                <span>
                  {' '}
                  finished · {view.started} under way · {view.rows.length} in all
                </span>
              </p>
            </div>
            <div className="gl-figure gl-resume ui-solid">
              <p className="gl-kicker">{view.resume ? `Pick up in ${view.resume.s.name}` : 'Start here'}</p>
              {(() => {
                const r = view.resume ?? view.rows[0]
                const n = r?.next
                return n ? (
                  <Link to={n.href} className="gl-resume-link">
                    <span className="gl-resume-title text-text-primary">{n.title}</span>
                    <ArrowRight className="size-4 shrink-0" aria-hidden="true" />
                  </Link>
                ) : (
                  <p className="text-sm text-text-secondary">Every lesson on your paper is done.</p>
                )
              })()}
            </div>
          </section>

          <Tabs
            className="mb-4"
            variant="pill"
            items={[
              { id: 'cards', label: 'Subjects' },
              { id: 'map', label: 'Map' },
            ]}
            active={mapView ? 'map' : 'cards'}
            onChange={(id) => setMapView(id === 'map')}
          />
          {mapView ? (
            gateTree && (
              <>
                <p className="gl-map-line">Your paper's subjects and what each needs first. Drag a box, zoom in, or open a subject.</p>
                <Suspense fallback={<LoadingBlock rows={8} />}>
                  <CourseMap key={exam} tree={gateTree} progress={progress} />
                </Suspense>
              </>
            )
          ) : (
            <ul className="gl-grid" aria-label={`${view.track?.name ?? 'GATE'} subjects`}>
              {view.rows.map((r) => (
                <li key={r.s.id} className="gl-card ui-solid" style={{ ['--gl-tone' as string]: r.s.color || 'var(--color-accent-brand)' }}>
                  <div className="gl-head">
                    <span className="gl-dot" aria-hidden="true" />
                    <Link to={subjectPage(r.s.id)} className="gl-name">
                      {r.s.name}
                    </Link>
                    {r.done >= 1 ? <CheckCircle2 className="gl-done size-4.5" aria-label="Finished" /> : <span className="gl-pct">{pct(r.done)}</span>}
                  </div>
                  <span className="gl-bar" aria-hidden="true">
                    <span style={{ width: pct(r.done) }} />
                  </span>
                  <p className="gl-meta">
                    {r.s.written ? `${r.finished} of ${r.total} lessons` : `${r.total} skills`} · {r.chapters.length} chapters
                  </p>
                  <ol className="gl-chapters">
                    {r.chapters.slice(0, 5).map((c, i) => (
                      <li key={c.id} data-state={c.share >= 1 ? 'done' : c.share > 0 ? 'going' : 'new'}>
                        <span className="gl-ch-n">{i + 1}</span>
                        <span className="gl-ch-title">{c.title}</span>
                        <span className="gl-ch-bar" aria-hidden="true">
                          <span style={{ width: pct(c.share) }} />
                        </span>
                      </li>
                    ))}
                    {r.chapters.length > 5 && (
                      <li className="gl-more">
                        <Link to={subjectPage(r.s.id)}>All {r.chapters.length} chapters</Link>
                      </li>
                    )}
                  </ol>
                  <div className="gl-foot">
                    {r.next ? (
                      <Link to={r.next.href} className="gl-go" title={r.next.title}>
                        <BookOpen className="size-4 shrink-0" aria-hidden="true" />
                        <span className="truncate">
                          {r.done > 0 ? 'Continue' : 'Start'}: {r.next.title}
                        </span>
                      </Link>
                    ) : (
                      <Link to={subjectPage(r.s.id)} className="gl-go">
                        Review the subject
                      </Link>
                    )}
                    {r.pyqs > 0 && (
                      <Link to={practiceLink({ exam, subject: r.gid })} className="gl-pyq">
                        {r.pyqs.toLocaleString('en-IN')} past questions
                      </Link>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </GateShell>
  )
}
