/*
  Nexora Motion, Turing machines and classes: the stages. Each draws one step
  of a story from frames.ts; what changed since the step before glides there
  (CSS transitions, and one FLIP for the chips that climb between rings).

  The figure grammar holds (docs/redesign/03 §G): the current thing is solid
  ink, the one change of the step is the accent, green and red are verdicts.
*/
import { Fragment, useEffect, useLayoutEffect, useMemo, useRef, type CSSProperties, type ReactNode } from 'react'
import { usePrefersReduced } from '../MotionStage.tsx'
import type { FigureStage } from '../Figure.tsx'
import { MachineStage, Tape, useBox } from '../automata/MachineStage.tsx'
import { BLANK, symbolAt, type Conf, type End, type Tm } from './tm.ts'
import { CLASS_NAME, CLASSES } from './classes.ts'
import { TYPE_NAME, ruleText, type GRule, type GType } from './grammar.ts'
import { guessTree, snapMachine, TREE_LEVELS, type BoxFrame, type Box, type DeriveFrame, type GateFrame, type ListFrame, type Ring, type RingFrame, type SnapFrame, type StacksFrame, type SwitchFrame, type TapeFrame, type TracksFrame, type TreeFrame, type TrioFrame } from './frames.ts'

const MOVE_MS = 420

/** Tells the shell when the step's movement is over; the movement itself is CSS. */
function useSettle(s: FigureStage) {
  const reduced = usePrefersReduced()
  const { step, speed, paused, onSettled } = s
  const cut = reduced || paused
  useEffect(() => {
    const id = window.setTimeout(onSettled, cut ? 0 : MOVE_MS / speed)
    return () => window.clearTimeout(id)
  }, [step, speed, cut, onSettled])
  return { cut, style: { ['--ms' as string]: `${cut ? 0 : MOVE_MS / speed}ms` } as CSSProperties }
}
export function Stage({ s, children, className }: { s: FigureStage; children: ReactNode; className?: string }) {
  const { style } = useSettle(s)
  return (
    <div className={`tm-stage ${className ?? ''}`} role="img" aria-label={s.label} style={style}>
      {children}
    </div>
  )
}

const WORD: Record<End, string> = { accept: 'Says yes', reject: 'Says no', loop: 'Never halts', open: 'Never halts' }

/* ── the tape ─────────────────────────────────────────────────────────── */

/** Cells the head or a symbol ever touches, with one blank on each side. */
function span(confs: Conf[]): [number, number] {
  let [a, b] = [0, 0]
  for (const c of confs)
    for (const i of [c.head, ...Object.keys(c.tape).map(Number)]) {
      a = Math.min(a, i)
      b = Math.max(b, i)
    }
  return [a - 2, b + 2]
}
function Strip({ confs, conf, wrote, end, label }: { confs: Conf[]; conf: Conf; wrote?: number; end?: End; label?: string }) {
  const [ref, width] = useBox<HTMLDivElement>()
  const [lo, hi] = useMemo(() => span(confs), [confs])
  const n = hi - lo + 1
  const cell = width && width < 480 ? 32 : 38
  const all = n * cell
  const at = (conf.head - lo) * cell
  // A tape wider than the stage slides under the head.
  const shift = all <= width ? (width - all) / 2 : Math.min(0, Math.max(width - all, width / 2 - at - cell / 2))
  return (
    <div className="tm-tape" ref={ref} data-end={end}>
      {/* Drawn once the width is known, so the tape never slides in from a wrong place. */}
      {width > 0 && (
        <div className="tm-strip" style={{ width: all, transform: `translateX(${shift}px)`, ['--cell' as string]: `${cell}px` }}>
          {Array.from({ length: n }, (_, k) => {
            const i = lo + k
            const sym = symbolAt(conf, i)
            return (
              <span key={i} className="tm-cell" data-blank={sym === BLANK || undefined} data-here={i === conf.head || undefined} data-wrote={i === wrote || undefined}>
                {sym}
              </span>
            )
          })}
          <span className="tm-head" style={{ transform: `translateX(${at}px)` }}>
            <b>{label ?? conf.state}</b>
          </span>
        </div>
      )}
    </div>
  )
}

const MOVES = { L: 'L', R: 'R', S: 'stay' }
/** The transition table: write, move, and under it the next state. Turned on its side for a phone. */
function Table({ m, lit }: { m: Tm; lit?: [string, string] }) {
  const [ref, width] = useBox<HTMLDivElement>()
  const tall = width > 0 && width < m.symbols.length * 62 + 80
  const states = m.states.map((s) => s.id)
  const [rows, cols] = tall ? [m.symbols, states] : [states, m.symbols]
  return (
    <div ref={ref} className="tm-table-wrap">
      <table className="tm-table" aria-hidden="true">
        <thead>
          <tr>
            <th>{tall ? 'reads' : 'state'}</th>
            {cols.map((c) => (
              <th key={c}>{c}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r} data-lit={lit?.includes(r) || undefined}>
              <th>{r}</th>
              {cols.map((c) => {
                const [q, a] = tall ? [c, r] : [r, c]
                const rule = m.rules[q]?.[a]
                const halts = rule && !states.includes(rule[0])
                return (
                  <td key={c} data-on={(lit && lit[0] === q && lit[1] === a) || undefined} data-none={!rule || undefined}>
                    {rule ? (
                      <>
                        <span>
                          {rule[2] === 'S' && (rule[1] === '=' || rule[1] === a) ? 'stay' : `${rule[1] === '=' ? a : rule[1]}, ${MOVES[rule[2]]}`}
                        </span>
                        <span className="tm-next" data-halt={halts || undefined}>
                          {rule[0]}
                        </span>
                      </>
                    ) : (
                      '·'
                    )}
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function TapeStage({ s, machine, frames, table, rounds, computes }: { s: FigureStage; machine: Tm; frames: TapeFrame[]; table: boolean; rounds?: boolean; computes?: boolean }) {
  const f = frames[Math.min(s.step, frames.length - 1)]
  const confs = useMemo(() => frames.map((x) => x.conf), [frames])
  return (
    <Stage s={s}>
      <div className="tm-over">
        <span className="tm-round">{rounds && f.round ? `Round ${f.round}` : ''}</span>
        <span className="am-verdict" data-verdict={f.end && (f.end === 'accept' ? 'accept' : 'reject')}>
          {f.end ? (computes && f.end === 'accept' ? 'Halts' : WORD[f.end]) : ''}
        </span>
      </div>
      <Strip confs={confs} conf={f.conf} wrote={f.wrote} end={f.end} />
      {table && <Table m={machine} lit={f.lit} />}
    </Stage>
  )
}

export function TrioStage({ s, names, frames }: { s: FigureStage; names: string[]; frames: TrioFrame[] }) {
  const f = frames[Math.min(s.step, frames.length - 1)]
  // One window for all, so the same cell stands in the same place in every lane.
  const confs = useMemo(() => frames.flatMap((x) => x.each.map((e) => e.conf)), [frames])
  return (
    <Stage s={s} className="tm-trio">
      {names.map((n, k) => {
        const e = f.each[k]
        return (
          <div key={n} className="tm-lane">
            <span className="tm-lane-name">{n}</span>
            <Strip confs={confs} conf={e.conf} end={e.end} />
            <span className="am-verdict" data-verdict={e.end && (e.end === 'accept' ? 'accept' : 'reject')}>
              {e.end ? WORD[e.end] : s.step ? 'Running' : ''}
            </span>
          </div>
        )
      })}
    </Stage>
  )
}

/* ── two tapes on one ─────────────────────────────────────────────────── */

export function TracksStage({ s, frames }: { s: FigureStage; frames: TracksFrame[] }) {
  const f = frames[Math.min(s.step, frames.length - 1)]
  const n = f.tapes[0].cells.length
  const row = (t: number, dots: boolean) => (
    <div className="tm-track" key={t}>
      <span className="tm-track-name">Tape {t + 1}</span>
      <div className="tm-track-cells">
        {f.tapes[t].cells.map((c, i) => (
          <span key={i} className="tm-tcell" data-blank={c === BLANK || undefined} data-hot={(dots && f.hot.includes(`${t}:${i}`)) || undefined} data-head={(!dots && f.tapes[t].head === i) || undefined}>
            {c}
            {dots && f.tapes[t].head === i && <i className="tm-dot" />}
          </span>
        ))}
      </div>
    </div>
  )
  return (
    <Stage s={s} className="tm-tracks">
      <div style={{ ['--n' as string]: n }}>
        <p className="tm-cap">The two-tape machine</p>
        {row(0, false)}
        {row(1, false)}
      </div>
      <div style={{ ['--n' as string]: n }} data-rest={f.sweep === null || undefined}>
        <p className="tm-cap">The same thing on one tape</p>
        <div className="tm-fused">
          {row(0, true)}
          {row(1, true)}
          <span className="tm-sweep" style={{ ['--at' as string]: f.sweep ?? 0 }} />
        </div>
        <p className="tm-memory">
          Remembered in the state: {f.memory[0] ? <b>{f.memory.map((x) => (x === BLANK ? 'blank' : x)).join(' and ')}</b> : 'nothing yet'}
        </p>
      </div>
    </Stage>
  )
}

/* ── the tree of choices ──────────────────────────────────────────────── */

const ROW = 62
export function TreeStage({ s, frames, word, swap }: { s: FigureStage; frames: TreeFrame[]; word: string; /** Yes and no have changed places. */ swap?: boolean }) {
  const [ref, width] = useBox<HTMLDivElement>()
  const f = frames[Math.min(s.step, frames.length - 1)]
  const tree = useMemo(() => guessTree(word), [word])
  const deepest = Math.max(...frames.flatMap((x) => x.nodes).map((id) => tree.find((n) => n.id === id)!.level))
  const w = Math.min(width || 292, 520)
  const x = (c: number) => (w * (c * 2 + 1)) / 6
  const y = (l: number) => 26 + l * ROW
  // The input with the cell under the head filled.
  const chars = (h: number) => [...word.padEnd(Math.max(word.length, Math.min(h + 1, TREE_LEVELS + 1)), BLANK)]
  return (
    <Stage s={s}>
      <div ref={ref} style={{ width: '100%', display: 'grid', justifyItems: 'center' }}>
        <svg className="tm-tree" width={w} height={y(deepest) + 26} viewBox={`0 0 ${w} ${y(deepest) + 26}`}>
          {tree
            .filter((n) => n.parent && f.nodes.includes(n.id))
            .map((n) => {
              const p = tree.find((q) => q.id === n.parent)!
              return <path key={n.id} className="tm-branch" data-hot={f.hot.includes(n.id) || undefined} d={`M${x(p.col)} ${y(p.level) + 17} C${x(p.col)} ${y(p.level) + 40} ${x(n.col)} ${y(n.level) - 40} ${x(n.col)} ${y(n.level) - 19}`} />
            })}
          {tree
            .filter((n) => f.nodes.includes(n.id))
            .map((n) => {
              const cs = chars(n.head)
              const cw = Math.min(13, (w / 3 - 10) / cs.length)
              return (
                <g key={n.id} className="tm-node" data-hot={f.hot.includes(n.id) || undefined} data-kind={swap && n.kind !== 'open' ? (n.kind === 'yes' ? 'dead' : 'yes') : n.kind} transform={`translate(${x(n.col)} ${y(n.level)})`}>
                  <text className="tm-node-state" y={-10}>
                    {n.kind === 'open' ? n.state : (n.kind === 'yes') !== !!swap ? 'yes' : 'no'}
                  </text>
                  {cs.map((c, i) => (
                    <g key={i} transform={`translate(${(i - cs.length / 2) * cw} -2)`}>
                      <rect width={cw} height={18} rx={2} data-here={i === n.head || undefined} />
                      <text x={cw / 2} y={9.5} data-here={i === n.head || undefined}>
                        {c}
                      </text>
                    </g>
                  ))}
                </g>
              )
            })}
        </svg>
      </div>
    </Stage>
  )
}

/* ── a constant work tape ─────────────────────────────────────────────── */

export function SnapStage({ s, frames, cells, word }: { s: FigureStage; frames: SnapFrame[]; cells: number; word: string }) {
  const f = frames[Math.min(s.step, frames.length - 1)]
  const m = useMemo(() => snapMachine(cells), [cells])
  const bare = useMemo(() => frames.map((x) => ({ title: x.title, active: x.active, lit: x.lit, verdict: x.verdict })), [frames])
  return (
    <div className="tm-snap" style={{ ['--ms' as string]: '300ms' }}>
      <Tape cells={[...word]} read={f.read} verdict={f.verdict} />
      <div className="tm-snap-pair">
        <div className="tm-inside">
          <p className="tm-cap">Work tape</p>
          <div className="tm-work">
            {[...f.bits].map((b, i) => (
              <span key={i} className="tm-cell" data-here data-wrote={(s.step > 0 && frames[s.step - 1]?.bits[i] !== b) || undefined}>
                {b}
              </span>
            ))}
          </div>
        </div>
        <div>
          <p className="tm-cap">One state for each picture</p>
          <MachineStage machine={m} frames={bare} index={s.step} speed={s.speed} still={s.paused} label={s.label} onSettled={s.onSettled} />
        </div>
      </div>
    </div>
  )
}

/* ── boxes with lamps ─────────────────────────────────────────────────── */

function Lamps({ lamp, hasNo }: { lamp?: 'yes' | 'no'; hasNo: boolean }) {
  return (
    <span className="tm-lamps">
      <span className="tm-lamp" data-lamp="yes" data-on={lamp === 'yes' || undefined}>
        yes
      </span>
      {hasNo ? (
        <span className="tm-lamp" data-lamp="no" data-on={lamp === 'no' || undefined}>
          no
        </span>
      ) : (
        <span className="tm-lamp tm-lamp-none">never says no</span>
      )}
    </span>
  )
}
const boxNote = (b: Box) => (b.running ? `running, ${b.moves} move${b.moves === 1 ? '' : 's'}` : b.lamp ? `answered at move ${b.moves}` : 'waiting')

export function BoxStage({ s, frames }: { s: FigureStage; frames: BoxFrame[] }) {
  const f = frames[Math.min(s.step, frames.length - 1)]
  return (
    <Stage s={s}>
      <div className="tm-outer" data-lamp={f.outer.lamp}>
        <div className="tm-outer-head">
          <span>
            <b>{f.outer.name}</b>
            <small>{f.outer.rule}</small>
          </span>
          <Lamps lamp={f.outer.lamp} hasNo={f.outer.hasNo} />
        </div>
        <div className="tm-boxes">
          {f.boxes.map((b) => (
            <div key={b.name} className="tm-box" data-running={b.running || undefined}>
              <b>{b.name}</b>
              <Lamps lamp={b.lamp} hasNo={b.hasNo} />
              <small>{boxNote(b)}</small>
            </div>
          ))}
        </div>
      </div>
    </Stage>
  )
}

export function SwitchStage({ s, frames }: { s: FigureStage; frames: SwitchFrame[] }) {
  const f = frames[Math.min(s.step, frames.length - 1)]
  const box = (side: 'left' | 'right', name: string, lamp: 'yes' | 'no') => (
    <div className="tm-box" data-right={f.right.includes(side) || undefined} data-off={(f.right.length === 1 && !f.right.includes(side)) || undefined}>
      <b>{name}</b>
      <Lamps lamp={lamp} hasNo />
      <small>{f.right.length === 1 ? (f.right.includes(side) ? 'the right one' : 'wrong in this case') : 'halts on every input'}</small>
    </div>
  )
  return (
    <Stage s={s}>
      <p className="tm-fact">
        P = NP is <b>{f.fact === 'unknown' ? 'true or false: nobody knows' : f.fact}</b>
      </p>
      <div className="tm-boxes">
        {box('left', 'Always yes', 'yes')}
        {box('right', 'Always no', 'no')}
      </div>
    </Stage>
  )
}

/* ── lists of tries ───────────────────────────────────────────────────── */

const SAYS = { yes: 'yes', no: 'no', wait: 'still waiting' }
export function ListStage({ s, frames }: { s: FigureStage; frames: ListFrame[] }) {
  const f = frames[Math.min(s.step, frames.length - 1)]
  const most = Math.max(...frames.flatMap((x) => x.cols.map((c) => c.rows.length)))
  return (
    <Stage s={s} className="tm-lists">
      {f.cols.map((c, k) => (
        <div key={k} className="tm-list">
          <div className="tm-list-head">
            <b>{c.name}</b>
            <span className="am-verdict" data-verdict={c.verdict === 'yes' ? 'accept' : c.verdict === 'no' ? 'reject' : undefined}>
              {c.verdict ? SAYS[c.verdict] : ''}
            </span>
          </div>
          <ol style={{ ['--rows' as string]: Math.ceil(most / (f.cols.length > 1 ? 1 : 2)) }} data-wide={(f.cols.length === 1 && most > 4) || undefined}>
            {c.rows.map((r, i) => (
              <li key={i} data-now={i === c.now || undefined} data-mark={r.mark}>
                <code>{r.text}</code>
                {r.note && <span>{r.note}</span>}
              </li>
            ))}
          </ol>
        </div>
      ))}
    </Stage>
  )
}

/* ── rings ────────────────────────────────────────────────────────────── */

const RINGS: Ring[] = ['ALL', ...[...CLASSES].reverse()]
export function Rings({ chips, lit, barred = [], ms, onPick }: { chips: RingFrame['chips']; lit?: Ring; barred?: Ring[]; ms: number; onPick?: (r: Ring) => void }) {
  const ref = useRef<HTMLDivElement>(null)
  const was = useRef(new Map<string, DOMRect>())
  // FLIP: a chip that changed rings starts where it stood and glides home.
  useLayoutEffect(() => {
    const root = ref.current
    if (!root) return
    const next = new Map<string, DOMRect>()
    const base = root.getBoundingClientRect()
    for (const el of root.querySelectorAll<HTMLElement>('[data-chip]')) {
      const r = el.getBoundingClientRect()
      const here = new DOMRect(r.x - base.x, r.y - base.y, r.width, r.height)
      next.set(el.dataset.chip!, here)
      const old = was.current.get(el.dataset.chip!)
      if (!ms) continue
      if (!old) el.animate([{ opacity: 0, transform: 'translateY(-10px)' }, { opacity: 1, transform: 'none' }], { duration: ms, easing: 'cubic-bezier(0.2, 0, 0.1, 1)' })
      else if (Math.abs(old.x - here.x) + Math.abs(old.y - here.y) > 2) el.animate([{ transform: `translate(${old.x - here.x}px, ${old.y - here.y}px)` }, { transform: 'none' }], { duration: ms, easing: 'cubic-bezier(0.2, 0, 0.1, 1)' })
    }
    was.current = next
  }, [chips, ms])
  const ring = (i: number): ReactNode => {
    if (i >= RINGS.length) return null
    const r = RINGS[i]
    const mine = chips.filter((c) => c.ring === r)
    return (
      <div className="tm-ring" data-ring={r} data-lit={lit === r || undefined} data-barred={barred.includes(r) || undefined}>
        <div className="tm-band">
          {onPick ? (
            <button type="button" className="tm-ring-btn" onClick={() => onPick(r)}>
              {CLASS_NAME[r]}
            </button>
          ) : (
            <span className="tm-ring-name">
              {CLASS_NAME[r]}
              {barred.includes(r) && <em>not closed</em>}
            </span>
          )}
          {mine.length > 0 && (
            <span className="tm-chips">
              {mine.map((c) => (
                <span key={c.id} className="tm-chip" data-chip={c.id} data-tone={c.tone}>
                  {c.label}
                </span>
              ))}
            </span>
          )}
        </div>
        {ring(i + 1)}
      </div>
    )
  }
  return (
    <div className="tm-rings" ref={ref}>
      {ring(0)}
    </div>
  )
}
export function RingStage({ s, frames }: { s: FigureStage; frames: RingFrame[] }) {
  const f = frames[Math.min(s.step, frames.length - 1)]
  const reduced = usePrefersReduced()
  return (
    <Stage s={s}>
      <Rings chips={f.chips} lit={f.lit} barred={f.barred} ms={reduced || s.paused ? 0 : (MOVE_MS * 1.4) / s.speed} />
    </Stage>
  )
}

/* ── the gates of the four types ──────────────────────────────────────── */

export function GateStage({ s, frames }: { s: FigureStage; frames: GateFrame[] }) {
  const f = frames[Math.min(s.step, frames.length - 1)]
  const types: GType[] = [3, 2, 1, 0]
  const low = Math.min(...f.rules.map((r) => r.type))
  return (
    <Stage s={s}>
      <table className="tm-gates" aria-hidden="true">
        <thead>
          <tr>
            <th>Rule</th>
            {types.map((t) => (
              <th key={t} data-win={(f.done && Number(/type (\d)/.exec(f.title)?.[1]) === t) || undefined}>
                <b>{t}</b>
                <small>{TYPE_NAME[t]}</small>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {f.rules.map((r, i) => (
            <tr key={i} data-now={(!f.done && i === f.shown - 1) || undefined} data-weak={(f.done && r.type === low) || undefined}>
              <th>{ruleText(r.rule)}</th>
              {types.map((t) => {
                const g = r.gates.find((x) => x.type === t)!
                const show = i < f.shown
                return (
                  <td key={t} data-ok={show ? g.ok : undefined}>
                    <Fragment>{show ? (g.ok ? '✓' : '✕') : '·'}</Fragment>
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </Stage>
  )
}

/* ── a tape cut in two stacks ─────────────────────────────────────────── */

export function StacksStage({ s, frames }: { s: FigureStage; frames: StacksFrame[] }) {
  const f = frames[Math.min(s.step, frames.length - 1)]
  const confs = useMemo(() => frames.map((x) => x.conf), [frames])
  const deep = Math.max(...frames.flatMap((x) => [x.left.length, x.right.length]))
  return (
    <Stage s={s}>
      <Strip confs={confs} conf={f.conf} end={f.end} />
      <div className="tm-stacks" style={{ ['--deep' as string]: deep }}>
        {(['left', 'right'] as const).map((side) => (
          <div key={side} className="tm-stack">
            <div className="tm-stack-cells">
              {f[side].map((c, i) => (
                <span key={i} className="tm-cell" data-blank={c === BLANK || undefined} data-top={i === f[side].length - 1 || undefined} data-wrote={(f.pushed === side && i === f[side].length - 1) || undefined}>
                  {c}
                </span>
              ))}
            </div>
            <b>{side === 'left' ? 'left of the head' : 'from the head on'}</b>
          </div>
        ))}
      </div>
    </Stage>
  )
}

/* ── a derivation ─────────────────────────────────────────────────────── */

export function DeriveStage({ s, frames, rules }: { s: FigureStage; frames: DeriveFrame[]; rules: GRule[] }) {
  const f = frames[Math.min(s.step, frames.length - 1)]
  const inside = (k: number, part?: [number, number]) => (part && k >= part[0] && k < part[0] + part[1]) || undefined
  return (
    <Stage s={s} className="tm-derive">
      <ul className="tm-rules">
        {rules.map((r, i) => (
          <li key={i} data-on={i === f.rule || undefined}>
            {ruleText(r)}
          </li>
        ))}
      </ul>
      <div className="tm-form">
        {[...f.form].map((c, k) => (
          <span key={k} className="tm-cell" data-var={(c >= 'A' && c <= 'Z') || undefined} data-wrote={inside(k, f.fresh)} data-next={inside(k, f.next)}>
            {c}
          </span>
        ))}
      </div>
      <div className="tm-over">
        <span className="tm-round">Steps: {f.steps}</span>
        <span className="am-verdict" data-verdict={f.verdict === 'yes' ? 'accept' : f.verdict === 'no' ? 'reject' : undefined}>
          {f.verdict === 'yes' ? 'Derived' : f.verdict === 'no' ? 'Not in the language' : ''}
        </span>
      </div>
    </Stage>
  )
}
