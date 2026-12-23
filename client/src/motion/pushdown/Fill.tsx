/*
  Nexora Motion, pushdown: finish the machine yourself. Each gap is one
  situation (state, letter, top of the stack) and the reader chooses what to
  do. Two stack machines cannot be compared exactly by any program, so Check
  tries every string up to a length, says so, and answers with the shortest
  string the reader's machine gets wrong, which they can watch run.
*/
import { useMemo, useState } from 'react'
import { Figure } from '../Figure.tsx'
import { asLesson, deed, nameOf, runFrames } from './frames.ts'
import { accepts, clash, disagree, words, type Move } from './pda.ts'
import { moveLabel } from './layout.ts'
import { PdaStage } from './stage.tsx'
import { filled, type PushdownSpec } from './spec.ts'

type Verdict = { kind: 'gaps'; n: number } | { kind: 'wrong'; word: string; mine: boolean } | { kind: 'guess'; pair: [Move, Move] } | { kind: 'right' }

export function Fill({ spec }: { spec: Extract<PushdownSpec, { show: 'fill' }> }) {
  const { machine, slots, upto } = spec
  // undefined: not chosen yet · null: chosen "no move"
  const [chosen, setChosen] = useState<(number | null | undefined)[]>(() => slots.map(() => undefined))
  const [verdict, setVerdict] = useState<Verdict | null>(null)
  const [watch, setWatch] = useState<string | null>(null)
  const [answer, setAnswer] = useState(false)
  const target = useMemo(() => filled(machine, slots, slots.map((s) => s.right)), [machine, slots])
  const mine = useMemo(() => filled(machine, slots, chosen), [machine, slots, chosen])
  const tested = useMemo(() => [...words(machine.alphabet, upto)].length, [machine, upto])

  const turn = (i: number) => {
    const at = chosen[i]
    const n = slots[i].options.length
    const next = at === undefined ? 0 : at === null ? 0 : at + 1 < n ? at + 1 : null
    setChosen(chosen.map((c, k) => (k === i ? next : c)))
    setVerdict(null)
    setWatch(null)
    setAnswer(false)
  }
  const check = () => {
    setWatch(null)
    setAnswer(false)
    const gaps = chosen.filter((c) => c === undefined).length
    if (gaps) return setVerdict({ kind: 'gaps', n: gaps })
    const word = disagree(mine, target, upto)
    if (word !== null) return setVerdict({ kind: 'wrong', word, mine: accepts(mine, word) })
    const pair = spec.deterministic ? clash(mine) : null
    setVerdict(pair ? { kind: 'guess', pair } : { kind: 'right' })
  }
  const shown = answer ? target : mine
  const frames = useMemo(() => (watch !== null ? runFrames(mine, watch) : [{ title: '' }]), [watch, mine])
  const lesson = useMemo(() => asLesson('Your machine', frames), [frames])
  const say = (i: number, c: number | null | undefined) => {
    if (c === undefined) return 'choose'
    if (c === null) return 'no move'
    const [q, a, x] = slots[i].at
    const o = slots[i].options[c]
    return `${deed([q, a, x, o.to, o.push])}${o.to !== q ? `, go to ${nameOf(machine, o.to)}` : ''}`
  }

  return (
    <div className="am nm pd">
      <p className="am-ask">{spec.ask}</p>
      <div className="am-make pd-make">
        <table className="am-table pd-table">
          <caption className="sr-only">The moves you choose. Press a cell to change it.</caption>
          <thead>
            <tr>
              <th scope="col">In</th>
              <th scope="col">read</th>
              <th scope="col">top</th>
              <th scope="col">do</th>
            </tr>
          </thead>
          <tbody>
            {slots.map(({ at: [q, a, x] }, i) => (
              <tr key={i}>
                <th scope="row">{nameOf(machine, q)}</th>
                <th>{a || 'ε'}</th>
                <th>{x || 'any'}</th>
                <td>
                  <button type="button" className="am-cellbtn pd-cellbtn" data-empty={chosen[i] === undefined || undefined} aria-label={`In ${nameOf(machine, q)}, reading ${a || 'nothing'}, with ${x || 'anything'} on top: ${say(i, chosen[i])}. Press for the next choice.`} onClick={() => turn(i)}>
                    {say(i, chosen[i])}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="pd-make-draw">
          {watch !== null && !answer ? (
            <Figure lesson={lesson} caption={`Your machine on ${watch || 'the empty string'}`} width="wide" draw={(s) => <PdaStage machine={mine} frames={frames} index={s.step} speed={s.speed} still={s.paused} label={s.label} onSettled={s.onSettled} view="stack" />} />
          ) : (
            <PdaStage machine={shown} frames={frames} index={0} label={answer ? 'One right machine' : 'Your machine so far'} still view="stack" />
          )}
        </div>
      </div>
      <div className="am-actions">
        <button type="button" className="am-btn am-btn-main" onClick={check}>
          Check
        </button>
        {verdict && verdict.kind !== 'gaps' && verdict.kind !== 'right' && (
          <button
            type="button"
            className="am-btn"
            aria-pressed={answer}
            onClick={() => {
              setWatch(null)
              setAnswer(!answer)
            }}
          >
            {answer ? 'Back to mine' : 'Show an answer'}
          </button>
        )}
      </div>
      <div aria-live="polite">
        {verdict ? (
          <div className="am-result" data-ok={verdict.kind === 'right' ? 'true' : verdict.kind === 'wrong' ? 'false' : undefined}>
            {verdict.kind === 'gaps' && (
              <span>
                <b>{verdict.n === 1 ? 'One choice is missing.' : `${verdict.n} choices are missing.`}</b> “No move” is a choice too.
              </span>
            )}
            {verdict.kind === 'wrong' && (
              <>
                <span>
                  <b>Not yet.</b> The shortest string it gets wrong is <code>{verdict.word || 'ε'}</code>: your machine {verdict.mine ? 'accepts' : 'rejects'} it, but it should be {verdict.mine ? 'rejected' : 'accepted'}.
                </span>
                <span>
                  <button type="button" className="am-btn" onClick={() => (setAnswer(false), setWatch(verdict.word))}>
                    Watch it
                  </button>
                </span>
              </>
            )}
            {verdict.kind === 'guess' && (
              <span>
                <b>Right language, but it has to guess.</b> Both <code>{moveLabel(verdict.pair[0])}</code> and <code>{moveLabel(verdict.pair[1])}</code> can be open in {nameOf(machine, verdict.pair[0][0])}.
              </span>
            )}
            {verdict.kind === 'right' && (
              <span>
                <b>Correct.</b> It is right on all {tested.toLocaleString('en-IN')} strings up to length {upto}.
              </span>
            )}
          </div>
        ) : (
          spec.help && <p className="am-language">Hint: {spec.help}</p>
        )}
      </div>
    </div>
  )
}
