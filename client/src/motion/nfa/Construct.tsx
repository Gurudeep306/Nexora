/*
  Nexora Motion, NFA chapter: the figure a lesson shows for one construction.
  A row of controls (which machine, which operation, the reader's own string,
  pattern or number), then the story in the library's Figure shell: machines on
  the automata stage, the table that fills beside them, and the tree of runs.
*/
import { useEffect, useMemo, useState } from 'react'
import { Figure } from '../Figure.tsx'
import { MachineStage, Tape, useBox } from '../automata/MachineStage.tsx'
import { RunRow } from '../automata/RunRow.tsx'
import { asLesson } from '../automata/frames.ts'
import { MakeNfa, MakeWriter } from './Make.tsx'
import { alphabetOf, choices, finder, firstKnobs, MODES, MOST, READS, tell, type ConstructSpec, type Knobs } from './spec.ts'
import type { Pane, Story, TreeNode } from './story.ts'
import '../automata/automata.css'
import './nfa.css'

export function Construct({ spec }: { spec: ConstructSpec }) {
  if (spec.kind === 'make-nfa') return <MakeNfa spec={spec} />
  if (spec.kind === 'make-writer') return <MakeWriter spec={spec} />
  return <Told spec={spec} />
}

function Choice({ label, value, options, onChange }: { label: string; value: string; options: [string, string][]; onChange: (v: string) => void }) {
  return (
    <span className="am-seg nf-seg" role="group" aria-label={label}>
      {options.map(([v, text]) => (
        <button key={v} type="button" aria-pressed={v === value} onClick={() => onChange(v)}>
          {text}
        </button>
      ))}
    </span>
  )
}

function Stepper({ label, value, min, max, onChange }: { label: string; value: number; min: number; max: number; onChange: (v: number) => void }) {
  return (
    <span className="am-field" role="group" aria-label={label}>
      <span>{label}</span>
      <span className="am-step">
        <button type="button" aria-label={`${label}: less`} disabled={value <= min} onClick={() => onChange(value - 1)}>
          −
        </button>
        <output aria-live="polite">{value}</output>
        <button type="button" aria-label={`${label}: more`} disabled={value >= max} onClick={() => onChange(value + 1)}>
          +
        </button>
      </span>
    </span>
  )
}

/** A short word over the alphabet; other keys are ignored, and an empty field keeps the last good one. */
function Word({ label, value, alphabet, most, onChange }: { label: string; value: string; alphabet: string[]; most: number; onChange: (w: string) => void }) {
  const [draft, setDraft] = useState(value)
  return (
    <label className="am-field">
      {label}
      <input
        className="am-input am-input-w"
        value={draft}
        maxLength={most}
        autoComplete="off"
        autoCapitalize="off"
        spellCheck={false}
        onBlur={() => setDraft((d) => d || value)}
        onChange={(e) => {
          const w = [...e.target.value].filter((c) => alphabet.includes(c)).join('')
          setDraft(w)
          if (w) onChange(w)
        }}
      />
    </label>
  )
}

function Told({ spec }: { spec: ConstructSpec }) {
  const [knobs, setKnobs] = useState<Knobs>(() => firstKnobs(spec))
  const [asked, setAsked] = useState(false)
  const [none, setNone] = useState('')
  const story = useMemo(() => tell(spec, knobs), [spec, knobs])
  const lesson = useMemo(() => asLesson(spec.title, story.steps), [spec.title, story])
  const reads = READS.includes(spec.kind)
  const seek = finder(spec, knobs)
  const alphabet = alphabetOf(spec)
  const set = (patch: Partial<Knobs>) => {
    setNone('')
    setKnobs((k) => ({ ...k, ...patch }))
  }
  const run = (word: string) => {
    setAsked(true)
    set({ word })
  }
  const modes = MODES[spec.kind]
  const names = choices(spec)
  const many = names.length > 1

  return (
    <div className="am nm nf" data-kind={spec.kind}>
      {(modes || many || ['guess', 'substrings', 'window', 'pair', 'adder'].includes(spec.kind)) && (
        <div className="am-bar nf-bar">
          {many && spec.kind === 'sizes' && <Stepper label="States of the smallest DFA, m" value={knobs.pick + 1} min={1} max={names.length} onChange={(m) => set({ pick: m - 1 })} />}
          {many && spec.kind !== 'sizes' && <Choice label={spec.kind === 'equal' ? 'Compare with' : 'Which machine'} value={String(knobs.pick)} options={names.map((n, i) => [String(i), n])} onChange={(v) => set({ pick: Number(v) })} />}
          {modes && <Choice label="What to do" value={knobs.mode} options={modes} onChange={(mode) => set({ mode })} />}
          {spec.kind === 'guess' && (
            <>
              <Choice
                label="The question"
                value={knobs.guess.goal}
                options={[['ends', 'Ends with'], ['contains', 'Contains'], ['from-end', 'k-th from the end']]}
                onChange={(goal) => set({ guess: goal === 'from-end' ? { goal, k: 3, sym: alphabet[1] } : { goal: goal as 'ends' | 'contains', w: 'w' in knobs.guess ? knobs.guess.w : alphabet[0] + alphabet[1] } })}
              />
              {knobs.guess.goal === 'from-end' ? (
                <Stepper label="k" value={knobs.guess.k} min={1} max={4} onChange={(k) => set({ guess: { goal: 'from-end', k, sym: alphabet[1] } })} />
              ) : (
                <Word key={knobs.guess.goal} label="Pattern" value={knobs.guess.w} alphabet={alphabet} most={MOST.pattern} onChange={(w) => set({ guess: { goal: knobs.guess.goal as 'ends', w } })} />
              )}
            </>
          )}
          {spec.kind === 'substrings' && <Word label="w" value={knobs.w} alphabet={alphabet} most={MOST.substring} onChange={(w) => set({ w })} />}
          {spec.kind === 'window' && <Stepper label="Place from the end" value={knobs.k} min={1} max={MOST.k} onChange={(k) => set({ k })} />}
          {spec.kind === 'pair' &&
            ([0, 1] as const).map((i) => (
              <span key={i} className="am-field">
                {i ? 'and' : 'States'}
                <Choice
                  label={i ? 'Second state' : 'First state'}
                  value={knobs.pair[i]}
                  options={spec.machines[0].machine.states.map((q) => [q.id, q.id])}
                  onChange={(q) => {
                    // The two tokens never sit on one state: taking the other one's place swaps them.
                    const other = knobs.pair[1 - i]
                    const mine = q
                    const rest = other === q ? knobs.pair[i] : other
                    set({ pair: i ? [rest, mine] : [mine, rest] })
                  }}
                />
              </span>
            ))}
          {spec.kind === 'adder' && (
            <>
              <Word label="a" value={knobs.a} alphabet={alphabet} most={MOST.bits} onChange={(a) => set({ a })} />
              <Word label="b" value={knobs.b} alphabet={alphabet} most={MOST.bits} onChange={(b) => set({ b })} />
            </>
          )}
        </div>
      )}
      {reads && (
        <RunRow machine={{ alphabet, states: [], start: '', accept: [], delta: {} }} tries={spec.tries!} word={knobs.word} onRun={run}>
          {seek && (
            <button
              type="button"
              className="am-btn"
              onClick={() => {
                const w = seek.find()
                if (w === null) setNone(seek.none)
                else run(w)
              }}
            >
              {seek.label}
            </button>
          )}
        </RunRow>
      )}
      <Figure
        // A new story starts afresh: it may have fewer steps than the one before.
        key={JSON.stringify(knobs)}
        lesson={lesson}
        caption={spec.hint}
        width="wide"
        start={story.rest === 'last' ? story.steps.length - 1 : 0}
        autoplay={asked && reads}
        dwell={reads ? 1100 : undefined}
        draw={(s) => <Panes story={story} step={Math.min(s.step, story.steps.length - 1)} speed={s.speed} still={s.paused} label={s.label} onSettled={s.onSettled} />}
      />
      {none && (
        <p className="am-result" role="status">
          {none}
        </p>
      )}
    </div>
  )
}

function Panes({ story, step, speed, still, label, onSettled }: { story: Story; step: number; speed: number; still: boolean; label: string; onSettled: () => void }) {
  const tape = story.tape?.[step]
  const last = story.panes.reduce((n, p, i) => (p.kind === 'machine' ? i : n), -1)
  return (
    <>
      {tape && <Tape cells={tape.cells} read={tape.read} verdict={tape.verdict} />}
      <div className="nf-panes" data-one={story.panes.length === 1 || undefined}>
        {story.panes.map((p, i) => (
          <div key={i} className="nf-pane" data-wide={(p.kind === 'tree' ? true : p.wide) || undefined} data-kind={p.kind}>
            {p.kind === 'machine' && (
              <>
                {p.name && (
                  <p className="nf-name">
                    {p.name}
                    {p.note?.[step] && <span className="nf-note" data-verdict={p.frames[step].verdict}>{p.note[step]}</span>}
                  </p>
                )}
                <MachineStage machine={p.machine} frames={p.frames} index={step} speed={speed} still={still} label={p.name ? `${p.name}. ${label}` : label} onSettled={i === last ? onSettled : undefined} />
              </>
            )}
            {p.kind === 'table' && <Filling pane={p} step={step} />}
            {p.kind === 'tree' && <Tree pane={p} step={step} />}
          </div>
        ))}
      </div>
    </>
  )
}

/** A table that fills as the story goes. Rows still to come keep their place, so nothing below it jumps. */
function Filling({ pane, step }: { pane: Extract<Pane, { kind: 'table' }>; step: number }) {
  const rows = pane.frames[step]
  const most = Math.max(...pane.frames.map((f) => f.length))
  const cols = Math.max(pane.head.length, ...pane.frames.flatMap((f) => f.map((r) => r.cells.length)))
  return (
    <table className="nf-table" data-mono={pane.mono || undefined} data-sum={!pane.head.length || pane.grid || undefined}>
      <caption>{pane.name}</caption>
      {pane.head.length > 0 && (
        <thead>
          <tr>
            {pane.head.map((h) =>
              h ? (
                <th key={h} scope="col">
                  {h}
                </th>
              ) : (
                <td key="corner" />
              ),
            )}
          </tr>
        </thead>
      )}
      <tbody>
        {Array.from({ length: most }, (_, i) => {
          const r = rows[i]
          if (!r)
            return (
              <tr key={i} aria-hidden="true">
                {Array.from({ length: cols }, (_, j) => (
                  <td key={j}>&nbsp;</td>
                ))}
              </tr>
            )
          return (
            <tr key={i} data-tone={r.tone}>
              {r.cells.map((c, j) => {
                const now = /^\[.\]$/.test(c)
                const text = now ? c[1] : c
                return j === 0 ? (
                  <th key={j} scope="row">
                    {text}
                  </th>
                ) : (
                  <td key={j} data-now={now || undefined}>
                    {text}
                  </td>
                )
              })}
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}

/** Every run as a path from left to right, one column per symbol read. */
function Tree({ pane, step }: { pane: Extract<Pane, { kind: 'tree' }>; step: number }) {
  const [ref, width] = useBox<HTMLDivElement>()
  const upto = pane.upto[step]
  const end = step >= pane.done
  // Bring the newest column into view on a phone, inside this box only.
  useEffect(() => {
    const el = ref.current
    if (el) el.scrollLeft = (upto / Math.max(1, pane.depth)) * (el.scrollWidth - el.clientWidth)
  }, [upto, pane.depth, ref])
  const size = Math.max(...pane.nodes.map((n) => n.state.length)) > 2 ? 17 : 14
  const dx = Math.max(size * 2 + 14, Math.min(96, (width - 2 * size - 12) / Math.max(1, pane.depth)))
  const dy = size * 2 + 10
  const at = (n: TreeNode): [number, number] => [size + 6 + n.depth * dx, size + 6 + n.lane * dy]
  const w = 2 * size + 12 + pane.depth * dx
  const h = 2 * size + 12 + (pane.lanes - 1) * dy
  const seen = pane.nodes.filter((n) => n.depth <= upto)
  return (
    <div className="nf-tree" ref={ref}>
      <p className="nf-name">Every run</p>
      {width > 0 && (
        <svg viewBox={`0 0 ${w} ${h}`} style={{ width: w }} role="img" aria-label={`Tree of runs after ${upto} symbols: ${seen.filter((n) => n.depth === upto).length} alive.`}>
          {seen.map((n) => {
            if (n.parent === null) return null
            const [x1, y1] = at(pane.nodes[n.parent])
            const [x2, y2] = at(n)
            return <path key={n.id} className="nf-branch" data-win={(end && n.wins) || undefined} data-new={n.depth === upto || undefined} d={`M${x1 + size} ${y1} C${(x1 + x2) / 2} ${y1} ${(x1 + x2) / 2} ${y2} ${x2 - size} ${y2}`} />
          })}
          {seen.map((n) => {
            const [x, y] = at(n)
            const dead = n.dead && (n.depth < upto || end)
            return (
              <g key={n.id} className="nf-node" data-dead={dead || undefined} data-win={(end && n.wins) || undefined} data-live={(n.depth === upto && !end) || undefined}>
                <circle cx={x} cy={y} r={size} />
                <text x={x} y={y} style={{ fontSize: n.state.length > 2 ? 11 : 13 }}>
                  {n.state}
                </text>
                {dead && <path className="nf-cross" d={`M${x + size + 5} ${y - 4} l8 8 m0 -8 l-8 8`} />}
              </g>
            )
          })}
        </svg>
      )}
    </div>
  )
}
