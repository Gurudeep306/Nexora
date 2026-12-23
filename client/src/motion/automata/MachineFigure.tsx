/*
  Nexora Motion, automata: the figure a lesson shows. Tabs over one machine:
  Build (watch it being designed, a reason for every arrow), Run (any string,
  the reader's own included) and Count (strings of each length). A family can
  be varied: change the pattern or the number and everything is rebuilt.
  The controls, scrubber, keys and speed are the library's Figure shell.
*/
import { lazy, Suspense, useId, useMemo, useState } from 'react'
import { Figure } from '../Figure.tsx'
import { Challenge } from './Challenge.tsx'
import { Compare } from './Compare.tsx'
import { RunRow } from './RunRow.tsx'
import { asLesson, buildFrames, countFrames, runFrames } from './frames.ts'
import { describe, LIMITS, type Family, type When } from './families.ts'
import { accepts, type Machine } from './machine.ts'
import { MachineStage } from './MachineStage.tsx'
import { familyProblems, machineOf, type MachineSpec, type MachineTab } from './spec.ts'
import type { ConstructSpec } from '../nfa/spec.ts'
import './automata.css'

// Constructions (docs/ui/constructions.md): files with a `kind`, drawn by motion/nfa.
const Construct = lazy(() => import('../nfa/Construct.tsx').then((m) => ({ default: m.Construct })))

const TAB: Record<MachineTab, string> = { build: 'Build it', run: 'Run a string', count: 'Count strings' }

/** Strings worth trying on a machine nobody wrote examples for: short and long, accepted and not. */
function samples(m: Machine): string[] {
  const words = ['']
  for (let i = 0; words.length < 200 && i < words.length; i++) if (words[i].length < 7) for (const c of m.alphabet) words.push(words[i] + c)
  const pick = (ok: boolean, min: number) => words.find((w) => w.length >= min && accepts(m, w) === ok)
  return [...new Set([pick(true, 1), pick(false, 2), pick(true, 5), pick(false, 5)].filter((w): w is string => w !== undefined))]
}

export function MachineFigure({ spec }: { spec: MachineSpec | ConstructSpec }) {
  if ('kind' in spec)
    return (
      <Suspense fallback={<div className="nb-machine-wait" aria-busy="true" />}>
        <Construct spec={spec} />
      </Suspense>
    )
  if (spec.compare) return <Compare spec={spec} sides={spec.compare} />
  if (spec.challenge) return <Challenge spec={spec} />
  return <Shown spec={spec} />
}

function Shown({ spec }: { spec: MachineSpec }) {
  const [tab, setTab] = useState<MachineTab>(spec.tabs[0])
  const [family, setFamily] = useState(spec.family)
  const { machine, steps } = useMemo(() => machineOf(spec, family), [spec, family])
  const own = family === spec.family
  const tries = useMemo(() => (own && spec.tries ? spec.tries : samples(machine)), [own, spec, machine])
  const [input, setInput] = useState<string | null>(null)
  const word = input !== null && [...input].every((c) => machine.alphabet.includes(c)) ? input : (tries[0] ?? '')
  // The reader asked for this run: it plays at once, even where figures do not start by themselves (../inView.ts).
  const [asked, setAsked] = useState(false)
  const id = useId()

  const frames = useMemo(() => (tab === 'build' ? buildFrames(machine, steps) : tab === 'count' ? countFrames(machine, spec.length ?? 5) : runFrames(machine, word)), [tab, machine, steps, word, spec.length])
  const lesson = useMemo(() => asLesson(spec.title, frames), [spec.title, frames])

  const onTabKey = (e: React.KeyboardEvent) => {
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
    if (!d) return
    e.preventDefault()
    e.stopPropagation()
    const next = spec.tabs[(spec.tabs.indexOf(tab) + d + spec.tabs.length) % spec.tabs.length]
    setTab(next)
    document.getElementById(`${id}-${next}`)?.focus()
  }

  return (
    <div className="am nm">
      {(spec.tabs.length > 1 || (spec.vary && family)) && (
        <div className="am-bar">
          {spec.tabs.length > 1 && (
            <div className="am-seg" role="tablist" aria-label={spec.title} onKeyDown={onTabKey}>
              {spec.tabs.map((t) => (
                <button key={t} id={`${id}-${t}`} type="button" role="tab" aria-selected={t === tab} aria-controls={`${id}-panel`} tabIndex={t === tab ? 0 : -1} onClick={() => setTab(t)}>
                  {TAB[t]}
                </button>
              ))}
            </div>
          )}
          {spec.vary && family && (
            <Vary
              family={family}
              onChange={(f) => {
                setFamily(f)
                setInput(null)
              }}
            />
          )}
        </div>
      )}
      {family && spec.vary && (
        <p className="am-language" aria-live="polite">
          All <b>{describe(family)}</b>
        </p>
      )}
      <div id={`${id}-panel`} role={spec.tabs.length > 1 ? 'tabpanel' : undefined} aria-labelledby={spec.tabs.length > 1 ? `${id}-${tab}` : undefined}>
        {tab === 'run' && (
          <RunRow
            machine={machine}
            tries={tries}
            word={word}
            onRun={(w) => {
              setAsked(true)
              setInput(w)
            }}
          />
        )}
        <Figure
          lesson={lesson}
          caption={spec.hint ?? ''}
          width="wide"
          // A build draws the machine from nothing and ends on it whole; at rest (reduced motion, print) it is whole.
          start={tab === 'build' ? frames.length - 1 : 0}
          autoplay={asked && tab === 'run'}
          dwell={tab === 'run' ? 850 : undefined}
          draw={(s) => <MachineStage machine={machine} frames={frames} index={s.step} speed={s.speed} still={s.paused} label={s.label} onSettled={s.onSettled} />}
        />
      </div>
    </div>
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

function Choice<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: [T, string][]; onChange: (v: T) => void }) {
  return (
    <span className="am-seg" role="group" aria-label={label}>
      {options.map(([v, text]) => (
        <button key={v} type="button" aria-pressed={v === value} onClick={() => onChange(v)}>
          {text}
        </button>
      ))}
    </span>
  )
}

const WHEN: [When, string][] = [['both', 'And'], ['either', 'Or'], ['not', 'But not']]

/** The knobs of a family. Every value it can reach is drawable, so there is nothing to validate but the pattern. */
function Vary({ family: f, onChange }: { family: Family; onChange: (f: Family) => void }) {
  const [draft, setDraft] = useState('w' in f ? f.w : '')
  if ('w' in f) {
    return (
      <div className="am-vary">
        <label className="am-field">
          Pattern
          <input
            className="am-input am-input-w"
            value={draft}
            maxLength={LIMITS.pattern}
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            onChange={(e) => {
              const w = [...e.target.value].filter((c) => f.alphabet.includes(c)).join('')
              setDraft(w)
              if (w && !familyProblems({ ...f, w }).length) onChange({ ...f, w })
            }}
          />
        </label>
      </div>
    )
  }
  const set = (patch: object) => onChange({ ...f, ...patch } as Family)
  return (
    <div className="am-vary">
      {f.kind === 'count' && (
        <>
          {f.op !== 'mod' && <Choice label="How many" value={f.op} options={[['exactly', 'Exactly'], ['at-least', 'At least'], ['at-most', 'At most']]} onChange={(op) => set({ op })} />}
          <Stepper label={f.op === 'mod' ? 'Divide by' : 'n'} value={f.n} min={f.op === 'mod' ? 2 : 1} max={LIMITS.count} onChange={(n) => set({ n, r: Math.min(f.r ?? 0, n - 1) })} />
          {f.op === 'mod' && <Stepper label="Remainder" value={f.r ?? 0} min={0} max={f.n - 1} onChange={(r) => set({ r })} />}
        </>
      )}
      {f.kind === 'grid' && (
        <>
          <Stepper label={`${f.alphabet[0]}'s mod`} value={f.m} min={2} max={Math.min(LIMITS.grid, Math.floor(LIMITS.cells / f.n))} onChange={(m) => set({ m })} />
          <Stepper label={`${f.alphabet[1]}'s mod`} value={f.n} min={2} max={Math.min(LIMITS.grid, Math.floor(LIMITS.cells / f.m))} onChange={(n) => set({ n })} />
          <Choice label="Condition" value={f.when} options={WHEN} onChange={(when) => set({ when })} />
        </>
      )}
      {f.kind === 'one-count' && <Choice label="Condition" value={f.when} options={WHEN} onChange={(when) => set({ when })} />}
      {f.kind === 'product' && (
        <>
          <Choice label="Modulus" value={String(f.n)} options={[['5', 'mod 5'], ['7', 'mod 7']]} onChange={(n) => set({ n: Number(n), goal: Math.min(f.goal, Number(n) - 1) })} />
          <Stepper label="Goal" value={f.goal} min={1} max={f.n - 1} onChange={(goal) => set({ goal })} />
        </>
      )}
      {f.kind === 'divisible' && (
        <>
          <Stepper label="Divide by" value={f.n} min={2} max={LIMITS.divisor} onChange={(n) => set({ n, r: Math.min(f.r ?? 0, n - 1) })} />
          <Stepper label="Remainder" value={f.r ?? 0} min={0} max={f.n - 1} onChange={(r) => set({ r })} />
        </>
      )}
      {f.kind === 'from-end' && <Stepper label="Place from the end" value={f.k} min={1} max={LIMITS.window} onChange={(k) => set({ k })} />}
      {f.kind === 'from-start' && (
        <>
          <Stepper label="Place" value={f.k} min={1} max={Math.min(LIMITS.position, LIMITS.line - (f.after ?? 0))} onChange={(k) => set({ k })} />
          <Stepper label="At least after it" value={f.after ?? 0} min={0} max={Math.min(LIMITS.after, LIMITS.line - f.k)} onChange={(after) => set({ after })} />
        </>
      )}
      {f.kind === 'unary' && f.blocks.map((b, i) => <Stepper key={i} label={i ? 'and' : 'Blocks of'} value={b} min={2} max={LIMITS.block} onChange={(v) => set({ blocks: f.blocks.map((x, j) => (j === i ? v : x)) })} />)}
      {f.kind === 'first-last' && <Choice label="First and last" value={f.same ? 'same' : 'different'} options={[['same', 'Same'], ['different', 'Different']]} onChange={(v) => set({ same: v === 'same' })} />}
    </div>
  )
}
