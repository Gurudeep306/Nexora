/*
  Nexora Motion, compiler: the figure a lesson shows (docs/ui/compiler-figures.md).
  One shell for all chapters: the reader's own input above, the library's stage
  and controls below, or a task with its answer. Only the chapter's own views
  are loaded.
*/
import { lazy, Suspense, use, useEffect, useId, useMemo, useState, type ReactNode } from 'react'
import { Check, Circle } from '@/components/icon/lucide'
import { Figure, type FigureProps, type FigureStage } from '../Figure.tsx'
import type { Lesson } from '../model.ts'
import { isNet } from '../network/picture.ts'
import { SetInput, type InputHandle } from './setInput.ts'
import { isRecords } from './records/picture.ts'
import { Order } from './Order.tsx'
import { firstInput, type CompilerSpec, type Control, type Goal, type Input, type Task, type View, type Views } from './view.ts'
import '../automata/automata.css'
import './compiler.css'

const FILES = import.meta.glob<{ views: Views }>('./views/*.ts')
const loaded = new Map<string, Promise<{ views: Views }>>()
function load(file: string) {
  if (!loaded.has(file)) loaded.set(file, FILES[`./views/${file}.ts`]())
  return loaded.get(file)!
}

// Only the figures of chapters 9 and 10 draw activation records.
const RecordStage = lazy(() => import('./records/RecordStage.tsx').then((m) => ({ default: m.RecordStage })))
// Computer Networks draws panels (docs/ui/network-figures.md).
const NetStage = lazy(() => import('../network/NetStage.tsx').then((m) => ({ default: m.NetStage })))

/** The library's figure; a lesson that carries record pictures or network panels is drawn by its own stage. */
function Played(props: Omit<FigureProps, 'draw'>) {
  const { lesson } = props
  const own = (s: FigureStage): ReactNode => (isNet(lesson) ? <NetStage panels={lesson.panels} stage={s} from={lesson.at} /> : isRecords(lesson) ? <RecordStage pictures={lesson.pictures} stage={s} /> : null)
  const draw: FigureProps['draw'] = (s) => <Suspense fallback={<div className="am-stage" style={{ minHeight: 160 }} />}>{own(s)}</Suspense>
  return <Figure {...props} from={isNet(lesson) ? lesson.at : undefined} playOn={isNet(lesson) && lesson.on} draw={isNet(lesson) || isRecords(lesson) ? draw : undefined} />
}

export function CompilerFigure({ spec }: { spec: CompilerSpec }) {
  const [file, name] = spec.view.split('/')
  const view = use(load(file)).views[name]
  return <ViewFigure spec={spec} view={view} />
}

type Shell = Pick<CompilerSpec, 'title' | 'hint' | 'rest' | 'data'>

/** One view with its controls and player, or its task. `play`: start at once; `onEnd`: its last step has been read. */
export function ViewFigure({ spec, view, play, onEnd }: { spec: Shell; view: View; play?: boolean; onEnd?: () => void }) {
  return <div className="am cp nm">{view.task ? <Asked task={view.task(spec.data ?? {})} title={spec.title} hint={spec.hint} /> : <Shown spec={spec} view={view} play={play} onEnd={onEnd} />}</div>
}

function Shown({ spec, view, play = false, onEnd }: { spec: Shell; view: View; play?: boolean; onEnd?: () => void }) {
  const data = useMemo(() => spec.data ?? {}, [spec])
  const controls = useMemo(() => view.controls?.(data) ?? [], [view, data])
  const [input, setInput] = useState<Input>(() => firstInput(controls))
  // The reader asked for this run: it plays at once, even where figures do not start by themselves (../inView.ts).
  const [asked, setAsked] = useState(play)
  // Steps are being moved: the picture rests on its end, so that every move shows what it changed.
  const [moved, setMoved] = useState(false)
  const goals = useMemo(() => view.goals?.(data) ?? [], [view, data])
  const [met, setMet] = useState<number[]>([])
  // Judged when the reader rests: a step dragged past others must not tick what it only passed through.
  useEffect(() => {
    if (!goals.length) return
    const t = setTimeout(() => setMet((m) => { const now = goals.flatMap((g, i) => (!m.includes(i) && g.met(input) ? [i] : [])); return now.length ? [...m, ...now] : m }), 600)
    return () => clearTimeout(t)
  }, [goals, input])
  const lesson = useMemo(() => view.make!(data, input), [view, data, input])
  /** The reader's own value; the sentence that says what is wrong with it, or ''. */
  const set = (key: string, value: string): string => {
    const next = { ...input, [key]: value }
    try {
      view.make!(data, next)
    } catch (e) {
      return (e as Error).message
    }
    const byHand = controls.find((c) => c.key === key)?.kind === 'order'
    setAsked(!byHand)
    setMoved(byHand)
    setInput(next)
    return ''
  }
  // The same controls, moved from inside the drawing.
  const number = (key: string, next: (now: number, by: number) => number) => {
    const c = controls.find((x) => x.kind === 'number' && x.key === key)
    if (c?.kind !== 'number') return
    const by = c.step ?? 1
    const v = Math.max(c.min, Math.min(c.max, c.min + Math.round((next(Number(input[key]), by) - c.min) / by) * by))
    const text = String(Math.round(v * 1e6) / 1e6)
    if (text !== input[key]) set(key, text)
  }
  const handle: InputHandle = { to: (key, v) => number(key, () => v), by: (key, n) => number(key, (now, by) => now + n * by), put: (key, v) => { if (v !== input[key]) set(key, v) } }
  const small = controls.filter((c) => c.kind === 'choice' || c.kind === 'number')
  return (
    <>
      {goals.length > 0 && <Goals goals={goals} met={met} of={spec.title} />}
      {controls.map((c) => (c.kind === 'text' ? <Line key={c.key} c={c} value={input[c.key]} onSet={(v) => set(c.key, v)} /> : c.kind === 'lines' ? <Lines key={c.key} c={c} value={input[c.key]} onSet={(v) => set(c.key, v)} /> : null))}
      {small.length > 0 && (
        <div className="am-bar">
          {small.map((c) => (
            <Small key={c.key} c={c} value={input[c.key]} onSet={(v) => set(c.key, v)} />
          ))}
        </div>
      )}
      {controls.map((c) => (c.kind === 'order' ? <Order key={c.key} c={c} value={input[c.key]} onSet={(v) => set(c.key, v)} /> : null))}
      <SetInput value={handle}>
        <Played lesson={lesson} caption={spec.hint ?? ''} width="wide" start={moved || spec.rest === 'last' ? lesson.frames.length - 1 : 0} autoplay={asked} playInView={!moved} onEnd={onEnd} />
      </SetInput>
    </>
  )
}

function Goals({ goals, met, of }: { goals: Goal[]; met: number[]; of: string }) {
  return (
    <section className="cp-goals" aria-label={`Your task: ${of}`}>
      <p className="cp-goals-n">
        Your task <span>{met.length} of {goals.length}</span>
      </p>
      <div className="cp-goal-list" role="list" aria-live="polite">
        {goals.map((g, i) => (
          <div role="listitem" key={g.ask} data-met={met.includes(i) || undefined}>
            {met.includes(i) ? <Check size={16} aria-label="Done:" /> : <Circle size={16} aria-hidden />}
            <span>
              {g.ask}
              {met.includes(i) && <span className="cp-goal-why">{g.why}</span>}
            </span>
          </div>
        ))}
      </div>
    </section>
  )
}

type Of<K extends Control['kind']> = Extract<Control, { kind: K }>

function Line({ c, value, onSet }: { c: Of<'text'>; value: string; onSet: (v: string) => string }) {
  const [draft, setDraft] = useState('')
  const [error, setError] = useState('')
  const id = useId()
  return (
    <form
      className="am-run"
      onSubmit={(e) => {
        e.preventDefault()
        setError(onSet(draft.trim()))
      }}
    >
      {c.tries.map((t) => (
        <button key={t} type="button" className="am-try" aria-pressed={t === value} onClick={() => setError(onSet(t))}>
          {t || c.empty || 'ε (empty)'}
        </button>
      ))}
      <input className="am-input" value={draft} maxLength={c.max} onChange={(e) => setDraft(e.target.value)} placeholder={c.label} aria-label={c.label} aria-describedby={error ? id : undefined} autoComplete="off" autoCapitalize="off" spellCheck={false} />
      <button type="submit" className="am-btn">
        Run
      </button>
      {error && (
        <p className="am-error" id={id} role="alert">
          {error}
        </p>
      )}
    </form>
  )
}

function Lines({ c, value, onSet }: { c: Of<'lines'>; value: string; onSet: (v: string) => string }) {
  const [draft, setDraft] = useState<string | null>(null)
  const [error, setError] = useState('')
  const id = useId()
  const pick = (v: string) => {
    setDraft(null)
    setError(onSet(v))
  }
  return (
    <div className="am-run">
      {c.tries.map((t) => (
        <button key={t.name} type="button" className="am-try cp-name" aria-pressed={t.lines.join('\n') === value} onClick={() => pick(t.lines.join('\n'))}>
          {t.name}
        </button>
      ))}
      <button type="button" className="am-btn" aria-expanded={draft !== null} onClick={() => setDraft(draft === null ? value : null)}>
        {draft === null ? 'Write your own' : 'Close'}
      </button>
      {draft !== null && (
        <form
          className="cp-own"
          onSubmit={(e) => {
            e.preventDefault()
            setError(onSet(draft))
          }}
        >
          <textarea className="am-input cp-lines" rows={Math.min(10, Math.max(3, draft.split('\n').length))} value={draft} maxLength={c.max} onChange={(e) => setDraft(e.target.value)} aria-label={c.label} aria-describedby={error ? id : undefined} autoCapitalize="off" spellCheck={false} />
          <button type="submit" className="am-btn am-btn-main">
            Show it
          </button>
        </form>
      )}
      {error && (
        <p className="am-error" id={id} role="alert">
          {error}
        </p>
      )}
    </div>
  )
}

function Small({ c, value, onSet }: { c: Of<'choice'> | Of<'number'>; value: string; onSet: (v: string) => string }) {
  if (c.kind === 'choice')
    return (
      <span className="am-seg cp-seg" role="group" aria-label={c.label}>
        {c.options.map(([v, name]) => (
          <button key={v} type="button" aria-pressed={v === value} onClick={() => onSet(v)}>
            {name}
          </button>
        ))}
      </span>
    )
  const n = Number(value)
  const by = c.step ?? 1
  const to = (v: number) => onSet(String(Math.round(Math.max(c.min, Math.min(c.max, v)) * 1e6) / 1e6))
  return (
    <span className="am-field" role="group" aria-label={c.label}>
      <span>{c.label}</span>
      <span className="am-step">
        <button type="button" aria-label={`${c.label}: less`} disabled={n <= c.min} onClick={() => to(n - by)}>
          −
        </button>
        <output aria-live="polite">{n >= 10000 ? n.toLocaleString('en-IN') : n}</output>
        <button type="button" aria-label={`${c.label}: more`} disabled={n >= c.max} onClick={() => to(n + by)}>
          +
        </button>
      </span>
    </span>
  )
}

function Asked({ task, title, hint }: { task: Task; title: string; hint?: string }) {
  const [given, setGiven] = useState<Input>({})
  const [said, setSaid] = useState<{ ok: boolean; say: string; show?: Lesson } | null>(null)
  const [clue, setClue] = useState(false)
  const set = (key: string, v: string) => {
    setSaid(null)
    setGiven((g) => ({ ...g, [key]: v }))
  }
  const ready = task.gaps.every((g) => given[g.key]?.trim())
  return (
    <section className="cp-task" aria-label={title}>
      <p className="cp-ask">{task.ask}</p>
      {task.lines && (
        <pre className="cp-given" tabIndex={0} aria-label="What the question is about">
          {task.lines.join('\n')}
        </pre>
      )}
      {task.gaps.map((g) => (
        <div key={g.key} className="cp-gap" role="group" aria-label={g.label}>
          <span className="cp-gap-name">{g.label}</span>
          {g.options ? (
            g.options.map((o) => (
              <button key={o} type="button" className="am-try" aria-pressed={given[g.key] === o} onClick={() => set(g.key, o)}>
                {o}
              </button>
            ))
          ) : (
            <input className="am-input" value={given[g.key] ?? ''} maxLength={g.max ?? 40} onChange={(e) => set(g.key, e.target.value)} aria-label={g.label} autoComplete="off" autoCapitalize="off" spellCheck={false} />
          )}
        </div>
      ))}
      <div className="am-vary">
        <button type="button" className="am-btn am-btn-main" disabled={!ready} onClick={() => setSaid(task.check(given))}>
          Check
        </button>
        {task.clue && (
          <button type="button" className="am-btn" aria-expanded={clue} onClick={() => setClue(!clue)}>
            Clue
          </button>
        )}
      </div>
      {clue && <p className="cp-say">{task.clue}</p>}
      <p className="cp-say" role="status" data-ok={said?.ok}>
        {said?.say}
      </p>
      {said?.show && <Played lesson={said.show} caption="" width="wide" />}
      {hint && <p className="cp-say">{hint}</p>}
    </section>
  )
}
