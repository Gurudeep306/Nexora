/*
  Nexora Motion, Turing machines and classes: the stages of the extra
  examples (more.ts). Same grammar as stages.tsx: the current thing is ink,
  the change of the step is the accent, green and red are verdicts.
*/
import type { CSSProperties } from 'react'
import type { FigureStage } from '../Figure.tsx'
import { Tape } from '../automata/MachineStage.tsx'
import { BLANK } from './tm.ts'
import { Stage } from './stages.tsx'
import { FOLD, foldAt, type CutFrame, type FoldFrame, type HeadsFrame, type MemoryFrame, type TurnsFrame } from './more.ts'

const pick = <T,>(frames: T[], s: FigureStage) => frames[Math.min(s.step, frames.length - 1)]
const VERDICT = { accept: 'Accepted', reject: 'Rejected' }

/** The input, and under it what the machine remembers. */
export function MemoryStage({ s, frames, word }: { s: FigureStage; frames: MemoryFrame[]; word: string }) {
  const f = pick(frames, s)
  return (
    <Stage s={s}>
      <Tape cells={[...word]} read={f.read} verdict={f.verdict} />
      <div className="tm-lanes">
        {f.lanes.map((l) => (
          <div key={l.name} className="tm-mem">
            <span className="tm-mem-name">
              {l.name}
              {l.cells.every((c) => c === '1') && <b>{l.cells.length}</b>}
            </span>
            <div className="tm-mem-cells" data-change={l.change}>
              {l.cells.map((c, i) => (
                <span key={i} className="tm-cell" data-wrote={(l.change === 'in' && i === l.cells.length - 1) || undefined}>
                  {c}
                </span>
              ))}
              {!l.cells.length && <span className="tm-mem-none">empty</span>}
            </div>
          </div>
        ))}
      </div>
    </Stage>
  )
}

const minus = (i: number) => String(i).replace('-', '−')
/** The same head on a tape without ends, and on the folded one. */
export function FoldStage({ s, frames }: { s: FigureStage; frames: FoldFrame[] }) {
  const f = pick(frames, s)
  const cell = (i: number) => (
    <span key={i} className="tm-tcell" data-head={i === f.at || undefined}>
      {minus(i)}
    </span>
  )
  const cols = Array.from({ length: FOLD }, (_, c) => c)
  return (
    <Stage s={s} className="tm-tracks tm-fold">
      <div style={{ ['--n' as string]: FOLD * 2 }}>
        <p className="tm-cap">Endless on both sides</p>
        <div className="tm-track-cells">{Array.from({ length: FOLD * 2 }, (_, k) => cell(k - FOLD))}</div>
      </div>
      <div style={{ ['--n' as string]: FOLD * 2 }} data-rest={!f.folded || undefined}>
        <p className="tm-cap">Endless on one side, two tracks</p>
        <div className="tm-track-cells">{cols.map((c) => cell(c))}</div>
        <div className="tm-track-cells">{cols.map((c) => cell(-c - 1))}</div>
        <p className="tm-memory">
          Remembered in the state: <b>{foldAt(f.at).track ? 'lower' : 'upper'} track</b>
        </p>
      </div>
    </Stage>
  )
}

/** One input, two reading heads: head 1 above, head 2 below. */
export function HeadsStage({ s, frames, word }: { s: FigureStage; frames: HeadsFrame[]; word: string }) {
  const f = pick(frames, s)
  return (
    <Stage s={s}>
      <div className="tm-heads" style={{ ['--n' as string]: word.length + 1 }}>
        {[0, 1].map((h) => (
          <b key={h} className="tm-eye" data-below={h === 1 || undefined} style={{ ['--at' as string]: f.heads[h] } as CSSProperties}>
            {h + 1}
          </b>
        ))}
        {[...word, BLANK].map((c, i) => (
          <span key={i} className="tm-cell" data-blank={c === BLANK || undefined} data-read={f.heads.includes(i) || undefined}>
            {c}
          </span>
        ))}
      </div>
      <span className="am-verdict" data-verdict={f.verdict}>
        {f.verdict ? VERDICT[f.verdict] : ''}
      </span>
    </Stage>
  )
}

/** One row for each machine, one box for each move it has made. */
export function TurnsStage({ s, frames, labels }: { s: FigureStage; frames: TurnsFrame[]; labels: string[] }) {
  const f = pick(frames, s)
  const most = Math.max(...frames.flatMap((x) => x.moves.map((m) => m ?? 0)))
  return (
    <Stage s={s} className="tm-turns">
      {labels.map((l, i) => {
        const yes = f.yes.includes(i)
        const n = f.moves[i]
        const before = frames[Math.max(0, s.step - 1)].moves[i]
        return (
          <div key={l} className="tm-turn" data-yes={yes || undefined}>
            <code>{l}</code>
            <span className="tm-ticks" style={{ ['--n' as string]: most }}>
              {Array.from({ length: most }, (_, k) => (
                <i key={k} data-on={k < (n ?? 0) || undefined} data-new={(k === (n ?? 0) - 1 && n !== before) || undefined} />
              ))}
            </span>
            <span className="am-verdict" data-verdict={yes ? 'accept' : undefined}>
              {yes ? 'yes' : n === null ? 'waiting' : 'running'}
            </span>
          </div>
        )
      })}
    </Stage>
  )
}

/** The letters of a word with its cuts between them. */
export function CutStage({ s, frames, word }: { s: FigureStage; frames: CutFrame[]; word: string }) {
  const f = pick(frames, s)
  const gap = (k: number) => (
    <span key={`g${k}`} className="tm-gap" data-here={k === f.cut || undefined} data-good={f.good?.includes(k) || undefined}>
      {f.good && <small>{k}</small>}
    </span>
  )
  return (
    <Stage s={s}>
      <div className="tm-cuts">
        {gap(0)}
        {[...word].map((c, i) => [
          <span key={i} className="tm-cell">
            {c}
          </span>,
          gap(i + 1),
        ])}
      </div>
      <div className="tm-over">
        <span className="tm-round">
          {f.parts
            ? `Left in A: ${f.parts[0] ? 'yes' : 'no'}. Right in B: ${f.parts[1] ? 'yes' : 'no'}.`
            : f.good
              ? `Good places: ${f.good.join(', ')}`
              : ''}
        </span>
        <span className="am-verdict" data-verdict={f.verdict}>
          {f.verdict ? VERDICT[f.verdict] : ''}
        </span>
      </div>
    </Stage>
  )
}
