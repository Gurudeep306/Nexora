/*
  Nexora Motion, decide: the figure a lesson shows. One story in the library's
  Figure shell, with a control to change the case; or something to make, with
  an exact check (Make.tsx).
*/
import { useMemo, useState, type ReactNode } from 'react'
import { Figure } from '../Figure.tsx'
import { asLesson } from './board.ts'
import { BoardStage } from './BoardStage.tsx'
import { Maker } from './Make.tsx'
import { FACTS } from './rules.ts'
import { BLANK_WORDS, FEATURES, LIMIT_MAX, LIMITED, PAIR_MAX, PROPERTIES } from './scenes.ts'
import { BUILDS, framesOf, type DecideSpec, type Scene } from './spec.ts'
import '../automata/automata.css'
import './decide.css'

export function DecideFigure({ spec }: { spec: DecideSpec }) {
  return 'make' in spec ? <Maker spec={spec} /> : <Shown title={spec.title} hint={spec.hint} first={spec as Scene} />
}

function Shown({ title, hint, first }: { title: string; hint?: string; first: Scene }) {
  const [scene, setScene] = useState(first)
  const [pick, setPick] = useState(0)
  // The student asked for this case: it plays at once, even where figures do not start by themselves (../inView.ts).
  const [asked, setAsked] = useState(false)
  const frames = useMemo(() => framesOf(scene, pick), [scene, pick])
  const lesson = useMemo(() => asLesson(title, frames), [title, frames])
  const builds = BUILDS.includes(scene.scene)
  const change = (patch: Partial<Scene>) => {
    setAsked(true)
    setScene((s) => ({ ...s, ...patch }) as Scene)
  }
  return (
    <div className="am nm">
      <Controls
        scene={scene}
        pick={pick}
        onChange={change}
        onPick={(i) => {
          setAsked(true)
          setPick(i)
        }}
      />
      <Figure
        lesson={lesson}
        caption={hint ?? ''}
        width="wide"
        start={builds ? frames.length - 1 : 0}
        autoplay={asked && !builds}
        draw={(s) => <BoardStage frames={frames} index={s.step} speed={s.speed} still={s.paused} label={s.label} onSettled={s.onSettled} />}
      />
    </div>
  )
}

function Row({ children }: { children: ReactNode }) {
  return <div className="am-bar">{children}</div>
}

function Seg<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: [T, string][]; onChange: (v: T) => void }) {
  // One case is no choice.
  if (options.length < 2) return null
  return (
    <span className="am-field dc-choice">
      <span className="dc-label">{label}</span>
      <span className="am-seg" role="group" aria-label={label}>
        {options.map(([v, t]) => (
          <button key={v} type="button" aria-pressed={v === value} onClick={() => v !== value && onChange(v)}>
            {t}
          </button>
        ))}
      </span>
    </span>
  )
}

/** Longer choices: a wrapping row of quiet buttons. */
function Picks({ label, options, on, onChange }: { label: string; options: [string, string][]; on: string[]; onChange: (v: string) => void }) {
  return (
    <div className="dc-picks" role="group" aria-label={label}>
      {options.map(([v, t]) => (
        <button key={v} type="button" className="am-try" aria-pressed={on.includes(v)} onClick={() => onChange(v)}>
          {t}
        </button>
      ))}
    </div>
  )
}

function Steps({ label, value, min, max, onChange }: { label: string; value: number; min: number; max: number; onChange: (v: number) => void }) {
  return (
    <span className="am-field" role="group" aria-label={label}>
      <span className="dc-label">{label}</span>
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

const HALTS: ['halts' | 'loops', string][] = [['halts', 'halts'], ['loops', 'loops']]
const fact = (f: string) => f.replace(' ', ' is ')

function Controls({ scene: s, pick, onChange, onPick }: { scene: Scene; pick: number; onChange: (p: Partial<Scene>) => void; onPick: (i: number) => void }) {
  switch (s.scene) {
    case 'diagonal':
    case 'table':
    case 'choices':
    case 'run':
    case 'sheet':
    case 'chain':
    case 'grow':
    case 'flip':
      return null
    case 'code':
      return <Powers exps={s.exps} onChange={(exps) => onChange({ exps })} />
    case 'halt':
      return <Row><Seg label={s.mode === 'print' ? 'H says' : 'H says that D'} value={s.says} options={s.mode === 'print' ? [['halts', 'prints'], ['loops', 'never']] : HALTS} onChange={(says) => onChange({ says })} /></Row>
    case 'turns':
      return (
        <Row>
          <Seg label="In truth, M" value={s.truth} options={s.event ? [['halts', s.event[0]], ['loops', s.event[1]]] : HALTS} onChange={(truth) => onChange({ truth })} />
          <Steps label="Yes comes at step" value={s.need} min={1} max={6} onChange={(need) => onChange({ need })} />
        </Row>
      )
    case 'features':
      return <Picks label="Parts of the language" options={FEATURES.map((f) => [f.id, f.name])} on={s.on} onChange={(f) => (s.on.length > 1 || s.on[0] !== f) && onChange({ on: s.on.includes(f) ? s.on.filter((x) => x !== f) : [...s.on, f] })} />
    case 'reduce':
      return <Picks label="What you know" options={FACTS.map((f) => [f, fact(f)])} on={[s.fact]} onChange={(f) => onChange({ fact: f as typeof s.fact })} />
    case 'assemble':
      return <Row><Seg label="On w, M" value={s.m} options={HALTS} onChange={(m) => onChange({ m })} /></Row>
    case 'enter':
      return <Row><Seg label="This M" value={s.run} options={[['stops', 'stops'], ['loops', 'loops']]} onChange={(run) => onChange({ run })} /></Row>
    case 'pairs':
      return (
        <Row>
          <Steps label="a" value={s.a} min={0} max={PAIR_MAX - s.b} onChange={(a) => onChange({ a })} />
          <Steps label="b" value={s.b} min={0} max={PAIR_MAX - s.a} onChange={(b) => onChange({ b })} />
        </Row>
      )
    case 'blank':
      return <Row><Seg label="w" value={s.w} options={BLANK_WORDS.map((w) => [w, w])} onChange={(w) => onChange({ w })} /></Row>
    case 'sort':
      return <Picks label="Property" options={PROPERTIES.map((p) => [p.id, p.label])} on={[s.property]} onChange={(property) => onChange({ property })} />
    case 'limit':
      return (
        <Row>
          <Seg label="M" value={s.m} options={(Object.keys(LIMITED) as (typeof s.m)[]).map((m) => [m, LIMITED[m].label])} onChange={(m) => onChange({ m })} />
          <Steps label="k" value={s.k} min={1} max={LIMIT_MAX} onChange={(k) => onChange({ k })} />
        </Row>
      )
    case 'dominoes':
      return <Row><Seg label="Tiles" value={String(pick)} options={s.sets.map((t, i) => [String(i), t.name])} onChange={(i) => onPick(Number(i))} /></Row>
    case 'twin':
      return <Row><Seg label="Order" value={String(pick)} options={s.orders.map((o, i) => [String(i), o.name])} onChange={(i) => onPick(Number(i))} /></Row>
  }
}

/** The three powers of a number 2^a 3^b 5^c. */
function Powers({ exps, onChange }: { exps: number[]; onChange: (e: number[]) => void }) {
  const [draft, setDraft] = useState(exps.map(String))
  return (
    <form
      className="am-run"
      onSubmit={(e) => {
        e.preventDefault()
        onChange(draft.map((d) => Number(d || 0)))
      }}
    >
      {[2, 3, 5].map((p, i) => (
        <label key={p} className="am-field">
          <span className="dc-label">Power of {p}</span>
          <input className="am-input" style={{ width: '4.2em', flex: 'none' }} inputMode="numeric" value={draft[i]} maxLength={3} autoComplete="off" onChange={(e) => setDraft(draft.map((d, j) => (j === i ? e.target.value.replace(/\D/g, '') : d)))} />
        </label>
      ))}
      <button type="submit" className="am-btn">
        Decode
      </button>
    </form>
  )
}
