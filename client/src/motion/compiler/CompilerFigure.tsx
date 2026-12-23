/*
  Nexora Motion, compiler: the figure a lesson shows (docs/ui/compiler-figures.md).
  One shell for all chapters: the reader's own input above, the library's stage
  and controls below, or a task with its answer. Only the chapter's own views
  are loaded.
*/
import { lazy, Suspense, use, useId, useMemo, useState } from 'react'
import { Figure, type FigureProps } from '../Figure.tsx'
import type { Lesson } from '../model.ts'
import { isRecords } from './records/picture.ts'
import { firstInput, type CompilerSpec, type Control, type Input, type Task, type View, type Views } from './view.ts'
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

/** The library's figure; a lesson that carries record pictures is drawn by its own stage. */
function Played(props: Omit<FigureProps, 'draw'>) {
  const { lesson } = props
  const draw: FigureProps['draw'] = (s) =>
    isRecords(lesson) && (
      <Suspense fallback={<div className="am-stage" style={{ minHeight: 160 }} />}>
        <RecordStage pictures={lesson.pictures} stage={s} />
      </Suspense>
    )
  return <Figure {...props} draw={isRecords(lesson) ? draw : undefined} />
}

export function CompilerFigure({ spec }: { spec: CompilerSpec }) {
  const [file, name] = spec.view.split('/')
  const view = use(load(file)).views[name]
  return <div className="am cp nm">{view.task ? <Asked task={view.task(spec.data ?? {})} title={spec.title} hint={spec.hint} /> : <Shown spec={spec} view={view} />}</div>
}

function Shown({ spec, view }: { spec: CompilerSpec; view: View }) {
  const data = useMemo(() => spec.data ?? {}, [spec])
  const controls = useMemo(() => view.controls?.(data) ?? [], [view, data])
  const [input, setInput] = useState<Input>(() => firstInput(controls))
  // The reader asked for this run: it plays at once, even where figures do not start by themselves (../inView.ts).
  const [asked, setAsked] = useState(false)
  const lesson = useMemo(() => view.make!(data, input), [view, data, input])
  /** The reader's own value; the sentence that says what is wrong with it, or ''. */
  const set = (key: string, value: string): string => {
    const next = { ...input, [key]: value }
    try {
      view.make!(data, next)
    } catch (e) {
      return (e as Error).message
    }
    setAsked(true)
    setInput(next)
    return ''
  }
  const small = controls.filter((c) => c.kind === 'choice' || c.kind === 'number')
  return (
    <>
      {controls.map((c) => (c.kind === 'text' ? <Line key={c.key} c={c} value={input[c.key]} onSet={(v) => set(c.key, v)} /> : c.kind === 'lines' ? <Lines key={c.key} c={c} value={input[c.key]} onSet={(v) => set(c.key, v)} /> : null))}
      {small.length > 0 && (
        <div className="am-bar">
          {small.map((c) => (
            <Small key={c.key} c={c} value={input[c.key]} onSet={(v) => set(c.key, v)} />
          ))}
        </div>
      )}
      <Played lesson={lesson} caption={spec.hint ?? ''} width="wide" start={spec.rest === 'last' ? lesson.frames.length - 1 : 0} autoplay={asked} />
    </>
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
  return (
    <span className="am-field" role="group" aria-label={c.label}>
      <span>{c.label}</span>
      <span className="am-step">
        <button type="button" aria-label={`${c.label}: less`} disabled={n <= c.min} onClick={() => onSet(String(n - 1))}>
          −
        </button>
        <output aria-live="polite">{n}</output>
        <button type="button" aria-label={`${c.label}: more`} disabled={n >= c.max} onClick={() => onSet(String(n + 1))}>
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
      {task.code && (
        <div className="fig-code">
          <pre aria-label="The program" tabIndex={0}>
            {task.code.map((l, i) => (
              <span key={i} className="fig-code-line">
                {l}
              </span>
            ))}
          </pre>
        </div>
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
