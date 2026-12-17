/*
  The knobs panel and its stage (FEATURES.md B3): the lesson's few conditions
  as choices; turning one plays the same story record again with the same
  seed (story.ts), and the stage shows the new run on the same step, so the
  only change on screen is the knob's. "Compare with the first run" puts the
  two side by side as two worlds (B2), with the first difference marked.

  Views never call engines (C5): the lesson (or the gallery) passes `run`,
  which plays a record and returns its events.
*/
import { useEffect, useId, useMemo, useRef, useState } from '../../adapters/react.ts'
import { Columns2, SlidersHorizontal } from '../../adapters/icons.ts'
import type { RunRecord } from '../../contracts.ts'
import { translator } from '../../i18n/index.ts'
import { Stage, type StageProps } from '../Stage.tsx'
import { TwoWorlds, type WorldView } from '../time/TwoWorlds.tsx'
import { withKnobs, type StoryRecord, type StoryRun } from '../time/story.ts'
import { changedText, cleanKnobs, knobName, knobValue, valueText, type KnobDef, type KnobValue } from './knobs.ts'

export interface KnobLabProps {
  record: StoryRecord
  /** the record's own run (recorded, so the lab shows at once) */
  first: StoryRun
  knobs: readonly KnobDef[]
  run(record: StoryRecord): Promise<StoryRun>
  views: StageProps['views']
  /** the view the comparison draws */
  compareView: WorldView
  lang: string
  label?: string
  layout?: StageProps['layout']
  initialStep?: number
}

type Status = { kind: 'idle' } | { kind: 'running' } | { kind: 'ran'; text: string } | { kind: 'failed'; message: string }

export function KnobLab({ record, first, knobs, run, views, compareView, lang, label, layout, initialStep }: KnobLabProps) {
  const t = useMemo(() => translator(lang), [lang])
  const base = useMemo(() => cleanKnobs(knobs, record.knobs), [knobs, record.knobs])
  const [values, setValues] = useState<RunRecord['knobs']>(base)
  const [now, setNow] = useState<StoryRun>(first)
  const [status, setStatus] = useState<Status>({ kind: 'idle' })
  const [comparing, setComparing] = useState(false)
  const ticketRef = useRef(0)
  const headId = useId()

  // Each turn plays the record again; only the newest turn's run is shown.
  const turn = (id: string, v: KnobValue) => {
    const next = { ...values, [id]: v }
    setValues(next)
    const mine = ++ticketRef.current
    const same = knobs.every((d) => knobValue(d, next) === knobValue(d, base))
    if (same) {
      setNow(first)
      setStatus({ kind: 'idle' })
      return
    }
    setStatus({ kind: 'running' })
    run(withKnobs(record, next)).then(
      (r) => {
        if (mine !== ticketRef.current) return
        setNow(r)
        setStatus({ kind: 'ran', text: changedText(t, knobs, base, next) })
      },
      (e: unknown) => {
        if (mine !== ticketRef.current) return
        setStatus({ kind: 'failed', message: e instanceof Error ? e.message : String(e) })
      },
    )
  }
  useEffect(() => () => void (ticketRef.current += 1), [])

  const changed = now !== first
  const reset = () => {
    ticketRef.current += 1
    setValues(base)
    setNow(first)
    setStatus({ kind: 'idle' })
    setComparing(false)
  }

  return (
    <div className="ev-knob-lab">
      <section className="ev-knobs" aria-labelledby={headId}>
        <p id={headId} className="ev-knobs-title">
          <SlidersHorizontal aria-hidden="true" />
          {t('eng.ui.knobs.title')}
        </p>
        <p className="ev-knobs-intro">{t('eng.ui.knobs.intro')}</p>
        <div className="ev-knobs-list">
          {knobs.map((d) => (
            <div key={d.id} className="ev-knob">
              <span className="ev-knob-name" id={`${headId}-${d.id}`}>
                {knobName(t, d)}
              </span>
              <span className="ev-seg" role="group" aria-labelledby={`${headId}-${d.id}`}>
                {d.values.map((v) => (
                  <button key={String(v)} type="button" aria-pressed={knobValue(d, values) === v} onClick={() => turn(d.id, v)}>
                    {valueText(t, d, v)}
                  </button>
                ))}
              </span>
            </div>
          ))}
        </div>
        <div className="ev-knobs-foot">
          <p className="ev-knobs-status" role="status">
            {status.kind === 'running' && t('eng.ui.knobs.running')}
            {status.kind === 'ran' && t('eng.ui.knobs.ran', { knobs: status.text })}
            {status.kind === 'failed' && t('eng.ui.knobs.failed', { message: status.message })}
          </p>
          {changed && (
            <span className="flex flex-wrap gap-1">
              <button type="button" className="ev-btn" aria-pressed={comparing} onClick={() => setComparing(!comparing)}>
                <Columns2 aria-hidden="true" />
                {comparing ? t('eng.ui.knobs.compare-close') : t('eng.ui.knobs.compare')}
              </button>
              <button type="button" className="ev-btn" onClick={reset}>
                {t('eng.ui.knobs.reset')}
              </button>
            </span>
          )}
        </div>
      </section>
      {comparing && changed ? (
        <TwoWorlds a={first} b={now} labelA={t('eng.ui.knobs.first')} labelB={t('eng.ui.knobs.now')} view={compareView} lang={lang} label={label ? `${label} · ${t('eng.ui.worlds.title')}` : undefined} />
      ) : (
        <Stage label={label} events={now.events} steps={now.steps} views={views} provenance={changed ? 'Live' : 'Recorded'} lang={lang} files={now.files} file={record.inputs.entry} layout={layout} initialStep={initialStep} />
      )}
    </div>
  )
}
