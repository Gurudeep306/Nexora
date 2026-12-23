/*
  Nexora Motion, pushdown: the figures that are not one machine on one string:
  a signal against a guess, counting, a stack with a limit, a grammar as a
  machine, a run as a wall of bricks, and which machines gain from guessing.
*/
import { useMemo } from 'react'
import { Figure } from '../Figure.tsx'
import { MachineStage, Tape, useBox } from '../automata/MachineStage.tsx'
import type { CountRule } from './families.ts'
import { asLesson, brickStory, countFrames, grammarFrames, limitFigure, signalFrames, type BrickStory, type GrammarFrame, type RingFrame } from './frames.ts'
import type { Rule } from './pda.ts'
import { Lanes, StackTray, useStep } from './stage.tsx'
import type { PowerRow, PushdownSpec, Ring } from './spec.ts'

interface Play {
  step: number
  speed: number
  paused: boolean
  label: string
  onSettled: () => void
}

export function SignalView({ spec, word, asked }: { spec: Extract<PushdownSpec, { show: 'signal' }>; word: string; asked: boolean }) {
  const frames = useMemo(() => signalFrames(spec.left.machine, spec.right.machine, spec.mark, word), [spec, word])
  const lesson = useMemo(() => asLesson(spec.title, frames), [spec, frames])
  return <Figure lesson={lesson} caption={spec.hint ?? ''} width="wide" autoplay={asked} draw={(s) => <Two spec={spec} frames={frames} play={s} />} />
}

function Two({ spec, frames, play }: { spec: Extract<PushdownSpec, { show: 'signal' }>; frames: ReturnType<typeof signalFrames>; play: Play }) {
  const { step } = useStep(play.step, frames, 420 / play.speed, play.paused, play.onSettled)
  const f = frames[Math.min(step, frames.length - 1)]
  return (
    <div className="am-pair pd-pair" role="img" aria-label={play.label}>
      {(['left', 'right'] as const).map((side, i) => (
        <Side key={side} name={spec[side].name} alive={f.alive[i]} machine={spec[side].machine} frames={frames.map((x) => x[side])} frame={f[side]} />
      ))}
    </div>
  )
}

function Side({ name, alive, machine, frames, frame }: { name: string; alive: number } & Omit<Parameters<typeof Lanes>[0], 'width'>) {
  const [ref, width] = useBox<HTMLDivElement>()
  return (
    <div className="am-side" ref={ref}>
      <p className="am-side-name">
        {name}
        <span className="pd-alive">{alive === 1 ? '1 branch' : `${alive} branches`}</span>
      </p>
      <div className="am-stage pd-stage">
        <div className="pd-minitape">
          {frame.tape!.cells.map((c, i) => (
            <span key={i} data-read={i < frame.tape!.read || undefined} data-next={i === frame.tape!.read || undefined}>
              {c}
            </span>
          ))}
          {!frame.tape!.cells.length && <span>ε</span>}
        </div>
        {width > 0 && <Lanes machine={machine} frames={frames} frame={frame} width={width} />}
      </div>
    </div>
  )
}

export function CountView({ rule, length, title, hint }: { rule: CountRule; length: number; title: string; hint?: string }) {
  const frames = useMemo(() => countFrames(rule, length), [rule, length])
  const lesson = useMemo(() => asLesson(title, frames), [title, frames])
  return (
    <Figure
      lesson={lesson}
      caption={hint ?? ''}
      width="wide"
      start={frames.length - 1}
      draw={(s) => <CountRows frames={frames} play={s} length={length} />}
    />
  )
}

function CountRows({ frames, play, length }: { frames: ReturnType<typeof countFrames>; play: Play; length: number }) {
  const { step } = useStep(play.step, frames, 320 / play.speed, play.paused, play.onSettled)
  const rows = frames[Math.min(step, frames.length - 1)].rows
  const all = frames[frames.length - 1].rows
  const good = rows.filter((r) => r.ok).length
  return (
    <div className="am-stage pd-stage" role="img" aria-label={play.label}>
      <div className="pd-count" style={{ ['--n' as string]: length }}>
        {all.map((r, i) => (
          <div key={r.b} className="pd-count-row" data-ok={r.ok || undefined} data-shown={i < rows.length || undefined} data-now={i === rows.length - 1 || undefined}>
            <span className="pd-count-m">m = {r.b}</span>
            <span className="pd-count-cells">
              {Array.from({ length }, (_, k) => (
                <span key={k} data-b={k >= r.a || undefined}>
                  {k < r.a ? 'a' : 'b'}
                </span>
              ))}
            </span>
            <span className="pd-count-v">{r.ok ? 'accepted' : 'rejected'}</span>
          </div>
        ))}
      </div>
      <div className="pd-total">
        Accepted so far: <b>{good}</b>
      </div>
    </div>
  )
}

export function LimitView({ places, title, hint }: { places: number; title: string; hint?: string }) {
  const { machine, frames } = useMemo(() => limitFigure(places), [places])
  const lesson = useMemo(() => asLesson(title, frames), [title, frames])
  return <Figure lesson={lesson} caption={hint ?? ''} width="wide" start={frames.length - 1} draw={(s) => <MachineStage machine={machine} frames={frames} index={s.step} speed={s.speed} still={s.paused} label={s.label} onSettled={s.onSettled} />} />
}

/* ── Grammar to machine ───────────────────────────────────────────────── */

export function GrammarView({ rules, word, asked, title, hint }: { rules: Rule[]; word: string; asked: boolean; title: string; hint?: string }) {
  const frames = useMemo(() => grammarFrames(rules, word), [rules, word])
  const lesson = useMemo(() => asLesson(title, frames), [title, frames])
  return <Figure lesson={lesson} caption={hint ?? ''} width="wide" autoplay={asked} draw={(s) => <Derivation rules={rules} frames={frames} play={s} />} />
}

function Derivation({ rules, frames, play }: { rules: Rule[]; frames: GrammarFrame[]; play: Play }) {
  const { step, t } = useStep(play.step, frames, 800 / play.speed, play.paused, play.onSettled)
  const f = frames[Math.min(step, frames.length - 1)]
  const prev = t < 1 && step > 0 ? frames[step - 1] : undefined
  const room = Math.max(...frames.map((x) => x.st!.length), 1)
  const lines = Math.max(...frames.map((x) => x.forms.length))
  return (
    <div className="am-stage pd-stage">
      <Tape cells={f.tape!.cells} read={t > 0.5 ? f.tape!.read : (prev?.tape?.read ?? f.tape!.read)} verdict={t >= 1 ? f.verdict : undefined} />
      <div className="pd-grammar" role="img" aria-label={play.label}>
        <div className="pd-rules">
          <div className="pd-small">Rules</div>
          {rules.map(([v, r], i) => (
            <span key={i} className="pd-rule" data-hot={f.rule === i || undefined}>
              {v} → {r || 'ε'}
            </span>
          ))}
        </div>
        <div className="pd-forms" style={{ minHeight: lines * 28 + 24 }}>
          <div className="pd-small">Leftmost derivation</div>
          {f.forms.map((x, i) => (
            <span key={i} className="pd-form" data-now={i === f.forms.length - 1 || undefined}>
              {i > 0 && <i>⇒</i>}
              <span className="pd-done">{x.read}</span>
              {x.rest ? <b>{x.rest}</b> : !x.read && <b>ε</b>}
            </span>
          ))}
        </div>
        <StackTray st={f.st!} prev={prev?.st} t={t} room={room} bottom="" verdict={t >= 1 ? f.verdict : undefined} />
      </div>
    </div>
  )
}

/* ── A run as a wall of bricks ────────────────────────────────────────── */

export function BrickView({ spec, word, asked }: { spec: Extract<PushdownSpec, { show: 'bricks' }>; word: string; asked: boolean }) {
  const story = useMemo(() => brickStory(spec.machine, word), [spec, word])
  const lesson = useMemo(() => story && asLesson(spec.title, story.frames), [spec, story])
  if (!story || !lesson)
    return (
      <p className="am-result" role="status">
        <span>
          <b>{word || 'ε'} is rejected.</b> Its run never empties the stack, so there is no wall to name. Try <code>{spec.tries[0]}</code>.
        </span>
      </p>
    )
  return <Figure lesson={lesson} caption={spec.hint ?? ''} width="wide" autoplay={asked} draw={(s) => <Wall story={story} play={s} />} />
}

function Wall({ story, play }: { story: BrickStory; play: Play }) {
  const [ref, width] = useBox<HTMLDivElement>()
  const { frames, list, at } = story
  const { step } = useStep(play.step, frames, 380 / play.speed, play.paused, play.onSettled)
  const f = frames[Math.min(step, frames.length - 1)]
  const moves = at.length - 1
  const ux = Math.min(78, (width - 4) / moves)
  const uy = 36
  const levels = Math.max(...list.map((b) => b.level)) + 1
  const W = moves * ux + 4
  const H = levels * uy + 34
  const cells = f.tape.cells
  return (
    <div className="am-stage pd-stage" ref={ref}>
      {width > 0 && (
        <svg className="am-svg" viewBox={`0 0 ${W} ${H}`} style={{ width: W }} role="img" aria-label={play.label}>
          {list.map((b, i) => {
            const w = (b.to - b.from) * ux - 4
            const [x, y] = [b.from * ux + 4, (levels - 1 - b.level) * uy + 2]
            const known = i < f.upto
            const text = known ? (w >= 58 ? `[${b.p} ${b.x} ${b.q}]` : `${b.p}${b.x}${b.q}`) : b.x
            return (
              <g key={i} className="pd-brick" data-known={known || undefined} data-now={i === f.now || undefined}>
                <rect x={x} y={y} width={w} height={uy - 4} rx={5} />
                <text x={x + w / 2} y={y + (uy - 4) / 2} style={w < 30 && known ? { fontSize: 11 } : undefined}>
                  {text}
                </text>
              </g>
            )
          })}
          {at.slice(1).map((c, k) => (
            <text key={k} className="pd-letter" x={k * ux + ux / 2 + 2} y={H - 14}>
              {c.i > at[k].i ? cells[at[k].i] : 'ε'}
            </text>
          ))}
        </svg>
      )}
      <div className="pd-wallrules" style={{ minHeight: 30 * frames[frames.length - 1].rules.length }}>
        {f.rules.map((r, i) => (
          <span key={r} className="pd-rule" data-hot={i === f.rules.length - 1 || undefined}>
            {r}
          </span>
        ))}
      </div>
    </div>
  )
}

/* ── Which machines gain from guessing ────────────────────────────────── */

export function PowerView({ rows, step, onSettled, label }: { rows: PowerRow[]; step: number; onSettled: () => void; label: string }) {
  useStep(step, rows, 300, false, onSettled)
  return (
    <div className="am-stage pd-stage" role="img" aria-label={label}>
      <div className="pd-power">
        <div className="pd-power-head">
          <span />
          <span>No guessing</span>
          <span />
          <span>With guessing</span>
        </div>
        {rows.map((r, i) => (
          <div key={r.name} className="pd-power-row" data-shown={i <= step || undefined} data-now={i === step || undefined} data-gap={!r.same || undefined}>
            <span className="pd-power-name">{r.name}</span>
            <span className="pd-bar" />
            <b>{r.same ? '=' : '⊂'}</b>
            <span className="pd-bar pd-bar-n">{!r.same && <i>{r.gap}</i>}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

export function RingsView({ rings, pick, frames, step, onSettled, label }: { rings: Ring[]; pick?: string; frames: RingFrame[]; step: number; onSettled: () => void; label: string }) {
  useStep(step, frames, 300, false, onSettled)
  const f = frames[Math.min(step, frames.length - 1)]
  const home = step >= frames.length - 1
  const ring = (i: number): React.ReactNode => {
    if (i < 0) return null
    const r = rings[i]
    const here = pick !== undefined && f.at === i
    return (
      <div className="pd-ring" data-shown={i <= f.upto || undefined} data-now={i === f.now || undefined}>
        <div className="pd-ring-band">
          <span className="pd-ring-name">
            {r.name}
            {r.also && <i>{r.also}</i>}
          </span>
          {pick === undefined ? <span className="pd-lang">{r.witness}</span> : here && <span className="pd-lang" data-pick data-home={home || undefined}>{pick}</span>}
        </div>
        {ring(i - 1)}
      </div>
    )
  }
  return (
    <div className="am-stage pd-stage" role="img" aria-label={label}>
      <div className="pd-rings">{ring(rings.length - 1)}</div>
    </div>
  )
}
