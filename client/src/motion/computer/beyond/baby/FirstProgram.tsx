/*
  The Manchester Baby, 1948, to play with: its real store of 32 words on its screen, its real first program, at its
  real speed (docs/gate/coa/BEYOND.md, 13-02). The reader chooses the number, steps, runs, and may open a line and flip any of its bits.
*/
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react'
import { Pause, Play, RotateCcw, StepForward } from '@/components/icon/lucide'
import { useFiguresPaused } from '../../../figurePrefs.ts'
import { useInView } from '../../../inView.ts'
import { usePrefersReduced } from '../../../MotionStage.tsx'
import { ANSWER, baby, decode, INSTRUCTION_MS, step, WORDS, type Baby } from '../rules/baby.ts'
import { human } from '../rules/eras.ts'
import { bitOf, flipped, LINES, reads, startWords } from './tube.ts'
import './baby.css'

const SPEEDS = [['slow', 'Slow', 3], ['true', 'As in 1948', 1000 / INSTRUCTION_MS], ['fast', '1,000 times faster', 1e6 / INSTRUCTION_MS]] as const
type Speed = (typeof SPEEDS)[number][0]
const BIG = 2 ** 18

export default function FirstProgram() {
  const [number, setNumber] = useState(12)
  const [draft, setDraft] = useState('12')
  const [error, setError] = useState('')
  const [speed, setSpeed] = useState<Speed>('slow')
  const [running, setRunning] = useState(false)
  const [touched, setTouched] = useState(false)
  const [open, setOpen] = useState<number | null>(null)
  const [, redraw] = useState(0)
  const start = useMemo(() => startWords(number), [number])
  const machine = useRef<Baby | null>(null)
  machine.current ??= baby(start)
  const m = machine.current
  // The line that ran last. The counter itself may have jumped already.
  const ran = useRef<number | null>(null)
  const root = useRef<HTMLElement>(null)
  const { seen, on } = useInView(root)
  const quiet = useFiguresPaused()
  const reduced = usePrefersReduced()

  const load = useCallback((n: number) => {
    machine.current = baby(startWords(n))
    ran.current = null
    setNumber(n)
    setDraft(String(n))
    setError('')
    redraw((v) => v + 1)
  }, [])
  const own = () => setTouched(true)

  const auto = seen && !touched && !quiet && !reduced
  useEffect(() => { if (auto) setRunning(true) }, [auto])

  const going = running && on
  useEffect(() => {
    if (!going) return
    const rate = SPEEDS.find((s) => s[0] === speed)![2]
    let frame = 0
    let last = performance.now()
    let owed = 0
    const tick = (now: number) => {
      owed += (Math.max(0, Math.min(100, now - last)) / 1000) * rate
      last = now
      const b = machine.current!
      let did = false
      for (; owed >= 1 && !b.stopped; owed--) { ran.current = step(b).at; did = true }
      if (did) redraw((v) => v + 1)
      if (b.stopped) return setRunning(false)
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [going, speed])

  const one = () => { own(); setRunning(false); if (!m.stopped) ran.current = step(m).at; redraw((v) => v + 1) }
  const choose = (n: number) => {
    own()
    if (!Number.isInteger(n) || n < 2 || n > BIG) return setError(`Give a whole number from 2 to ${BIG.toLocaleString('en')}.`)
    setRunning(false)
    load(n)
  }
  const flip = (line: number, bit: number) => { own(); setRunning(false); m.store[line] = flipped(m.store[line], bit); redraw((v) => v + 1) }
  const arrows = (e: KeyboardEvent<HTMLDivElement>) => {
    const way = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0
    const rows = [...e.currentTarget.children] as HTMLElement[]
    const next = rows[rows.indexOf(document.activeElement as HTMLElement) + way]
    if (!way || !next) return
    e.preventDefault()
    next.focus()
  }
  const broken = LINES.some((l) => reads(l, m.store[l], start).broken)
  const at = ran.current
  const now = at === null ? null : reads(at, m.store[at], start)
  const answer = m.store[ANSWER]
  const right = m.stopped && answer > 0 && number % answer === 0 && !broken

  return (
    <section className="bb" ref={root} aria-label="The first stored program, on its machine">
      <form className="bb-ask" onSubmit={(e) => { e.preventDefault(); choose(Number(draft)) }}>
        <label>Find the highest factor of <input inputMode="numeric" value={draft} onChange={(e) => setDraft(e.target.value)} maxLength={6} aria-describedby={error ? 'bb-error' : undefined} /></label>
        <button type="submit" className="bb-btn">Load</button>
        <button type="button" className="bb-link" onClick={() => { choose(BIG); setSpeed('fast') }}>The big run of 1948: {BIG.toLocaleString('en')}</button>
        {error && <p id="bb-error" role="alert" className="bb-error">{error}</p>}
      </form>

      <div className="bb-tube" role="group" aria-label="The store: 32 lines of 32 bits. A bright dot is a 1, the lowest bit is at the left." onKeyDown={arrows}>
        {LINES.map((l) => {
          const r = reads(l, m.store[l], start)
          return (
            <button
              key={l}
              type="button"
              className="bb-line"
              tabIndex={l === (open ?? 1) ? 0 : -1}
              aria-expanded={open === l}
              aria-label={`Line ${l}: ${[r.short, r.long].filter(Boolean).join(', ')}`}
              data-now={l === at || undefined}
              data-open={open === l || undefined}
              data-broken={r.broken || undefined}
              onClick={() => { own(); setRunning(false); setOpen(open === l ? null : l) }}
            >
              <span className="bb-n">{l}</span>
              <span className="bb-dots" style={{ '--w': dots(m.store[l]) } as CSSProperties} />
              <span className="bb-short">{r.short}</span>
              <span className="bb-long">{r.long}</span>
            </button>
          )
        })}
      </div>

      {open !== null && <LineBits line={open} word={m.store[open]} onFlip={(bit) => flip(open, bit)} />}

      <div className="bb-bar">
        <button type="button" className="fig-btn" aria-label={running ? 'Pause' : m.stopped ? 'Run again' : 'Run'} onClick={() => { own(); if (m.stopped) load(number); setRunning(!running) }}>{running ? <Pause size={18} strokeWidth={1.5} /> : <Play size={18} strokeWidth={1.5} />}</button>
        <button type="button" className="fig-btn" aria-label="One instruction" disabled={m.stopped} onClick={one}><StepForward size={18} strokeWidth={1.5} /></button>
        <button type="button" className="fig-btn" aria-label="Load the program again" onClick={() => { own(); setRunning(false); load(number) }}><RotateCcw size={18} strokeWidth={1.5} /></button>
        <div className="bb-speeds" role="group" aria-label="Speed">
          {SPEEDS.map(([key, label]) => <button key={key} type="button" aria-pressed={speed === key} onClick={() => { own(); setSpeed(key) }}>{label}</button>)}
        </div>
      </div>

      <dl className="bb-facts">
        <div><dt>Accumulator</dt><dd>{m.acc}</dd></div>
        <div><dt>Instructions done</dt><dd>{m.count.toLocaleString('en')}</dd></div>
        <div><dt>Time in 1948</dt><dd>{m.count ? human((m.count * INSTRUCTION_MS) / 1000) : '0 s'}</dd></div>
      </dl>
      <p className="bb-says" aria-live={running ? 'off' : 'polite'}>
        {m.stopped ? (
          right ? <><b>It has stopped.</b> The highest factor of {number.toLocaleString('en')} is <b>{answer.toLocaleString('en')}</b>. It stands on line 27.{answer === 1 && ' So the number is prime.'}</> : <><b>It has stopped</b>, but this is not the program of 1948 any more. Line 27 says {answer.toLocaleString('en')}. Load it again to repair it.</>
        ) : now ? <><b>Line {at}: {now.short}.</b> {now.long}.</> : <>Every line is one word. Lines 1 to 19 are the program, 20 to 27 its numbers. Tap a line to see its bits, and to change them.</>}
        {broken && !m.stopped && ' You have changed the program. The machine does not mind: it does what stands there.'}
      </p>
    </section>
  )
}

/** The bits of one line, large enough to tap, with the two fields an instruction is made of. */
function LineBits({ line, word, onFlip }: { line: number; word: number; onFlip: (bit: number) => void }) {
  const { op, line: s } = decode(word)
  return (
    <div className="bb-edit" role="group" aria-label={`The bits of line ${line}`}>
      <div className="bb-bits">
        {LINES.map((bit) => (
          <button key={bit} type="button" aria-pressed={bitOf(word, bit) === 1} aria-label={`Bit ${bit}`} data-part={bit < 5 ? 'line' : bit > 12 && bit < 16 ? 'op' : undefined} onClick={() => onFlip(bit)}>
            <small>{bit}</small>{bitOf(word, bit)}
          </button>
        ))}
      </div>
      <p>
        <b>Line {line}</b> as a number: {word.toLocaleString('en').replace('-', '−')}. As an instruction: <span data-part="op">bits 13 to 15</span> say {op}, <span data-part="line">bits 0 to 4</span> say line {s}.
      </p>
    </div>
  )
}

/** One line of dots as a single picture: 32 small gradients would be 1,024 elements otherwise. */
function dots(word: number) {
  const on = LINES.filter((b) => bitOf(word, b)).map((b) => `<rect x='${b * 10 + 1.5}' y='2.5' width='7' height='5' rx='2.5' fill='white'/>`).join('')
  const off = LINES.filter((b) => !bitOf(word, b)).map((b) => `<circle cx='${b * 10 + 5}' cy='5' r='1.3' fill='white' opacity='.45'/>`).join('')
  return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${WORDS * 10} 10' preserveAspectRatio='none'>${on}${off}</svg>`)}")`
}
