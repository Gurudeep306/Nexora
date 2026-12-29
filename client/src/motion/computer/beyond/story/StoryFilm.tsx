/* From a wheel to a hall full of chips, in 14 acts (docs/gate/coa/BEYOND.md, 18-06). A clock runs along: how far would the machine of this act be with a million sums? The acts are in ../rules/story.ts. */
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import { NOTES_ROUTES } from '@/gate/notes/api'
import { usePrefersReduced } from '../../../MotionStage.tsx'
import { Pick, PlayBar } from '../kit/Controls.tsx'
import { useSteps } from '../kit/useSteps.ts'
import { highestFactor } from '../rules/baby.ts'
import { ACTS, jobTime, progress, words, type Act } from '../rules/story.ts'
import './story.css'

const ACT_MS = 9000
const JOBS = [[1e3, 'A thousand'], [1e6, 'A million'], [1e9, 'A billion']] as const
const src = (a: Act) => `/coa/${a.picture}.webp`
/** The camera stands so that (x, y) of the picture is in the middle, as far as its edge allows. */
const shot = ([x, y, near]: Act['from']) => {
  const by = (v: number) => Math.max(-50 * (near - 1), Math.min(50 * (near - 1), (50 - v) * near))
  return `translate(${by(x).toFixed(2)}%, ${by(y).toFixed(2)}%) scale(${near})`
}
/** Where a time stands on the line below the picture: each step is a thousand times. */
const [SLOW, QUICK] = [9, -13]
const place = (s: number) => (100 * (SLOW - Math.log10(s))) / (SLOW - QUICK)
const MARKS: [number, string][] = [[86400 * 365, 'a year'], [86400, 'a day'], [60, 'a minute'], [1, 'a second'], [1e-3, '1 ms'], [1e-6, '1 µs'], [1e-9, '1 ns'], [1e-12, '1 ps']]

/** The Baby's own first program, as points of light on the tube. */
const TUBE = Object.entries(highestFactor(2 ** 18)).flatMap(([line, word]) => Array.from({ length: 32 }, (_, b) => ({ x: b, y: Number(line), on: (word >>> b) & 1 })))
const Tube = () => (
  <svg viewBox="-6 -6 44 44" className="sf-tube">
    {TUBE.map((d) => <circle key={`${d.x} ${d.y}`} cx={d.x + 0.5} cy={d.y + 0.5} r={d.on ? 0.34 : 0.13} opacity={d.on ? 1 : 0.4} />)}
  </svg>
)

function Shot({ act, now, still }: { act: Act; now: boolean; still: boolean }) {
  const style = { '--from': shot(act.from), '--to': shot(act.to), animationDuration: `${ACT_MS + 1500}ms` } as CSSProperties
  return (
    <div className="sf-shot" data-now={now || undefined} data-still={still || undefined} aria-hidden={!now}>
      <div style={style}><img src={src(act)} alt={now ? `${act.name}, ${act.year}` : ''} />{act.id === 'program' && <Tube />}</div>
    </div>
  )
}

/** How far the machine would be since the act began. It counts at the machine's true speed. */
function Counter({ act, n }: { act: Act; n: number }) {
  const [bar, count] = [useRef<HTMLElement>(null), useRef<HTMLElement>(null)]
  const time = jobTime(act, n)
  useEffect(() => {
    if (time === undefined) return
    const start = performance.now()
    let id = 0
    const tick = () => {
      const share = progress(act, n, (performance.now() - start) / 1000)
      if (bar.current) bar.current.style.transform = `scaleX(${share})`
      if (count.current) count.current.textContent = share >= 1 ? 'done' : `${Math.floor(share * n).toLocaleString('en')} so far`
      if (share < 1) id = requestAnimationFrame(tick)
    }
    tick()
    return () => cancelAnimationFrame(id)
  }, [act, n, time])
  if (time === undefined) return <div className="sf-job"><span>This act does no sums. It builds the machines that do.</span></div>
  return (
    <div className="sf-job">
      <span>{JOBS.find(([v]) => v === n)![1]} sums{act.does ? `, ${act.does}` : ''}: <b>{words(time)}</b></span><i ref={count} />
      <div><i ref={bar} /></div>
    </div>
  )
}

export default function StoryFilm() {
  const root = useRef<HTMLElement>(null)
  const [n, setN] = useState(1e6)
  const steps = useSteps(root, ACTS.length - 1, ACT_MS)
  const still = usePrefersReduced()
  const act = ACTS[steps.at]
  const [before, setBefore] = useState(act)
  useEffect(() => { const id = setTimeout(() => setBefore(act), 900); return () => clearTimeout(id) }, [act])
  useEffect(() => { const next = ACTS[steps.at + 1]; if (next) new Image().src = src(next) }, [steps.at])
  const time = jobTime(act, n)
  return (
    <section className="lx sf" ref={root} aria-label="The whole story in 14 acts">
      <div className="sf-stage" data-zoom-skip>
        {[...new Set([before, act])].map((a) => <Shot key={a.id} act={a} now={a === act} still={still} />)}
        <div className="sf-title"><span>{act.year}</span><b>{act.name}</b></div>
      </div>
      <Counter key={`${act.id} ${n}`} act={act} n={n} />
      <div className="sf-line" role="img" aria-label={time === undefined ? 'No time in this act' : `The job takes ${words(time)}`}>
        {MARKS.map(([s, name]) => <span key={name} style={{ left: `${place(s)}%` }}>{name}</span>)}
        {ACTS.map((a, i) => { const t = jobTime(a, n); return t === undefined || a.does ? null : <i key={a.id} data-now={a === act || undefined} data-past={i < steps.at || undefined} style={{ left: `${place(t)}%` }} /> })}
        {time !== undefined && act.does && <i data-now="" data-other="" style={{ left: `${place(time)}%` }} />}
      </div>
      <PlayBar steps={steps} last={ACTS.length - 1} unit="Act" first={1} />
      <p className="lx-says" aria-live={steps.playing ? 'off' : 'polite'}>{act.says} <Link className="sf-go" to={NOTES_ROUTES.lesson('coa', act.lesson)}>Open its lesson</Link></p>
      <div className="sf-acts" role="group" aria-label="Acts">
        {ACTS.map((a, i) => (
          <button key={a.id} type="button" aria-pressed={a === act} onClick={() => steps.go(i)} aria-label={`Act ${i + 1}: ${a.name}, ${a.year}`}>
            <span><img src={src(a)} alt="" loading="lazy" style={{ transform: shot(a.to) }} />{a.id === 'program' && <Tube />}</span><em>{a.year}</em>
          </button>
        ))}
      </div>
      <div className="sf-foot"><Pick label="The job" value={n} onPick={(v) => { steps.own(); setN(v) }} options={JOBS.map(([v, name]) => [v, `${name} sums`] as const)} /></div>
    </section>
  )
}
