/*
  Nexora Motion, regular expressions: the stage. Draws one step of a story
  (frames.ts). Things that stay keep their place and change by CSS; the machine
  parts are the automata stage's own. The accent marks the part in use, and
  green or red only a verdict.
*/
import { useEffect, useMemo, useRef } from 'react'
import { MachineStage, Tape } from '../automata/MachineStage.tsx'
import type { MachineFrame } from '../automata/frames.ts'
import type { Machine } from '../automata/machine.ts'
import { ArrowStage } from './ArrowStage.tsx'
import type { Line } from './eliminate.ts'
import { Room } from '../Room.tsx'
import { ruleText } from './grammar.ts'
import type { Piece, RegexFrame, View } from './frames.ts'
import { print, type Token } from './regex.ts'
import './regex.css'

/** How long a change takes at 1×, before the figure may move on. */
const CHANGE = 420

export interface RegexStageProps {
  frames: RegexFrame[]
  index: number
  speed: number
  still: boolean
  label: string
  onSettled: () => void
  /** The machine behind the story, for the views that show one. */
  machine?: Machine
  options?: { name: string; machine: Machine }[]
}

export function RegexStage({ frames, index, speed, still, label, onSettled, machine, options }: RegexStageProps) {
  const at = Math.min(index, frames.length - 1)
  const view = frames[at].view
  const done = useRef(onSettled)
  useEffect(() => {
    done.current = onSettled
  })
  // The machine views settle with their token; every other view after its change.
  const own = view.k !== 'form' && view.k !== 'direct'
  useEffect(() => {
    if (!own) return
    const t = window.setTimeout(() => done.current(), still ? 0 : CHANGE / speed)
    return () => window.clearTimeout(t)
  }, [at, frames, own, speed, still])

  switch (view.k) {
    case 'expr':
      return (
        <div className="rx-stage" role="img" aria-label={`${label}. ${exprLabel(view)}`}>
          <Expression tokens={view.tokens} lit={view.lit} />
          {view.cells && <Tape cells={[...view.cells.w]} read={view.cells.read} verdict={view.verdict} />}
          {view.pieces && <Pieces pieces={view.pieces} at={at} />}
        </div>
      )
    case 'cut':
      return (
        <div className="rx-stage" role="img" aria-label={`${label}. ${view.built || view.cells}`}>
          {view.pieces ? <Pieces pieces={view.pieces} at={0} /> : <Pieces pieces={[{ part: '', w: view.cells }]} at={0} />}
          <p className="rx-built">{view.built || ' '}</p>
        </div>
      )
    case 'list':
      return (
        <Room most={<List view={tallest(frames, 'list', (v) => v.rows.length)} label="" />}>
          <List view={view} label={label} />
        </Room>
      )
    case 'arrows':
      return <ArrowStage machine={machine!} frames={frames} view={view} label={label} />
    case 'lines':
      return (
        <div className="rx-stage" role="img" aria-label={label}>
          <Room most={<Lines lines={tallest(frames, 'lines', (v) => v.lines.length).lines} />}>
            <Lines lines={view.lines} now={view.now} used={view.used} />
          </Room>
        </div>
      )
    case 'unroll':
      return (
        <Room most={<Unroll view={tallest(frames, 'unroll', (v) => v.rows.length + (v.result ? 1 : 0))} label="" />}>
          <Unroll view={view} label={label} />
        </Room>
      )
    case 'form':
      return <Form frames={frames} view={view} at={at} speed={speed} still={still} label={label} onSettled={onSettled} machine={machine!} />
    case 'direct':
      return <Direct frames={frames} view={view} at={at} speed={speed} still={still} label={label} onSettled={onSettled} machine={machine!} />
    case 'owed':
      return (
        <div className="rx-pair" role="img" aria-label={label}>
          {view.sides.map((s) => (
            <div key={s.rule} className="rx-side">
              <p className="rx-rule">{s.rule}</p>
              <p className="rx-form">
                <Cells w={s.done} />
                {s.variable && <span className="rx-var">{s.variable}</span>}
                <Cells w={s.owed} tone="owed" />
              </p>
              <p className="rx-note" data-verdict={s.verdict}>
                {s.verdict ? `${s.note}: ${s.verdict === 'accept' ? 'regular' : 'not regular'}` : s.note}
              </p>
            </div>
          ))}
        </div>
      )
    case 'options':
      return <Options frames={frames} view={view} label={label} options={options!} />
  }
}

/** The step of this kind that takes the most room (the first of equals). */
function tallest<K extends View['k']>(frames: RegexFrame[], k: K, size: (v: Extract<View, { k: K }>) => number): Extract<View, { k: K }> {
  const views = frames.map((f) => f.view).filter((v): v is Extract<View, { k: K }> => v.k === k)
  return views.reduce((a, b) => (size(b) > size(a) ? b : a))
}

function Unroll({ view, label }: { view: Extract<View, { k: 'unroll' }>; label: string }) {
  return (
    <div className="rx-stage rx-unroll" role="img" aria-label={label}>
      {view.rows.map((r, i) => (
        <p key={r.text} data-now={(i === view.rows.length - 1 && !view.result) || undefined}>
          {r.text}
        </p>
      ))}
      {view.result && <p data-result>X = {view.result}</p>}
    </div>
  )
}

const exprLabel = (v: Extract<View, { k: 'expr' }>) => `${v.tokens.map((t) => t.t).join('')}${v.pieces ? `: ${v.pieces.map((p) => `${p.part} makes ${p.w || 'ε'}`).join(', ')}` : ''}`

export function Expression({ tokens, lit = [] }: { tokens: Token[]; lit?: number[] }) {
  return (
    <p className="rx-expr" style={{ ['--n' as string]: Math.max(8, tokens.length) }}>
      {tokens.map((t, i) => (
        <span key={i} className={t.sup ? 'rx-sup' : t.leaf === undefined ? 'rx-op' : 'rx-leaf'} data-lit={(t.leaf !== undefined && lit.includes(t.leaf)) || undefined}>
          {t.t}
        </span>
      ))}
    </p>
  )
}

function Cells({ w, tone }: { w: string; tone?: 'owed' }) {
  return (
    <>
      {[...w].map((c, i) => (
        <span key={i} className="rx-cell" data-tone={tone}>
          {c}
        </span>
      ))}
    </>
  )
}

/** The string cut into blocks, each over the part that made it. */
function Pieces({ pieces, at }: { pieces: Piece[]; at: number }) {
  return (
    <div className="rx-pieces" key={at} data-many={pieces.length > 5 || undefined}>
      {pieces.map((p, i) => (
        <div key={i} className="rx-piece" data-open={p.open || undefined}>
          <span className="rx-cells">
            {(p.rounds?.length ? p.rounds : [p.w]).map((r, j) => (
              <span key={j} className="rx-round">
                {r ? <Cells w={r} /> : <span className="rx-cell" data-tone="none">ε</span>}
              </span>
            ))}
          </span>
          {p.part && <span className="rx-part">{p.open ? '?' : p.part}</span>}
        </div>
      ))}
    </div>
  )
}

const TONE: Record<string, string> = { in: 'made', out: 'not counted', now: 'taken now', again: 'already taken', left: 'only the first', right: 'only the second', miss: 'cannot be made', hit: 'counted', idle: '' }

function List({ view, label }: { view: Extract<View, { k: 'list' }>; label: string }) {
  const two = view.heads.length === 2 && view.heads[0].tone === 'left'
  return (
    <div className="rx-stage rx-list">
      <ul className="rx-heads">
        {view.heads.map((h, i) => (
          <li key={i} data-tone={h.tone} data-on={h.on || undefined}>
            <code>{h.text}</code>
            {two && <span>{view.plain ? 'last block' : 'only this one'}</span>}
          </li>
        ))}
        {two && !view.plain && (
          <li data-tone="in" data-on>
            <span>both</span>
          </li>
        )}
      </ul>
      <table className="rx-rows" aria-label={label}>
        <tbody>
          {view.rows.map((r) => (
            <tr key={r.n}>
              <th scope="row">{r.n === 0 ? 'Length 0' : r.n}</th>
              <td>
                <span className="rx-chips">
                  {r.items.map((i) => (
                    <span key={i.w} className="rx-chip" data-mark={i.mark}>
                      {i.w || 'ε'}
                      {TONE[i.mark] && !view.plain && <span className="sr-only"> {TONE[i.mark]}</span>}
                    </span>
                  ))}
                </span>
              </td>
              {r.count !== undefined && <td className="rx-count">{r.count}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function Lines({ lines, now, used }: { lines: Line[]; now?: string[]; used?: string }) {
  return (
    <div className="rx-lines">
      {lines.map((l) => (
        <p key={l.name} data-now={now?.includes(l.name) || undefined} data-used={l.name === used || undefined}>
          <b>{l.name}</b>
          <span>=</span>
          <span>
            {[...l.terms.map((t) => ({ re: t.re.k === 'eps' ? '' : t.re.k === 'alt' ? `(${print(t.re)})` : print(t.re), of: t.of })), ...(l.rest ? [{ re: print(l.rest), of: '' }] : [])].map((t, i) => (
              <span key={i}>
                {i ? ' + ' : ''}
                {t.re}
                {t.of && <i data-self={t.of === l.name || undefined}>{t.of}</i>}
              </span>
            ))}
          </span>
        </p>
      ))}
    </div>
  )
}

function Form({ frames, view, at, speed, still, label, onSettled, machine }: { frames: RegexFrame[]; view: Extract<View, { k: 'form' }>; at: number; speed: number; still: boolean; label: string; onSettled: () => void; machine: Machine }) {
  const run = useMemo(() => frames.map((f): MachineFrame => (f.view.k === 'form' ? { ...f.view.machine, tape: undefined } : { title: '' })), [frames])
  const verdict = view.machine.verdict
  return (
    <div className="rx-stage">
      <p className="rx-form">
        <Cells w={view.done} />
        {view.variable ? <span className="rx-var">{view.variable}</span> : view.done === '' && <span className="rx-cell" data-tone="none">ε</span>}
      </p>
      <p className="rx-rule">{view.rule ?? (view.used.length ? ruleText(view.used[view.used.length - 1]) : ' ')}</p>
      <MachineStage machine={machine} frames={run} index={at} speed={speed} still={still} label={`${label}${verdict ? `: ${verdict}ed` : ''}`} onSettled={onSettled} />
    </div>
  )
}

/** The table a student writes in the exam. */
function Future({ view, label }: { view: Extract<View, { k: 'direct' }>; label: string }) {
  return (
    <table className="rx-future" aria-label={label}>
      <thead>
        <tr>
          <th scope="col">State</th>
          <th scope="col">May still come</th>
          {view.alphabet.map((c) => (
            <th key={c} scope="col">
              {c}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {view.rows.map((r) => (
          <tr key={r.id} data-now={r.id === view.now || undefined}>
            <th scope="row">
              {r.id}
              {r.accepts && <span className="rx-stop">accepts</span>}
            </th>
            <td>{r.still === '∅' ? <span className="rx-none">nothing</span> : r.still}</td>
            {view.alphabet.map((c) => (
              <td key={c}>{r.to[c] ?? ''}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

/** The table, and the machine that grows from it. */
function Direct({ frames, view, at, speed, still, label, onSettled, machine }: { frames: RegexFrame[]; view: Extract<View, { k: 'direct' }>; at: number; speed: number; still: boolean; label: string; onSettled: () => void; machine: Machine }) {
  const run = useMemo(() => frames.map((f): MachineFrame => (f.view.k === 'direct' ? f.view.machine : { title: '' })), [frames])
  return (
    <div className="rx-stage">
      <Room most={<Future view={tallest(frames, 'direct', (v) => v.rows.length)} label="" />}>
        <Future view={view} label={label} />
      </Room>
      <MachineStage machine={machine} frames={run} index={at} speed={speed} still={still} label={label} onSettled={onSettled} />
    </div>
  )
}

function Options({ frames, view, label, options }: { frames: RegexFrame[]; view: Extract<View, { k: 'options' }>; label: string; options: { name: string; machine: Machine }[] }) {
  // Each machine cuts to its end state; the point is the answer, not the run.
  const still = useMemo(() => options.map((_, i) => frames.map((f) => (f.view.k === 'options' ? f.view.sides[i].frame : { title: '' }))), [frames, options])
  const at = frames.findIndex((f) => f.view === view)
  return (
    <div className="rx-stage">
      <p className="rx-word">
        {view.word === undefined ? 'No string tried yet' : <>
          String <b>{view.word || 'ε'}</b>. The expression says <b>{view.want ? 'yes' : 'no'}</b>.
        </>}
      </p>
      <div className="rx-four">
        {view.sides.map((s, i) => (
          <div key={s.name} data-out={s.out !== undefined || undefined}>
            <p className="am-side-name">
              {s.name}
              <span>{s.says !== undefined ? (s.says ? 'yes' : 'no') : s.out !== undefined ? `out on ${s.out || 'ε'}` : ''}</span>
            </p>
            <MachineStage machine={options[i].machine} frames={still[i]} index={at} still label={`${s.name}: ${label}`} />
          </div>
        ))}
      </div>
    </div>
  )
}
