import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { animate, useInView } from 'motion/react'
import { Pause, Play, SkipBack, SkipForward, RotateCcw, Download } from 'lucide-react'
import { canvasSize, pickLayout } from '../frames.ts'
import type { VizElement, VizTone } from '../schema.ts'
import { centerRoute, connector, lessonFrames, pointOnRoute, sampleSolid, solidLesson, type SolidLesson } from './core.ts'
import './solid.css'

const seconds = 3.4
const colors: Record<VizTone, string> = { ink: 'text-primary', muted: 'text-secondary', accent: 'accent-brand', subject: 'accent-brand', success: 'state-success', warning: 'state-warning', danger: 'state-error', info: 'state-info' }
const color = (tone: VizTone = 'ink') => `var(--color-${colors[tone]})`

function downloadLesson(lesson: SolidLesson) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(lesson, null, 2)], { type: 'application/json' }))
  const link = document.createElement('a'); link.href = url; link.download = 'nexora-lesson.json'; link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function SolidPlayer({ lesson }: { lesson: SolidLesson }) {
  const checked = useMemo(() => solidLesson(lesson.spec, lesson.cues), [lesson])
  return <Player key={JSON.stringify(checked)} lesson={checked} />
}

function Player({ lesson }: { lesson: SolidLesson }) {
  const { spec, cues } = lesson
  const root = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const inView = useInView(root, { amount: 0.15 })
  const [reduced, setReduced] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [visible, setVisible] = useState(!document.hidden)
  const [width, setWidth] = useState(760)
  const [time, setTime] = useState(0)
  const timeRef = useRef(0)
  const playback = useRef<{ stop: () => void } | null>(null)
  const [playing, setPlaying] = useState(true)
  const [speed, setSpeed] = useState(1)
  const marker = useId().replace(/:/g, '')
  const layout = pickLayout(spec, width)
  const frames = useMemo(() => lessonFrames(lesson, layout), [lesson, layout])
  const size = canvasSize(spec, layout)
  const total = cues.length * seconds
  const step = Math.min(cues.length, Math.ceil(time / seconds))
  const part = step ? (time - (step - 1) * seconds) : 0
  const exactStep = time > 0 && time % seconds === 0
  const cue = cues[Math.max(0, step - 1)]
  const duration = ['transfer', 'insert'].includes(cue?.kind) ? 1.35 : 0.7
  const progress = step ? (exactStep ? 1 : Math.min(1, part / duration)) : 0
  const frame = step ? sampleSolid(frames[step - 1], frames[step], reduced ? 1 : progress, cue) : frames[0]
  const explanation = step ? spec.steps[step - 1].explain : spec.explain
  const travelling = cue?.edge && cue.token && step > 0 && ['transfer', 'insert', 'compare'].includes(cue.kind) && !reduced
    ? frames[step].elements.find(el => el.id === cue.edge) : undefined
  const route = travelling?.type === 'arrow'
    ? (typeof travelling.from === 'string' && typeof travelling.to === 'string' && [travelling.from, travelling.to].every(id => ['node', 'circle'].includes(frame.elements.find(el => el.id === id)?.type ?? ''))
      ? centerRoute(travelling.from, travelling.to, frame.elements) : connector(travelling.from, travelling.to, frame.elements).points)
    : undefined
  const token = route && !exactStep && !(progress >= 1 && cue.kind !== 'compare') ? pointOnRoute(route, cue.kind === 'compare' ? 1 : Math.min(1, progress / 0.88)) : undefined

  useEffect(() => {
    const observer = new ResizeObserver(entries => setWidth(entries[0].contentRect.width))
    if (stage.current) observer.observe(stage.current)
    const change = () => setVisible(!document.hidden)
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    const motionChange = () => { setReduced(media.matches); if (media.matches) setPlaying(false) }
    media.addEventListener('change', motionChange)
    document.addEventListener('visibilitychange', change)
    return () => { observer.disconnect(); document.removeEventListener('visibilitychange', change); media.removeEventListener('change', motionChange) }
  }, [])
  useEffect(() => {
    if (!playing || !inView || !visible || reduced || !total) return
    const controls = animate(timeRef.current, total, {
      duration: (total - timeRef.current) / speed,
      ease: 'linear',
      onUpdate: value => { timeRef.current = value; setTime(value) },
      onComplete: () => setPlaying(false),
    })
    playback.current = controls
    return () => { controls.stop(); playback.current = null }
  }, [playing, inView, visible, reduced, speed, total])

  function seek(next: number) {
    playback.current?.stop()
    setPlaying(false)
    timeRef.current = Math.min(total, Math.max(0, next))
    setTime(timeRef.current)
  }
  function renderElement(el: VizElement) {
    const opacity = el.hidden ? 0 : el.opacity ?? 1
    const style = { opacity, color: color(el.tone) }
    if (el.type === 'arrow') {
      const route = connector(el.from, el.to, frame.elements)
      const mid = pointOnRoute(route.points, 0.5)
      const growing = cue?.kind === 'insert' && cue.edge === el.id && step > 0 && progress < 1
      return <g key={el.id} style={{ ...style, opacity: growing ? 1 : opacity }} data-element={el.id}>
        <path d={route.d} fill="none" stroke="currentColor" strokeWidth={route.points.length === 2 ? 2.5 : 2} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={growing ? 1 : el.dashed ? '5 5' : undefined} pathLength={growing ? 1 : undefined} strokeDashoffset={growing ? 1 - progress / 0.88 : undefined} markerEnd={el.head === 'none' ? undefined : `url(#${marker})`} markerStart={el.head === 'both' ? `url(#${marker})` : undefined} />
        {el.label && <text x={mid[0]} y={mid[1] - 12} textAnchor="middle" fill="currentColor" fontSize={13}>{el.label}</text>}
      </g>
    }
    if (el.type === 'line') return <polyline key={el.id} style={style} points={el.points.map(point => point.join(',')).join(' ')} fill="none" stroke="currentColor" strokeWidth={2} />
    if (el.type === 'text') return <text key={el.id} style={style} x={el.x} y={el.y} fill="currentColor" fontSize={el.size ?? 16} fontWeight={el.weight === 'bold' ? 650 : 400} fontFamily={el.mono ? 'var(--font-mono)' : 'var(--font-body)'} textAnchor={el.anchor ?? 'start'}>{el.text}</text>
    if (el.type !== 'box' && el.type !== 'node' && el.type !== 'circle') return null
    const x = el.type === 'box' ? el.x : el.cx - el.r
    const y = el.type === 'box' ? el.y : el.cy - el.r
    const w = el.type === 'box' ? el.w : el.r * 2
    const h = el.type === 'box' ? el.h : el.r * 2
    const lines = (el.label ?? '').split('\n')
    return <foreignObject key={el.id} x={x - 8} y={y - 8} width={w + 16} height={h + 24} style={{ opacity }} data-element={el.id}>
      <div className={`nx-solid-object ${el.type !== 'box' ? 'nx-solid-node' : ''} ${lines.length > 1 ? 'nx-solid-service' : ''}`} data-tone={el.tone ?? 'ink'} style={{ width: w, height: h, '--object-state': color(el.tone), fontFamily: el.mono ? 'var(--font-mono)' : undefined } as React.CSSProperties}>
        {lines.length > 1 ? <><span className="nx-solid-eyebrow">{lines[0]}</span><strong>{lines[1]}</strong><span className="nx-solid-detail">{lines.slice(2).join(' ')}</span><span className="nx-solid-status" /></> : <strong style={{ fontSize: el.size ?? 25 }}>{lines[0]}</strong>}
      </div>
    </foreignObject>
  }
  return <div className="nx-solid-player" ref={root}>
    <div className="nx-solid-body">
      <div className="nx-solid-stage" ref={stage}>
        <div className="nx-solid-stage-label"><span>{step ? `Operation ${step} of ${cues.length}` : 'Initial state'}</span><span>{step ? cue.kind : 'Ready'}</span></div>
        <svg viewBox={`0 0 ${size.width} ${size.height}`} role="img" aria-label={frame.caption}>
          <title>{frame.caption}</title>
          <defs><marker id={marker} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M1 1 L9 5 L1 9" fill="none" stroke="context-stroke" strokeWidth="1.8" /></marker></defs>
          {frame.elements.filter(el => el.type === 'arrow' || el.type === 'line').map(renderElement)}
          {frame.elements.filter(el => el.type !== 'arrow' && el.type !== 'line').map(renderElement)}
          {token && <g transform={`translate(${token[0]} ${token[1]})`}>{route?.length === 2 ? <><circle r={24} fill={color('accent')} /><circle r={24} fill="none" stroke="var(--color-on-accent-brand)" strokeOpacity={0.35} /><text textAnchor="middle" y={7} fill="var(--color-on-accent-brand)" fontFamily="var(--font-mono)" fontSize={21} fontWeight={650}>{cue.token}</text></> : <><rect x={-32} y={-14} width={64} height={28} rx={7} fill={color('accent')} /><text textAnchor="middle" y={4} fill="var(--color-on-accent-brand)" fontSize={12} fontWeight={650}>{cue.token ?? 'data'}</text></>}</g>}
        </svg>
      </div>
      <aside className="nx-solid-explanation" aria-live={playing ? 'off' : 'polite'}>
        <span className="nx-solid-kicker">{step ? 'What changes' : 'The idea'}</span>
        <h3>{explanation?.heading ?? spec.title}</h3>
        <p>{explanation?.what ?? frame.caption}</p>
        {explanation?.why && <><h4>Why it matters</h4><p>{explanation.why}</p></>}
        {explanation?.key && <div className="nx-solid-rule"><span>Keep in mind</span><p>{explanation.key}</p></div>}
      </aside>
    </div>
    <div className="nx-solid-controls">
      <button type="button" className="nx-solid-primary" disabled={!!reduced || !total} onClick={() => { if (playing) playback.current?.stop(); if (timeRef.current >= total) { timeRef.current = 0; setTime(0) } setPlaying(value => !value) }}>{playing ? <Pause size={16} /> : <Play size={16} />}{playing ? 'Pause' : time >= total ? 'Replay' : 'Play'}</button>
      <button type="button" aria-label="Previous step" disabled={time === 0} onClick={() => seek(Math.max(0, step - 1) * seconds)}><SkipBack size={17} /></button>
      <button type="button" aria-label="Next step" disabled={time >= total} onClick={() => seek((Math.floor(time / seconds) + 1) * seconds)}><SkipForward size={17} /></button>
      <input aria-label="Animation timeline" type="range" min={0} max={total} step={reduced ? seconds : 0.01} value={time} onChange={event => seek(Number(event.target.value))} />
      <label className="nx-solid-speed">Speed<select aria-label="Playback speed" value={speed} onChange={event => setSpeed(Number(event.target.value))}><option value={0.75}>0.75×</option><option value={1}>1×</option><option value={1.5}>1.5×</option></select></label>
      <button type="button" aria-label="Restart" onClick={() => seek(0)}><RotateCcw size={16} /></button>
      <button type="button" aria-label="Export lesson JSON" onClick={() => downloadLesson(lesson)}><Download size={16} /></button>
    </div>
    {reduced && <p className="nx-solid-motion-note">Reduced motion is on. Use Previous step and Next step to explore the lesson.</p>}
  </div>
}
