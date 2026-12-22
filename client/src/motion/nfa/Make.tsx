/*
  Nexora Motion, NFA chapter: build it yourself, for an NFA and for a machine
  that writes output. The check is exact (a search over sets or pairs of states)
  and a wrong answer gets the shortest string it gets wrong, which can be watched.
*/
import { useMemo, useState, type ReactNode } from 'react'
import { Figure } from '../Figure.tsx'
import { MachineStage } from '../automata/MachineStage.tsx'
import { asLesson } from '../automata/frames.ts'
import { EPS, type Machine } from '../automata/machine.ts'
import { drawWriter, tellApart, trace, write, writersDiffer, type Writer } from './rules.ts'
import { setsStory, type Story } from './story.ts'
import type { ConstructSpec } from './spec.ts'

const NAMES = 'ABCDEF'
const place = (n: number) => [...NAMES.slice(0, n)].map((id, i) => ({ id, at: (n <= 4 ? [i * 1.3, 0] : [(i % 3) * 1.3, Math.floor(i / 3) * 1.3]) as [number, number] }))
type Verdict = { ok: boolean; text: string; word?: string }

/** The question, a table to fill, the machine it makes, and what the check said. */
function Bench({ ask, hint, table, mine, answer, actions, verdict, watch, onWatch }: { ask: string; hint: string; table: ReactNode; mine: Machine; answer: Machine | null; actions: ReactNode; verdict: Verdict | null; watch: Story | null; onWatch: () => void }) {
  const lesson = useMemo(() => (watch ? asLesson('Your machine', watch.steps) : null), [watch])
  const stage = watch?.panes[0]
  return (
    <div className="am nm nf">
      <p className="am-ask">{ask}</p>
      <div className="am-make">
        <div className="nf-scroll">{table}</div>
        {watch && lesson && stage?.kind === 'machine' ? (
          <Figure lesson={lesson} caption="Your machine on this string" width="wide" autoplay dwell={1000} draw={(s) => <MachineStage machine={stage.machine} frames={stage.frames} index={s.step} speed={s.speed} still={s.paused} label={s.label} onSettled={s.onSettled} />} />
        ) : (
          <MachineStage machine={answer ?? mine} frames={STILL} index={0} still label={answer ? 'One answer' : 'Your machine so far'} />
        )}
      </div>
      <div className="am-actions">{actions}</div>
      <div aria-live="polite">
        {verdict ? (
          <div className="am-result" data-ok={String(verdict.ok)}>
            <span>
              <b>{verdict.ok ? 'Correct.' : 'Not yet.'}</b> {verdict.text}
            </span>
            {verdict.word !== undefined && (
              <span>
                <button type="button" className="am-btn" onClick={onWatch}>
                  Watch it
                </button>
              </span>
            )}
          </div>
        ) : (
          <p className="am-language">Hint: {hint}</p>
        )}
      </div>
    </div>
  )
}
const STILL = [{ title: '' }]

export function MakeNfa({ spec }: { spec: Extract<ConstructSpec, { kind: 'make-nfa' }> }) {
  const target = spec.machines[0].machine
  const symbols = useMemo(() => (spec.eps ? [...target.alphabet, EPS] : target.alphabet), [spec.eps, target])
  const [size, setSize] = useState(2)
  const [on, setOn] = useState<string[]>([])
  const [accept, setAccept] = useState<string[]>([])
  const [verdict, setVerdict] = useState<Verdict | null>(null)
  const [watch, setWatch] = useState<Story | null>(null)
  const [answer, setAnswer] = useState(false)
  const ids = [...NAMES.slice(0, size)]
  const mine = useMemo<Machine>(() => {
    const names = [...NAMES.slice(0, size)]
    return {
      alphabet: target.alphabet,
      states: place(size),
      start: 'A',
      accept,
      delta: Object.fromEntries(names.map((q) => [q, Object.fromEntries(symbols.flatMap((c) => {
        const to = names.filter((t) => on.includes(`${q}|${c}|${t}`))
        return to.length ? [[c, to]] : []
      }))])),
    }
  }, [size, on, accept, target, symbols])
  const clear = () => {
    setVerdict(null)
    setWatch(null)
    setAnswer(false)
  }
  const flip = (xs: string[], x: string) => (xs.includes(x) ? xs.filter((y) => y !== x) : [...xs, x])
  const check = () => {
    clear()
    const word = tellApart(mine, target)
    if (word === null) return setVerdict({ ok: true, text: `${size} ${size === 1 ? 'state' : 'states'}, and right for every string.` })
    const says = trace(mine, word).pop()!.some((q) => accept.includes(q))
    setVerdict({ ok: false, word, text: `The shortest string it gets wrong is ${word || 'ε'}: your machine ${says ? 'accepts' : 'rejects'} it, but it should be ${says ? 'rejected' : 'accepted'}.` })
  }
  return (
    <Bench
      ask={spec.ask}
      hint={spec.hint}
      mine={mine}
      answer={answer ? target : null}
      verdict={verdict}
      watch={answer ? null : watch}
      onWatch={() => {
        setAnswer(false)
        setWatch(setsStory(mine, verdict?.word ?? ''))
      }}
      table={
        <table className="am-table nf-make">
          <caption className="sr-only">Your NFA. Press a state name in a cell to add or remove an arrow to it.</caption>
          <thead>
            <tr>
              <th scope="col">From</th>
              <th scope="col">Accept</th>
              {symbols.map((c) => (
                <th key={c} scope="col">
                  on {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ids.map((q, i) => (
              <tr key={q}>
                <th scope="row">
                  {i ? '' : '→ '}
                  {q}
                </th>
                <td>
                  <button type="button" className="am-cellbtn" data-on={accept.includes(q) || undefined} data-empty={!accept.includes(q) || undefined} aria-pressed={accept.includes(q)} aria-label={`${q} accepts`} onClick={() => (clear(), setAccept(flip(accept, q)))}>
                    {accept.includes(q) ? '✓' : '·'}
                  </button>
                </td>
                {symbols.map((c) => (
                  <td key={c}>
                    <span className="nf-targets" role="group" aria-label={`From ${q} on ${c}`}>
                      {ids.map((t) => {
                        const k = `${q}|${c}|${t}`
                        return (
                          <button key={t} type="button" aria-pressed={on.includes(k)} aria-label={`${q} on ${c} to ${t}`} onClick={() => (clear(), setOn(flip(on, k)))}>
                            {t}
                          </button>
                        )
                      })}
                    </span>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      }
      actions={
        <>
          <button type="button" className="am-btn am-btn-main" onClick={check}>
            Check
          </button>
          <button type="button" className="am-btn" disabled={size >= spec.most} onClick={() => (clear(), setSize(size + 1))}>
            Add a state
          </button>
          <button
            type="button"
            className="am-btn"
            disabled={size <= 1}
            onClick={() => {
              const gone = NAMES[size - 1]
              clear()
              setSize(size - 1)
              setAccept(accept.filter((q) => q !== gone))
              setOn(on.filter((k) => k[0] !== gone && k[k.length - 1] !== gone))
            }}
          >
            Remove {NAMES[size - 1]}
          </button>
          {verdict && (
            <button type="button" className="am-btn" aria-pressed={answer} onClick={() => setAnswer(!answer)}>
              {answer ? 'Back to mine' : 'Show an answer'}
            </button>
          )}
        </>
      }
    />
  )
}

export function MakeWriter({ spec }: { spec: Extract<ConstructSpec, { kind: 'make-writer' }> }) {
  const goal = spec.writer
  const states = goal.states
  const [next, setNext] = useState<Record<string, string>>({})
  const [out, setOut] = useState<Record<string, string>>({})
  const [verdict, setVerdict] = useState<Verdict | null>(null)
  const [answer, setAnswer] = useState(false)
  const ids = states.map((s) => s.id)
  const outputs = [...new Set(ids.flatMap((q) => goal.alphabet.map((c) => goal.out[q][c])))].sort()
  const mine = useMemo<Writer>(() => {
    const table = (m: Record<string, string>) => Object.fromEntries(states.map((s) => [s.id, Object.fromEntries(goal.alphabet.flatMap((c) => (m[s.id + c] ? [[c, m[s.id + c]]] : [])))]))
    return { ...goal, next: table(next), out: table(out) }
  }, [next, out, goal, states])
  const drawn = useMemo<Machine>(() => {
    const names = goal.states.map((s) => s.id)
    const pairs = names.flatMap((q) => goal.alphabet.filter((c) => next[q + c]).map((c) => [q, `${c}/${out[q + c] ?? '?'}`, next[q + c]] as const))
    return { alphabet: [...new Set(pairs.map((p) => p[1]))], states: goal.states, start: goal.start, accept: [], delta: Object.fromEntries(names.map((q) => [q, Object.fromEntries(pairs.filter((p) => p[0] === q).map((p) => [p[1], p[2]]))])) }
  }, [next, out, goal])
  const turn = (xs: string[], x?: string) => xs[(xs.indexOf(x ?? '') + 1) % xs.length]
  const clear = () => {
    setVerdict(null)
    setAnswer(false)
  }
  const check = () => {
    clear()
    const gaps = ids.length * goal.alphabet.length * 2 - Object.keys(next).length - Object.keys(out).length
    if (gaps) return setVerdict({ ok: false, text: `${gaps} ${gaps === 1 ? 'cell is' : 'cells are'} still empty.` })
    const w = writersDiffer(mine, goal)
    setVerdict(w === null ? { ok: true, text: 'It writes the right output for every input.' } : { ok: false, text: `On input ${w} your machine writes ${write(mine, w).out}, but it should write ${write(goal, w).out}.` })
  }
  return (
    <Bench
      ask={spec.ask}
      hint={spec.hint}
      mine={drawn}
      answer={answer ? drawWriter(goal) : null}
      verdict={verdict}
      watch={null}
      onWatch={() => {}}
      table={
        <table className="am-table">
          <caption className="sr-only">Your machine. Press a cell to change where the arrow goes or what it writes.</caption>
          <thead>
            <tr>
              <th scope="col">State</th>
              {goal.alphabet.map((c) => (
                <th key={c} scope="col" colSpan={2}>
                  {c}: go to, write
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ids.map((q) => (
              <tr key={q}>
                <th scope="row">
                  {q === goal.start ? '→ ' : ''}
                  {q}
                </th>
                {goal.alphabet.flatMap((c) => [
                  <td key={`${c}n`}>
                    <button type="button" className="am-cellbtn" data-empty={!next[q + c] || undefined} aria-label={`From ${q} on ${c}: ${next[q + c] ? `go to ${next[q + c]}` : 'not set'}. Press for the next state.`} onClick={() => (clear(), setNext({ ...next, [q + c]: turn(ids, next[q + c]) }))}>
                      {next[q + c] ?? '·'}
                    </button>
                  </td>,
                  <td key={`${c}o`}>
                    <button type="button" className="am-cellbtn" data-empty={!out[q + c] || undefined} aria-label={`From ${q} on ${c}: ${out[q + c] ? `write ${out[q + c]}` : 'no output yet'}. Press to change.`} onClick={() => (clear(), setOut({ ...out, [q + c]: turn(outputs, out[q + c]) }))}>
                      {out[q + c] ?? '·'}
                    </button>
                  </td>,
                ])}
              </tr>
            ))}
          </tbody>
        </table>
      }
      actions={
        <>
          <button type="button" className="am-btn am-btn-main" onClick={check}>
            Check
          </button>
          {verdict && (
            <button type="button" className="am-btn" aria-pressed={answer} onClick={() => setAnswer(!answer)}>
              {answer ? 'Back to mine' : 'Show an answer'}
            </button>
          )}
        </>
      }
    />
  )
}
