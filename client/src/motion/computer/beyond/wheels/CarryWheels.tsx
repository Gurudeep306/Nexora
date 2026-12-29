/*
  Three number wheels that carry, as in the calculating machines of the 1600s to the 1940s (docs/gate/coa/BEYOND.md, 13-01).
  One number says everything: wheel k has moved on floor(total / 10^k) places, so a carry can never be wrong. The
  machine is live 3D (../../live/works/Wheels.ts); where there is no 3D its pictures stand in.
*/
import { useEffect, useRef, useState } from 'react'
import { Layers, RotateCcw } from '@/components/icon/lucide'
import { useFiguresPaused } from '../../../figurePrefs.ts'
import { useInView } from '../../../inView.ts'
import { usePrefersReduced } from '../../../MotionStage.tsx'
import { draws3D } from '../../../three/Stage3D.tsx'
import type { LookProps } from '../../live/Look.tsx'
import { LiveWorks, type Word } from '../../live/works/LiveWorks.tsx'
import { Wheels } from '../../live/works/Wheels.ts'
import './wheels.css'

const NAMES = ['ones', 'tens', 'hundreds']
const places = (total: number) => NAMES.map((_, k) => Math.floor(total / 10 ** k))
/** Pictures made beforehand (scripts/coa/parts/models_old.py): the machine, and one wheel in all its places, four for each digit. */
const HOME = '/coa/old/'
const STEP = 4

/** One wheel. It shows the picture of where it is, and runs through those between when it is turned. */
function Wheel({ place, wait }: { place: number; wait: number }) {
  const el = useRef<HTMLSpanElement>(null)
  const at = useRef(place * STEP)
  useEffect(() => {
    const show = (n: number) => {
      const k = ((n % (10 * STEP)) + 10 * STEP) % (10 * STEP)
      el.current!.style.backgroundPosition = `${(Math.floor(k / STEP) / 9) * 100}% ${((k % STEP) / (STEP - 1)) * 100}%`
    }
    const to = place * STEP
    // Only a turn by one place is played; a new number is simply there.
    if (to - at.current !== STEP || matchMedia('(prefers-reduced-motion: reduce)').matches) { at.current = to; show(to); return }
    let id = 0
    const next = () => { at.current += 1; show(at.current); if (at.current < to) id = window.setTimeout(next, 70) }
    id = window.setTimeout(next, wait)
    return () => clearTimeout(id)
  }, [place, wait])
  return <span ref={el} className="cw-face" style={{ backgroundImage: `url(${HOME}wheel-places.webp)` }} aria-hidden="true" />
}

/** Where the eye stands: over the closed machine, and lower when its lid is up. */
const EYES: Record<'shut' | 'open', Pick<LookProps, 'at' | 'eye'>> = { shut: { at: [0, -0.4, 0.2], eye: [0, 15.6, 9.6] }, open: { at: [0, 1.1, 0], eye: [0, 16.6, 18.8] } }

export default function CarryWheels() {
  const [total, setTotal] = useState(25)
  const [said, setSaid] = useState('Tap a wheel to turn it one place. Turn the ones past 9 and see what happens.')
  const [carried, setCarried] = useState<number[]>([])
  const [adding, setAdding] = useState<{ a: number; b: number; left: number } | null>(null)
  const [open, setOpen] = useState(false)
  const [works, setWorks] = useState<Wheels | null>(null)
  const root = useRef<HTMLElement>(null)
  const { seen, on } = useInView(root)
  const quiet = useFiguresPaused()
  const reduced = usePrefersReduced()
  const played = useRef(false)

  const turn = (k: number, from: number) => {
    const next = from + 10 ** k
    const [was, now] = [places(from), places(next)]
    const pushed = [1, 2].filter((i) => i > k && now[i] !== was[i])
    setTotal(next)
    setCarried(pushed)
    setSaid(
      pushed.length
        ? `The ${NAMES[k]} went from 9 to 0, so the finger under them pushed the ${pushed.map((i) => NAMES[i]).join(', and that wheel the ')} one place on. This is the carry.`
        : now[k] % 10 === 0 ? 'All three wheels are at 0 again: the machine has no fourth wheel, so the carry is lost.' : `The ${NAMES[k]} moved from ${was[k] % 10} to ${now[k] % 10}. No other wheel had to move.`,
    )
    return next
  }
  const add = (a: number, b: number) => {
    setTotal(a)
    setCarried([])
    setSaid(`${a} stands on the wheels. To add ${b}, turn the ones ${b === 1 ? 'one place' : `${b % 10} places and the tens ${Math.floor(b / 10)}`}.`)
    setAdding({ a, b, left: b })
  }

  useEffect(() => { works?.go(total) }, [works, total])
  useEffect(() => { works?.lift(open) }, [works, open])
  useEffect(() => {
    // The live machine is waited for, or its first turns would pass unseen.
    if (!seen || played.current || quiet || reduced || (!works && draws3D())) return
    played.current = true
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the picture plays once by itself when it comes on screen
    setOpen(true)
    add(25, 17)
  }, [seen, quiet, reduced, works])

  useEffect(() => {
    if (!adding || !on) return
    let id = 0
    const next = () => {
      // On a slow device the machine may still be turning.
      if (works?.busy) { id = window.setTimeout(next, 150); return }
      const { a, b, left } = adding
      if (!left) {
        setSaid(`${a} + ${b} = ${a + b}. The machine has added by turning, and each turn took its time.`)
        return setAdding(null)
      }
      const k = left % 10 ? 0 : 1
      turn(k, total)
      setAdding({ a, b, left: left - 10 ** k })
    }
    // A carry takes longer than a plain turn, so that it can be followed.
    id = window.setTimeout(next, adding.left === adding.b ? 2000 : carried.length ? 3000 : adding.left ? 750 : 1600)
    return () => clearTimeout(id)
  }, [adding, on, total]) // eslint-disable-line react-hooks/exhaustive-deps

  const by = (f: () => void) => () => { played.current = true; setAdding(null); f() }
  const tap = (part: string) => by(() => turn(Number(part), total))()
  const flat = (
    <div className="cw-row" style={{ backgroundImage: `url(${HOME}wheels.webp)` }}>
      {[2, 1, 0].map((k) => {
        const place = places(total)[k]
        return (
          <button key={k} type="button" className="cw-wheel" data-carried={carried.includes(k) || undefined} onClick={by(() => turn(k, total))}>
            <Wheel place={place} wait={carried.includes(k) ? 220 : 0} />
            <span>{NAMES[k]}<span className="sr-only">: {place % 10}. Turn this wheel one place</span></span>
          </button>
        )
      })}
    </div>
  )
  const words: Word[] = [
    ...[2, 1, 0].map((k): Word => ({ key: String(k), text: <>{NAMES[k]} <b>{places(total)[k] % 10}</b></>, tone: carried.includes(k) ? 'lit' : undefined, tap: { label: `${NAMES[k]}: ${places(total)[k] % 10}. Turn this wheel one place`, run: by(() => turn(k, total)) } })),
    ...(open ? [{ key: 'finger', text: 'finger' }, { key: 'star', text: 'star' }, { key: 'gear', text: 'gear' }] : []),
  ]
  return (
    <section className="cw" ref={root} aria-label="Three number wheels that carry">
      <LiveWorks<Wheels>
        file="parts/wheels" alt="Three brass number wheels in a wooden case. Under each wheel a finger pushes a small star that turns the next wheel." wide={1.5} {...EYES[open ? 'open' : 'shut']}
        make={(world, file, small) => new Wheels(world, file, small, total)} onReady={setWorks} onTap={tap} words={words} flat={flat}
        tools={<button type="button" aria-pressed={open} onClick={() => { played.current = true; setOpen(!open) }}><Layers size={16} strokeWidth={1.75} aria-hidden="true" />{open ? 'Close the lid' : 'Look inside'}</button>}
      />
      <p className="cw-says" aria-live={adding ? 'off' : 'polite'}>{said}</p>
      <div className="cw-bar">
        {[[25, 17], [58, 47], [199, 1]].map(([a, b]) => <button key={a} type="button" className="cw-btn" onClick={by(() => add(a, b))}>{a} + {b}</button>)}
        <button type="button" className="cw-btn" onClick={by(() => { setTotal(0); setCarried([]); setSaid('All wheels at 0.') })}><RotateCcw size={16} strokeWidth={1.5} aria-hidden="true" /> 000</button>
      </div>
    </section>
  )
}
