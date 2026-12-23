/* You are the opponent: choose the cut and try to keep the string in the language. */
import { useState } from 'react'
import { Choice, Stepper } from './Controls.tsx'
import { PatternStage } from './PatternStage.tsx'
import { pumpedSpans, spansOf, why, type Panel } from './frames.ts'
import { breaksAt, cuts, languageOf, pick, pump, type LanguageId } from './rules.ts'
import { GAME, mostP } from './spec.ts'

export function CutTask({ p: first }: { p: number }) {
  const [id, setId] = useState<LanguageId>('even-length')
  const [p, setP] = useState(first)
  const [cut, setCut] = useState({ x: 0, y: 1 })
  const [tried, setTried] = useState(['0,1'])
  const { test, name } = languageOf(id)
  const s = pick(id, p)
  const all = cuts(s, p)
  const key = (c: { x: number; y: number }) => `${c.x},${c.y}`
  const bad = breaksAt(test, s, cut)
  const reset = (next: () => void) => {
    next()
    setTried(['0,1'])
    setCut({ x: 0, y: 1 })
  }
  const move = (c: { x: number; y: number }) => {
    setCut(c)
    setTried((t) => (t.includes(key(c)) ? t : [...t, key(c)]))
  }
  const size = s.length + 2 * p
  const row = (i: number): Panel => ({ kind: 'string', name: `i = ${i}`, cells: pump(s, cut, i), spans: pumpedSpans(s, cut, i), lanes: 1, size, verdict: test(pump(s, cut, i)) ? 'yes' : 'no' })
  const panels: Panel[] = [{ kind: 'string', name: 's', cells: s, spans: spansOf(s, cut), lanes: 1, size }, row(0), row(2), row(3)]
  const left = all.length - tried.length
  return (
    <div className="am nm rg">
      <p className="am-ask">You are the opponent. Cut s so that removing or repeating y never leaves the language.</p>
      <div className="am-vary rg-vary">
        <Choice label="The language" value={id} options={GAME.map((g): [LanguageId, string] => [g, languageOf(g).name])} onChange={(g) => reset(() => (setId(g), setP(Math.min(p, mostP(g)))))} />
        <Stepper label="p" value={p} min={2} max={mostP(id)} onChange={(n) => reset(() => setP(n))} />
      </div>
      <PatternStage frames={[{ title: '', panels }]} index={0} still label={`s is ${s}. x has ${cut.x} symbols and y has ${cut.y}.`} />
      <div className="am-actions rg-cut">
        <Stepper label="Length of x" value={cut.x} min={0} max={p - cut.y} onChange={(x) => move({ ...cut, x })} />
        <Stepper label="Length of y" value={cut.y} min={1} max={p - cut.x} onChange={(y) => move({ ...cut, y })} />
      </div>
      <div aria-live="polite">
        <div className="am-result" data-ok={bad === null}>
          {bad === null ? (
            <span>
              <b>It survives.</b> Every number of copies of y stays in {name}. The lemma cannot prove anything here.
            </span>
          ) : (
            <span>
              <b>It breaks at i = {bad}:</b> {why(id, pump(s, cut, bad))}. {left ? `${left} of ${all.length} cuts not tried yet.` : `All ${all.length} cuts break, for this p and for every other p.`}
            </span>
          )}
        </div>
      </div>
    </div>
  )
}
