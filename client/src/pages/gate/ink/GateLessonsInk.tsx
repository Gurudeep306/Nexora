/*
  Lessons under Nexora Ink (docs/redesign/04-practice-gate.md §3.12): your
  paper's subjects, chapter by chapter, with progress and the next lesson;
  Map shows how they connect (the Courses map cut to the paper). No colour
  per subject. Units are lessons for written subjects and skills, labelled,
  where no lessons exist. Finished subjects move to their own group. The
  address holds the view and the open subjects (?view=map&open=).
*/
import { Fragment, lazy, Suspense, useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Button } from '@/components/sc/button'
import { Segmented } from '@/components/sc/segmented'
import { subjectPage } from '@/components/courses/tree'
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
  const open = useMemo(() => new Set((params.get('open') ?? '').split(',').filter(Boolean)), [params])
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
  const toggle = (id: string) => {
    const n = new Set(open)
    if (n.has(id)) n.delete(id)
    else n.add(id)
    set('open', [...n].join(',') || null)
  }

  const next = view ? ((view.resume ?? view.rows.find((r) => r.next))?.next ?? null) : null
  const rows = view?.rows ?? []
  const going = rows.filter((r) => r.done < 1)
  const finished = rows.filter((r) => r.done >= 1)
  const fact = view ? `${view.lessons.toLocaleString('en-IN')} lessons across ${rows.length} subjects on your paper · ${view.finished} finished` : undefined

  const Row = ({ r }: { r: (typeof rows)[number] }) => {
    const isOpen = open.has(r.s.id)
    const unit = r.s.written ? `${r.finished} / ${r.total}` : `${r.finished} / ${r.total} lessons`
    return (
      <Fragment>
        <tr className="lsi-subject" aria-level={1} aria-expanded={isOpen}>
          <th scope="row">
            <button type="button" className="lsi-toggle" onClick={() => toggle(r.s.id)} aria-expanded={isOpen} aria-label={`${isOpen ? 'Close' : 'Open'} ${r.s.name}`}>
              <span aria-hidden="true">{isOpen ? '▾' : '▸'}</span> {r.s.name}
            </button>
            {r.next && (
              <Link to={r.next.href} className="lsi-link lsi-next-sub">
                Next: {r.next.title}
              </Link>
            )}
          </th>
          <td className="lsi-done">
            {r.s.soon ? (
              <span className="lsi-soon">Coming soon</span>
            ) : (
              <>
                <span className="tnum">{unit}</span>
                <span className="lsi-line" aria-hidden="true">
                  <span style={{ inlineSize: pct(r.done) }} />
                </span>
              </>
            )}
          </td>
          <td className="lsi-num lsi-wide">{r.s.soon ? '–' : r.chapters.length}</td>
          <td className="lsi-next lsi-wide">
            {r.s.soon ? (
              <span className="lsi-quiet">Lessons are being written</span>
            ) : r.next ? (
              <Link to={r.next.href} className="lsi-link" title={r.next.title}>
                {r.next.title}
              </Link>
            ) : (
              <Link to={subjectPage(r.s.id)} className="lsi-link">
                Review the subject
              </Link>
            )}
          </td>
          <td className="lsi-num lsi-wide">
            {r.pyqs > 0 ? (
              <Link to={practiceLink({ exam, subject: r.gid })} className="lsi-link" aria-label={`${r.pyqs} past questions in ${r.s.name}`}>
                {r.pyqs.toLocaleString('en-IN')}
              </Link>
            ) : (
              '–'
            )}
          </td>
        </tr>
        {isOpen &&
          r.chapters.slice(0, 5).map((c, i) => (
            <tr key={c.id} className="lsi-chapter" aria-level={2}>
              <th scope="row">
                <span className="lsi-ch-n tnum">{i + 1}</span> {c.title}
              </th>
              <td className="lsi-done">
                <span className="tnum">{c.total ? `${c.done} / ${c.total}` : pct(c.share)}</span>
                <span className="lsi-line" aria-hidden="true">
                  <span style={{ inlineSize: pct(c.share) }} />
                </span>
              </td>
              <td className="lsi-wide" />
              <td className="lsi-wide" />
              <td className="lsi-wide" />
            </tr>
          ))}
        {isOpen && r.chapters.length > 5 && (
          <tr className="lsi-chapter">
            <th scope="row" colSpan={5}>
              <Link to={subjectPage(r.s.id)} className="lsi-link">
                All {r.chapters.length} chapters
              </Link>
            </th>
          </tr>
        )}
      </Fragment>
    )
  }

  const table = (list: typeof rows, label: string) => (
    <table className="lsi-table" role="treegrid" aria-label={label}>
      <thead>
        <tr>
          <th scope="col">Subject</th>
          <th scope="col">Done</th>
          <th scope="col" className="lsi-num lsi-wide">
            Chapters
          </th>
          <th scope="col" className="lsi-wide">
            Next lesson
          </th>
          <th scope="col" className="lsi-num lsi-wide">
            Past questions
          </th>
        </tr>
      </thead>
      <tbody>
        {list.map((r) => (
          <Row key={r.s.id} r={r} />
        ))}
      </tbody>
    </table>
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
          <p className="lsi-quiet">Loading your paper's lessons…</p>
        ) : map ? (
          gateTree && (
            <>
              <p className="lsi-quiet">Your paper's subjects and what each needs first. Drag a box, zoom in, or open a subject.</p>
              <Suspense fallback={<p className="lsi-quiet">Loading the map…</p>}>
                <CourseMap key={exam} tree={gateTree} progress={progress} />
              </Suspense>
            </>
          )
        ) : (
          <>
            {going.length > 0 && table(going, `${view.track?.name ?? 'GATE'} subjects`)}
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
