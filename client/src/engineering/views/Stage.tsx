/*
  The stage (UX.md §1–2, VISUALS.md §1, CONTRACTS.md C5): one box that holds a
  lesson's views and never changes place. It owns what every view shares: the
  current step, the selected event (pick it in any view and every view lights
  it) and the speed. On top: the view tabs and the Live / Recorded / Model
  label. Under the picture: the step bar and the step list.

  - From 1024 px two views sit side by side (the open tab and its partner).
  - On phones one view shows at a time; swipe to change it. The Code pane is
    a bottom sheet there, closed until asked for (VISUALS.md §7.1 rule 4).
  - Keys (←/→, Home/End) work only while the stage has focus and never in
    the editor or a field (WCAG 2.1.4).
  - Each step is announced politely to screen readers.
  - Showcase mode: full screen, large type, slower steps (VISUALS.md §7.6).

  Views never call engines (C5): the stage passes them the run's events.
*/
import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from '../adapters/react.ts'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/sc/sheet'
import type { EngineEvent } from '../contracts.ts'
import { translator } from '../i18n/index.ts'
import type { Translator } from '../i18n/t.ts'
import type { Provenance } from './grammar.ts'
import { eventLine, rangeOf, stepOf, type StepRange, type ViewProps } from './run.ts'
import { StepBar, type Speed } from './StepBar.tsx'
import { StepList } from './StepList.tsx'
import { WireView } from './wire/WireView.tsx'
import { stepList as wireSteps } from './wire/wire.ts'
import { ServerView } from './server/ServerView.tsx'
import { stepList as serverSteps } from './server/server.ts'
import { BrowserWindow } from './browser/BrowserWindow.tsx'
import { stepList as browserSteps } from './browser/state.ts'
import { CodePane } from './code/CodePane.tsx'
import { stepList as codeSteps } from './code/lines.ts'
import './views.css'

export type ViewId = 'browser' | 'wire' | 'server' | 'code'

type Lines = (events: readonly EngineEvent[], steps: readonly StepRange[], step: number, t: Translator) => { seq: number; text: string }[]
const LINES: Record<ViewId, Lines> = { browser: browserSteps, wire: wireSteps, server: serverSteps, code: codeSteps }

export interface StageProps {
  events: readonly EngineEvent[]
  steps: readonly StepRange[]
  /** The views this stage shows, in tab order. Pairs sit side by side on wide screens: 1st with 2nd, 3rd with 4th. */
  views: readonly ViewId[]
  /** What the stage shows: a live engine, a recording or a model (VISUALS.md §2). */
  provenance: Provenance
  lang: string
  /** The source files, for the Code pane. */
  files?: Readonly<Record<string, string>>
  file?: string
  /** A title for each story step; else the step's first event in words. */
  titles?: readonly string[]
  /** The step to open on. */
  initialStep?: number
  /** Told about every step change (the lesson player keeps its place). */
  onStep?(step: number): void
  /** Open in showcase mode (the gallery's projector view). */
  initialShowcase?: boolean
  /** Fix the width class (the gallery shows phone and wide stages on one page); else it follows the window. */
  layout?: 'phone' | 'normal' | 'wide'
  /** Accessible name of the stage. */
  label?: string
}

function useMedia(query: string): boolean {
  const [on, setOn] = useState(() => typeof matchMedia !== 'undefined' && matchMedia(query).matches)
  useEffect(() => {
    if (typeof matchMedia === 'undefined') return
    const q = matchMedia(query)
    const f = () => setOn(q.matches)
    f()
    q.addEventListener('change', f)
    return () => q.removeEventListener('change', f)
  }, [query])
  return on
}

/** Typing in these never moves the story (WCAG 2.1.4). */
function isTyping(el: EventTarget | null): boolean {
  if (!(el instanceof Element)) return false
  if (el.closest('.cm-editor, input, textarea, select, [contenteditable="true"], [role="tablist"], .ev-list')) return true
  return false
}

const LABEL_ID: Record<Provenance, string> = { Live: 'eng.ui.label.live', Recorded: 'eng.ui.label.recorded', Model: 'eng.ui.label.model' }

export function Stage({ events, steps, views, provenance, lang, files, file, titles, initialStep = 0, onStep, initialShowcase = false, layout, label }: StageProps) {
  const t = useMemo(() => translator(lang), [lang])
  const mqPhone = useMedia('(max-width: 639px)')
  const mqWide = useMedia('(min-width: 1024px)')
  const reducedMotion = useMedia('(prefers-reduced-motion: reduce)')
  const phone = layout ? layout === 'phone' : mqPhone
  const wide = layout ? layout === 'wide' : mqWide

  const total = steps.length
  const clamp = useCallback((s: number) => Math.max(0, Math.min(Math.max(0, total - 1), s)), [total])
  const [step, setStepState] = useState(() => clamp(initialStep))
  const [selected, setSelected] = useState<number | undefined>(undefined)
  const [speed, setSpeed] = useState<Speed>(1)
  const [replay, setReplay] = useState(0)
  const [showcase, setShowcase] = useState(initialShowcase)
  const [codeOpen, setCodeOpen] = useState(false)
  const [split, setSplit] = useState(true)

  // On phones the Code pane is a sheet, not a tab.
  const tabs = useMemo(() => (phone ? views.filter((v) => v !== 'code') : [...views]), [views, phone])
  const [active, setActive] = useState<ViewId>(() => tabs[0] ?? 'wire')
  const current: ViewId = tabs.includes(active) ? active : (tabs[0] ?? 'wire')
  const partner = useMemo<ViewId | null>(() => {
    if (!wide || !split || showcase) return null
    const i = tabs.indexOf(current)
    const j = i % 2 === 0 ? i + 1 : i - 1
    return tabs[j] ?? null
  }, [wide, split, showcase, tabs, current])

  const setStep = useCallback(
    (s: number) => {
      const next = clamp(s)
      setStepState(next)
      onStep?.(next)
    },
    [clamp, onStep],
  )

  // Selecting an event from another step moves the story to it ("Show").
  const select = useCallback(
    (seq: number) => {
      setSelected(seq)
      const r = rangeOf(steps, step)
      if (r && (seq < r.from || seq > r.to) && seq <= (steps[total - 1]?.to ?? -1)) setStep(stepOf(steps, seq))
    },
    [steps, step, total, setStep],
  )

  const showcaseSpeed = showcase ? speed * 0.75 : speed
  const props: ViewProps = { events, steps, step, selected, onSelect: select, lang, reducedMotion }

  const title = useMemo(() => {
    if (titles?.[step]) return titles[step]
    const r = rangeOf(steps, step)
    const e = r ? events[r.from] : undefined
    return e ? eventLine(t, e) : t('eng.ui.stage.empty')
  }, [titles, step, steps, events, t])

  // The polite announcement: the step and its title.
  const announce = total ? `${t('eng.ui.step-of', { step: step + 1, total })}. ${title}` : t('eng.ui.stage.empty')

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.altKey || e.ctrlKey || e.metaKey || isTyping(e.target)) return
    if (showcase && e.key === 'Escape') {
      e.preventDefault()
      setShowcase(false)
      return
    }
    const to = e.key === 'ArrowRight' ? step + 1 : e.key === 'ArrowLeft' ? step - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? total - 1 : null
    if (to === null || !total) return
    e.preventDefault()
    setStep(to)
  }

  // Tabs follow the ARIA tabs pattern: arrows move between them.
  const tabKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const to = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : null
    if (to === null) return
    e.preventDefault()
    const n = (to + tabs.length) % tabs.length
    setActive(tabs[n])
    const btn = (e.currentTarget.parentElement?.children[n] as HTMLElement | undefined) ?? null
    btn?.focus()
  }

  // Swipe between views on a phone (a mostly horizontal drag of 48 px or more).
  const swipe = useRef<{ x: number; y: number; id: number } | null>(null)
  const onPointerDown = (e: PointerEvent) => {
    if (!phone || e.pointerType === 'mouse' || isTyping(e.target)) return
    swipe.current = { x: e.clientX, y: e.clientY, id: e.pointerId }
  }
  const onPointerUp = (e: PointerEvent) => {
    const s = swipe.current
    swipe.current = null
    if (!s || s.id !== e.pointerId) return
    const dx = e.clientX - s.x
    const dy = e.clientY - s.y
    if (Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(dy) * 1.5) return
    const i = tabs.indexOf(current)
    const n = dx < 0 ? i + 1 : i - 1
    if (n >= 0 && n < tabs.length) setActive(tabs[n])
  }

  // Leaving showcase with the browser's own Escape when focus is elsewhere.
  useEffect(() => {
    if (!showcase) return
    const f = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') setShowcase(false)
    }
    window.addEventListener('keydown', f)
    return () => window.removeEventListener('keydown', f)
  }, [showcase])

  const viewOf = (v: ViewId): ReactNode => {
    switch (v) {
      case 'wire':
        return <WireView {...props} speed={showcaseSpeed} replay={replay} />
      case 'server':
        return <ServerView {...props} speed={showcaseSpeed} replay={replay} />
      case 'browser':
        return <BrowserWindow key={`b${replay}`} {...props} />
      case 'code':
        return <CodePane {...props} files={files ?? {}} file={file} />
    }
  }
  const nameOf = (v: ViewId) => t(`eng.ui.view.${v}`)
  const shown: ViewId[] = partner ? [current, partner].sort((a, b) => tabs.indexOf(a) - tabs.indexOf(b)) : [current]
  const keysId = useMemo(() => `ev-keys-${Math.random().toString(36).slice(2, 8)}`, [])
  const tabIds = useMemo(() => Object.fromEntries(views.map((v) => [v, `${keysId}-${v}`])), [views, keysId])

  return (
    <div
      className="ev-stage"
      data-showcase={showcase || undefined}
      data-layout={phone ? 'phone' : wide ? 'wide' : 'normal'}
      tabIndex={0}
      role="region"
      aria-roledescription={t('eng.ui.stage.views')}
      aria-label={label ?? t('eng.ui.stage.views')}
      aria-describedby={keysId}
      onKeyDown={onKey}
    >
      <p id={keysId} className="ev-sr">
        {t('eng.ui.stage.keys')}
      </p>
      <div className="ev-top">
        <div className="ev-tabs" role="tablist" aria-label={t('eng.ui.stage.views')}>
          {tabs.map((v, i) => (
            <button
              key={v}
              id={tabIds[v]}
              type="button"
              role="tab"
              aria-selected={shown.includes(v)}
              tabIndex={v === current ? 0 : -1}
              onClick={() => setActive(v)}
              onKeyDown={(e) => tabKey(e, i)}
            >
              {nameOf(v)}
            </button>
          ))}
        </div>
        <span className="flex items-center gap-1">
          {wide && !showcase && tabs.length > 1 && (
            <button type="button" className="ev-btn ev-split" aria-pressed={split} onClick={() => setSplit(!split)}>
              {t('eng.ui.stage.side-by-side')}
            </button>
          )}
          <span className="ev-label" data-kind={provenance}>
            <i aria-hidden="true" />
            {t(LABEL_ID[provenance])}
          </span>
        </span>
      </div>

      <div className="ev-body" data-split={shown.length > 1 || undefined} onPointerDown={onPointerDown} onPointerUp={onPointerUp} onPointerCancel={() => (swipe.current = null)}>
        {total === 0 ? (
          <p className="ev-empty">{t('eng.ui.stage.empty')}</p>
        ) : (
          shown.map((v) => (
            <section key={v} className="ev-pane" role="tabpanel" aria-labelledby={tabIds[v]}>
              {shown.length > 1 && <h3 className="ev-pane-title">{nameOf(v)}</h3>}
              {viewOf(v)}
            </section>
          ))
        )}
      </div>

      <StepBar
        t={t}
        step={step}
        total={total}
        title={title}
        speed={speed}
        showcase={showcase}
        codeButton={phone && views.includes('code')}
        codeOpen={codeOpen}
        onStep={setStep}
        onSpeed={setSpeed}
        onReplay={() => setReplay((r) => r + 1)}
        onShowcase={setShowcase}
        onCode={setCodeOpen}
      />

      <details className="ev-steps-box">
        <summary>{t('eng.ui.stage.steps-heading')}</summary>
        {shown.map((v) => (
          <div key={v} className="grid gap-1">
            {shown.length > 1 && <h3 className="ev-pane-title">{nameOf(v)}</h3>}
            <StepList lines={LINES[v](events, steps, step, t)} selected={selected} onSelect={select} t={t} />
          </div>
        ))}
      </details>

      <p className="ev-sr" aria-live="polite" aria-atomic="true">
        {announce}
      </p>

      {phone && views.includes('code') && (
        <Sheet open={codeOpen} onOpenChange={setCodeOpen}>
          <SheetContent side="bottom" className="max-h-[70vh] overflow-y-auto">
            <SheetHeader>
              <SheetTitle>{t('eng.ui.view.code')}</SheetTitle>
            </SheetHeader>
            <div className="px-4 pb-4">
              <CodePane {...props} files={files ?? {}} file={file} />
            </div>
          </SheetContent>
        </Sheet>
      )}
    </div>
  )
}
