/*
  Nexora Motion, Turing machines: build it yourself. The reader fills a table
  of moves. Check runs the machine on every input up to a length, shortest
  first, and answers with the first one it gets wrong, which they can watch.
*/
import { useMemo, useState } from 'react'
import { Figure } from '../Figure.tsx'
import { asLesson } from '../automata/frames.ts'
import { moveFrames } from './frames.ts'
import { inputs, output, runTm, type Move, type Rule, type Tm } from './tm.ts'
import type { TuringSpec } from './spec.ts'
import { TapeStage } from './stages.tsx'

type Cell = { to: string; write: string; move: Move }
type Verdict = { kind: 'gaps'; n: number } | { kind: 'wrong'; word: string; got: string; want: string } | { kind: 'right'; tried: number }

/** What a reader sees at the end of a run: the tape it leaves, or its answer when the machine decides. */
function result(m: Tm, w: string, decides?: boolean): string | null {
  const { confs, end } = runTm(m, w)
  if (end === 'loop' || end === 'open') return null
  return decides ? (end === 'accept' ? 'yes' : 'no') : output(confs[confs.length - 1]) || 'a blank tape'
}

/** The first input, shortest first, on which `mine` does not halt with the same result as `goal`. */
export function firstWrong(mine: Tm, goal: Tm, upTo: number, decides?: boolean): { word: string; got: string; want: string } | number {
  let tried = 0
  for (const w of inputs(goal, upTo)) {
    if (!w && !decides) continue
    tried++
    const want = result(goal, w, decides) ?? ''
    const got = result(mine, w, decides)
    if (got !== want) return { word: w, got: got ?? 'no answer, it never halts', want }
  }
  return tried
}

export function Make({ spec }: { spec: Extract<TuringSpec, { show: 'make' }> }) {
  const goal = spec.machine
  const states = goal.states.map((s) => s.id)
  const ends = [...goal.accept, ...(spec.decides ? (goal.reject ?? []) : [])]
  const [cells, setCells] = useState<Record<string, Partial<Cell>>>({})
  const [verdict, setVerdict] = useState<Verdict | null>(null)
  const [watch, setWatch] = useState<string | null>(null)
  const [answer, setAnswer] = useState(false)

  const mine = useMemo<Tm>(() => {
    const rules: Tm['rules'] = {}
    for (const [k, c] of Object.entries(cells)) {
      const [q, a] = k.split('|')
      const write = spec.readOnly ? '=' : c.write
      if (c.to && write && c.move) (rules[q] ??= {})[a] = [c.to, write, c.move] as Rule
    }
    return { ...goal, states: goal.states.map((s) => ({ id: s.id })), rules }
  }, [cells, goal, spec.readOnly])
  const keys = states.flatMap((q) => goal.symbols.map((a) => `${q}|${a}`))
  const turn = <K extends keyof Cell>(key: string, part: K, options: Cell[K][]) => {
    const at = options.indexOf(cells[key]?.[part] as Cell[K])
    setCells((c) => ({ ...c, [key]: { ...c[key], [part]: options[(at + 1) % options.length] } }))
    setVerdict(null)
    setWatch(null)
  }
  const check = () => {
    setWatch(null)
    setAnswer(false)
    // An empty row is a real choice: the machine halts there. Only a half-filled row cannot run.
    const parts = spec.readOnly ? (['move', 'to'] as const) : (['write', 'move', 'to'] as const)
    const gaps = keys.filter((k) => {
      const set = parts.filter((p) => cells[k]?.[p]).length
      return set > 0 && set < parts.length
    }).length
    if (gaps) return setVerdict({ kind: 'gaps', n: gaps })
    const r = firstWrong(mine, goal, spec.upTo, spec.decides)
    setVerdict(typeof r === 'number' ? { kind: 'right', tried: r } : { kind: 'wrong', ...r })
  }
  const shown = answer ? goal : mine
  const frames = useMemo(() => (watch === null ? [] : moveFrames(shown, watch, { computes: !spec.decides })), [shown, watch])
  const lesson = useMemo(() => asLesson('Your machine', frames.length ? frames : [{ title: '' }]), [frames])
  const word = (k: string, part: keyof Cell) => {
    if (!answer) return cells[k]?.[part]
    const [q, a] = k.split('|')
    const r = goal.rules[q]?.[a]
    return r && (part === 'to' ? r[0] : part === 'write' ? (r[1] === '=' ? a : r[1]) : r[2])
  }
  const button = <K extends keyof Cell>(k: string, part: K, options: Cell[K][], name: string) => {
    const v = word(k, part)
    const [q, a] = k.split('|')
    return (
      <button type="button" className="am-cellbtn tm-part" data-part={part} data-empty={!v || undefined} disabled={answer} aria-label={`In ${q} on ${a}, ${name}: ${v ?? 'not set'}. Press for the next choice.`} onClick={() => turn(k, part, options)}>
        {v ?? '·'}
      </button>
    )
  }
  return (
    <div className="am tm nm">
      <p className="am-ask">{spec.ask}</p>
      <table className="am-table tm-make">
        <caption className="sr-only">Your table of moves. Press a box to change it.</caption>
        <thead>
          <tr>
            <th scope="col">state</th>
            <th scope="col">reads</th>
            {!spec.readOnly && <th scope="col">write</th>}
            <th scope="col">move</th>
            <th scope="col">next state</th>
          </tr>
        </thead>
        <tbody>
          {keys.map((k) => {
            const [q, a] = k.split('|')
            return (
              <tr key={k} data-first={a === goal.symbols[0] || undefined}>
                <th scope="row">{q}</th>
                <th scope="row">{a}</th>
                {!spec.readOnly && <td>{button(k, 'write', goal.symbols, 'write')}</td>}
                <td>{button(k, 'move', ['L', 'R', 'S'], 'move')}</td>
                <td>{button(k, 'to', [...states, ...ends], 'next state')}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
      <div className="am-actions">
        <button type="button" className="am-btn am-btn-main" onClick={check}>
          Check
        </button>
        {verdict && verdict.kind !== 'gaps' && (
          <button type="button" className="am-btn" aria-pressed={answer} onClick={() => (setAnswer(!answer), setWatch(null))}>
            {answer ? 'Back to mine' : 'Show an answer'}
          </button>
        )}
      </div>
      <div aria-live="polite">
        {verdict && !answer && (
          <div className="am-result" data-ok={verdict.kind === 'right' ? 'true' : verdict.kind === 'wrong' ? 'false' : undefined}>
            {verdict.kind === 'gaps' && (
              <span>
                <b>{verdict.n === 1 ? 'One row is half filled.' : `${verdict.n} rows are half filled.`}</b> {spec.readOnly ? 'A move needs both: where to go, and the next state.' : 'A move needs all three: what to write, where to go, and the next state.'}
              </span>
            )}
            {verdict.kind === 'wrong' && (
              <>
                <span>
                  <b>Not yet.</b> The shortest input it gets wrong is <code>{verdict.word || 'ε'}</code>: it should {spec.decides ? 'say' : 'leave'} <code>{verdict.want}</code> and yours gives <code>{verdict.got}</code>.
                </span>
                <button type="button" className="am-btn" onClick={() => setWatch(verdict.word)}>
                  Watch it
                </button>
              </>
            )}
            {verdict.kind === 'right' && (
              <span>
                <b>Correct.</b> It gave the right {spec.decides ? 'answer' : 'tape'} for all {verdict.tried} inputs up to length {spec.upTo}.
              </span>
            )}
          </div>
        )}
        {!verdict && <p className="am-language">Hint: {spec.clue}</p>}
      </div>
      {watch !== null && !answer && <Figure lesson={lesson} caption={`Your machine on ${watch || 'the empty string'}`} width="wide" dwell={700} draw={(s) => <TapeStage s={s} machine={mine} frames={frames} table={false} />} />}
    </div>
  )
}
