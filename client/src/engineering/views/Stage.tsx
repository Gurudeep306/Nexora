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
  - "Why?" (FEATURES.md B1, UX.md §3) opens the Why panel for the selected
    event (or the step's last one): beside the views on wide screens, a
    bottom sheet on phones. Its "Show" moves the stage to a cause.
  - The time scrubber under the step bar moves through the whole run (B2).

  Views never call engines (C5): the stage passes them the run's events.
*/
import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from '../adapters/react.ts'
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
import { MessageView } from './message/MessageView.tsx'
import { stepList as messageSteps } from './message/message.ts'
import { DataView } from './data/DataView.tsx'
import { stepList as dataSteps } from './data/data.ts'
import { stepList as browserSteps } from './browser/state.ts'
import { CodePane } from './code/CodePane.tsx'
import { stepList as codeSteps } from './code/lines.ts'
import { SequenceView, stepList as sequenceSteps } from './SequenceView.tsx'
import { stepList as designSteps } from './design/scene.ts'
import { LoadedDesign } from './design/LoadedDesign.tsx'
import { MachineView } from './machine/MachineView.tsx'
import { stepList as machineSteps, stepTitle as machineTitle } from './machine/machine.ts'
import { BytesView } from './bytes/BytesView.tsx'
import { stepList as bytesSteps } from './bytes/bytes.ts'
import { ReadView } from './read/ReadView.tsx'
import { stepList as readSteps, stepTitle as readTitle } from './read/read.ts'
import { PictureView } from './picture/PictureView.tsx'
import { stepList as pictureSteps } from './picture/picture.ts'
import { WhyPanel } from './why/WhyPanel.tsx'
import { Scrubber } from './time/Scrubber.tsx'
import { CircleHelp } from '../adapters/icons.ts'
import './views.css'

/** design: the code design view of the lesson's files, running with the story (P44); sequence: its calls as a sequence diagram; message: one HTTP exchange as written on the wire; data: what the server's stores hold; machine, bytes and picture: the toy machine, the bytes it keeps and its cells read as a picture (Module 15, P42); read: a program read as words, then as its tree, then run (lesson 15-03). */
export type ViewId = 'browser' | 'wire' | 'server' | 'code' | 'design' | 'sequence' | 'message' | 'data' | 'machine' | 'bytes' | 'picture' | 'read'

type Lines = (events: readonly EngineEvent[], steps: readonly StepRange[], step: number, t: Translator) => { seq: number; text: string }[]
const LINES: Record<ViewId, Lines> = { browser: browserSteps, wire: wireSteps, server: serverSteps, code: codeSteps, design: designSteps, sequence: sequenceSteps, message: messageSteps, data: dataSteps, machine: machineSteps, bytes: bytesSteps, picture: pictureSteps, read: readSteps }
/** A view's own title for a step, where its first event would mislead (a toy machine run of many instructions is titled by how it ended). */
const TITLES: Partial<Record<ViewId, (events: readonly EngineEvent[], steps: readonly StepRange[], step: number, t: Translator) => string | null>> = { machine: machineTitle, bytes: machineTitle, picture: machineTitle, read: readTitle }

/**
 * What a page may do with a stage it shows (the lesson player's voice actions
 * and "Ask about this", P09). Every call reads the stage as it is now.
 */
export interface StageApi {
  step(): number
  total(): number
  go(step: number): void
  /** Bring a view forward; false when this stage has no such view. */
  view(v: ViewId): boolean
  why(open: boolean): void
  replay(): void
  /** The event the learner is asking about: the Why question, else the selection, else the step's last event. */
  asking(): number | undefined
  el(): HTMLElement | null
}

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
  /** The event selected on open (the gallery opens on a question). */
  initialSelected?: number
  /** Open with the Why panel showing. */
  initialWhy?: boolean
  /** Hands the page a way to drive this stage (voice, "Ask about this"). */
  onApi?(api: StageApi | null): void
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

/** Each stage body's height as last laid out (a ResizeObserver reports it, so reading it never forces a layout). */
const laidOut = new WeakMap<HTMLElement, number>()

/** Keep the stage body at least as tall as it was last laid out (its height so far is its min-height). */
function holdHeight(body: HTMLElement | null) {
  const h = body ? laidOut.get(body) : undefined
  if (!body || h === undefined) return
  if (h > parseFloat(body.style.minHeight || '0')) body.style.minHeight = `${h}px`
}

/** Let the stage body take its content's own height again. */
function releaseHeight(body: HTMLElement | null) {
  if (body) body.style.minHeight = ''
}

export function Stage({ events, steps, views, provenance, lang, files, file, titles, initialStep = 0, onStep, initialShowcase = false, layout, label, initialSelected, initialWhy = false, onApi }: StageProps) {
  const t = useMemo(() => translator(lang), [lang])
  const mqPhone = useMedia('(max-width: 639px)')
  const mqWide = useMedia('(min-width: 1024px)')
  const reducedMotion = useMedia('(prefers-reduced-motion: reduce)')
  const phone = layout ? layout === 'phone' : mqPhone
  const wide = layout ? layout === 'wide' : mqWide

  const total = steps.length
  const clamp = useCallback((s: number) => Math.max(0, Math.min(Math.max(0, total - 1), s)), [total])
  const [step, setStepState] = useState(() => clamp(initialStep))
  const [selected, setSelected] = useState<number | undefined>(initialSelected)
  const [whyOpen, setWhyOpen] = useState(initialWhy)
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

  // The stage keeps its height within a scene: it grows, never shrinks, so the
  // lesson below it stops moving and a step change lays out only the stage
  // (RISKS.md R54). The height comes from a ResizeObserver, so holding it
  // never forces a layout.
  const bodyRef = useRef<HTMLDivElement | null>(null)
  const setStep = useCallback(
    (s: number) => {
      const next = clamp(s)
      holdHeight(bodyRef.current)
      setStepState(next)
      onStep?.(next)
    },
    [clamp, onStep],
  )

  // A new story, another view or another width starts from the content's own height.
  useLayoutEffect(() => {
    const body = bodyRef.current
    const reset = () => releaseHeight(body)
    reset()
    const ro = typeof ResizeObserver === 'undefined' || !body ? null : new ResizeObserver(([e]) => e && laidOut.set(body, e.borderBoxSize?.[0]?.blockSize ?? body.offsetHeight))
    if (ro && body) ro.observe(body)
    window.addEventListener('resize', reset)
    return () => {
      ro?.disconnect()
      window.removeEventListener('resize', reset)
    }
  }, [events, steps, current, partner, phone, wide, showcase])

  // Selecting an event from another step moves the story to it ("Show").
  const moveTo = useCallback(
    (seq: number) => {
      setSelected(seq)
      const r = rangeOf(steps, step)
      if (r && (seq < r.from || seq > r.to) && seq <= (steps[total - 1]?.to ?? -1)) setStep(stepOf(steps, seq))
    },
    [steps, step, total, setStep],
  )

  // Why? asks about one event: the one selected when it opened (else the step's last), then whatever the learner
  // selects in a view or the step list. "Show" in the panel moves the stage but keeps the question.
  const [asked, setAsked] = useState<number | undefined>(initialWhy ? initialSelected : undefined)
  const select = useCallback(
    (seq: number) => {
      moveTo(seq)
      setAsked(seq)
    },
    [moveTo],
  )
  const whySeq = asked !== undefined && events[asked] ? asked : (selected ?? rangeOf(steps, step)?.to)
  const openWhy = useCallback(
    (open: boolean) => {
      if (open) {
        const q = selected ?? rangeOf(steps, step)?.to
        if (q !== undefined) {
          setSelected(q)
          setAsked(q)
        }
      }
      setWhyOpen(open)
    },
    [selected, steps, step],
  )
  // "Show" in the Why panel: move to the cause; a code line also brings the Code view forward.
  const showCause = (seq: number, code: boolean) => {
    moveTo(seq)
    // On a phone the sheet covers the stage: close it so the cause can be seen.
    if (phone) setWhyOpen(false)
    if (!code || !views.includes('code')) return
    if (phone) setCodeOpen(true)
    else if (current !== 'code' && partner !== 'code') setActive('code')
  }

  const showcaseSpeed = showcase ? speed * 0.75 : speed
  const props: ViewProps = { events, steps, step, selected, onSelect: select, lang, reducedMotion }
  // the design view reads the files once (a new object each render would read them again)
  const designFiles = useMemo(() => ({ ...(files ?? {}) }), [files])

  const title = useMemo(() => {
    if (titles?.[step]) return titles[step]
    for (const v of views) {
      const own = TITLES[v]?.(events, steps, step, t)
      if (own) return own
    }
    const r = rangeOf(steps, step)
    const e = r ? events[r.from] : undefined
    return e ? eventLine(t, e) : t('eng.ui.stage.empty')
  }, [titles, views, step, steps, events, t])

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
      case 'message':
        return <MessageView {...props} />
      case 'data':
        return <DataView {...props} />
      case 'code':
        return <CodePane {...props} files={files ?? {}} file={file} />
      case 'design':
        return <LoadedDesign files={designFiles} events={events} steps={steps} step={step} selected={selected} onSelect={select} lang={lang} label={label ? `${label}: ${t('eng.ui.view.design')}` : t('eng.ui.view.design')} layout={phone ? 'phone' : 'wide'} initialMode="running" />
      case 'sequence':
        return <SequenceView {...props} speed={showcaseSpeed} replay={replay} />
      case 'machine':
        return <MachineView {...props} speed={showcaseSpeed} replay={replay} />
      case 'bytes':
        return <BytesView {...props} speed={showcaseSpeed} replay={replay} />
      case 'picture':
        return <PictureView {...props} speed={showcaseSpeed} replay={replay} />
      case 'read':
        return <ReadView {...props} speed={showcaseSpeed} replay={replay} />
    }
  }
  const nameOf = (v: ViewId) => t(`eng.ui.view.${v}`)
  const shown: ViewId[] = partner ? [current, partner].sort((a, b) => tabs.indexOf(a) - tabs.indexOf(b)) : [current]
  // The page's handle reads the latest state through a ref, so it never goes stale.
  const rootRef = useRef<HTMLDivElement | null>(null)
  const liveRef = useRef({ step, total, tabs, whySeq, setStep, openWhy, setActive, setReplay })
  useLayoutEffect(() => {
    liveRef.current = { step, total, tabs, whySeq, setStep, openWhy, setActive, setReplay }
  }, [step, total, tabs, whySeq, setStep, openWhy])
  useEffect(() => {
    if (!onApi) return
    const api: StageApi = {
      step: () => liveRef.current.step,
      total: () => liveRef.current.total,
      go: (s) => liveRef.current.setStep(s),
      view: (v) => {
        if (!liveRef.current.tabs.includes(v)) return false
        liveRef.current.setActive(v)
        return true
      },
      why: (open) => liveRef.current.openWhy(open),
      replay: () => liveRef.current.setReplay((r) => r + 1),
      asking: () => liveRef.current.whySeq,
      el: () => rootRef.current,
    }
    onApi(api)
    return () => onApi(null)
  }, [onApi])
  const keysId = useId()
  const whyId = useId()
  const tabIds = useMemo(() => Object.fromEntries(views.map((v) => [v, `${keysId}-${v}`])), [views, keysId])

  return (
    <div
      ref={rootRef}
      className="ev-stage"
      data-showcase={showcase || undefined}
      data-layout={phone ? 'phone' : wide ? 'wide' : 'normal'}
      data-steps={total}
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
          {total > 0 && !showcase && (
            <button type="button" className="ev-btn ev-why-btn" aria-expanded={whyOpen} aria-controls={phone ? undefined : whyId} onClick={() => openWhy(!whyOpen)}>
              <CircleHelp aria-hidden="true" />
              {t('eng.ui.why')}
            </button>
          )}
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

      <div className="ev-row" data-why={(whyOpen && !phone && !showcase) || undefined}>
      <div ref={bodyRef} className="ev-body" data-split={shown.length > 1 || undefined} onPointerDown={onPointerDown} onPointerUp={onPointerUp} onPointerCancel={() => (swipe.current = null)}>
        {total === 0 ? (
          <p className="ev-empty">{t('eng.ui.stage.empty')}</p>
        ) : (
          shown.map((v) => (
            <section key={v} className="ev-pane" role="tabpanel" aria-labelledby={tabIds[v]}>
              {shown.length > 1 && <p className="ev-pane-title">{nameOf(v)}</p>}
              {viewOf(v)}
            </section>
          ))
        )}
      </div>
      {whyOpen && !phone && !showcase && whySeq !== undefined && (
        <div id={whyId} className="ev-why" role="group" aria-labelledby={`${whyId}-h`}>
          <WhyPanel t={t} events={events} files={files ?? {}} seq={whySeq} onShow={showCause} onClose={() => setWhyOpen(false)} headingId={`${whyId}-h`} />
        </div>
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
      <Scrubber t={t} events={events} steps={steps} step={step} title={title} onStep={setStep} />

      <details className="ev-steps-box">
        <summary>{t('eng.ui.stage.steps-heading')}</summary>
        {shown.map((v) => (
          <div key={v} className="grid gap-1">
            {shown.length > 1 && <p className="ev-pane-title">{nameOf(v)}</p>}
            <StepList lines={LINES[v](events, steps, step, t)} selected={selected} onSelect={select} t={t} />
          </div>
        ))}
      </details>

      <p className="ev-sr" aria-live="polite" aria-atomic="true">
        {announce}
      </p>

      {phone && whySeq !== undefined && (
        <Sheet open={whyOpen} onOpenChange={setWhyOpen}>
          <SheetContent side="bottom" className="max-h-[75vh] overflow-y-auto">
            <SheetHeader>
              <SheetTitle>{t('eng.ui.why.ask')}</SheetTitle>
            </SheetHeader>
            <div className="px-4 pb-4">
              <WhyPanel t={t} events={events} files={files ?? {}} seq={whySeq} onShow={showCause} onClose={() => setWhyOpen(false)} headingId={`${whyId}-h`} inSheet />
            </div>
          </SheetContent>
        </Sheet>
      )}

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
