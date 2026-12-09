/*
  One diagram on the stage (VISUALS.md §7.3): the picture drawn by Nexora
  Motion, the shared step bar under it, each step's title as the step list,
  and the step announced politely. Keys (←/→, Home/End) work only while it
  has focus (WCAG 2.1.4). Showcase mode as on the stage (§7.6).
*/
import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from '../../adapters/react.ts'
import { MotionStage } from '@/motion/MotionStage'
import { translator } from '../../i18n/index.ts'
import { StepBar, type Speed } from '../StepBar.tsx'
import type { Diagram } from './diagrams.ts'

export interface DiagramStageProps {
  diagram: Diagram
  /** The same diagram arranged for narrow stages (under 560 px), when it has one. */
  narrow?: Diagram
  lang: string
  /** Accessible name: the kind of diagram and what it shows. */
  label: string
  initialStep?: number
}

export function DiagramStage({ diagram: wide, narrow, lang, label, initialStep = 0 }: DiagramStageProps) {
  const t = useMemo(() => translator(lang), [lang])
  const box = useRef<HTMLDivElement>(null)
  const [small, setSmall] = useState(false)
  useEffect(() => {
    const el = box.current
    if (!el || typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(([e]) => setSmall(e.contentRect.width < 560))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const diagram = small && narrow ? narrow : wide
  const total = diagram.frames.length
  const [step, setStepRaw] = useState(Math.min(initialStep, Math.max(0, total - 1)))
  const [speed, setSpeed] = useState<Speed>(1)
  const [replay, setReplay] = useState(0)
  const [showcase, setShowcase] = useState(false)
  const keysId = useId()
  const setStep = (n: number) => setStepRaw(Math.max(0, Math.min(total - 1, n)))
  const title = diagram.titles[step] ?? ''

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.altKey || e.ctrlKey || e.metaKey || (e.target as HTMLElement).closest?.('input, textarea, select, [contenteditable="true"], .ev-list')) return
    if (showcase && e.key === 'Escape') {
      e.preventDefault()
      setShowcase(false)
      return
    }
    const to = e.key === 'ArrowRight' ? step + 1 : e.key === 'ArrowLeft' ? step - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? total - 1 : null
    if (to === null) return
    e.preventDefault()
    setStep(to)
  }
  useEffect(() => {
    if (!showcase) return
    const f = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') setShowcase(false)
    }
    window.addEventListener('keydown', f)
    return () => window.removeEventListener('keydown', f)
  }, [showcase])

  return (
    <div ref={box} className="ev-stage" data-showcase={showcase || undefined} tabIndex={0} role="region" aria-label={label} aria-describedby={keysId} onKeyDown={onKey}>
      <p id={keysId} className="ev-sr">
        {t('eng.ui.stage.keys')}
      </p>
      <div className="ev-body">
        <section className="ev-pane">
          <MotionStage frames={diagram.frames} index={step} speed={showcase ? speed * 0.75 : speed} replay={replay} label={label} />
        </section>
      </div>
      <StepBar
        t={t}
        step={step}
        total={total}
        title={title}
        speed={speed}
        showcase={showcase}
        codeButton={false}
        codeOpen={false}
        onStep={setStep}
        onSpeed={setSpeed}
        onReplay={() => setReplay((r) => r + 1)}
        onShowcase={setShowcase}
        onCode={() => {}}
      />
      <details className="ev-steps-box">
        <summary>{t('eng.ui.stage.steps-heading')}</summary>
        <ol className="ev-list">
          {diagram.titles.map((x, i) => (
            <li key={i}>
              <button type="button" aria-current={i === step ? 'step' : undefined} onClick={() => setStep(i)}>
                {x}
              </button>
            </li>
          ))}
        </ol>
      </details>
      <p className="ev-sr" aria-live="polite" aria-atomic="true">
        {t('eng.ui.step-of', { step: step + 1, total })}. {title}
      </p>
    </div>
  )
}
