/*
  Two worlds (FEATURES.md B2): the same story run twice with one difference,
  side by side (stacked on narrow screens), on one shared step, with the
  first point where they differ marked and one button to go there. Under the
  pictures, the step's events line up world A beside world B (worlds.ts);
  each row that differs says how in words (changed, only in one world,
  another time), never by colour alone.

  Views never call engines (C5): both runs come in as events.
*/
import { useCallback, useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type RefObject } from '../../adapters/react.ts'
import { ChevronLeft, ChevronRight } from '../../adapters/icons.ts'
import { translator } from '../../i18n/index.ts'
import type { Translator } from '../../i18n/t.ts'
import { eventLine, type StepRange } from '../run.ts'
import { WireView } from '../wire/WireView.tsx'
import { ServerView } from '../server/ServerView.tsx'
import { BrowserWindow } from '../browser/BrowserWindow.tsx'
import { align, compare, firstDifference, firstTimeDifference, type Row, type World } from './worlds.ts'
import type { EngineEvent } from '../../contracts.ts'
import '../views.css'

export type WorldView = 'wire' | 'browser' | 'server'

export interface TwoWorldsProps {
  a: World
  b: World
  /** what each world is, e.g. "Resend" and "Don't resend" (already translated) */
  labelA: string
  labelB: string
  view: WorldView
  lang: string
  /** Accessible name of the comparison. */
  label?: string
  /** The step to open on; else the first difference. */
  initialStep?: number
}

const ROW_LABEL: Record<Exclude<Row['kind'], 'same'>, string> = {
  time: 'eng.ui.worlds.later',
  changed: 'eng.ui.worlds.changed',
  'only-a': 'eng.ui.worlds.only-a',
  'only-b': 'eng.ui.worlds.only-b',
}

export function TwoWorlds({ a, b, labelA, labelB, view, lang, label, initialStep }: TwoWorldsProps) {
  const t = useMemo(() => translator(lang), [lang])
  const rows = useMemo(() => align(a, b), [a, b])
  const first = useMemo(() => firstDifference(rows) ?? firstTimeDifference(rows), [rows])
  const total = Math.max(a.steps.length, b.steps.length)
  const [step, setStepState] = useState(() => Math.max(0, Math.min(total - 1, initialStep ?? first?.step ?? 0)))
  const [onlyDiff, setOnlyDiff] = useState(true)
  const [selected, setSelected] = useState<Row | undefined>(undefined)
  const setStep = useCallback((s: number) => setStepState(Math.max(0, Math.min(total - 1, s))), [total])
  const reducedMotion = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
  const counts = useMemo(() => compare(rows), [rows])
  const stepRows = rows.filter((r) => r.step === step)
  const shown = onlyDiff ? stepRows.filter((r) => r.kind !== 'same' || r === first) : stepRows
  const firstRef = useRef<HTMLTableRowElement>(null)
  const [goFirst, setGoFirst] = useState(0)
  useEffect(() => {
    if (goFirst) firstRef.current?.scrollIntoView({ block: 'nearest' })
  }, [goFirst])
  const headId = useId()

  const summary = counts.differ === 0 && counts.later === 0 ? t('eng.ui.worlds.same') : t('eng.ui.worlds.summary', counts)
  const pane = (w: World, which: 'a' | 'b') => {
    const sel = selected?.[which]
    const props = { events: w.events, steps: w.steps as StepRange[], step: Math.min(step, Math.max(0, w.steps.length - 1)), selected: sel, onSelect: (seq: number) => setSelected(rows.find((r) => r[which] === seq)), lang, reducedMotion }
    if (!w.steps.length) return <p className="ev-empty">{t('eng.ui.stage.empty')}</p>
    if (view === 'wire') return <WireView {...props} />
    if (view === 'server') return <ServerView {...props} />
    return <BrowserWindow {...props} />
  }
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return
    const el = e.target as Element
    if (el.closest('input, button, a, table')) return
    const to = e.key === 'ArrowRight' ? step + 1 : e.key === 'ArrowLeft' ? step - 1 : null
    if (to === null) return
    e.preventDefault()
    setStep(to)
  }

  return (
    <div className="ev-worlds ev-stage" role="region" aria-label={label ?? t('eng.ui.worlds.title')} tabIndex={0} onKeyDown={onKey}>
      <div className="ev-worlds-top">
        <p className="ev-worlds-summary">{summary}</p>
        {first && (
          <button
            type="button"
            className="ev-btn"
            data-primary="true"
            onClick={() => {
              setStep(first.step)
              setSelected(first)
              setGoFirst((n) => n + 1)
            }}
          >
            {first.kind === 'time' ? t('eng.ui.worlds.go-first-time') : t('eng.ui.worlds.go-first')}
          </button>
        )}
      </div>
      <div className="ev-worlds-panes">
        {(['a', 'b'] as const).map((which) => (
          <section key={which} className="ev-pane ev-world" aria-label={which === 'a' ? `${t('eng.ui.worlds.a')}: ${labelA}` : `${t('eng.ui.worlds.b')}: ${labelB}`}>
            <p className="ev-pane-title">
              <b>{which === 'a' ? t('eng.ui.worlds.a') : t('eng.ui.worlds.b')}</b> <span>{which === 'a' ? labelA : labelB}</span>
            </p>
            {pane(which === 'a' ? a : b, which)}
          </section>
        ))}
      </div>
      <div className="ev-bar" role="group" aria-label={t('eng.ui.step-of', { step: step + 1, total })}>
        <button type="button" className="ev-btn" onClick={() => setStep(step - 1)} disabled={step <= 0} aria-label={t('eng.ui.previous-step')} title={t('eng.ui.previous-step')}>
          <ChevronLeft aria-hidden="true" />
        </button>
        <span className="ev-count">{t('eng.ui.step-of', { step: step + 1, total })}</span>
        <button type="button" className="ev-btn" onClick={() => setStep(step + 1)} disabled={step >= total - 1}>
          {t('eng.ui.next-step')}
          <ChevronRight aria-hidden="true" />
        </button>
        <label className="ev-worlds-only">
          <input type="checkbox" checked={onlyDiff} onChange={(e) => setOnlyDiff(e.currentTarget.checked)} />
          {t('eng.ui.worlds.only-differences')}
        </label>
      </div>
      <div className="ev-scroll ev-worlds-rows" tabIndex={0} role="group" aria-labelledby={headId}>
        <p id={headId} className="ev-sr">
          {t('eng.ui.worlds.rows')}
        </p>
        {shown.length === 0 ? (
          <p className="ev-empty">{t('eng.ui.worlds.step-same')}</p>
        ) : (
          <table className="ev-worlds-table">
            <thead>
              <tr>
                <th scope="col">{t('eng.ui.worlds.a')}</th>
                <th scope="col">{t('eng.ui.worlds.b')}</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((r) => (
                <WorldRow key={`${r.a ?? ''}-${r.b ?? ''}`} t={t} row={r} a={a.events} b={b.events} first={r === first} selected={r === selected} rowRef={r === first ? firstRef : undefined} />
              ))}
            </tbody>
          </table>
        )}
      </div>
      <p className="ev-sr" aria-live="polite" aria-atomic="true">
        {t('eng.ui.step-of', { step: step + 1, total })}
      </p>
    </div>
  )
}

function WorldRow({ t, row, a, b, first, selected, rowRef }: { t: Translator; row: Row; a: readonly EngineEvent[]; b: readonly EngineEvent[]; first: boolean; selected: boolean; rowRef?: RefObject<HTMLTableRowElement | null> }) {
  // When only the time differs, each side says when it happened.
  const cell = (events: readonly EngineEvent[], seq: number | undefined) =>
    seq === undefined ? (
      <span className="ev-worlds-missing">{t('eng.ui.worlds.missing')}</span>
    ) : (
      <span>
        {eventLine(t, events[seq])}
        {row.kind === 'time' && <span className="ev-worlds-time">{t('eng.ui.time.at', { ms: Math.round(events[seq].t / 100) / 10 })}</span>}
      </span>
    )
  const mark = row.kind === 'same' ? null : t(ROW_LABEL[row.kind])
  return (
    <tr ref={rowRef} data-kind={row.kind} data-first={first || undefined} data-selected={selected || undefined}>
      <td>
        {(first || mark) && (
          <span className="ev-worlds-marks">
            {first && <span className="ev-worlds-first">{t('eng.ui.worlds.first')}</span>}
            {mark && <span className="ev-worlds-mark">{mark}</span>}
          </span>
        )}
        {cell(a, row.a)}
      </td>
      <td>{cell(b, row.b)}</td>
    </tr>
  )
}
