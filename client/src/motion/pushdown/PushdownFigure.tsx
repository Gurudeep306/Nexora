/*
  Nexora Motion, pushdown: the figure a lesson shows, chosen by `show` in its
  file. The controls, scrubber, keys and speed are the library's Figure shell.
*/
import { useId, useMemo, useState, type ReactNode } from 'react'
import { Figure } from '../Figure.tsx'
import type { Lesson } from '../model.ts'
import { COUNT_RULES, describeRange, type CountRule, type Range } from './families.ts'
import { asLesson, branchFrames, buildFrames, ringFrames, runFrames, type PdaFrame } from './frames.ts'
import { terminalsOf, parseGrammar } from './pda.ts'
import { BranchStage, PdaStage } from './stage.tsx'
import { BrickView, CountView, GrammarView, LimitView, PowerView, RingsView, SignalView } from './views.tsx'
import { Fill } from './Fill.tsx'
import { COUNT_MAX, LONGEST, machineOfPick, PLACES, RANGE_MAX, type PdaTab, type PushdownSpec } from './spec.ts'
import '../automata/automata.css'
import './pushdown.css'

type Of<S extends PushdownSpec['show']> = Extract<PushdownSpec, { show: S }>

export function PushdownFigure({ spec }: { spec: PushdownSpec }) {
  switch (spec.show) {
    case 'machine':
      return <Machine spec={spec} />
    case 'signal':
      return <Signal spec={spec} />
    case 'count':
      return <Count spec={spec} />
    case 'limit':
      return <Limit spec={spec} />
    case 'grammar':
      return <Grammar spec={spec} />
    case 'bricks':
      return <Bricks spec={spec} />
    case 'power':
      return <Power spec={spec} />
    case 'rings':
      return <Rings spec={spec} />
    case 'fill':
      return <Fill spec={spec} />
  }
}

type Draw = NonNullable<Parameters<typeof Figure>[0]['draw']>

/** The library's Figure with this folder's settings. `last` rests on the finished picture. */
function Shell({ hint, lesson, last, asked, dwell, draw }: { title: string; hint?: string; lesson: Lesson; last?: boolean; asked?: boolean; dwell?: number; draw: Draw }) {
  return <Figure lesson={lesson} caption={hint ?? ''} width="wide" start={last ? lesson.frames.length - 1 : 0} autoplay={asked} dwell={dwell} draw={draw} />
}

/** Strings to try, and a field for the reader's own. */
function StringRow({ alphabet, tries, word, longest, onRun, name = 'Your own string' }: { alphabet: string[]; tries: string[]; word: string; longest: number; onRun: (w: string) => void; name?: string }) {
  const [draft, setDraft] = useState('')
  const [error, setError] = useState('')
  const id = useId()
  return (
    <form
      className="am-run"
      onSubmit={(e) => {
        e.preventDefault()
        const w = draft.replace(/\s/g, '')
        if ([...w].some((c) => !alphabet.includes(c))) return setError(`Use only ${alphabet.length > 1 ? `${alphabet.slice(0, -1).join(', ')} and ` : ''}${alphabet[alphabet.length - 1]} here.`)
        setError('')
        onRun(w)
      }}
    >
      {tries.map((w) => (
        <button
          key={w}
          type="button"
          className="am-try"
          aria-pressed={w === word}
          onClick={() => {
            setError('')
            onRun(w)
          }}
        >
          {w || 'ε (empty)'}
        </button>
      ))}
      <input className="am-input" value={draft} maxLength={longest} onChange={(e) => setDraft(e.target.value)} placeholder={name} aria-label={`${name}, at most ${longest} letters of ${alphabet.join(', ')}`} aria-describedby={error ? id : undefined} autoComplete="off" autoCapitalize="off" spellCheck={false} />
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

function Choice<T extends string | number>({ label, value, options, onChange }: { label: string; value: T; options: [T, string][]; onChange: (v: T) => void }) {
  return (
    <span className="am-seg pd-seg" role="group" aria-label={label}>
      {options.map(([v, text]) => (
        <button key={v} type="button" aria-pressed={v === value} onClick={() => onChange(v)}>
          {text}
        </button>
      ))}
    </span>
  )
}

function Tabs({ id, tabs, tab, title, onChange }: { id: string; tabs: PdaTab[]; tab: PdaTab; title: string; onChange: (t: PdaTab) => void }) {
  const onKey = (e: React.KeyboardEvent) => {
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
    if (!d) return
    e.preventDefault()
    e.stopPropagation()
    const next = tabs[(tabs.indexOf(tab) + d + tabs.length) % tabs.length]
    onChange(next)
    document.getElementById(`${id}-${next}`)?.focus()
  }
  return (
    <div className="am-seg" role="tablist" aria-label={title} onKeyDown={onKey}>
      {tabs.map((t) => (
        <button key={t} id={`${id}-${t}`} type="button" role="tab" aria-selected={t === tab} aria-controls={`${id}-panel`} tabIndex={t === tab ? 0 : -1} onClick={() => onChange(t)}>
          {t === 'build' ? 'Build it' : 'Run a string'}
        </button>
      ))}
    </div>
  )
}

const rangeTries = (f: Range) => {
  const w = (n: number, m: number) => '0'.repeat(n) + '1'.repeat(m)
  return [...new Set([w(2, Math.min(6, Math.ceil((f.least + f.most)))), w(2, 2 * f.most), w(1, f.most + 1), ...(f.least ? [w(2, 2 * f.least - 1)] : [])])].filter((s) => s.length <= 8)
}

function Machine({ spec }: { spec: Of<'machine'> }) {
  const [tab, setTab] = useState(spec.tabs[0])
  const [at, setAt] = useState(0)
  const [range, setRange] = useState(spec.picks[0].range)
  const pick = useMemo(() => (range ? { ...spec.picks[0], range } : spec.picks[at]), [spec, at, range])
  const { machine, steps } = useMemo(() => machineOfPick(pick), [pick])
  const tries = useMemo(() => (range && range !== spec.picks[0].range ? rangeTries(range) : pick.tries), [range, spec, pick])
  const [input, setInput] = useState<string | null>(null)
  const [asked, setAsked] = useState(false)
  const word = input ?? tries[0] ?? ''
  const id = useId()
  const run = tab === 'run'
  const frames = useMemo((): PdaFrame[] => (!run ? buildFrames(steps) : spec.view === 'branches' ? branchFrames(machine, word, spec.guess) : runFrames(machine, word)), [run, steps, machine, word, spec])
  const lesson = useMemo(() => asLesson(spec.title, frames), [spec.title, frames])
  const several = spec.tabs.length > 1
  const says = range ? describeRange(range) : pick.says
  const reset = () => {
    setInput(null)
    setAsked(false)
  }
  return (
    <div className="am nm pd">
      {(several || spec.vary || spec.picks.length > 1) && (
        <div className="am-bar">
          {several && <Tabs id={id} tabs={spec.tabs} tab={tab} title={spec.title} onChange={setTab} />}
          {spec.picks.length > 1 && (
            <Choice
              label="Machine"
              value={at}
              options={spec.picks.map((p, i) => [i, p.name!] as [number, string])}
              onChange={(i) => {
                setAt(i)
                reset()
              }}
            />
          )}
          {spec.vary && range && (
            <div className="am-vary">
              {(['least', 'most'] as const).map((k) => (
                <Stepper
                  key={k}
                  label={k === 'least' ? 'Fewest 1s per 0' : 'Most 1s per 0'}
                  value={range[k]}
                  min={k === 'least' ? 0 : Math.max(1, range.least)}
                  max={k === 'least' ? range.most : RANGE_MAX}
                  onChange={(v) => {
                    setRange({ ...range, [k]: v })
                    reset()
                  }}
                />
              ))}
            </div>
          )}
        </div>
      )}
      {says && (
        <p className="am-language" aria-live="polite">
          Accepts <b>{says}</b>
        </p>
      )}
      <div id={`${id}-panel`} role={several ? 'tabpanel' : undefined} aria-labelledby={several ? `${id}-${tab}` : undefined}>
        {run && (
          <StringRow
            alphabet={machine.alphabet}
            tries={tries}
            word={word}
            longest={spec.longest ?? LONGEST}
            onRun={(w) => {
              setAsked(true)
              setInput(w)
            }}
          />
        )}
        <Shell
          title={spec.title}
          hint={spec.hint}
          lesson={lesson}
          last={!run}
          asked={asked && run}
          draw={(s) => {
            const p = { machine, frames, index: s.step, speed: s.speed, still: s.paused, label: s.label, onSettled: s.onSettled }
            return run && spec.view === 'branches' ? <BranchStage {...p} /> : <PdaStage {...p} view={run && spec.view === 'height' ? 'height' : 'stack'} />
          }}
        />
      </div>
    </div>
  )
}

/** A figure with strings to try. */
function WithStrings({ tries, alphabet, longest, name, children }: { tries: string[]; alphabet: string[]; longest: number; name?: string; children: (word: string, asked: boolean) => ReactNode }) {
  const [input, setInput] = useState<string | null>(null)
  const word = input ?? tries[0]
  return (
    <div>
      <StringRow alphabet={alphabet} tries={tries} word={word} longest={longest} name={name} onRun={setInput} />
      {children(word, input !== null)}
    </div>
  )
}

function Signal({ spec }: { spec: Of<'signal'> }) {
  return (
    <div className="am nm pd">
      <WithStrings tries={spec.tries} alphabet={spec.right.machine.alphabet} longest={5} name="Your own w">
        {(w, asked) => <SignalView key="v" spec={spec} word={w} asked={asked} />}
      </WithStrings>
    </div>
  )
}

function Bricks({ spec }: { spec: Of<'bricks'> }) {
  return (
    <div className="am nm pd">
      <WithStrings tries={spec.tries} alphabet={spec.machine.alphabet} longest={6}>
        {(w, asked) => <BrickView spec={spec} word={w} asked={asked} />}
      </WithStrings>
    </div>
  )
}

function Count({ spec }: { spec: Of<'count'> }) {
  const [rule, setRule] = useState<CountRule>(spec.rule)
  const [length, setLength] = useState(spec.length)
  return (
    <div className="am nm pd">
      <div className="am-bar">
        <Choice label="Rule" value={rule} options={(Object.keys(COUNT_RULES) as CountRule[]).map((r) => [r, COUNT_RULES[r].name])} onChange={setRule} />
        <Stepper label="Length" value={length} min={2} max={COUNT_MAX} onChange={setLength} />
      </div>
      <p className="am-language" aria-live="polite">
        Strings aⁿbᵐ of length {length} with <b>{COUNT_RULES[rule].says}</b>
      </p>
      <CountView rule={rule} length={length} title={spec.title} hint={spec.hint} />
    </div>
  )
}

function Power({ spec }: { spec: Of<'power'> }) {
  const lesson = useMemo(() => asLesson(spec.title, spec.rows.map((r) => ({ title: `${r.name}: ${r.same ? 'the same power' : 'nondeterminism wins'}`, text: r.why }))), [spec])
  return (
    <div className="am nm pd">
      <Shell title={spec.title} hint={spec.hint} lesson={lesson} last draw={(s) => <PowerView rows={spec.rows} step={s.step} onSettled={s.onSettled} label={s.label} />} />
    </div>
  )
}

function Rings({ spec }: { spec: Of<'rings'> }) {
  const [at, setAt] = useState(spec.picks.length === 1 ? 0 : -1) // a figure about one language opens on it
  const [asked, setAsked] = useState(false)
  const pick = at < 0 ? undefined : spec.picks[at]
  const frames = useMemo(() => ringFrames(spec.rings, pick), [spec, pick])
  const lesson = useMemo(() => asLesson(spec.title, frames), [spec, frames])
  return (
    <div className="am nm pd">
      <div className="am-run" role="group" aria-label="Language to place">
        {[{ name: 'The classes' }, ...spec.picks].map((p, i) => (
          <button key={p.name} type="button" className="am-try" aria-pressed={i - 1 === at} onClick={() => { setAt(i - 1); setAsked(true) }}>
            {p.name}
          </button>
        ))}
      </div>
      <Shell key={at} title={spec.title} hint={spec.hint} lesson={lesson} last={!pick} asked={asked && !!pick} draw={(s) => <RingsView rings={spec.rings} pick={pick?.name} frames={frames} step={s.step} onSettled={s.onSettled} label={s.label} />} />
    </div>
  )
}

function Limit({ spec }: { spec: Of<'limit'> }) {
  const [places, setPlaces] = useState(spec.places)
  return (
    <div className="am nm pd">
      <div className="am-bar">
        <Stepper label="Places on the stack" value={places} min={PLACES[0]} max={PLACES[1]} onChange={setPlaces} />
      </div>
      <LimitView places={places} title={spec.title} hint={spec.hint} />
    </div>
  )
}

function Grammar({ spec }: { spec: Of<'grammar'> }) {
  const [at, setAt] = useState(0)
  const [own, setOwn] = useState<string | null>(null)
  const [draft, setDraft] = useState('')
  const [error, setError] = useState('')
  const [input, setInput] = useState<string | null>(null)
  const pick = spec.picks[at]
  const text = own ?? pick.rules
  const rules = useMemo(() => parseGrammar(text), [text])
  const tries = own === null ? pick.tries : ['']
  const word = input ?? tries[0]
  const id = useId()
  return (
    <div className="am nm pd">
      <div className="am-bar">
        {(spec.picks.length > 1 || own !== null) && (
          <Choice
            label="Grammar"
            value={own === null ? at : -1}
            options={spec.picks.map((p, i) => [i, p.name] as [number, string])}
            onChange={(i) => {
              setAt(i)
              setOwn(null)
              setInput(null)
              setError('')
            }}
          />
        )}
        <form
          className="am-vary"
          onSubmit={(e) => {
            e.preventDefault()
            try {
              const r = parseGrammar(draft)
              if (!terminalsOf(r).length) throw new Error('Use at least one small letter or digit.')
              setOwn(draft)
              setInput(null)
              setError('')
            } catch (x) {
              setError((x as Error).message)
            }
          }}
        >
          <input className="am-input pd-rules-input" value={draft} maxLength={60} onChange={(e) => setDraft(e.target.value)} placeholder="S -> aS | b" aria-label="Your own grammar: rules like S -> aS | b, variables separated by a semicolon" aria-describedby={error ? id : undefined} autoComplete="off" autoCapitalize="off" spellCheck={false} />
          <button type="submit" className="am-btn">
            Use my grammar
          </button>
        </form>
        {error && (
          <p className="am-error" id={id} role="alert">
            {error}
          </p>
        )}
      </div>
      <div>
        <StringRow alphabet={terminalsOf(rules)} tries={tries} word={word} longest={8} onRun={setInput} />
        <GrammarView rules={rules} word={word} asked={input !== null} title={spec.title} hint={spec.hint} />
      </div>
    </div>
  )
}
