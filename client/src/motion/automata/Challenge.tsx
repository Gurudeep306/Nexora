/*
  Nexora Motion, automata: build it yourself. The reader fills a transition
  table and the diagram draws itself. Check compares the two languages exactly
  (a search over pairs of states, not a handful of tests) and answers with the
  shortest string the reader's machine gets wrong, which they can watch run.
*/
import { useMemo, useState } from 'react'
import { accepts, difference, minimalSize, type Machine } from './machine.ts'
import { runFrames } from './frames.ts'
import { Figure } from '../Figure.tsx'
import { MachineStage } from './MachineStage.tsx'
import { machineOf, type MachineSpec } from './spec.ts'

const NAMES = 'ABCDEFGH'
const MAX = NAMES.length

interface Draft {
  size: number
  delta: Record<string, string>
  accept: string[]
}

/** The reader's states: a row while there are few, then two rows. */
function asMachine(d: Draft, alphabet: string[]): Machine {
  const cols = d.size <= 3 ? d.size : Math.ceil(d.size / 2)
  return {
    alphabet,
    states: [...NAMES.slice(0, d.size)].map((id, i) => ({ id, at: i < cols ? [i * 1.25, 0] : [(i - cols) * 1.25, 1.25] })),
    start: 'A',
    accept: d.accept,
    delta: Object.fromEntries([...NAMES.slice(0, d.size)].map((q) => [q, Object.fromEntries(alphabet.flatMap((c) => (d.delta[q + c] ? [[c, d.delta[q + c]]] : [])))])),
  }
}

type Verdict = { kind: 'gaps'; n: number } | { kind: 'wrong'; word: string; mine: boolean } | { kind: 'big'; size: number; least: number } | { kind: 'right'; size: number }

export function Challenge({ spec }: { spec: MachineSpec }) {
  const target = useMemo(() => machineOf(spec).machine, [spec])
  const { alphabet } = target
  const [d, setD] = useState<Draft>({ size: 2, delta: {}, accept: [] })
  const [verdict, setVerdict] = useState<Verdict | null>(null)
  const [watch, setWatch] = useState<string | null>(null)
  const [answer, setAnswer] = useState(false)
  const mine = useMemo(() => asMachine(d, alphabet), [d, alphabet])
  const states = [...NAMES.slice(0, d.size)]

  const change = (next: Partial<Draft>) => {
    setD((x) => ({ ...x, ...next }))
    setVerdict(null)
    setWatch(null)
    setAnswer(false)
  }
  const turn = (key: string) => {
    const at = states.indexOf(d.delta[key] ?? '')
    change({ delta: { ...d.delta, [key]: states[(at + 1) % states.length] } })
  }
  const check = () => {
    setWatch(null)
    setAnswer(false)
    const gaps = states.length * alphabet.length - states.flatMap((q) => alphabet.filter((c) => d.delta[q + c])).length
    if (gaps) return setVerdict({ kind: 'gaps', n: gaps })
    const word = difference(mine, target)
    if (word !== null) return setVerdict({ kind: 'wrong', word, mine: accepts(mine, word) })
    const least = minimalSize(target)
    setVerdict(d.size > least ? { kind: 'big', size: d.size, least } : { kind: 'right', size: d.size })
  }

  const shown = answer ? target : mine
  const frames = useMemo(() => (watch !== null ? runFrames(mine, watch) : [{ title: '' }]), [watch, mine])
  const lesson = useMemo(() => ({ id: 'watch', eyebrow: '', title: 'Your machine', frames: frames.map((f) => ({ structures: [], blocks: {}, links: {}, pointers: [], vars: {}, note: { title: f.title, text: 'text' in f ? f.text : undefined, result: 'result' in f ? f.result : undefined } })) }), [frames])

  return (
    <div className="am nm">
      <p className="am-ask">{spec.challenge!.ask}</p>
      <div className="am-make">
        <div>
          <table className="am-table">
            <caption className="sr-only">Your transition table. Press a cell to change where the arrow goes.</caption>
            <thead>
              <tr>
                <th scope="col">State</th>
                {alphabet.map((c) => (
                  <th key={c} scope="col">
                    on {c}
                  </th>
                ))}
                <th scope="col">Accept</th>
              </tr>
            </thead>
            <tbody>
              {states.map((q, i) => (
                <tr key={q}>
                  <th scope="row">
                    {i ? '' : '→ '}
                    {q}
                  </th>
                  {alphabet.map((c) => (
                    <td key={c}>
                      <button type="button" className="am-cellbtn" data-empty={!d.delta[q + c] || undefined} aria-label={`From ${q} on ${c}: ${d.delta[q + c] ? `go to ${d.delta[q + c]}` : 'not set'}. Press for the next state.`} onClick={() => turn(q + c)}>
                        {d.delta[q + c] ?? '·'}
                      </button>
                    </td>
                  ))}
                  <td>
                    <button type="button" className="am-cellbtn" data-on={d.accept.includes(q) || undefined} data-empty={!d.accept.includes(q) || undefined} aria-pressed={d.accept.includes(q)} aria-label={`${q} accepts`} onClick={() => change({ accept: d.accept.includes(q) ? d.accept.filter((x) => x !== q) : [...d.accept, q] })}>
                      {d.accept.includes(q) ? '✓' : '·'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {watch !== null && !answer ? (
          <Figure lesson={lesson} caption={`Your machine on ${watch || 'the empty string'}`} width="wide" dwell={850} draw={(s) => <MachineStage machine={mine} frames={frames} index={s.step} speed={s.speed} still={s.paused} label={s.label} onSettled={s.onSettled} />} />
        ) : (
          <MachineStage machine={shown} frames={frames} index={0} label={answer ? 'One smallest machine' : 'Your machine so far'} still />
        )}
      </div>
      <div className="am-actions">
        <button type="button" className="am-btn am-btn-main" onClick={check}>
          Check
        </button>
        <button type="button" className="am-btn" disabled={d.size >= MAX} onClick={() => change({ size: d.size + 1 })}>
          Add a state
        </button>
        <button
          type="button"
          className="am-btn"
          disabled={d.size <= 1}
          onClick={() => {
            const gone = NAMES[d.size - 1]
            change({ size: d.size - 1, accept: d.accept.filter((q) => q !== gone), delta: Object.fromEntries(Object.entries(d.delta).filter(([k, v]) => k[0] !== gone && v !== gone)) })
          }}
        >
          Remove {NAMES[d.size - 1]}
        </button>
        {verdict && verdict.kind !== 'gaps' && (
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
        {verdict && (
          <div className="am-result" data-ok={verdict.kind === 'right' ? 'true' : verdict.kind === 'wrong' ? 'false' : undefined}>
            {verdict.kind === 'gaps' && (
              <span>
                <b>{verdict.n === 1 ? 'One arrow is missing.' : `${verdict.n} arrows are missing.`}</b> A DFA needs one for every state and symbol.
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
            {verdict.kind === 'big' && (
              <span>
                <b>Correct language, but not the smallest.</b> You used {verdict.size} states. {verdict.least} are enough. Two of yours remember the same thing.
              </span>
            )}
            {verdict.kind === 'right' && (
              <span>
                <b>Correct, and as small as possible.</b> {verdict.size} {verdict.size === 1 ? 'state' : 'states'}, right for every string.
              </span>
            )}
          </div>
        )}
        {!verdict && spec.challenge!.hint && (
          <p className="am-language">Hint: {spec.challenge!.hint}</p>
        )}
      </div>
    </div>
  )
}
