/*
  Nexora Motion, automata: two machines read one string side by side. The
  strings already tried stay in a small table, and "Find a difference" searches
  every pair of states for the shortest string they disagree on, so the answer
  "no difference" is a proof, not a lack of luck.
*/
import { useMemo, useState } from 'react'
import { Figure } from '../Figure.tsx'
import { asLesson, compareFrames } from './frames.ts'
import { accepts, difference } from './machine.ts'
import { MachineStage, Tape } from './MachineStage.tsx'
import { RunRow } from './RunRow.tsx'
import { machineOf, type MachineSpec, type Side } from './spec.ts'

export function Compare({ spec, sides }: { spec: MachineSpec; sides: { left: Side; right: Side } }) {
  const [a, b] = useMemo(() => [sides.left, sides.right].map((s) => ({ name: s.name, machine: machineOf(s).machine })), [sides])
  const tries = spec.tries!
  const [word, setWord] = useState(tries[0])
  const [seen, setSeen] = useState<string[]>([])
  const [asked, setAsked] = useState(false)
  const [same, setSame] = useState(false)
  const { left, right, both } = useMemo(() => compareFrames(a, b, word), [a, b, word])
  const lesson = useMemo(() => asLesson(spec.title, both), [spec.title, both])
  const bare = useMemo(() => [left, right].map((fs) => fs.map((f) => ({ ...f, tape: undefined }))), [left, right])

  const run = (w: string) => {
    setAsked(true)
    setSame(false)
    setWord(w)
    setSeen((s) => [w, ...s.filter((x) => x !== w)].slice(0, 5))
  }
  const find = () => {
    const w = difference(a.machine, b.machine)
    if (w === null) setSame(true)
    else run(w)
  }

  return (
    <div className="am nm">
      <RunRow machine={a.machine} tries={tries} word={word} onRun={run}>
        <button type="button" className="am-btn" onClick={find}>
          Find a difference
        </button>
      </RunRow>
      <Figure
        lesson={lesson}
        caption={spec.hint ?? ''}
        width="wide"
        autoplay={asked}
        dwell={850}
        draw={(s) => (
          <>
            <Tape cells={[...word]} read={left[s.step].tape!.read} />
            <div className="am-pair">
              {[a, b].map((m, i) => (
                <div key={m.name} className="am-side">
                  <p className="am-side-name">
                    {m.name}
                    <span className="am-verdict" data-verdict={bare[i][s.step].verdict}>
                      {bare[i][s.step].verdict === 'accept' ? 'Accepted' : bare[i][s.step].verdict === 'reject' ? 'Rejected' : ''}
                    </span>
                  </p>
                  <MachineStage machine={m.machine} frames={bare[i]} index={s.step} speed={s.speed} still={s.paused} label={`${m.name}: ${s.label}`} onSettled={i ? s.onSettled : undefined} />
                </div>
              ))}
            </div>
          </>
        )}
      />
      {same && (
        <p className="am-result" role="status">
          <b>No string tells them apart.</b> Every pair of states they can reach together gives the same answer, so the languages are equal.
        </p>
      )}
      {seen.length > 0 && (
        <table className="am-seen">
          <caption>Strings tried</caption>
          <thead>
            <tr>
              <th scope="col">String</th>
              <th scope="col">{a.name}</th>
              <th scope="col">{b.name}</th>
            </tr>
          </thead>
          <tbody>
            {seen.map((w) => {
              const [x, y] = [accepts(a.machine, w), accepts(b.machine, w)]
              return (
                <tr key={w} data-split={x !== y || undefined}>
                  <th scope="row">{w || 'ε'}</th>
                  <td>{x ? 'accepts' : 'rejects'}</td>
                  <td>{y ? 'accepts' : 'rejects'}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      )}
    </div>
  )
}
