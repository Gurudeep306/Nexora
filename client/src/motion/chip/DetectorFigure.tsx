/* A machine that finds a pattern: the reader sends bits, and sees what the machine holds of the pattern and where it falls back to. */
import { useMemo, useState } from 'react'
import { detector, NONE, PATTERN, run, shows, step, ways, type DetectorSpec } from './machine.ts'
import { arrowId, StateMap } from './StateMap.tsx'
import { Seg, Shell, usePlay } from './shell.tsx'

const SHOWN = 11
export function DetectorFigure({ spec }: { spec: DetectorSpec }) {
  const [touched, setTouched] = useState(false)
  const [pattern, setPattern] = useState(spec.patterns[0])
  const [draft, setDraft] = useState('')
  const [wrong, setWrong] = useState(false)
  const [moore, setMoore] = useState(false)
  const [overlap, setOverlap] = useState(true)
  const [tape, setTape] = useState('')
  const box = usePlay(touched, 1700, () => setTape((t) => (t.length >= spec.tape.length ? '' : spec.tape.slice(0, t.length + 1))))
  const d = useMemo(() => detector(pattern, moore, overlap), [pattern, moore, overlap])
  const all = useMemo(() => ways(d), [d])
  const names = useMemo(() => Object.fromEntries(d.states.map((s) => [s, moore ? `${s}/${shows(d, s)}` : s])), [d, moore])
  const { states, hits } = useMemo(() => run(d, tape), [d, tape])
  const now = states.at(-1)!
  const [before, bit] = [states.at(-2), tape.at(-1)]
  const last = before !== undefined ? step(d, before, bit!) : null
  const mine = <T,>(set: (v: T) => void) => (v: T) => { setTouched(true); set(v) }
  const send = (x: string) => { setTouched(true); setTape((t) => t + x) }

  const holds = now === NONE ? 'nothing yet' : `“${now}”`
  const says = !last ? { title: 'Nothing has arrived.', text: `Send bits one after another. The machine never keeps the whole stream, only how much of ${pattern} it holds.` }
    : last.hit ? { title: `${pattern} is complete.`, text: moore ? 'The machine now stands in the last state, and that state shows 1, one column later than a Mealy machine would.' : overlap ? `The way it took carries the 1. ${now === NONE ? 'No end of the pattern is also its beginning, so it holds nothing.' : `It keeps “${now}”, because that end can begin the next ${pattern}.`}` : 'The way it took carries the 1. It starts again with nothing, so no bit counts twice.' }
      : { title: `A ${bit} arrives, and it holds ${holds}.`, text: last.tried.length === 1 ? `“${last.tried[0]}” is still a beginning of ${pattern}, so one more bit fits.` : `“${last.tried[0]}” is no beginning of ${pattern}. Letters go from the left until one is left that is: ${last.tried.map((w) => w || 'nothing').join(' → ')}.` }
  const from = Math.max(0, tape.length - SHOWN + 1)
  const columns = Array.from({ length: SHOWN }, (_, i) => from + i)
  /** Is this bit part of the pattern that was just completed? */
  const inHit = (i: number) => hits.at(-1) === tape.length - 1 && i < tape.length && i >= tape.length - pattern.length

  return (
    <Shell title={spec.title} hint={spec.hint} touched={touched} says={says}
      facts={<><span>{d.states.length} states for a pattern of {pattern.length} bits</span><span>Found {hits.length} {hits.length === 1 ? 'time' : 'times'} in {tape.length} {tape.length === 1 ? 'bit' : 'bits'}</span></>}
      top={<>
        <Seg label="Pattern" all={spec.patterns.map((p) => ({ id: p, name: p }))} now={pattern} onPick={mine(setPattern)} />
        <form className="chip-own chip-own-short" onSubmit={(e) => { e.preventDefault(); const p = draft.trim(); setWrong(!PATTERN.test(p)); if (PATTERN.test(p)) { setTouched(true); setPattern(p) } }}>
          <input value={draft} onChange={(e) => { setDraft(e.target.value); setWrong(false) }} placeholder="Your own: 0110" aria-label="Your own pattern" aria-invalid={wrong} inputMode="numeric" autoComplete="off" maxLength={5} />
          <button type="submit" disabled={!draft.trim()}>Use it</button>
        </form>
        <Seg label="Kind of machine" all={[{ id: 'mealy', name: 'Mealy' }, { id: 'moore', name: 'Moore' }]} now={moore ? 'moore' : 'mealy'} onPick={(k) => { setTouched(true); setMoore(k === 'moore') }} />
        <Seg label="May two finds share bits?" all={[{ id: 'yes', name: 'overlapping' }, { id: 'no', name: 'not overlapping' }]} now={overlap ? 'yes' : 'no'} onPick={(k) => { setTouched(true); setOverlap(k === 'yes') }} />
        {wrong && <p className="chip-wrong" role="alert">Two to five bits, each 0 or 1.</p>}
      </>}>
      <div className="chip-desk chip-two" ref={box} data-zoom-skip>
        <div className="det-map"><StateMap states={d.states} all={all} first={NONE} now={now} last={last ? arrowId({ from: before!, to: now, x: bit! }) : null} taken={new Set(states.slice(1).map((s, i) => arrowId({ from: states[i], to: s, x: tape[i] })))} whole names={names} /></div>
        <div className="det-side">
          <div className="det-tape" role="img" aria-label={`The bits so far: ${tape || 'none'}. Found at ${hits.length ? hits.map((h) => `bit ${h + 1}`).join(', ') : 'no bit yet'}.`} style={{ gridTemplateColumns: `auto repeat(${SHOWN}, minmax(0, 1fr))` }}>
            <span className="det-name">x</span>{columns.map((i) => <b key={i} data-hit={inHit(i) || undefined} data-new={i === tape.length - 1 || undefined}>{tape[i] ?? ''}</b>)}
            <span className="det-name">z</span>{columns.map((i) => {
              const z = moore ? (i <= tape.length ? shows(d, states[i]) : '') : i < tape.length ? (hits.includes(i) ? '1' : '0') : ''
              return <i key={i} data-one={z === '1' || undefined}>{z}</i>
            })}
          </div>
          <div className="det-hold">
            <span>holds</span>
            <div>{[...pattern].map((p, i) => <b key={i} data-have={(now !== NONE && i < now.length) || undefined}>{p}</b>)}</div>
          </div>
          <div className="chip-keys" role="group" aria-label="Send a bit">
            <button type="button" onClick={() => send('0')}>Send 0</button>
            <button type="button" onClick={() => send('1')}>Send 1</button>
          </div>
          <div className="chip-tries">
            <button type="button" disabled={!tape} onClick={() => { setTouched(true); setTape(tape.slice(0, -1)) }}>One back</button>
            <button type="button" disabled={!tape} onClick={() => { setTouched(true); setTape('') }}>Start again</button>
          </div>
        </div>
      </div>
    </Shell>
  )
}
