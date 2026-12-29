/*
  From a laptop to one transistor in nine stops (docs/gate/coa/BEYOND.md, 18-01). The reader opens the laptop,
  walks round a stop, taps its parts and travels on. The last four stops run the reader's own addition. The pictures
  are made beforehand (film.ts); every stop is there as a list of parts too, with the same words.
*/
import { useCallback, useEffect, useId, useMemo, useRef, useState, type PointerEvent } from 'react'
import { ArrowLeft, ArrowRight, Pause, Play, RotateCcw } from '@/components/icon/lucide'
import { useFiguresPaused } from '../../../figurePrefs.ts'
import { useInView } from '../../../inView.ts'
import { usePrefersReduced } from '../../../MotionStage.tsx'
import { live } from './live.ts'
import { columns, DOOR_BIT, flip, length, MOST, type Sum } from './logic.ts'
import { TURNABLE } from './camera.ts'
import { ZoomFilm, type Spot } from './film.ts'
import { ROLES, smaller, STOPS } from './stops.ts'
import '../../../figure.css'
import './zoom.css'

/** How long the tour rests at a stop, in ms. */
const REST = 5200

/** The names that find room: the door first, then from front to back, none over another. */
function roomy(spots: Spot[], text: (id: string) => string, door: string | undefined, width: number) {
  const kept: { id: string; x: number; y: number; w: number }[] = []
  const order = [...spots].sort((a, b) => Number(b.id === door) - Number(a.id === door) || b.y - a.y)
  for (const s of order) {
    const w = text(s.id).length * 6.7 + 18
    const x = Math.min(width - w / 2 - 2, Math.max(w / 2 + 2, s.x))
    if (kept.every((k) => Math.abs(k.x - x) > (k.w + w) / 2 + 2 || Math.abs(k.y - s.y) > 25)) kept.push({ id: s.id, x, y: s.y, w })
  }
  return kept
}

export default function ZoomExplorer() {
  const [stop, setStop] = useState(0)
  const [open, setOpen] = useState(0)
  const [picked, setPicked] = useState<string | null>(null)
  const [sum, setSum] = useState<Sum>({ x: 25, y: 17 })
  const [spots, setSpots] = useState<Spot[]>([])
  const [tour, setTour] = useState(false)
  const [touched, setTouched] = useState(false)
  const [ready, setReady] = useState(false)
  const root = useRef<HTMLElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const scene = useRef<ZoomFilm | null>(null)
  const bar = useRef<HTMLOListElement>(null)
  const drag = useRef<{ x: number; y: number; moved: number } | null>(null)
  const [width, setWidth] = useState(640)
  const quiet = useFiguresPaused()
  const reduced = usePrefersReduced()
  const { seen, on } = useInView(root)
  const id = useId()
  const now = STOPS[stop]
  const state = useMemo(() => live(now.id, sum), [now, sum])

  // The drawing is loaded when the figure first comes on screen.
  const [load, setLoad] = useState(false)
  useEffect(() => { if (on) setLoad(true) }, [on])
  useEffect(() => {
    if (!load) return
    const box = canvas.current!.parentElement!
    const made = new ZoomFilm(canvas.current!)
    made.onPlace = setSpots
    scene.current = made
    const fit = new ResizeObserver(() => {
      setWidth(box.clientWidth)
      made.size(box.clientWidth, box.clientHeight)
    })
    fit.observe(box)
    setReady(true)
    return () => {
      fit.disconnect()
      made.dispose()
      scene.current = null
    }
  }, [load])

  useEffect(() => { scene.current?.calm(reduced || quiet) }, [reduced, quiet, ready])
  useEffect(() => { scene.current?.active(on) }, [on, ready])
  useEffect(() => { scene.current?.go(stop) }, [stop, ready])
  useEffect(() => { scene.current?.takeApart(open) }, [open, ready])
  useEffect(() => { scene.current?.pick(picked) }, [picked, ready])
  useEffect(() => { STOPS.forEach((s, i) => scene.current?.show(i, live(s.id, sum))) }, [sum, ready])

  // The bar scrolls, never the page.
  useEffect(() => {
    const [b, li] = [bar.current, bar.current?.children[stop] as HTMLElement | undefined]
    if (b && li) b.scrollTo({ left: li.offsetLeft - b.offsetLeft - (b.clientWidth - li.offsetWidth) / 2 })
  }, [stop])

  const go = useCallback((to: number) => {
    setPicked(null)
    setStop(to)
    // A stop that can be taken apart opens by itself, so that its door is free.
    setOpen(STOPS[to].parts.some((p) => p.deck) ? 1 : 0)
  }, [])
  const own = () => { setTour(false); setTouched(true) }

  // It runs by itself when it comes on screen, until the reader takes over (../../../inView.ts).
  const start = seen && ready && !touched && !quiet && !reduced
  useEffect(() => { if (start) setTour(true) }, [start])
  const going = tour && on
  useEffect(() => {
    if (!going) return
    const t = setTimeout(() => {
      if (stop === 0 && open === 0) setOpen(1)
      else if (stop < STOPS.length - 1) go(stop + 1)
      else { setTour(false); setTouched(true) }
    }, stop === 0 && open === 0 ? 1400 : REST)
    return () => clearTimeout(t)
  }, [going, stop, open, go])

  const name = (part: string) => {
    const p = now.parts.find((q) => q.id === part)!
    return state?.value[part] === undefined ? p.name : `${p.name}: ${state.value[part]}`
  }
  const names = roomy(spots.filter((s) => { const p = now.parts.find((q) => q.id === s.id); return p && !p.quiet }), name, now.door, width)
  const part = now.parts.find((p) => p.id === picked)
  const flips = now.id === 'bit' ? (['a', 'b', 'c'] as const) : now.id === 'gate' ? (['a', 'b'] as const) : now.id === 'transistor' ? (['a'] as const) : []
  const col = columns(sum)[DOOR_BIT]
  const bits = { a: col.a, b: col.b, c: col.carry }
  const tap = (p: string) => {
    own()
    const key = p === 'gate' && now.id === 'transistor' ? 'a' : p
    if ((flips as readonly string[]).includes(key)) setSum((s) => flip(s, key as 'a' | 'b' | 'c'))
    setPicked(p)
  }
  const apart = now.parts.some((p) => p.deck)
  const roles = [...new Set(now.parts.map((p) => p.role))]

  const down = (e: PointerEvent) => { drag.current = { x: e.clientX, y: e.clientY, moved: 0 }; scene.current?.grab() }
  const move = (e: PointerEvent) => {
    const d = drag.current
    if (!d) return
    const [dx, dy] = [e.clientX - d.x, e.clientY - d.y]
    d.moved += Math.abs(dx) + Math.abs(dy)
    if (d.moved < 5) return
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) { e.currentTarget.setPointerCapture(e.pointerId); own() }
    ;[d.x, d.y] = [e.clientX, e.clientY]
    // On a touch screen up and down scrolls the page.
    scene.current?.rotate(dx)
  }
  const up = (e: PointerEvent) => {
    const d = drag.current
    drag.current = null
    scene.current?.letGo()
    if (!d || d.moved >= 5) return
    const box = e.currentTarget.getBoundingClientRect()
    const s = scene.current
    if (!s) return
    const p = s.part(e.clientX - box.left, e.clientY - box.top)
    if (p) tap(p)
    else setPicked(null)
  }

  return (
    <section className="lz" ref={root} aria-label="From a laptop to one transistor">
      <header className="lz-head">
        <p className="lz-title" id={id}>{now.title}</p>
        <p className="lz-size">
          <strong>{length(now.size)}</strong> <span>{now.about}{stop > 0 && smaller(stop - 1) >= 2 ? `, ${Math.round(smaller(stop - 1))} times narrower than the stop before` : ''}</span>
        </p>
      </header>

        <div className="lz-stage" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={() => { drag.current = null; scene.current?.letGo() }}>
          <canvas ref={canvas} className="lz-canvas" role="img" aria-label={`${now.title}. ${now.says}`} />
          {names.map((s) => (
            <span key={s.id} className="lz-name" data-door={s.id === now.door || undefined} data-on={s.id === picked || undefined} data-role={now.parts.find((p) => p.id === s.id)!.role} style={{ transform: `translate(${s.x}px, ${s.y}px) translate(-50%, -50%)` }} aria-hidden="true">
              {name(s.id)}
            </span>
          ))}
        </div>

      <div className="lz-bar">
        <button type="button" className="fig-btn" aria-label={tour ? 'Pause the tour' : 'Play the tour'} onClick={() => { setTouched(true); if (!tour && stop === STOPS.length - 1) go(0); setTour(!tour) }}>
          {tour ? <Pause size={18} strokeWidth={1.5} /> : <Play size={18} strokeWidth={1.5} />}
        </button>
        <button type="button" className="lz-btn" disabled={stop === 0} onClick={() => { own(); go(stop - 1) }}><ArrowLeft size={16} strokeWidth={1.75} aria-hidden="true" />Out</button>
        <button type="button" className="lz-btn" data-main="" disabled={stop === STOPS.length - 1} onClick={() => { own(); go(stop + 1) }}>
          {stop < STOPS.length - 1 ? <span>Go inside<span className="lz-door">: {now.parts.find((p) => p.id === now.door)!.name}</span></span> : 'This is the end'}<ArrowRight size={16} strokeWidth={1.75} aria-hidden="true" />
        </button>
        {apart && (
          <label className="lz-apart">
            Open it
            <input type="range" min={0} max={1} step={0.01} value={open} onChange={(e) => { own(); setOpen(Number(e.target.value)) }} />
          </label>
        )}
        {stop < TURNABLE && <button type="button" className="fig-btn lz-turn" aria-label="Back to the first view" onClick={() => { own(); scene.current?.straight() }}><RotateCcw size={18} strokeWidth={1.5} /></button>}
      </div>

      <ol className="lz-stops" aria-label="Stops" ref={bar}>
        {STOPS.map((s, i) => (
          <li key={s.id}>
            <button type="button" aria-current={i === stop ? 'step' : undefined} data-past={i < stop || undefined} onClick={() => { own(); go(i) }}>
              <span>{s.name}</span><small>{length(s.size)}</small>
            </button>
          </li>
        ))}
      </ol>

      {stop >= 5 && (
        <div className="lz-sum">
          {now.id === 'adder' && (
            <>
              {(['x', 'y'] as const).map((k, i) => (
                <label key={k}>
                  {i ? '+' : 'Add'}
                  <input type="number" inputMode="numeric" min={0} max={MOST} value={sum[k]} aria-label={i ? 'Second number' : 'First number'} onChange={(e) => { own(); setSum((s) => ({ ...s, [k]: Math.min(MOST, Math.max(0, Math.floor(Number(e.target.value) || 0))) })) }} />
                </label>
              ))}
              <output>= {columns(sum).reduce((n, c, i) => n + c.sum * 2 ** i, 0)}</output>
            </>
          )}
          {flips.map((k) => (
            <button key={k} type="button" className="lz-bit" aria-pressed={bits[k] === 1} onClick={() => tap(now.id === 'transistor' ? 'gate' : k)}>
              {k === 'c' ? 'Carry in' : k} = <b>{bits[k]}</b>
            </button>
          ))}
          {flips.length > 0 && <span className="lz-from">from {sum.x} + {sum.y}, the place worth 16</span>}
        </div>
      )}

      <p className="lz-says" aria-live="polite">{part ? <><b>{name(part.id)}.</b> {part.says}</> : now.says}</p>

      <ul className="lz-key" aria-label="Colours">
        {state ? (
          <>
            <li><i data-role="on" />{now.id === 'gate' || now.id === 'transistor' ? '1, or closed' : '1'}</li>
            <li><i data-role="off" />{now.id === 'gate' || now.id === 'transistor' ? '0, or open' : '0'}</li>
          </>
        ) : (
          roles.map((r) => <li key={r}><i data-role={r} />{ROLES[r]}</li>)
        )}
      </ul>

      <details className="lz-parts">
        <summary>All parts of this stop</summary>
        <ul>
          {now.parts.filter((p) => !p.quiet).map((p) => (
            <li key={p.id}><button type="button" aria-pressed={picked === p.id} onClick={() => { own(); setPicked(p.id) }}>{name(p.id)}</button> {p.says}</li>
          ))}
        </ul>
      </details>
    </section>
  )
}
