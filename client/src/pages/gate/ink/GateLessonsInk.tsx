/*
  Lessons under Nexora Ink (docs/redesign/04-practice-gate.md §3.12): your
  paper's subjects, chapter by chapter, with progress and the next lesson;
  Map shows how they connect (the Courses map cut to the paper). One row per
  subject with its picture (as on Courses); a subject with nothing written is
  Coming soon. Finished subjects move to their own group. The address holds
  the view (?view=map).
*/
import { PageLoading } from '@/components/page/Loading'
import { lazy, Suspense } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Button } from '@/components/sc/button'
import { Segmented } from '@/components/sc/segmented'
import { subjectPage } from '@/components/courses/tree'
import { SubjectArt } from '@/components/ink/SubjectArt'
import { GateFrame } from '@/gate/ink/GateFrame'
import { useGateLessons } from '@/gate/lessons/useGateLessons'
import { useGateExam } from '@/gate/shell/examStore'
import { practiceLink } from '@/gate/shell/links'
import './lessons-ink.css'

const CourseMap = lazy(() => import('@/components/courses/CourseMap'))
const pct = (x: number) => `${Math.round(x * 100)}%`

export default function GateLessonsInk() {
  const [exam] = useGateExam()
  const { view, gateTree, progress } = useGateLessons(exam)
  const [params, setParams] = useSearchParams()
  const map = params.get('view') === 'map'
  const set = (k: string, v: string | null) =>
    setParams(
      (p) => {
        const n = new URLSearchParams(p)
        if (v) n.set(k, v)
        else n.delete(k)
        return n
      },
      { replace: true },
    )

  const next = view ? ((view.resume ?? view.rows.find((r) => r.next))?.next ?? null) : null
  const rows = view?.rows ?? []
  const going = rows.filter((r) => r.done < 1)
  const finished = rows.filter((r) => r.done >= 1)
  const fact = view ? `${view.lessons.toLocaleString('en-IN')} lessons across ${rows.length} subjects on your paper · ${view.finished} finished` : undefined

  // One calm row per subject, as on Courses (the sweep, 2026-12-19): its picture, its name, where you are
  // (or Coming soon), the next lesson, and its past questions; the subject page has the chapters.
  const Row = ({ r }: { r: (typeof rows)[number] }) => {
    const unit = r.s.written ? `${r.finished} / ${r.total}` : `${r.finished} / ${r.total} lessons`
    return (
      <li className="lsr">
        <SubjectArt id={r.s.id} hue="amber" size={44} className="lsr-art" />
        <div className="lsr-text">
          <Link to={subjectPage(r.s.id)} className="lsr-name">
            {r.s.name}
          </Link>
          {r.s.soon ? (
            <span className="lsi-soon">Coming soon</span>
          ) : (
            <span className="lsr-progress">
              <span className="lsr-bar" aria-hidden="true">
                <span style={{ inlineSize: pct(r.done) }} />
              </span>
              <span className="tnum">{unit}</span>
              {r.next && (
                <Link to={r.next.href} className="lsr-next">
                  Next: {r.next.title}
                </Link>
              )}
            </span>
          )}
        </div>
        {r.pyqs > 0 ? (
          <Link to={practiceLink({ exam, subject: r.gid })} className="lsr-pyq tnum" aria-label={`${r.pyqs} past questions in ${r.s.name}`}>
            {r.pyqs.toLocaleString('en-IN')} <span>past questions</span>
          </Link>
        ) : (
          <span />
        )}
      </li>
    )
  }

  const table = (list: typeof rows, label: string) => (
    <ul className="lsr-list" aria-label={label}>
      {list.map((r) => (
        <Row key={r.s.id} r={r} />
      ))}
    </ul>
  )

  return (
    <GateFrame title="Lessons" fact={fact} primary={next ? <Button render={<Link to={next.href} />}><span className="gfi-label">{`${view?.resume ? 'Continue' : 'Start'}: ${next.title}`}</span></Button> : undefined}>
      <div className="lsi">
        <Segmented
          label="View"
          value={map ? 'map' : 'list'}
          onValueChange={(v) => set('view', v === 'map' ? 'map' : null)}
          options={[
            { value: 'list', label: 'List' },
            { value: 'map', label: 'Map' },
          ]}
          size="sm"
        />
        {!view ? (
          <PageLoading label="Loading your paper's lessons" />
        ) : map ? (
          gateTree && (
            <>
              <p className="lsi-quiet">Your paper's subjects and what each needs first. Drag a box, zoom in, or open a subject.</p>
              <Suspense fallback={<PageLoading label="Loading the map" />}>
                <CourseMap key={exam} tree={gateTree} progress={progress} />
              </Suspense>
            </>
          )
        ) : (
          <>
            {going.length > 0 && table([...going].sort((a, b) => Number(!!a.s.soon) - Number(!!b.s.soon)), `${view.track?.name ?? 'GATE'} subjects`)}
            {finished.length > 0 && (
              <section aria-labelledby="lsi-fin">
                <h2 id="lsi-fin" className="lsi-h">
                  Finished
                </h2>
                {table(finished, 'Finished subjects')}
              </section>
            )}
          </>
        )}
      </div>
    </GateFrame>
  )
}
