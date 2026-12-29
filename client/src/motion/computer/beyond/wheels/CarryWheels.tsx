/*
  Three number wheels that carry, as in the calculating machines of the 1600s to the 1940s (docs/gate/coa/BEYOND.md, 13-01).
  One number says everything: wheel k has moved on floor(total / 10^k) places, so a carry can never be wrong.
*/
import { useEffect, useRef, useState } from 'react'
import { RotateCcw } from '@/components/icon/lucide'
import { useFiguresPaused } from '../../../figurePrefs.ts'
import { useInView } from '../../../inView.ts'
import { usePrefersReduced } from '../../../MotionStage.tsx'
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

export default function CarryWheels() {
  const [total, setTotal] = useState(25)
  const [said, setSaid] = useState('Tap a wheel to turn it one place. Turn the ones past 9 and see what happens.')
  const [carried, setCarried] = useState<number[]>([])
  const [adding, setAdding] = useState<{ a: number; b: number; left: number } | null>(null)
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
        ? `The ${NAMES[k]} went from 9 to 0, so a pin pushed the ${pushed.map((i) => NAMES[i]).join(', and that wheel the ')} one place on. This is the carry.`
        : now[k] % 10 === 0 ? 'All three wheels are at 0 again: the machine has no fourth wheel, so the carry is lost.' : `The ${NAMES[k]} moved from ${was[k] % 10} to ${now[k] % 10}. No other wheel had to move.`,
    )
    return next
  }
  const add = (a: number, b: number) => {
    setTotal(a)
    setCarried([])
    setSaid(`${a} stands on the wheels. To add ${b}, turn the ones ${b % 10} places and the tens ${Math.floor(b / 10)}.`)
    setAdding({ a, b, left: b })
  }

  useEffect(() => {
    if (!seen || played.current || quiet || reduced) return
    played.current = true
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the picture plays once by itself when it comes on screen
    add(25, 17)
  }, [seen, quiet, reduced])

  useEffect(() => {
    if (!adding || !on) return
    const id = setTimeout(() => {
      const { a, b, left } = adding
      if (!left) {
        setSaid(`${a} + ${b} = ${a + b}. The machine has added by turning, and each turn took its time.`)
        return setAdding(null)
      }
      const k = left % 10 ? 0 : 1
      turn(k, total)
      setAdding({ a, b, left: left - 10 ** k })
    }, adding.left === adding.b ? 1600 : adding.left ? 750 : 1600)
    return () => clearTimeout(id)
  }, [adding, on, total])

  const by = (f: () => void) => () => { played.current = true; setAdding(null); f() }
  return (
    <section className="cw" ref={root} aria-label="Three number wheels that carry">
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
      <p className="cw-says" aria-live={adding ? 'off' : 'polite'}>{said}</p>
      <div className="cw-bar">
        {[[25, 17], [58, 47], [199, 1]].map(([a, b]) => <button key={a} type="button" className="cw-btn" onClick={by(() => add(a, b))}>{a} + {b}</button>)}
        <button type="button" className="cw-btn" onClick={by(() => { setTotal(0); setCarried([]); setSaid('All wheels at 0.') })}><RotateCcw size={16} strokeWidth={1.5} aria-hidden="true" /> 000</button>
      </div>
    </section>
  )
}
