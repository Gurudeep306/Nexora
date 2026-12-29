/*
  Inside the computer (docs/ui/live-3d.md): the reader writes a small program, runs it on the laptop's own screen, and
  zooms without a cut from the laptop to one transistor. At every stop the same moment of the same run is shown.
*/
import { useCallback, useEffect, useMemo, useRef, useState, type PointerEvent } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import type { PerspectiveCamera } from 'three'
import { ArrowDown, ArrowUp, Code2, Layers, Pause, Play, RotateCcw, SkipBack, SkipForward } from '@/components/icon/lucide'
import { Dropdown } from '@/components/sc/dropdown'
import { useFiguresPaused } from '../../figurePrefs.ts'
import { useInView } from '../../inView.ts'
import { usePrefersReduced } from '../../MotionStage.tsx'
import { Stage3D } from '../../three/Stage3D.tsx'
import { length } from '../beyond/zoom/logic.ts'
import { ROLES, STOPS } from '../beyond/zoom/stops.ts'
import { CodeError, compile, EXAMPLES, moments, type Moment } from './program.ts'
import { paint, SCREEN } from './screen.ts'
import { signals } from './signals.ts'
import { TONE, World, type Spot } from './World.ts'
import './live.css'

const SPEEDS = [{ name: 'Slow', ms: 1900 }, { name: 'Normal', ms: 1000 }, { name: 'Fast', ms: 260 }]
const STEPS: [Moment['phase'], string][] = [['fetch', 'Fetch'], ['decode', 'Decode'], ['read', 'Read'], ['calculate', 'Calculate'], ['memory', 'Memory'], ['write', 'Write back']]

/** Moments with something to see at a stop. The others pass quickly there. */
const matters = (stop: number, m: Moment) => (stop === 4 ? true : stop >= 5 ? m.phase === 'calculate' : m.phase === 'start' || m.phase === 'show' || m.phase === 'end' || (stop >= 2 && m.far) || (stop === 3 && m.phase === 'calculate') || (stop === 0 && m.phase === 'fetch'))

function Scene({ onWorld, canvas }: { onWorld: (w: World | null) => void; canvas: HTMLCanvasElement }) {
  const { scene, camera, size, invalidate } = useThree()
  const [world, setWorld] = useState<World | null>(null)
  useEffect(() => {
    const w = new World(scene, canvas)
    w.wake = () => invalidate()
    setWorld(w)
    onWorld(w)
    return () => { onWorld(null); w.dispose() }
  }, [scene, canvas, invalidate, onWorld])
  useEffect(() => { world?.resize(size.width, size.height) }, [world, size])
  // After a rest the first step of time would be the whole rest.
  useFrame((_, dt) => { if (world?.frame(Math.min(dt, 0.05), camera as PerspectiveCamera)) invalidate() })
  return null
}

/** Names that find room: the way in first, then those that work now. */
function roomy(spots: Spot[], wide: (id: string) => number, first: (id: string) => number, width: number) {
  const kept: { id: string; x: number; y: number; w: number }[] = []
  for (const s of [...spots].filter((q) => !q.behind).sort((a, b) => first(b.id) - first(a.id) || b.y - a.y)) {
    const w = wide(s.id)
    // The right edge belongs to the list of stops.
    const x = Math.min(width - w / 2 - (width > 560 ? 116 : 30), Math.max(w / 2 + 6, s.x))
    if (Math.abs(x - s.x) > 60) continue
    if (kept.every((k) => Math.abs(k.x - x) > (k.w + w) / 2 + 4 || Math.abs(k.y - s.y) > 30)) kept.push({ id: s.id, x, y: s.y, w })
  }
  return kept
}

export interface ExplorerProps { /** The stop it opens at, 0 to 8. */ start?: number; code?: string; /** Fills the window, and the wheel zooms. */ page?: boolean }

export default function Explorer({ start = 0, code: first = EXAMPLES[0].code, page = false }: ExplorerProps) {
  const [stop, setStop] = useState(start)
  const [world, setWorld] = useState<World | null>(null)
  const [share, setShare] = useState(0)
  const [code, setCode] = useState(first)
  const [ran, setRan] = useState<{ code: string; list: Moment[]; endless: boolean } | null>(null)
  const [at, setAt] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState(1)
  const [wrong, setWrong] = useState<{ line: number; says: string } | null>(null)
  const [picked, setPicked] = useState<string | null>(null)
  const [apart, setApart] = useState(false)
  const [turned, setTurned] = useState(false)
  const root = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const names = useRef(new Map<string, HTMLSpanElement>())
  const fingers = useRef(new Map<number, { x: number; y: number }>())
  const drag = useRef({ moved: 0, spread: 0 })
  const quiet = useFiguresPaused()
  const reduced = usePrefersReduced()
  const still = quiet || reduced
  const { on } = useInView(root)
  const [load, setLoad] = useState(false)
  useEffect(() => { if (on) setLoad(true) }, [on])
  const [screen] = useState(() => { const c = document.createElement('canvas'); [c.width, c.height] = SCREEN; return c })

  const now = STOPS[stop]
  const [flat, setFlat] = useState(false)
  const noStage = useCallback(() => { setFlat(true); setShare(1) }, [])
  const go = (to: number) => (world && !flat ? world.go(to) : setStop(Math.min(STOPS.length - 1, Math.max(0, to))))
  const m = ran?.list[at] ?? null
  const all = useMemo(() => STOPS.map((s) => signals(s.id, m)), [m])
  const sig = all[stop]
  const done = !!m && at === ran!.list.length - 1

  /* ---- the program */
  const run = useCallback(() => {
    try {
      const { list, endless } = moments(compile(code))
      setRan({ code, list, endless })
      setAt(0)
      setWrong(null)
      setPlaying(true)
    } catch (e) {
      if (!(e instanceof CodeError)) throw e
      setWrong({ line: e.line, says: e.message })
      setPlaying(false)
    }
  }, [code])
  const write = (t: string) => { setCode(t); setRan(null); setPlaying(false); setWrong(null); setAt(0) }
  useEffect(() => {
    if (!playing || !ran || !on) return
    if (at >= ran.list.length - 1) { setPlaying(false); return }
    const ms = SPEEDS[speed].ms
    const t = setTimeout(() => setAt(at + 1), matters(stop, ran.list[at]) ? ms : Math.min(ms, stop >= 5 ? 50 : 140))
    return () => clearTimeout(t)
  }, [playing, ran, at, speed, stop, on])
  const hop = (dir: 1 | -1) => {
    if (!ran) return
    setPlaying(false)
    let k = at + dir
    while (k > 0 && k < ran.list.length - 1 && !matters(stop, ran.list[k])) k += dir
    setAt(Math.min(ran.list.length - 1, Math.max(0, k)))
  }

  /* ---- the world */
  useEffect(() => {
    if (!world) return
    world.onReady = setShare
    world.onStop = (s) => { setStop(s); setPicked(null); setApart(false) }
    if (start) { world.go(start) }
  }, [world, start])
  useEffect(() => { if (world) { world.still = still; world.wake() } }, [world, still])
  useEffect(() => { world?.signal(all) }, [world, all])
  useEffect(() => { if (world) { world.picked = picked; world.wake() } }, [world, picked])
  useEffect(() => { if (world) { world.apartTo = apart ? 1 : 0; world.wake() } }, [world, apart])
  useEffect(() => {
    if (!world) return
    let gone = false
    const draw = () => {
      if (gone) return
      paint(screen.getContext('2d')!, code, m?.line ?? 0, m?.out ?? [], !ran ? 'edit' : done ? 'done' : 'run')
      world.screen.needsUpdate = true
      world.wake()
    }
    draw()
    void document.fonts?.ready.then(draw)
    return () => { gone = true }
  }, [world, screen, code, m, ran, done])

  const label = (id: string) => {
    const p = now.parts.find((q) => q.id === id)!
    return sig.value[id] ? `${p.name}: ${sig.value[id]}` : p.name
  }
  // Names follow the picture in every frame, so they are moved by hand.
  useEffect(() => {
    if (!world) return
    world.onSpots = (spots, at, moving) => {
      const w = stage.current?.clientWidth ?? 0
      const kept = moving || at !== stop ? [] : roomy(spots, (id) => names.current.get(id)?.offsetWidth ?? 80, (id) => (id === picked ? 3 : 0) + (sig.value[id] ? 2 : 0) + (id === now.door ? 1 : 0) + (sig.hot.has(id) ? 0.5 : 0), w)
      const shown = new Map(kept.map((k) => [k.id, k]))
      for (const [id, el] of names.current) {
        const k = shown.get(id)
        el.style.opacity = k ? '1' : '0'
        if (k) el.style.transform = `translate(${k.x.toFixed(1)}px, ${k.y.toFixed(1)}px) translate(-50%, -130%)`
      }
      setTurned(world.turned)
    }
    world.wake()
  }, [world, stop, picked, sig, now])

  /* ---- hands */
  const point = (e: PointerEvent) => ({ x: e.clientX, y: e.clientY })
  const down = (e: PointerEvent) => { fingers.current.set(e.pointerId, point(e)); drag.current = { moved: fingers.current.size > 1 ? 99 : 0, spread: 0 } }
  const move = (e: PointerEvent) => {
    const old = fingers.current.get(e.pointerId)
    if (!old || !world) return
    const p = point(e)
    fingers.current.set(e.pointerId, p)
    if (fingers.current.size === 2) {
      const [a, b] = [...fingers.current.values()]
      const spread = Math.hypot(a.x - b.x, a.y - b.y)
      if (drag.current.spread) world.zoom(Math.log(spread / drag.current.spread) / 1.5)
      drag.current.spread = spread
      return
    }
    const [dx, dy] = [p.x - old.x, p.y - old.y]
    drag.current.moved += Math.abs(dx) + Math.abs(dy)
    if (drag.current.moved < 5) return
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.setPointerCapture(e.pointerId)
    // In a lesson, up and down on a touch screen scrolls the page.
    world.rotate(dx, e.pointerType === 'touch' && !page ? 0 : dy)
  }
  const up = (e: PointerEvent) => {
    const had = fingers.current.delete(e.pointerId)
    if (!had || !world || drag.current.moved >= 5 || fingers.current.size || e.type === 'pointercancel') return
    const r = stage.current!.getBoundingClientRect()
    const cam = camera.current
    const id = cam && world.hit(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2, cam)
    if (id && id === picked && id === now.door) world.go(stop + 1)
    else setPicked(id && id !== picked ? id : null)
  }
  const camera = useRef<PerspectiveCamera | null>(null)
  useEffect(() => {
    const el = stage.current
    if (!el || !world) return
    const wheel = (e: WheelEvent) => {
      if (!page && !e.ctrlKey && !e.metaKey) return
      e.preventDefault()
      world.zoom(-Math.max(-60, Math.min(60, e.deltaY * (e.ctrlKey ? 3 : 1))) * 0.0016)
    }
    el.addEventListener('wheel', wheel, { passive: false })
    return () => el.removeEventListener('wheel', wheel)
  }, [world, page])

  const part = now.parts.find((p) => p.id === picked)
  const door = now.parts.find((p) => p.id === now.door)
  const roles = [...new Set(now.parts.filter((p) => !p.quiet).map((p) => p.role))]
  const idle = stop >= 5 && m && m.phase !== 'calculate'
  const caption = !m ? 'Press Run, then go inside. Every stop shows your own program at work.' : idle ? `The adder still holds its last sum. Right now: ${m.says}` : m.says
  const apartable = !flat && (stop < 5 || stop === 8)

  return (
    <section className="exl" data-zoom-skip="" data-page={page || undefined} ref={root} aria-label="Inside the computer">
      <div className="exl-both">
      <div className="exl-stage" ref={stage} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
        {load && (
          <Stage3D label={`${now.title}. ${now.says}`} active={on} pool={world?.pool} fallback={<Still stop={stop} onShow={noStage} />}>
            <Eye hold={camera} />
            <Scene onWorld={setWorld} canvas={screen} />
          </Stage3D>
        )}
        {now.parts.filter((p) => !p.quiet).map((p) => (
          <span key={`${now.id}${p.id}`} ref={(el) => { if (el) names.current.set(p.id, el); else names.current.delete(p.id) }} className="exl-name" data-door={p.id === now.door || undefined} data-on={p.id === picked || undefined} data-hot={sig.hot.has(p.id) || undefined} style={{ '--dot': TONE[p.role], opacity: 0 } as React.CSSProperties}>{label(p.id)}</span>
        ))}
        <header className="exl-head">
          <p className="exl-title">{now.title}</p>
          <p className="exl-size"><b>{length(now.size)}</b> wide, {now.about}</p>
        </header>
        {share < 1 && <p className="exl-load" role="status">{share ? `The inside is loading: ${Math.round(share * 100)}%` : 'The computer is loading'}</p>}
        <ol className="exl-rail" aria-label="How deep you are">
          {STOPS.map((s, i) => (
            <li key={s.id}><button type="button" aria-current={i === stop ? 'step' : undefined} disabled={(i + 1) / STOPS.length > share + 0.001} onClick={() => go(i)}><i aria-hidden="true" /><span>{s.name}</span></button></li>
          ))}
        </ol>
        <div className="exl-go">
          <button type="button" className="exl-btn" disabled={stop === 0} onClick={() => go(stop - 1)}><ArrowUp size={16} strokeWidth={1.75} aria-hidden="true" />Out</button>
          <button type="button" className="exl-btn" data-main="" disabled={!door || (stop + 2) / STOPS.length > share + 0.001} onClick={() => go(stop + 1)}><ArrowDown size={16} strokeWidth={1.75} aria-hidden="true" />{door ? 'Go inside' : 'The smallest part'}</button>
          {apartable && <button type="button" className="exl-btn" aria-pressed={apart} onClick={() => setApart(!apart)}><Layers size={16} strokeWidth={1.75} aria-hidden="true" />{apart ? 'Put together' : 'Pull apart'}</button>}
          {turned && <button type="button" className="exl-btn" onClick={() => world?.straight()}><RotateCcw size={16} strokeWidth={1.75} aria-hidden="true" />Reset view</button>}
        </div>
      </div>

      <div className="exl-panel">
        <div className="exl-code">
          <div className="exl-row">
            <Code2 size={16} strokeWidth={1.75} aria-hidden="true" /><span className="exl-cap">Your program</span>
            <Dropdown aria-label="Example programs" value={EXAMPLES.find((e) => e.code === code)?.name ?? ''} placeholder="Your own" onChange={(e) => write(EXAMPLES.find((x) => x.name === e.target.value)!.code)}>
              {EXAMPLES.map((e) => <option key={e.name} value={e.name}>{e.name}</option>)}
            </Dropdown>
          </div>
          <div className="exl-edit">
            <pre aria-hidden="true">{code.split('\n').map((l, i) => <span key={i} data-now={(ran && !done && m?.line === i + 1) || undefined} data-bad={wrong?.line === i + 1 || undefined}><i>{i + 1}</i>{l || ' '}{'\n'}</span>)}</pre>
            <textarea aria-label="Program" spellCheck={false} autoCapitalize="off" autoCorrect="off" value={code} rows={Math.max(6, code.split('\n').length)} onChange={(e) => write(e.target.value)} />
          </div>
          {wrong && <p className="exl-wrong" role="alert">{wrong.says}</p>}
          {m && <p className="exl-vars"><span>Memory</span>{Object.entries(m.vars).map(([k, v]) => <b key={k}>{k} = {v}</b>)}{!Object.keys(m.vars).length && <em>no variables yet</em>}<span>Output</span>{m.out.length ? <b>{m.out.join('  ')}</b> : <em>nothing yet</em>}</p>}
        </div>
        <div className="exl-now">
          <div className="exl-row exl-play">
            <button type="button" className="exl-run" onClick={() => (ran && !done ? setPlaying(!playing) : run())}>{playing ? <Pause size={18} strokeWidth={1.75} /> : <Play size={18} strokeWidth={1.75} />}{playing ? 'Pause' : ran && !done ? 'Go on' : done ? 'Run again' : 'Run'}</button>
            <button type="button" className="exl-icon" aria-label="One step back" disabled={!ran || at === 0} onClick={() => hop(-1)}><SkipBack size={18} strokeWidth={1.75} /></button>
            <button type="button" className="exl-icon" aria-label="One step on" disabled={!ran || done} onClick={() => hop(1)}><SkipForward size={18} strokeWidth={1.75} /></button>
            <div className="exl-speed" role="group" aria-label="Speed">{SPEEDS.map((s, i) => <button key={s.name} type="button" aria-pressed={speed === i} onClick={() => setSpeed(i)}>{s.name}</button>)}</div>
          </div>
          <input type="range" aria-label="Moment of the run" min={0} max={Math.max(1, (ran?.list.length ?? 1) - 1)} value={at} disabled={!ran} onChange={(e) => { setPlaying(false); setAt(Number(e.target.value)) }} />
          <ol className="exl-phases" aria-label="Steps of one instruction">{STEPS.map(([k, n]) => <li key={k} data-on={(m?.phase === k || (k === 'write' && m?.phase === 'show')) || undefined}>{n}</li>)}</ol>
          <p className="exl-instr">{m?.instr ? <><b>{m.instr}</b> one of the machine’s own instructions for line {m.line}</> : <>&nbsp;</>}</p>
          <p className="exl-says" aria-live={playing ? 'off' : 'polite'}>{part ? <><b>{part.name}.</b> {part.says}{part.id === now.door && ' Tap it once more to go inside.'}</> : caption}</p>
          {!part && <p className="exl-place">{now.says}</p>}
          {ran?.endless && done && <p className="exl-wrong">Stopped after 400 instructions: this program never ends by itself.</p>}
          <ul className="exl-key" aria-label="Colours">{stop < 5 ? roles.map((r) => <li key={r}><i style={{ background: TONE[r] }} />{ROLES[r]}</li>) : <li><i style={{ background: '#4fb4ff' }} />Lit: a 1, or a switch that is closed</li>}</ul>
        </div>
      </div>
      </div>
    </section>
  )
}

/** Without 3D: a still picture of each stop. The program, the steps and the words are the same. */
function Still({ stop, onShow }: { stop: number; onShow: () => void }) {
  useEffect(onShow, [onShow])
  return <img className="exl-still" src={`${import.meta.env?.BASE_URL ?? '/'}coa/zoom/rest-${stop}.webp`} alt={STOPS[stop].says} draggable={false} />
}

function Eye({ hold }: { hold: React.RefObject<PerspectiveCamera | null> }) {
  const { camera } = useThree()
  useEffect(() => { hold.current = camera as PerspectiveCamera }, [camera, hold])
  return null
}
