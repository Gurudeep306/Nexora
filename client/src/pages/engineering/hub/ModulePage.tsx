/*
  A module page, /engineering/<nn>-<slug> (phase P30; PRESENTATION.md §5,
  design/README.md "module"): its purpose, its placement check ("Check what I
  know"), its lessons with this learner's state, the interview topics they
  cover, and the module check and detective case. One primary action:
  Continue (or Start on a module not begun). Planned lessons not published
  yet show as "coming", never hidden and never locked.
*/
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Circle, CircleCheck, CircleDashed, CircleDot } from 'lucide-react'
import { BackButton } from '@/components/ui'
import { useInk } from '@/lib/ink'
import { Button } from '@/components/sc/button'
import type { PlacementBundle } from '@/engineering/lesson/content'
import { course } from '../player/courseContent'
import { PlacementPanel } from '../player/parts'
import { whatNext, type LessonRow, type Station } from './curriculum'
import { StationMeta } from './StationMeta'
import { LANG, useCourse } from './useCourse'
import '../ep.css'

const STATE_ICON = { done: CircleCheck, going: CircleDot, new: Circle, coming: CircleDashed } as const

export default function ModulePage({ id }: { id: string }) {
  // Under Nexora Ink the breadcrumb and the phone top bar go back; no in-page Back.
  const ink = useInk()
  const { t, stations, store, setProgress, progress } = useCourse()
  const station = stations.find((s) => s.module.id === id) as Station
  const [placement, setPlacement] = useState<PlacementBundle | null>(null)
  const [placing, setPlacing] = useState(false)
  useEffect(() => {
    let live = true
    course.placement(id, LANG).then((p) => live && setPlacement(p), () => {})
    return () => {
      live = false
    }
  }, [id])
  const m = station.module
  const next = whatNext([station])
  const go = next.kind === 'continue' || next.kind === 'start' || next.kind === 'next' ? next : null
  const topics = [...new Set(station.lessons.flatMap((l) => (l.interview ? l.interview.split(/,\s*/) : [])))]

  return (
    <div className="ep mx-auto w-full max-w-6xl px-4 pt-6">
      {!ink && (
        <div>
          <BackButton />
        </div>
      )}
      <header className="grid gap-2">
        <p className="ep-kicker">
          {t('eng.ui.module.kicker', { n: m.n })}
          {m.note ? ` · ${m.note}` : ''}
        </p>
        <h1 className="ep-title">{m.title}</h1>
        <p className="ep-lead">{m.purpose}</p>
        <p className="ep-sample">
          <StationMeta t={t} s={station} />
        </p>
      </header>

      <div className="flex flex-wrap items-center gap-2">
        {go && (
          <Button size="lg" className="ep-touch" render={<Link to={go.lesson.href!} />}>
            {go.kind === 'continue' ? t('eng.ui.hub.continue') : t('eng.ui.module.start')}
            <ArrowRight data-icon="inline-end" />
          </Button>
        )}
        {placement && !placing && (
          <Button size="lg" variant={go ? 'ghost' : 'default'} className="ep-touch" onClick={() => setPlacing(true)}>
            {station.placed ? t('eng.ui.module.placed') : t('eng.ui.module.know')}
          </Button>
        )}
      </div>

      {placing && placement && (
        <PlacementPanel
          t={t}
          blocks={placement.blocks}
          placement={placement.placement}
          onSubmit={async (answers) => {
            const r = await store.placement(placement.placement, answers)
            if (r.passed) setProgress({ lessons: progress?.lessons ?? {}, placement: { ...(progress?.placement ?? {}), [id]: { passed: true, at: Date.now() } } })
            return r
          }}
          onClose={() => setPlacing(false)}
        />
      )}

      <div className="ep-module-cols">
        <section className="ep-box" aria-labelledby="ep-lessons">
          <h2 id="ep-lessons" className="ep-h2">
            {t('eng.ui.module.lessons', { planned: station.planned })}
          </h2>
          <ol className="ep-rows mt-2">
            {station.lessons.map((l) => (
              <li key={l.id}>
                <LessonLine t={t} l={l} />
              </li>
            ))}
          </ol>
        </section>
        <aside className="grid gap-4" aria-label={t('eng.ui.module.aside')}>
          {topics.length > 0 && (
            <section className="ep-box" aria-labelledby="ep-topics">
              <h2 id="ep-topics" className="ep-h2">
                {t('eng.ui.module.topics')}
              </h2>
              <ul className="ep-chips mt-2">
                {topics.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </section>
          )}
          <section className="ep-box" aria-labelledby="ep-end">
            <h2 id="ep-end" className="ep-h2">
              {t('eng.ui.module.end')}
            </h2>
            <ul className="ep-rows mt-1">
              {(['check', 'case'] as const).map((k) => (
                <li key={k}>
                  <div className="ep-row">
                    <span className="ep-state" data-state="coming" aria-hidden="true">
                      <CircleDashed className="size-4" />
                    </span>
                    <span className="min-w-0">
                      <span className="ep-row-q block">{t(`eng.ui.module.${k}`)}</span>
                      <span className="ep-row-sub block">{t(`eng.ui.module.${k}.sub`)}</span>
                    </span>
                    <span className="ep-row-sub">{t('eng.ui.module.coming')}</span>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </aside>
      </div>
    </div>
  )
}

function LessonLine({ t, l }: { t: ReturnType<typeof useCourse>['t']; l: LessonRow }) {
  const Icon = STATE_ICON[l.state]
  const body = (
    <>
      <span className="ep-state" data-state={l.state} aria-hidden="true">
        <Icon className="size-4" />
      </span>
      <span className="min-w-0">
        <span className="ep-row-q block">
          <span className="ep-row-id mr-2">{l.id}</span>
          {l.question}
        </span>
        {l.interview && <span className="ep-row-sub block">{l.interview}</span>}
      </span>
      <span className="ep-row-sub">
        {t(`eng.ui.module.state.${l.state}`)}
        {l.updated ? ` · ${t('eng.ui.module.updated')}` : ''}
      </span>
    </>
  )
  return l.href ? (
    <Link to={l.href} className="ep-row ep-row-link">
      {body}
    </Link>
  ) : (
    <div className="ep-row" data-coming="true">
      {body}
    </div>
  )
}
