/*
  The reader answers yes or no, again and again, and a branch predictor guesses each answer before it is given
  (docs/gate/coa/BEYOND.md, 14-03). The predictors are the rules in ../rules/schedule.ts, fed with the reader's answers.
*/
import { useEffect, useRef, useState } from 'react'
import { useFiguresPaused } from '../../../figurePrefs.ts'
import { useInView } from '../../../inView.ts'
import { usePrefersReduced } from '../../../MotionStage.tsx'
import { guesses, type Guesser } from '../rules/schedule.ts'
import { Pick } from '../kit/Controls.tsx'
import './predict.css'

const KINDS: [Guesser, string][] = [['always', 'Always yes'], ['last time', 'As last time'], ['two bits', 'One counter'], ['history', 'History']]
const SAYS: Record<Guesser, string> = {
  always: 'It never learns. That is right for a loop until the last round.',
  'last time': 'One bit of memory: what happened last will happen again.',
  'two bits': 'A counter from 0 to 3. Two surprises in a row are needed to change its mind.',
  history: 'It looks up the last three answers and keeps a counter for each such past. So it learns patterns.',
}
const PATTERNS: [string, string][] = [['A loop of four', '1110'], ['Every other time', '10'], ['Two and one', '110']]
const PAST = 3
const MOST = 48
const words = (o: string) => [...o].map((x) => (x === '1' ? 'yes' : 'no')).join(', ')

export default function BeatPredictor() {
  const root = useRef<HTMLElement>(null)
  const [kind, setKind] = useState<Guesser>('history')
  const [said, setSaid] = useState('')
  const [play, setPlay] = useState<string | null>(null)
  const [touched, setTouched] = useState(false)
  const { seen, on } = useInView(root)
  const quiet = useFiguresPaused()
  const reduced = usePrefersReduced()
  const auto = seen && !touched && !quiet && !reduced
  // eslint-disable-next-line react-hooks/set-state-in-effect -- it plays by itself when it comes on screen
  useEffect(() => { if (auto) setPlay('1110') }, [auto])
  useEffect(() => {
    if (!play || !on) return
    const id = setTimeout(() => {
      if (said.length >= 24) return setPlay(null)
      setSaid((s) => s + play[s.length % play.length])
    }, 420)
    return () => clearTimeout(id)
  }, [play, on, said])

  const run = guesses(said, kind, PAST)
  const last = run.at(-1)
  // What it would say now: feed it one more answer and look at the guess, which cannot depend on that answer.
  const next = guesses(`${said}1`, kind, PAST).at(-1)!
  const answer = (a: '0' | '1') => { setTouched(true); setPlay(null); setSaid((s) => (s.length >= MOST ? a : s + a)) }
  const pattern = (p: string) => { setTouched(true); if (reduced) setSaid(p.repeat(24).slice(0, 24)); else { setSaid(''); setPlay(p) } }
  const share = (k: Guesser) => { const g = guesses(said, k, PAST); return g.length ? g.filter((x) => x.right).length / g.length : 0 }
  const table = new Map<string, number>()
  if (kind === 'history') for (let i = 0; i < 2 ** PAST; i++) table.set(i.toString(2).padStart(PAST, '0'), 2)
  else if (kind === 'two bits') table.set('', 2)
  for (const g of run) if (g.counter !== undefined) table.set(g.past ?? '', g.taken ? Math.min(3, g.counter + 1) : Math.max(0, g.counter - 1))
  return (
    <section className="lx bp" ref={root} aria-label="Try to beat a branch predictor">
      <div className="lx-asks"><Pick label="Predictor" value={kind} onPick={(k) => { setTouched(true); setKind(k) }} options={KINDS} /></div>
      <div className="bp-game">
        <div className="bp-head">
          <p>It has guessed your next answer already. What do you say?</p>
          <div className="bp-answers">
            <button type="button" onClick={() => answer('1')}>Yes</button>
            <button type="button" onClick={() => answer('0')}>No</button>
          </div>
          <p className="bp-verdict" data-right={last?.right} aria-live={play ? 'off' : 'polite'}>{last ? <>You said <b>{last.taken ? 'yes' : 'no'}</b>. It had guessed <b>{last.guess ? 'yes' : 'no'}</b>.</> : 'No answer yet.'}</p>
        </div>
        <div className="bp-tape" role="img" aria-label={said ? `${run.filter((g) => g.right).length} of ${run.length} guesses were right. Your answers: ${words(said)}` : 'No answers yet'}>
          {Array.from({ length: Math.max(24, run.length) }, (_, i) => run[i] ? <span key={i} data-right={run[i].right}><i>{run[i].guess ? 'Y' : 'N'}</i><b>{run[i].taken ? 'Y' : 'N'}</b></span> : <span key={i} data-empty="" />)}
        </div>
        <p className="bp-legend">Above its guess, below your answer.</p>
      </div>
      {table.size > 0 && (
        <div className="bp-table" data-one={table.size === 1 || undefined}>
          {[...table].map(([past, n]) => (
            <div key={past} data-next={(next.past ?? '') === past || undefined}>
              <span>{past ? [...past].map((x) => (x === '1' ? 'Y' : 'N')).join(' ') : 'Counter'}</span>
              <i aria-hidden="true">{[1, 2, 3].map((k) => <i key={k} data-on={n >= k || undefined} />)}</i>
              <b>{n}, {n >= 2 ? 'yes' : 'no'}</b>
            </div>
          ))}
        </div>
      )}
      <p className="lx-says">{SAYS[kind]}</p>
      <div className="bp-bar">
        <span>Let it watch</span>
        {PATTERNS.map(([name, p]) => <button key={p} type="button" className="lx-btn" onClick={() => pattern(p)}>{name}</button>)}
        <button type="button" className="lx-btn" onClick={() => { setTouched(true); setPlay(null); setSaid('') }}>Clear</button>
      </div>
      <div className="bp-race">
        {KINDS.map(([k, name]) => <div key={k} data-here={k === kind || undefined}><span>{name}</span><i><i style={{ width: `${share(k) * 100}%` }} /></i><b>{said ? `${Math.round(share(k) * 100)}%` : ''}</b></div>)}
      </div>
    </section>
  )
}
