/*
  The Design Studio's canvas (P43; VISUALS.md §7.2, UX.md §5). The design
  drawn by Nexora Motion's system kind: each block is its illustration, in
  the state the run had at that moment, with traffic moving along the links
  (denser dots for a higher rate, red where requests are turned away). The
  grid comes from ELK (studio/layout.ts), which loads with the first canvas
  and runs in a worker; until then a simple layered placement is drawn.

  The step bar walks through the run; the step list says in sentences what
  each moment shows (the screen reader's way in, and readable without
  colour). Tapping a block, or choosing it in the Build tab, selects it.
*/
import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from '../../adapters/react.ts'
import { MotionStage } from '@/motion/MotionStage'
import type { Translator } from '../../i18n/t.ts'
import { designJson, type Catalog, type StudioDesign } from '../../studio/design.ts'
import { elkGrid, simpleGrid, type Grid } from '../../studio/layout.ts'
import type { StudioRun } from '../../studio/run.ts'
import { studioScene } from './scene.ts'
import { StepBar, type Speed } from '../StepBar.tsx'
import '../views.css'

export interface StudioViewProps {
  t: Translator
  cat: Catalog
  design: StudioDesign
  run: StudioRun | null
  selected?: string | null
  onPick?: (id: string) => void
}

/** The shape of a design (blocks and links), which is all the layout depends on. */
const shapeKey = (d: StudioDesign) => designJson({ ...d, title: '', method: {}, decisions: [], failures: [], traffic: { pattern: 'steady', seconds: 1 }, blocks: d.blocks.map((b) => ({ ...b, name: '', settings: {} })) })

export function StudioView({ t, cat, design, run, selected, onPick }: StudioViewProps) {
  const key = shapeKey(design)
  const [grid, setGrid] = useState<{ key: string; grid: Grid } | null>(null)
  useEffect(() => {
    let live = true
    elkGrid(design)
      .then((g) => {
        if (live) setGrid({ key, grid: g })
      })
      .catch(() => {
        // ELK could not load (offline, an old browser): the simple placement stays
      })
    return () => {
      live = false
    }
    // the layout depends only on the design's shape
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const fallback = useMemo(() => simpleGrid(design), [key])
  const wide = grid?.key === key ? grid.grid : fallback
  // narrow stages (a phone): requests flow top to bottom instead, so the parts stay readable
  const box = useRef<HTMLDivElement>(null)
  const [narrow, setNarrow] = useState(false)
  useEffect(() => {
    const el = box.current
    if (!el || typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(([e]) => setNarrow(e.contentRect.width < 560))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const place = useMemo<Grid>(() => (narrow ? Object.fromEntries(Object.entries(wide).map(([id, [c, r]]) => [id, [r, c]])) : wide), [wide, narrow])
  const scene = useMemo(() => studioScene(t, cat, design, place, run), [t, cat, design, place, run])
  const total = scene.frames.length
  const [step, setStepRaw] = useState(0)
  const [speed, setSpeed] = useState<Speed>(1)
  const [replay, setReplay] = useState(0)
  const [showcase, setShowcase] = useState(false)
  const keysId = useId()
  // a new run starts from its first moment
  useEffect(() => setStepRaw(0), [run])
  const at = Math.min(step, total - 1)
  const setStep = (n: number) => setStepRaw(Math.max(0, Math.min(total - 1, n)))
  const label = t('eng.ui.design.canvas.label', { count: design.blocks.length })
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.altKey || e.ctrlKey || e.metaKey || (e.target as HTMLElement).closest?.('input, textarea, select, button, .ev-list')) return
    if (showcase && e.key === 'Escape') return void setShowcase(false)
    const to = e.key === 'ArrowRight' ? at + 1 : e.key === 'ArrowLeft' ? at - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? total - 1 : null
    if (to === null) return
    e.preventDefault()
    setStep(to)
  }
  return (
    <div ref={box} className="ev-stage sd-canvas" data-showcase={showcase || undefined} tabIndex={0} role="region" aria-label={label} aria-describedby={keysId} onKeyDown={onKey}>
      <p id={keysId} className="ev-sr">
        {t('eng.ui.stage.keys')}
      </p>
      <div className="ev-body">
        <section className="ev-pane">
          {design.blocks.length ? (
            <MotionStage frames={scene.frames} index={at} speed={speed} replay={replay} label={label} selected={selected ?? null} onPick={onPick} />
          ) : (
            <p className="ev-empty">{t('eng.ui.design.canvas.empty')}</p>
          )}
        </section>
      </div>
      {total > 1 && (
        <StepBar
          t={t}
          step={at}
          total={total}
          title={scene.titles[at] ?? ''}
          speed={speed}
          showcase={showcase}
          codeButton={false}
          codeOpen={false}
          quietNext
          onStep={setStep}
          onSpeed={setSpeed}
          onReplay={() => setReplay((r) => r + 1)}
          onShowcase={setShowcase}
          onCode={() => {}}
        />
      )}
      <details className="ev-steps-box">
        <summary>{t('eng.ui.stage.steps-heading')}</summary>
        <ul className="ev-list sd-lines">
          {(scene.lines[at] ?? []).map((x, i) => (
            <li key={i}>{x}</li>
          ))}
        </ul>
      </details>
      <p className="ev-sr" aria-live="polite" aria-atomic="true">
        {total > 1 ? `${t('eng.ui.step-of', { step: at + 1, total })}. ${scene.titles[at] ?? ''}` : ''}
      </p>
    </div>
  )
}
