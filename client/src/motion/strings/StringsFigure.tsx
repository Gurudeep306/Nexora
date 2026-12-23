/*
  Nexora Motion, strings and languages: the figure a lesson shows. One drawing
  per kind, each open to the reader's own case: another string, another set,
  another number. The controls, scrubber, keys and speed are the library's
  Figure shell.
*/
import { useId, useMemo, useState, type ReactNode } from 'react'
import { chooseFrames, cutFrames, describeLengths, dialsFrames, growFrames, joinFrames, languageFrames, lawFrames, partsFrames, powersFrames } from './frames.ts'
import { claim, LAWS, usedNames, type Expr, type Law, type LawId, type Sets } from './laws.ts'
import { Make } from './Make.tsx'
import { GROWS, READINGS, show, type Grow, type Lengths, type Part, type Reading } from './rules.ts'
import { LIMITS, type StringsSpec } from './spec.ts'
import { SetField } from './SetField.tsx'
import { Shown } from './Shown.tsx'
import '../automata/automata.css'
import './strings.css'

type Of<K extends StringsSpec['kind']> = Extract<StringsSpec, { kind: K }>

export function StringsFigure({ spec }: { spec: StringsSpec }) {
  switch (spec.kind) {
    case 'language':
      return <Language spec={spec} />
    case 'parts':
      return <Parts spec={spec} />
    case 'join':
      return <Join spec={spec} />
    case 'dials':
      return <Dials spec={spec} />
    case 'cut':
      return <CutFigure spec={spec} />
    case 'powers':
      return <Powers spec={spec} />
    case 'laws':
      return <LawsFigure spec={spec} />
    case 'choose':
      return <Choose spec={spec} />
    case 'grow':
      return <GrowFigure spec={spec} />
    case 'make':
      return <Make spec={spec} />
  }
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
    <span className="am-seg st-seg" role="group" aria-label={label}>
      {options.map(([v, text]) => (
        <button key={v} type="button" aria-pressed={v === value} onClick={() => onChange(v)}>
          {text}
        </button>
      ))}
    </span>
  )
}

const Says = ({ children }: { children: ReactNode }) => (
  <p className="am-language" aria-live="polite">
    {children}
  </p>
)

function Language({ spec }: { spec: Of<'language'> }) {
  const [reading, setReading] = useState<Reading>(spec.reading)
  const frames = useMemo(() => languageFrames(reading), [reading])
  return (
    <div className="am nm">
      <div className="am-run st-run" role="group" aria-label="Choose a language">
        {(Object.keys(READINGS) as Reading[]).map((k) => (
          <button key={k} type="button" className="am-try" aria-pressed={k === reading} onClick={() => setReading(k)}>
            {READINGS[k].set}
          </button>
        ))}
      </div>
      <Says>
        <b>{READINGS[reading].set}</b>: {READINGS[reading].says}
      </Says>
      <Shown spec={spec} frames={frames} built />
    </div>
  )
}

const PARTS: [Part, string][] = [['substrings', 'Substrings'], ['prefixes', 'Prefixes'], ['suffixes', 'Suffixes']]

function Parts({ spec }: { spec: Of<'parts'> }) {
  const [part, setPart] = useState<Part>('substrings')
  const [draft, setDraft] = useState(spec.word)
  const [word, setWord] = useState(spec.word)
  const frames = useMemo(() => partsFrames(word, part), [word, part])
  return (
    <div className="am nm">
      <div className="am-bar">
        <Choice label="What to list" value={part} options={PARTS} onChange={setPart} />
        <div className="am-vary">
          <label className="am-field">
            Your string
            <input
              className="am-input am-input-w"
              value={draft}
              maxLength={LIMITS.word}
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              onChange={(e) => {
                const w = e.target.value.toLowerCase().replace(/[^a-z0-9]/g, '')
                setDraft(w)
                if (w) setWord(w)
              }}
            />
          </label>
        </div>
      </div>
      <Shown spec={spec} frames={frames} built />
    </div>
  )
}

function Join({ spec }: { spec: Of<'join'> }) {
  const [a, setA] = useState(spec.a)
  const [b, setB] = useState(spec.b)
  const frames = useMemo(() => joinFrames(a, b), [a, b])
  return (
    <div className="am nm">
      <div className="st-own">
        <SetField label="First set" value={a} most={LIMITS.set} longest={LIMITS.setWord} special quick onChange={setA} />
        <SetField label="Second set" value={b} most={LIMITS.set} longest={LIMITS.setWord} special quick onChange={setB} />
      </div>
      <Shown spec={spec} frames={frames} built />
    </div>
  )
}

function Dials({ spec }: { spec: Of<'dials'> }) {
  const [i, setI] = useState(spec.i)
  const [j, setJ] = useState(spec.j)
  const frames = useMemo(() => dialsFrames(i, j), [i, j])
  return (
    <div className="am nm">
      <div className="st-own">
        <Stepper label="n in the first set" value={i} min={0} max={LIMITS.dial} onChange={setI} />
        <Stepper label="n in the second set" value={j} min={0} max={LIMITS.dial} onChange={setJ} />
      </div>
      <Shown spec={spec} frames={frames} built />
    </div>
  )
}

function CutFigure({ spec }: { spec: Of<'cut'> }) {
  const [pieces, setPieces] = useState(spec.pieces)
  const [word, setWord] = useState(spec.tries[0])
  const [draft, setDraft] = useState('')
  const [error, setError] = useState('')
  // The reader asked for this run: it plays at once, even where figures do not start by themselves (../inView.ts).
  const [asked, setAsked] = useState(false)
  const id = useId()
  const frames = useMemo(() => cutFrames(word, pieces), [word, pieces])
  const run = (w: string) => {
    setError('')
    setAsked(true)
    setWord(w)
  }
  return (
    <div className="am nm">
      <div className="st-own">
        <SetField
          label="L"
          value={pieces}
          most={LIMITS.pieces}
          longest={LIMITS.piece}
          onChange={(p) => {
            setAsked(false)
            setPieces(p)
          }}
        />
      </div>
      <form
        className="am-run st-run"
        onSubmit={(e) => {
          e.preventDefault()
          const w = draft.toLowerCase().replace(/\s/g, '')
          if (!/^[a-z0-9]+$/.test(w)) return setError('Type a string of letters or digits.')
          run(w)
        }}
      >
        {spec.tries.map((w) => (
          <button key={w} type="button" className="am-try" aria-pressed={w === word} onClick={() => run(w)}>
            {show(w)}
          </button>
        ))}
        <input className="am-input" value={draft} maxLength={LIMITS.input} onChange={(e) => setDraft(e.target.value)} placeholder="Your own string" aria-label="Your own string" aria-describedby={error ? id : undefined} autoComplete="off" autoCapitalize="off" spellCheck={false} />
        <button type="submit" className="am-btn">
          Cut it
        </button>
        {error && (
          <p className="am-error" id={id} role="alert">
            {error}
          </p>
        )}
      </form>
      <Shown spec={spec} frames={frames} autoplay={asked} />
    </div>
  )
}

function Powers({ spec }: { spec: Of<'powers'> }) {
  const [l, setL] = useState<Lengths>(spec.lengths)
  const frames = useMemo(() => powersFrames(l), [l])
  const set = (patch: Partial<Lengths>) => setL((x) => ({ ...x, ...patch }))
  return (
    <div className="am nm">
      <div className="st-own">
        <Choice label="The empty string" value={l.eps ? 'with' : 'without'} options={[['with', 'With ε'], ['without', 'Without ε']]} onChange={(v) => set({ eps: v === 'with' })} />
        <Stepper label="First length" value={l.first} min={1} max={LIMITS.first} onChange={(first) => set({ first })} />
        <Choice label="Then" value={l.every ? 'on' : 'one'} options={[['one', 'Only that'], ['on', 'And onwards']]} onChange={(v) => set({ every: v === 'one' ? 0 : spec.lengths.every || 1 })} />
        {l.every > 0 && <Stepper label="In steps of" value={l.every} min={1} max={LIMITS.every} onChange={(every) => set({ every })} />}
      </div>
      <Says>
        L = <b>{describeLengths(l)}</b>
      </Says>
      <Shown spec={spec} frames={frames} built />
    </div>
  )
}

const setsOf = (id: LawId): Sets => ({ L: [], M: [], N: [], ...(LAWS[id] as Law).try })

function LawsFigure({ spec }: { spec: Of<'laws'> }) {
  const [id, setId] = useState<LawId>(spec.laws[0])
  // `deal` makes the fields show the sets again after "Break it".
  const [own, setOwn] = useState({ sets: { ...setsOf(spec.laws[0]), ...spec.sets }, deal: 0 })
  const law: Law = LAWS[id]
  const names = [...new Set([...usedNames(law.left as Expr), ...usedNames(law.right as Expr)])].sort()
  const frames = useMemo(() => lawFrames(id, own.sets), [id, own.sets])
  const equal = frames[frames.length - 1].pic.kind === 'laws' && (frames[frames.length - 1].pic as { verdict?: string }).verdict === 'equal'
  const pick = (to: LawId) => {
    setId(to)
    setOwn((o) => ({ sets: setsOf(to), deal: o.deal + 1 }))
  }
  return (
    <div className="am nm">
      {spec.laws.length > 1 && (
        <div className="am-run st-run" role="group" aria-label="Choose a claim">
          {spec.laws.map((l) => (
            <button key={l} type="button" className="am-try" aria-pressed={l === id} onClick={() => pick(l)}>
              {claim(l)}
            </button>
          ))}
        </div>
      )}
      <div className="st-own st-sets">
        {names.map((n) => (
          <SetField key={`${n}${own.deal}`} label={n} value={own.sets[n]} most={LIMITS.lawSet} longest={LIMITS.lawWord} special onChange={(v) => setOwn((o) => ({ ...o, sets: { ...o.sets, [n]: v } }))} />
        ))}
        {!law.why && equal && (
          <button type="button" className="am-btn" onClick={() => pick(id)}>
            Break it
          </button>
        )}
      </div>
      <Shown spec={spec} frames={frames} built />
    </div>
  )
}

function Choose({ spec }: { spec: Of<'choose'> }) {
  const [draft, setDraft] = useState(spec.word)
  const [word, setWord] = useState(spec.word)
  const frames = useMemo(() => chooseFrames(word), [word])
  return (
    <div className="am nm">
      <div className="st-own">
        <label className="am-field">
          Your string
          <input
            className="am-input am-input-w"
            value={draft}
            maxLength={LIMITS.choose}
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            onChange={(e) => {
              const w = e.target.value.toLowerCase().replace(/[^a-z0-9]/g, '')
              setDraft(w)
              if (w) setWord(w)
            }}
          />
        </label>
      </div>
      <Shown spec={spec} frames={frames} built />
    </div>
  )
}

/** The rules offered beside each other; any other rule belongs to one example and stands alone. */
const CHOICES: Grow[] = ['no11', 'no111', 'noTwin']

function GrowFigure({ spec }: { spec: Of<'grow'> }) {
  const [id, setId] = useState<Grow>(spec.start)
  const frames = useMemo(() => growFrames(id), [id])
  return (
    <div className="am nm">
      {CHOICES.includes(spec.start) && (
        <div className="am-run st-run" role="group" aria-label="Choose a rule">
          {CHOICES.map((k) => (
            <button key={k} type="button" className="am-try" aria-pressed={k === id} onClick={() => setId(k)}>
              {GROWS[k].name}
            </button>
          ))}
        </div>
      )}
      <Shown spec={spec} frames={frames} built />
    </div>
  )
}
