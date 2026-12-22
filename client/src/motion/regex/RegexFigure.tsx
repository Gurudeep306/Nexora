/*
  Nexora Motion, regular expressions: the figure a lesson shows. One kind of
  figure for each kind of question; each takes the reader's own case, and its
  answers are worked out by the rules, never typed. Controls, scrubber, keys
  and speed are the library's Figure shell.
*/
import { useId, useMemo, useState, type ReactNode } from 'react'
import { Figure } from '../Figure.tsx'
import { buildFrames, runFrames, type MachineFrame } from '../automata/frames.ts'
import { accepts, difference, labelOf, type Machine } from '../automata/machine.ts'
import { MachineStage } from '../automata/MachineStage.tsx'
import { RunRow } from '../automata/RunRow.tsx'
import { CONDITION_MAX, cutOf, type Condition } from './conditions.ts'
import { eliminate, useful } from './eliminate.ts'
import { asLesson, blockFrames, compareFrames, countFrames, cutFrames, deriveFrames, directFrames, eliminateFrames, makeFrames, matchFrames, missFrames, optionFrames, owedFrames, samplesOf, shortenFrames, solveFrames, unrollFrames, type RegexFrame } from './frames.ts'
import { grammarMachine, readGrammar } from './grammar.ts'
import { determinise, dfaOf, matches, parse, print, type Re } from './regex.ts'
import { RegexStage } from './RegexStage.tsx'
import { alphabetFor, lettersOf, LIMITS, readBlocks, readExpression, type RegexSpec } from './spec.ts'
import { placeGrammar, ringFrames, runSet } from './stories.ts'
import { thompson } from './thompson.ts'
import '../automata/automata.css'
import './regex.css'

type Of<K extends RegexSpec['kind']> = Extract<RegexSpec, { kind: K }>

export function RegexFigure({ spec }: { spec: RegexSpec }) {
  switch (spec.kind) {
    case 'expression': return <Expression spec={spec} />
    case 'condition': return <FromCondition spec={spec} />
    case 'compare': return <Compare spec={spec} />
    case 'miss': return <Miss spec={spec} />
    case 'count': return <Count spec={spec} />
    case 'blocks': return <Blocks spec={spec} />
    case 'simplify': return <Shorten spec={spec} />
    case 'direct': return <Direct spec={spec} />
    case 'thompson': return <Thompson spec={spec} />
    case 'options': return <Options spec={spec} />
    case 'remove': return <Remove spec={spec} />
    case 'equations': return <Equations spec={spec} />
    case 'grammar': return <GrammarFigure spec={spec} />
    case 'ring': return <Ring spec={spec} />
    case 'owed': return <Owed spec={spec} />
    case 'ask': return <Ask spec={spec} />
  }
}

/* ── Shared parts ─────────────────────────────────────────────────────── */
function Story({ title, hint, frames, start = 0, autoplay = false, dwell, machine, options }: { title: string; hint?: string; frames: RegexFrame[]; start?: number; autoplay?: boolean; dwell?: number; machine?: Machine; options?: { name: string; machine: Machine }[] }) {
  const lesson = useMemo(() => asLesson(title, frames), [title, frames])
  return <Figure lesson={lesson} caption={hint ?? ''} width="wide" start={start} autoplay={autoplay} dwell={dwell} draw={(s) => <RegexStage frames={frames} index={s.step} speed={s.speed} still={s.paused} label={s.label} onSettled={s.onSettled} machine={machine} options={options} />} />
}
function MachineStory({ title, hint, machine, frames, start = 0, autoplay = false, dwell }: { title: string; hint?: string; machine: Machine; frames: MachineFrame[]; start?: number; autoplay?: boolean; dwell?: number }) {
  const lesson = useMemo(() => asLesson(title, frames), [title, frames])
  return <Figure lesson={lesson} caption={hint ?? ''} width="wide" start={start} autoplay={autoplay} dwell={dwell} draw={(s) => <MachineStage machine={machine} frames={frames} index={s.step} speed={s.speed} still={s.paused} label={s.label} onSettled={s.onSettled} />} />
}

function Tabs<T extends string>({ label, value, options, onChange, children }: { label: string; value: T; options: [T, string][]; onChange: (v: T) => void; children: ReactNode }) {
  const id = useId()
  return (
    <>
      <div className="am-bar">
        <div
          className="am-seg"
          role="tablist"
          aria-label={label}
          onKeyDown={(e) => {
            const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
            if (!d) return
            e.preventDefault()
            e.stopPropagation()
            const next = options[(options.findIndex(([v]) => v === value) + d + options.length) % options.length][0]
            onChange(next)
            document.getElementById(`${id}-${next}`)?.focus()
          }}
        >
          {options.map(([v, text]) => (
            <button key={v} id={`${id}-${v}`} type="button" role="tab" aria-selected={v === value} aria-controls={`${id}-panel`} tabIndex={v === value ? 0 : -1} onClick={() => onChange(v)}>
              {text}
            </button>
          ))}
        </div>
      </div>
      <div id={`${id}-panel`} role="tabpanel" aria-labelledby={`${id}-${value}`}>
        {children}
      </div>
    </>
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

const said = (e: unknown) => (e instanceof Error ? e.message : String(e))
/** One or two expressions of the reader's own. The figure changes only when they all read well. */
function OwnExpressions({ fields, most, action, onSet, check }: { fields: { label: string; value: string }[]; most?: number; action: string; onSet: (texts: string[]) => void; /** Reads the texts another way, or refuses them with a sentence. */ check?: (texts: string[]) => string[] }) {
  const [draft, setDraft] = useState(fields.map((f) => f.value))
  const [seen, setSeen] = useState(fields.map((f) => f.value).join('\n'))
  const [error, setError] = useState('')
  const id = useId()
  const now = fields.map((f) => f.value).join('\n')
  if (now !== seen) {
    setSeen(now)
    setDraft(fields.map((f) => f.value))
    setError('')
  }
  return (
    <form
      className="rx-own"
      onSubmit={(e) => {
        e.preventDefault()
        try {
          const read = check ? check(draft) : ownExpressions(draft, most)
          setError('')
          onSet(read)
        } catch (x) {
          setError(said(x))
        }
      }}
    >
      {fields.map((f, i) => (
        <label key={f.label}>
          {f.label}
          <input className="am-input" value={draft[i]} maxLength={LIMITS.text} onChange={(e) => setDraft(draft.map((d, j) => (j === i ? e.target.value : d)))} aria-describedby={error ? id : undefined} autoComplete="off" autoCapitalize="off" spellCheck={false} />
        </label>
      ))}
      <button type="submit" className="am-btn">
        {action}
      </button>
      {error && (
        <p className="am-error" id={id} role="alert">
          {error}
        </p>
      )}
    </form>
  )
}
function ownExpressions(texts: string[], most?: number): string[] {
  const read = texts.map((t) => readExpression(t, most))
  alphabetLimit(read)
  return read.map(print)
}
function alphabetLimit(rs: Re[]) {
  if (alphabetFor(...rs).length > LIMITS.letters) throw new Error(`Use at most ${LIMITS.letters} different symbols.`)
}
/** The strings row needs only an alphabet; every string may be tried. */
const reads = (alphabet: string[]): Machine => ({ alphabet, states: [], start: '', accept: [], delta: {} })

/* ── Reading one expression ───────────────────────────────────────────── */
function Expression({ spec }: { spec: Of<'expression'> }) {
  const [tab, setTab] = useState(spec.tabs[0])
  const [text, setText] = useState(spec.expr)
  const own = text === spec.expr
  const re = useMemo(() => parse(text), [text])
  const alphabet = useMemo(() => alphabetFor(re), [re])
  const samples = useMemo(() => (own && spec.samples ? spec.samples : samplesOf(re, alphabet)), [own, spec, re, alphabet])
  const tries = own && spec.tries ? spec.tries : samples.slice(0, 4)
  const [input, setInput] = useState<string | null>(null)
  const [asked, setAsked] = useState(false)
  const word = input !== null && [...input].every((c) => alphabet.includes(c)) ? input : (tries[0] ?? '')
  const frames = useMemo(() => (tab === 'make' ? makeFrames(re, alphabet, samples, own ? spec.means : undefined) : matchFrames(re, word)), [tab, re, alphabet, samples, own, spec, word])
  const body = (
    <>
      <OwnExpressions
        fields={[{ label: 'Expression', value: text }]}
        action="Show"
        onSet={([t]) => {
          setText(t)
          setInput(null)
        }}
      />
      {tab === 'match' && (
        <RunRow
          machine={reads(alphabet)}
          tries={tries}
          word={word}
          onRun={(w) => {
            setAsked(true)
            setInput(w)
          }}
        />
      )}
      <Story title={spec.title} hint={spec.hint} frames={frames} autoplay={asked && tab === 'match'} dwell={tab === 'match' ? 1000 : undefined} />
    </>
  )
  return <div className="am nm rx-fig">{spec.tabs.length > 1 ? <Tabs label={spec.title} value={tab} options={spec.tabs.map((t) => [t, t === 'make' ? 'Make strings' : 'Match a string'])} onChange={setTab}>{body}</Tabs> : body}</div>
}

const KINDS: [Condition['kind'], string][] = [['exactly', 'Exactly'], ['at-least', 'At least'], ['at-most', 'At most'], ['mod', 'Remainder'], ['no-pair', 'No 11']]
function FromCondition({ spec }: { spec: Of<'condition'> }) {
  const [c, setC] = useState(spec.condition)
  const frames = useMemo(() => cutFrames(c), [c])
  const n = c.kind === 'no-pair' ? 2 : c.n
  return (
    <div className="am nm rx-fig">
      <div className="am-vary">
        <Choice label="Condition" value={c.kind} options={KINDS} onChange={(kind) => setC(kind === 'no-pair' ? { kind } : kind === 'mod' ? { kind, n: Math.max(2, n), r: 0 } : { kind, n })} />
        {c.kind !== 'no-pair' && <Stepper label={c.kind === 'mod' ? 'Divide by' : 'n'} value={c.n} min={c.kind === 'mod' ? 2 : 1} max={CONDITION_MAX} onChange={(v) => setC(c.kind === 'mod' ? { ...c, n: v, r: Math.min(c.r, v - 1) } : { ...c, n: v })} />}
        {c.kind === 'mod' && <Stepper label="Remainder" value={c.r} min={0} max={c.n - 1} onChange={(r) => setC({ ...c, r })} />}
      </div>
      <p className="am-language" aria-live="polite">
        All strings of 0s and 1s with <b>{cutOf(c).words}</b>
      </p>
      <Story title={spec.title} hint={spec.hint} frames={frames} start={frames.length - 1} />
    </div>
  )
}

function Compare({ spec }: { spec: Of<'compare'> }) {
  const [[l, r], setPair] = useState<[string, string]>([spec.left, spec.right])
  const [asked, setAsked] = useState(false)
  const frames = useMemo(() => {
    const [a, b] = [parse(l), parse(r)]
    return compareFrames(a, b, alphabetFor(a, b))
  }, [l, r])
  const pairs: [string, string][] = [[spec.left, spec.right], ...(spec.pairs ?? [])]
  const set = (p: [string, string]) => {
    setAsked(true)
    setPair(p)
  }
  return (
    <div className="am nm rx-fig">
      <div className="am-run">
        {pairs.map((p) => (
          <button key={p.join()} type="button" className="am-try" aria-pressed={p[0] === l && p[1] === r} onClick={() => set(p)}>
            {p[0]} and {p[1]}
          </button>
        ))}
      </div>
      <OwnExpressions fields={[{ label: 'First', value: l }, { label: 'Second', value: r }]} action="Compare" onSet={([a, b]) => set([a, b])} />
      <Story title={spec.title} hint={spec.hint} frames={frames} autoplay={asked} dwell={1300} />
    </div>
  )
}

function Miss({ spec }: { spec: Of<'miss'> }) {
  const [text, setText] = useState(spec.expr)
  const frames = useMemo(() => missFrames(parse(text), alphabetFor(parse(text))), [text])
  return (
    <div className="am nm rx-fig">
      <OwnExpressions fields={[{ label: 'Expression', value: text }]} action="Search" onSet={([t]) => setText(t)} />
      <Story title={spec.title} hint={spec.hint} frames={frames} />
    </div>
  )
}

function Count({ spec }: { spec: Of<'count'> }) {
  const [length, setLength] = useState(spec.length)
  const [goal, setGoal] = useState(spec.goal)
  const [parts, setParts] = useState(spec.parts)
  const frames = useMemo(() => {
    const rs = parts.map(parse)
    // Three symbols make 81 strings of length 4, too many to read.
    const a = alphabetFor(...rs)
    return countFrames(rs, a, a.length > 2 ? Math.min(3, length) : length, goal)
  }, [parts, length, goal])
  return (
    <div className="am nm rx-fig">
      <div className="am-vary">
        <Choice label="Count" value={goal} options={[['in', 'Matching at least one'], ['out', 'Matching none']]} onChange={setGoal} />
        <Stepper label="Up to length" value={length} min={1} max={LIMITS.length} onChange={setLength} />
      </div>
      <OwnExpressions fields={parts.map((value, i) => ({ label: ['First', 'Second', 'Third'][i], value }))} action="Count" onSet={setParts} />
      <Story title={spec.title} hint={spec.hint} frames={frames} />
    </div>
  )
}

function Blocks({ spec }: { spec: Of<'blocks'> }) {
  const [blocks, setBlocks] = useState(spec.blocks)
  const [length, setLength] = useState(spec.length)
  const frames = useMemo(() => blockFrames(blocks, length), [blocks, length])
  return (
    <div className="am nm rx-fig">
      <div className="am-vary">
        <Stepper label="Length" value={length} min={2} max={LIMITS.blocks} onChange={setLength} />
      </div>
      <OwnExpressions fields={blocks.map((value, i) => ({ label: ['Block', 'or block'][i], value }))} action="Count" check={readBlocks} onSet={([a, b]) => setBlocks([a, b])} />
      <p className="am-language" aria-live="polite">
        Strings made by{' '}
        <b>
          ({blocks[0]}+{blocks[1]})*
        </b>
      </p>
      <Story title={spec.title} hint={spec.hint} frames={frames} />
    </div>
  )
}

/** The author's expressions as buttons, and the reader's own. */
function Pick({ all, value, onPick }: { all: string[]; value: string; onPick: (v: string) => void }) {
  return (
    <div className="am-run">
      {all.map((e) => (
        <button key={e} type="button" className="am-try" aria-pressed={e === value} onClick={() => onPick(e)}>
          {e}
        </button>
      ))}
    </div>
  )
}
function Shorten({ spec }: { spec: Of<'simplify'> }) {
  const [text, setText] = useState(spec.expr)
  const frames = useMemo(() => shortenFrames(parse(text)), [text])
  return (
    <div className="am nm rx-fig">
      <Pick all={[spec.expr, ...spec.more]} value={text} onPick={setText} />
      <OwnExpressions fields={[{ label: 'Expression', value: text }]} action="Shorten" onSet={([t]) => setText(t)} />
      <Story title={spec.title} hint={spec.hint} frames={frames} />
    </div>
  )
}

/* ── Expression and machine ───────────────────────────────────────────── */
function Thompson({ spec }: { spec: Of<'thompson'> }) {
  const [tab, setTab] = useState<'build' | 'run'>('build')
  const [text, setText] = useState(spec.expr)
  const re = useMemo(() => parse(text), [text])
  const { machine, steps } = useMemo(() => thompson(re, alphabetFor(re)), [re])
  const tries = useMemo(() => (text === spec.expr ? spec.tries : samplesOf(re, machine.alphabet, 4)), [text, spec, re, machine])
  const [input, setInput] = useState<string | null>(null)
  const [asked, setAsked] = useState(false)
  const word = input !== null && [...input].every((c) => machine.alphabet.includes(c)) ? input : (tries[0] ?? '')
  const frames = useMemo(() => (tab === 'build' ? buildFrames(machine, steps) : runSet(machine, word)), [tab, machine, steps, word])
  return (
    <div className="am nm rx-fig">
      <Tabs label={spec.title} value={tab} options={[['build', 'Build it'], ['run', 'Run a string']]} onChange={setTab}>
        {tab === 'build' ? (
          <OwnExpressions
            fields={[{ label: 'Expression', value: text }]}
            most={LIMITS.build}
            action="Build"
            onSet={([t]) => {
              setText(t)
              setInput(null)
            }}
          />
        ) : (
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
        <MachineStory title={spec.title} hint={spec.hint} machine={machine} frames={frames} start={tab === 'build' ? frames.length - 1 : 0} autoplay={asked && tab === 'run'} dwell={tab === 'run' ? 900 : undefined} />
      </Tabs>
    </div>
  )
}

function Direct({ spec }: { spec: Of<'direct'> }) {
  const [text, setText] = useState(spec.expr)
  const { machine, frames } = useMemo(() => directFrames(parse(text), alphabetFor(parse(text))), [text])
  // An expression whose machine would not fit is refused before anything changes.
  const check = (texts: string[]) => {
    const read = ownExpressions(texts)
    directFrames(parse(read[0]), alphabetFor(parse(read[0])))
    return read
  }
  return (
    <div className="am nm rx-fig">
      <Pick all={[spec.expr, ...spec.more]} value={text} onPick={setText} />
      <OwnExpressions fields={[{ label: 'Expression', value: text }]} action="Build" check={check} onSet={([t]) => setText(t)} />
      <Story title={spec.title} hint={spec.hint} frames={frames} machine={machine} />
    </div>
  )
}

function Options({ spec }: { spec: Of<'options'> }) {
  const frames = useMemo(() => optionFrames(parse(spec.expr), spec.options, alphabetFor(parse(spec.expr))), [spec])
  const machine = spec.options[0].machine
  const [word, setWord] = useState<string | null>(null)
  const own = useMemo((): RegexFrame[] | null => {
    if (word === null) return null
    const re = parse(spec.expr)
    const want = matches(re, word)
    const sides = spec.options.map((o) => {
      const run = runFrames(o.machine, word)
      const end = run[run.length - 1]
      return { name: o.name, frame: { title: '', active: end.active }, says: end.verdict === 'accept' }
    })
    const wrong = sides.filter((s) => s.says !== want).map((s) => s.name)
    return [{ title: `Your string: ${word || 'ε'}`, text: wrong.length ? `It rules out ${wrong.join(', ')}.` : 'All four agree with the expression here, so this string rules out nothing.', view: { k: 'options', word, want, sides } }]
  }, [word, spec])
  return (
    <div className="am nm rx-fig">
      <p className="am-language">
        Which machine is <b>{spec.expr}</b>?
      </p>
      <RunRow machine={{ ...machine, alphabet: alphabetFor(parse(spec.expr)) }} tries={[]} word={word ?? ''} onRun={setWord}>
        {own && (
          <button type="button" className="am-btn" onClick={() => setWord(null)}>
            Back to the steps
          </button>
        )}
      </RunRow>
      <Story title={spec.title} hint={spec.hint} frames={own ?? frames} options={spec.options} />
    </div>
  )
}

/** Which state goes first; the rest keep the author's order. */
const orderFrom = (order: string[], first: string) => [first, ...order.filter((q) => q !== first)]

function Remove({ spec }: { spec: Of<'remove'> }) {
  const [at, setAt] = useState(0)
  const c = spec.cases[at]
  const [first, setFirst] = useState(c.order[0])
  const head = c.order.includes(first) ? first : c.order[0]
  const frames = useMemo(() => eliminateFrames(c.machine, orderFrom(c.order, head)), [c, head])
  const found = useMemo(() => {
    const out = new Map<string, string[]>()
    for (const q of c.order) {
      const text = print(eliminate(c.machine, orderFrom(c.order, q)).result)
      out.set(text, [...(out.get(text) ?? []), labelOf(c.machine, q)])
    }
    return [...out]
  }, [c])
  return (
    <div className="am nm rx-fig">
      <div className="am-vary">
        {spec.cases.length > 1 && <Choice label="Machine" value={String(at)} options={spec.cases.map((x, i) => [String(i), x.name])} onChange={(v) => setAt(Number(v))} />}
        {c.order.length > 1 && (
          <span className="am-field">
            <span>Remove first</span>
            <Choice label="Remove first" value={head} options={useful(c.machine).filter((q) => c.order.includes(q)).map((q) => [q, labelOf(c.machine, q)])} onChange={setFirst} />
          </span>
        )}
      </div>
      <Story title={spec.title} hint={spec.hint} frames={frames} machine={c.machine} />
      {found.length > 1 && (
        <ul className="rx-found">
          {found.map(([text, qs]) => (
            <li key={text}>
              {qs.join(' or ')} first: <code>{text}</code>
            </li>
          ))}
          <li>They look different and describe the same language.</li>
        </ul>
      )}
    </div>
  )
}

function Equations({ spec }: { spec: Of<'equations'> }) {
  const [tab, setTab] = useState<'unroll' | 'solve'>('solve')
  const [at, setAt] = useState(0)
  const [[p, q], setRule] = useState([spec.loop, spec.rest])
  const c = spec.cases[at]
  const frames = useMemo(() => (tab === 'unroll' ? unrollFrames(parse(p), parse(q)) : solveFrames(c.machine, c.order)), [tab, p, q, c])
  return (
    <div className="am nm rx-fig">
      <Tabs label={spec.title} value={tab} options={[['solve', 'Solve a machine'], ['unroll', 'Why the rule holds']]} onChange={setTab}>
        {tab === 'unroll' ? (
          <OwnExpressions fields={[{ label: 'P', value: p }, { label: 'Q', value: q }]} most={4} action="Unroll" onSet={([a, b]) => setRule([a, b])} />
        ) : (
          <>
            {spec.cases.length > 1 && (
              <div className="am-vary">
                <Choice label="Machine" value={String(at)} options={spec.cases.map((x, i) => [String(i), x.name])} onChange={(v) => setAt(Number(v))} />
              </div>
            )}
            <MachineStage machine={c.machine} frames={[{ title: '' }]} index={0} still label={c.name} />
          </>
        )}
        <Story title={spec.title} hint={spec.hint} frames={frames} />
      </Tabs>
    </div>
  )
}

/* ── Grammars ─────────────────────────────────────────────────────────── */
function GrammarFigure({ spec }: { spec: Of<'grammar'> }) {
  const [tab, setTab] = useState<'build' | 'run'>(spec.open ?? 'build')
  const [at, setAt] = useState(0)
  const { rules } = spec.grammars[at]
  const g = useMemo(() => readGrammar(rules), [rules])
  const { machine, steps } = useMemo(() => grammarMachine(g, lettersOf(rules), placeGrammar(rules)), [g, rules])
  const [input, setInput] = useState<string | null>(null)
  const [asked, setAsked] = useState(false)
  const word = input ?? spec.tries[0]
  const right = g.side === 'right'
  const build = useMemo(() => buildFrames(machine, steps), [machine, steps])
  const run = useMemo(() => runSet(machine, word), [machine, word])
  const derive = useMemo(() => (right ? deriveFrames(g, machine, word) : null), [right, g, machine, word])
  return (
    <div className="am nm rx-fig">
      {spec.grammars.length > 1 && (
        <div className="am-vary">
          <Choice label="Grammar" value={String(at)} options={spec.grammars.map((x, i) => [String(i), x.name])} onChange={(v) => setAt(Number(v))} />
        </div>
      )}
      <p className="am-language">
        <b>{rules.split('\n').join(',  ').replace(/->/g, '→').replace(/eps/g, 'ε')}</b>
      </p>
      <Tabs label={spec.title} value={tab} options={[['build', 'Build the machine'], ['run', right ? 'Derive a string' : 'Run a string']]} onChange={setTab}>
        {tab === 'run' && (
          <RunRow
            machine={machine}
            tries={spec.tries}
            word={word}
            onRun={(w) => {
              setAsked(true)
              setInput(w)
            }}
          />
        )}
        {tab === 'run' && derive ? <Story title={spec.title} hint={spec.hint} frames={derive} machine={machine} autoplay={asked} dwell={1100} /> : <MachineStory title={spec.title} hint={spec.hint} machine={machine} frames={tab === 'build' ? build : run} start={tab === 'build' ? build.length - 1 : 0} autoplay={asked && tab === 'run'} dwell={tab === 'run' ? 900 : undefined} />}
      </Tabs>
    </div>
  )
}

function Ring({ spec }: { spec: Of<'ring'> }) {
  const [k, setK] = useState(spec.step)
  const [r, setR] = useState(spec.stop)
  const { machine, frames } = useMemo(() => ringFrames(k, r), [k, r])
  return (
    <div className="am nm rx-fig">
      <div className="am-vary">
        <Stepper label="Each round adds" value={k} min={1} max={LIMITS.step} onChange={setK} />
        <Stepper label="Ends with" value={r} min={0} max={LIMITS.stop} onChange={setR} />
      </div>
      <p className="am-language" aria-live="polite">
        <b>
          S → {'a'.repeat(k)}S | {r ? 'a'.repeat(r) : 'ε'}
        </b>
      </p>
      <MachineStory title={spec.title} hint={spec.hint} machine={machine} frames={frames} start={frames.length - 1} />
    </div>
  )
}

function Owed({ spec }: { spec: Of<'owed'> }) {
  const [at, setAt] = useState(0)
  const [uses, setUses] = useState(3)
  const frames = useMemo(() => owedFrames(spec.pairs[at].sides, uses), [spec, at, uses])
  return (
    <div className="am nm rx-fig">
      <div className="am-vary">
        {spec.pairs.length > 1 && <Choice label="Rules" value={String(at)} options={spec.pairs.map((p, i) => [String(i), p.name])} onChange={(v) => setAt(Number(v))} />}
        <Stepper label="Uses of each rule" value={uses} min={1} max={5} onChange={setUses} />
      </div>
      <Story title={spec.title} hint={spec.hint} frames={frames} />
    </div>
  )
}

/* ── Write it yourself ────────────────────────────────────────────────── */
type Verdict = { kind: 'error'; text: string } | { kind: 'wrong'; word: string; mine: boolean } | { kind: 'right' }

function Ask({ spec }: { spec: Of<'ask'> }) {
  const grammar = spec.answer === 'grammar'
  const target = useMemo(() => {
    if (!grammar) {
      const re = parse(spec.target)
      const alphabet = alphabetFor(re)
      return { alphabet, dfa: dfaOf(re, alphabet) }
    }
    const alphabet = lettersOf(spec.target)
    return { alphabet, dfa: determinise(grammarMachine(readGrammar(spec.target), alphabet).machine, alphabet) }
  }, [grammar, spec])
  const [draft, setDraft] = useState('')
  const [verdict, setVerdict] = useState<Verdict | null>(null)
  const [watch, setWatch] = useState<string | null>(null)
  const [show, setShow] = useState(false)
  const id = useId()

  const change = (text: string) => {
    setDraft(text)
    setVerdict(null)
    setWatch(null)
    setShow(false)
  }
  const check = () => {
    setWatch(null)
    try {
      const strange = (grammar ? lettersOf(draft) : [...new Set([...draft].filter((c) => /[a-zA-Z0-9]/.test(c)))]).filter((c) => !target.alphabet.includes(c))
      if (strange.length && !/eps/.test(draft)) throw new Error(`The language uses only ${target.alphabet.join(' and ')}, not ${strange[0]}.`)
      const mine = grammar ? determinise(grammarMachine(readGrammar(draft), target.alphabet).machine, target.alphabet) : dfaOf(readExpression(draft, 16), target.alphabet)
      const word = difference(mine, target.dfa)
      setVerdict(word === null ? { kind: 'right' } : { kind: 'wrong', word, mine: accepts(mine, word) })
    } catch (e) {
      setVerdict({ kind: 'error', text: said(e) })
    }
  }
  const story = useMemo((): { frames: RegexFrame[]; machine?: Machine } | null => {
    if (watch === null) return null
    if (!grammar) return { frames: matchFrames(parse(draft), watch) }
    const g = readGrammar(draft)
    if (g.side === 'left') return null
    const { machine } = grammarMachine(g, target.alphabet, placeGrammar(draft))
    return { frames: deriveFrames(g, machine, watch), machine }
  }, [watch, grammar, draft, target])

  const Field = grammar ? 'textarea' : 'input'
  return (
    <div className="am nm rx-fig rx-ask">
      <p className="am-ask">{spec.ask}</p>
      {spec.machine && <MachineStage machine={spec.machine} frames={[{ title: '' }]} index={0} still label="The machine to describe" />}
      <form
        className="am-actions"
        onSubmit={(e) => {
          e.preventDefault()
          check()
        }}
      >
        <Field className="am-input" rows={grammar ? 3 : undefined} value={draft} maxLength={grammar ? 120 : 40} onChange={(e: React.ChangeEvent<HTMLInputElement & HTMLTextAreaElement>) => change(e.target.value)} placeholder={grammar ? 'S -> aS | b' : 'Your expression'} aria-label={grammar ? 'Your grammar, one variable on each line' : 'Your expression'} aria-describedby={id} autoComplete="off" autoCapitalize="off" spellCheck={false} />
        <button type="submit" className="am-btn am-btn-main">
          Check
        </button>
        <button type="button" className="am-btn" onClick={() => change(`${draft}ε`)} aria-label="Write epsilon">
          ε
        </button>
        {verdict && verdict.kind !== 'error' && (
          <button type="button" className="am-btn" aria-pressed={show} onClick={() => setShow(!show)}>
            {show ? 'Hide the answer' : 'Show an answer'}
          </button>
        )}
      </form>
      <div aria-live="polite" id={id}>
        {verdict ? (
          <div className="am-result" data-ok={verdict.kind === 'right' ? 'true' : 'false'}>
            {verdict.kind === 'error' && <span>{verdict.text}</span>}
            {verdict.kind === 'right' && (
              <span>
                <b>Correct.</b> It was compared with the language itself, so it is right for every string of every length.
              </span>
            )}
            {verdict.kind === 'wrong' && (
              <>
                <span>
                  <b>Not yet.</b> The shortest string it gets wrong is <code>{verdict.word || 'ε'}</code>: yours {verdict.mine ? 'makes it, but it is not in the language' : 'cannot make it, but it is in the language'}.
                </span>
                {(!grammar || readGrammar(draft).side === 'right') && (
                  <span>
                    <button type="button" className="am-btn" onClick={() => setWatch(verdict.word)}>
                      Watch it
                    </button>
                  </span>
                )}
              </>
            )}
            {show && (
              <span>
                One answer: <code>{grammar ? spec.target.split('\n').join(',  ').replace(/->/g, '→').replace(/eps/g, 'ε') : spec.target}</code>
              </span>
            )}
          </div>
        ) : (
          <p className="am-language">{spec.tip ? `Hint: ${spec.tip}` : grammar ? 'One variable on each line. | separates the choices.' : 'Use + for union, * for star, and brackets.'}</p>
        )}
      </div>
      {story && <Story title="Your answer" hint={`Your answer on ${watch || 'the empty string'}`} frames={story.frames} machine={story.machine} dwell={1000} />}
    </div>
  )
}
