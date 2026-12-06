/*
  Nexora Motion: the player. One solid panel: the stage with the lesson's
  variables, the step's explanation and code beside it (under it on a
  phone), and the controls. Keys: ← → step, space plays. Under reduced
  motion every change is instant. Lessons built by a maker get an inputs
  row: change the numbers, press Run, and the lesson is rebuilt.
*/
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { Lesson, LessonMaker } from './model.ts'
import { layoutFrame, measureLesson, union, type FrameLayout } from './layout.ts'
import { picture, planBeats, routeWires, wiresOf, type RoutedWire } from './choreo.ts'
import { Stage } from './Stage.tsx'
import './motion.css'

const SPEEDS = [0.5, 1, 1.5, 2]

function usePrefersReduced() {
  const [r, setR] = useState(() => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches)
  useEffect(() => {
    const q = matchMedia('(prefers-reduced-motion: reduce)')
    const on = () => setR(q.matches)
    q.addEventListener('change', on)
    return () => q.removeEventListener('change', on)
  }, [])
  return r
}

function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [w, setW] = useState(0)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver(() => setW(Math.round(el.clientWidth)))
    ro.observe(el)
    setW(Math.round(el.clientWidth))
    return () => ro.disconnect()
  }, [])
  return [ref, w] as const
}

const Icon = {
  prev: <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M10 3 5 8l5 5" /></svg>,
  next: <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="m6 3 5 5-5 5" /></svg>,
  play: <svg viewBox="0 0 16 16" fill="currentColor"><path d="M4.5 2.8v10.4c0 .6.7 1 1.2.6l7.6-5.2a.7.7 0 0 0 0-1.2L5.7 2.2c-.5-.4-1.2 0-1.2.6Z" /></svg>,
  pause: <svg viewBox="0 0 16 16" fill="currentColor"><rect x="4" y="3" width="3" height="10" rx="1" /><rect x="9" y="3" width="3" height="10" rx="1" /></svg>,
  reset: <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M2.5 8a5.5 5.5 0 1 0 1.6-3.9M2.5 2.5v3h3" /></svg>,
}

export interface PlayerProps {
  lesson?: Lesson
  maker?: LessonMaker
  /** Start on this step (tests and screenshots). */
  start?: number
  /** Stage only: no explanation column (for small embeds). */
  compact?: boolean
}

export function MotionPlayer({ lesson: given, maker, start = 0, compact }: PlayerProps) {
  const [inputs, setInputs] = useState<Record<string, string>>(() => Object.fromEntries((maker?.inputs ?? []).map((i) => [i.key, i.value])))
  const [draft, setDraft] = useState(inputs)
  const [error, setError] = useState('')
  const lesson = useMemo(() => {
    if (given) return given
    try {
      return maker!.make(inputs)
    } catch {
      return maker!.make(Object.fromEntries((maker!.inputs ?? []).map((i) => [i.key, i.value])))
    }
  }, [given, maker, inputs])
  const n = lesson.frames.length
  const [step, setStep] = useState(Math.min(start, n - 1))
  const [from, setFrom] = useState(Math.min(start, n - 1))
  const [t, setT] = useState(1)
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState(1)
  const reduced = usePrefersReduced()
  const [wrapRef, width] = useWidth<HTMLDivElement>()
  const raf = useRef(0)

  // A rebuilt lesson (new inputs) starts again from its first step.
  const [seen, setSeen] = useState(lesson)
  if (seen !== lesson) {
    setSeen(lesson)
    setStep(0)
    setFrom(0)
    setT(1)
    setPlaying(false)
  }

  const metrics = useMemo(() => measureLesson(lesson), [lesson])
  const W = Math.max(260, width - 4)
  const layouts = useMemo<FrameLayout[]>(() => (width ? lesson.frames.map((f) => layoutFrame(f, metrics, W)) : []), [lesson, metrics, W, width])
  // The camera holds every block, tag and arrow of every step, so nothing jumps or clips.
  const view = useMemo(() => {
    const rects = layouts.map((l) => l.bounds)
    lesson.frames.forEach((f, i) => {
      if (!layouts[i]) return
      for (const w of routeWires(f, wiresOf(f), layouts[i].blocks)) {
        const xs = w.path.pts.map((p) => p[0])
        const ys = w.path.pts.map((p) => p[1])
        rects.push({ x: Math.min(...xs) - 4, y: Math.min(...ys) - 4, w: Math.max(...xs) - Math.min(...xs) + 8, h: Math.max(...ys) - Math.min(...ys) + 8 })
      }
    })
    return union(rects)
  }, [layouts, lesson])
  const cache = useMemo(() => new Map<string, RoutedWire[]>(), [lesson, W, step, from]) // eslint-disable-line react-hooks/exhaustive-deps

  const go = useCallback(
    (target: number) => {
      const to = Math.max(0, Math.min(n - 1, target))
      cancelAnimationFrame(raf.current)
      if (to === step && t >= 1) return
      // Jumps of more than one step (dots, reset, back) cut; one step forward or back animates.
      const near = Math.abs(to - step) === 1
      setFrom(near ? step : to)
      setStep(to)
      if (!near || reduced || !layouts.length) {
        setT(1)
        return
      }
      const A = lesson.frames[step]
      const B = lesson.frames[to]
      const ms = planBeats(A, layouts[step], B, layouts[to]).ms / speed
      const t0 = performance.now()
      setT(0)
      const tick = (now: number) => {
        const k = Math.min(1, (now - t0) / ms)
        setT(k)
        if (k < 1) raf.current = requestAnimationFrame(tick)
      }
      raf.current = requestAnimationFrame(tick)
    },
    [n, step, t, reduced, layouts, lesson, speed],
  )

  useEffect(() => () => cancelAnimationFrame(raf.current), [])

  // Play: advance after each change settles and a reading pause.
  useEffect(() => {
    if (!playing || t < 1) return
    const id = window.setTimeout(() => (step >= n - 1 ? setPlaying(false) : go(step + 1)), step >= n - 1 ? 0 : 1100 / speed)
    return () => window.clearTimeout(id)
  }, [playing, t, step, n, go, speed])

  const onKey = (e: React.KeyboardEvent) => {
    if ((e.target as HTMLElement).closest('input, select, textarea')) return
    if (e.key === 'ArrowRight') go(step + 1)
    else if (e.key === 'ArrowLeft') go(step - 1)
    else if (e.key === ' ') setPlaying((p) => !p)
    else return
    e.preventDefault()
  }

  const pic = useMemo(() => {
    if (!layouts.length) return null
    const A = lesson.frames[from]
    const B = lesson.frames[step]
    return picture(A, layouts[from], B, layouts[step], from === step ? 1 : t, undefined, cache)
  }, [layouts, lesson, from, step, t, cache])

  const frame = lesson.frames[step]
  const hasVars = lesson.frames.some((f) => Object.keys(f.vars).length > 0)
  const prevVars = lesson.frames[from]?.vars ?? {}
  const note = frame.note
  const run = () => {
    try {
      maker!.make(draft)
      setError('')
      setInputs(draft)
    } catch (e) {
      setError((e as Error).message)
    }
  }

  const label = `${lesson.title}. Step ${step + 1} of ${n}: ${note.title}`
  return (
    <section className="nm nm-player" aria-label={lesson.title} onKeyDown={onKey} tabIndex={-1}>
      <header className="nm-head">
        <div>
          <p className="nm-eyebrow">{lesson.eyebrow}</p>
          <h2 className="nm-title">{lesson.title}</h2>
        </div>
      </header>
      {maker?.inputs?.length ? (
        <form
          className="nm-inputs"
          onSubmit={(e) => {
            e.preventDefault()
            run()
          }}
        >
          {maker.inputs.map((i) => (
            <label key={i.key} className="nm-field">
              {i.label}
              <input className="nm-input" value={draft[i.key] ?? ''} inputMode={i.kind === 'text' ? 'text' : 'decimal'} onChange={(e) => setDraft({ ...draft, [i.key]: e.target.value })} aria-describedby={i.hint ? `${lesson.id}-${i.key}-hint` : undefined} />
              {i.hint && <span id={`${lesson.id}-${i.key}-hint`} style={{ fontSize: 11.5, color: 'var(--nm-faint)' }}>{i.hint}</span>}
            </label>
          ))}
          <button className="nm-btn" type="submit">Run</button>
          {error && <p className="nm-error" role="alert">{error}</p>}
        </form>
      ) : null}
      <div className="nm-body">
        <div className="nm-stage-wrap">
          {hasVars && <div className="nm-vars" aria-label="Variables">
            {Object.entries(frame.vars).map(([k, v]) => (
              <span key={k} className="nm-var" data-changed={prevVars[k] !== v && from !== step}>
                <b>{k}</b>
                <span key={v}>{v}</span>
              </span>
            ))}
          </div>}
          <div ref={wrapRef} style={{ display: 'flex', justifyContent: 'center' }}>
            {pic && <Stage pic={pic} view={view} label={label} />}
          </div>
          {lesson.legend && <p className="nm-legend">{lesson.legend}</p>}
        </div>
        {!compact && (
          <aside className="nm-side">
            <div className="nm-count">
              Step {step + 1} of {n}
            </div>
            <div aria-live="polite">
              <h3 className="nm-step-title">{note.title}</h3>
              {note.text && <p className="nm-step-text">{note.text}</p>}
              {note.result && <span className="nm-result">{note.result}</span>}
            </div>
            {lesson.code && (
              <div className="nm-code" aria-label={`${lesson.code.lang} code`}>
                {lesson.code.lines.map((l, i) => (
                  <div key={i} data-on={note.line === i + 1}>
                    {l || ' '}
                  </div>
                ))}
              </div>
            )}
          </aside>
        )}
      </div>
      <div className="nm-controls">
        <button className="nm-btn" onClick={() => go(step - 1)} disabled={step === 0} aria-label="Previous step">
          {Icon.prev}
        </button>
        <button className="nm-btn" data-primary="true" onClick={() => (step >= n - 1 ? (go(0), setPlaying(true)) : setPlaying((p) => !p))} aria-label={playing ? 'Pause' : 'Play'}>
          {playing ? Icon.pause : Icon.play}
          {playing ? 'Pause' : step >= n - 1 ? 'Replay' : 'Play'}
        </button>
        <button className="nm-btn" onClick={() => go(step + 1)} disabled={step >= n - 1} aria-label="Next step">
          {Icon.next}
        </button>
        <div className="nm-dots" role="group" aria-label="Steps">
          {lesson.frames.map((f, i) => (
            <button key={i} className="nm-dot" data-state={i < step ? 'past' : i === step ? 'now' : 'next'} onClick={() => go(i)} aria-label={`Step ${i + 1}: ${f.note.title}`} aria-current={i === step ? 'step' : undefined} />
          ))}
        </div>
        <select className="nm-speed" value={speed} onChange={(e) => setSpeed(Number(e.target.value))} aria-label="Speed">
          {SPEEDS.map((s) => (
            <option key={s} value={s}>
              {s}×
            </option>
          ))}
        </select>
      </div>
    </section>
  )
}
