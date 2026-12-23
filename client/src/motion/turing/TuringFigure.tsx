/*
  Nexora Motion, Turing machines and classes: the figure a lesson shows. The
  spec says which story; the reader's own input rebuilds it. Tabs, buttons and
  inputs are the automata figures' own (automata.css); the controls, scrubber,
  keys and speed are the library's Figure shell.
*/
import { useId, useMemo, useState, type ReactNode } from 'react'
import { Figure, type FigureStage } from '../Figure.tsx'
import { asLesson } from '../automata/frames.ts'
import { Make } from './Make.tsx'
import { CLASS_NAME, CLASSES, type Cls } from './classes.ts'
import { boxFrames, changeFrames, climbFrames, deriveFrames, dropFrames, gateFrames, graphFrames, moveFrames, printerFrames, snapFrames, stacksFrames, subsetFrames, switchFrames, tracksFrames, treeFrames, trioFrames, type BoxOp, type Chip, type ClimbAsk, type Said } from './frames.ts'
import { counterFrames, cutFrames, foldFrames, headsFrames, queueFrames, siftFrames, SIFTS, starFrames, turnsFrames } from './more.ts'
import { CutStage, FoldStage, HeadsStage, MemoryStage, TurnsStage } from './moreStages.tsx'
import { parseGrammar, terminals } from './grammar.ts'
import { INPUT_MAX, type RunTab, type TuringSpec } from './spec.ts'
import { BoxStage, DeriveStage, GateStage, ListStage, Rings, RingStage, SnapStage, StacksStage, SwitchStage, TapeStage, TracksStage, TreeStage, TrioStage } from './stages.tsx'
import { Dropdown } from '@/components/sc/dropdown'
import { usePrefersReduced } from '../MotionStage.tsx'
import '../automata/automata.css'
import './turing.css'

type Of<S extends TuringSpec['show']> = Extract<TuringSpec, { show: S }>

export function TuringFigure({ spec }: { spec: TuringSpec }) {
  switch (spec.show) {
    case 'run': return <Run spec={spec} />
    case 'trio': return <Trio spec={spec} />
    case 'make': return <Make spec={spec} />
    case 'tracks': return <Tracks spec={spec} />
    case 'tree': return <Tree spec={spec} />
    case 'snapshots': return <Snapshots spec={spec} />
    case 'boxes': return <Boxes spec={spec} />
    case 'switch': return <Switch spec={spec} />
    case 'printers': return <Printers spec={spec} />
    case 'graph': return <Graph spec={spec} />
    case 'subsets': return <Subsets spec={spec} />
    case 'climb': return <ClimbFigure spec={spec} />
    case 'rings': return <RingsFigure spec={spec} />
    case 'gates': return <Gates spec={spec} />
    case 'stacks': return <Stacks spec={spec} />
    case 'derive': return <Derive spec={spec} />
    case 'counters':
    case 'queue': return <Memory spec={spec} />
    case 'fold': return <Fold spec={spec} />
    case 'heads': return <Heads spec={spec} />
    case 'turns': return <Turns spec={spec} />
    case 'sift': return <SiftFigure spec={spec} />
    case 'cut': return <Cut spec={spec} />
  }
}

/* ── shared controls ──────────────────────────────────────────────────── */

function Tabs<T extends string>({ label, value, options, onChange, panel }: { label: string; value: T; options: [T, string][]; onChange: (v: T) => void; panel: string }) {
  const id = useId()
  return (
    <div
      className="am-seg"
      role="tablist"
      aria-label={label}
      onKeyDown={(e) => {
        const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
        if (!d) return
        e.preventDefault()
        e.stopPropagation()
        const k = (options.findIndex(([v]) => v === value) + d + options.length) % options.length
        onChange(options[k][0])
        document.getElementById(`${id}-${k}`)?.focus()
      }}
    >
      {options.map(([v, text], k) => (
        <button key={v} id={`${id}-${k}`} type="button" role="tab" aria-selected={v === value} aria-controls={panel} tabIndex={v === value ? 0 : -1} onClick={() => onChange(v)}>
          {text}
        </button>
      ))}
    </div>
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
/** Strings to run, and a field for the reader's own. */
function Words({ alphabet, max, tries, word, onRun, empty = true, children }: { alphabet: string[]; max: number; tries: string[]; word: string; onRun: (w: string) => void; empty?: boolean; children?: ReactNode }) {
  const [draft, setDraft] = useState('')
  const [error, setError] = useState('')
  const id = useId()
  const names = alphabet.length < 2 ? alphabet.join('') : `${alphabet.slice(0, -1).join(', ')} and ${alphabet[alphabet.length - 1]}`
  return (
    <form
      className="am-run"
      onSubmit={(e) => {
        e.preventDefault()
        const w = draft.replace(/\s/g, '')
        if ([...w].some((c) => !alphabet.includes(c))) return setError(`Use only ${names}.`)
        if (!w && !empty) return setError('Type at least one symbol.')
        setError('')
        onRun(w)
      }}
    >
      {tries.map((w) => (
        <button key={w} type="button" className="am-try" aria-pressed={w === word} onClick={() => (setError(''), onRun(w))}>
          {w || 'ε (empty)'}
        </button>
      ))}
      <input className="am-input" value={draft} maxLength={max} onChange={(e) => setDraft(e.target.value)} placeholder="Your own string" aria-label={`Your own string of ${names}, at most ${max} symbols`} aria-describedby={error ? id : undefined} autoComplete="off" autoCapitalize="off" spellCheck={false} />
      <button type="submit" className="am-btn">
        Run
      </button>
      {children}
      {error && (
        <p className="am-error" id={id} role="alert">
          {error}
        </p>
      )}
    </form>
  )
}
/** The Figure shell over a list of steps. `asked` plays it at once, even where figures do not start by themselves (../inView.ts). */
function Shown({ spec, frames, asked, dwell, start = 0, draw }: { spec: TuringSpec; frames: Said[]; asked: boolean; dwell?: number; start?: number; draw: (s: FigureStage) => ReactNode }) {
  const lesson = useMemo(() => asLesson(spec.title, frames), [spec.title, frames])
  return <Figure lesson={lesson} caption={spec.hint ?? ''} width="wide" start={start} autoplay={asked} dwell={dwell} draw={draw} />
}

/* ── the figures ──────────────────────────────────────────────────────── */

const TAB: Record<RunTab, string> = { changes: 'What changes', moves: 'Every move' }
function Run({ spec }: { spec: Of<'run'> }) {
  const [tab, setTab] = useState(spec.tabs[0])
  const [word, setWord] = useState(spec.tries[0])
  const [asked, setAsked] = useState(false)
  const id = useId()
  const frames = useMemo(() => (tab === 'moves' ? moveFrames : changeFrames)(spec.machine, word, spec), [tab, spec, word])
  const many = spec.tabs.length > 1
  return (
    <div className="am tm nm">
      {many && (
        <div className="am-bar">
          <Tabs label={spec.title} value={tab} options={spec.tabs.map((t) => [t, TAB[t]])} panel={id} onChange={(t) => (setAsked(false), setTab(t))} />
        </div>
      )}
      <div id={id} role={many ? 'tabpanel' : undefined} aria-label={many ? TAB[tab] : undefined}>
        <Words alphabet={spec.machine.input} max={INPUT_MAX.run} tries={spec.tries} word={word} onRun={(w) => (setAsked(true), setWord(w))} />
        <Shown spec={spec} frames={frames} asked={asked} dwell={tab === 'moves' ? 700 : undefined} draw={(s) => <TapeStage s={s} machine={spec.machine} frames={frames} table={tab === 'moves' && spec.table !== false} rounds={spec.rounds} computes={spec.computes} />} />
      </div>
    </div>
  )
}

function Trio({ spec }: { spec: Of<'trio'> }) {
  const [word, setWord] = useState(spec.tries[0])
  const [asked, setAsked] = useState(false)
  const frames = useMemo(() => trioFrames(spec.machines, word), [spec, word])
  const names = useMemo(() => spec.machines.map((m) => m.name), [spec])
  return (
    <div className="am tm nm">
      <Words alphabet={spec.machines[0].machine.input} max={INPUT_MAX.trio} tries={spec.tries} word={word} onRun={(w) => (setAsked(true), setWord(w))} />
      <Shown spec={spec} frames={frames} asked={asked} dwell={900} draw={(s) => <TrioStage s={s} names={names} frames={frames} />} />
    </div>
  )
}

function Tracks({ spec }: { spec: Of<'tracks'> }) {
  const [word, setWord] = useState(spec.tries[0])
  const [k, setK] = useState(Math.min(2, spec.tries[0].length))
  const [asked, setAsked] = useState(false)
  const frames = useMemo(() => tracksFrames(word, k), [word, k])
  return (
    <div className="am tm nm">
      <Words
        alphabet={['a', 'b']}
        max={INPUT_MAX.tracks}
        tries={spec.tries}
        word={word}
        empty={false}
        onRun={(w) => {
          setAsked(true)
          setK((x) => Math.min(x, w.length))
          setWord(w)
        }}
      >
        <Stepper label="Move" value={k} min={1} max={word.length} onChange={(v) => (setAsked(false), setK(v))} />
      </Words>
      <Shown spec={spec} frames={frames} asked={asked} draw={(s) => <TracksStage s={s} frames={frames} />} />
    </div>
  )
}

function Tree({ spec }: { spec: Of<'tree'> }) {
  const [how, setHow] = useState<'levels' | 'deep' | 'swap'>(spec.swap ? 'swap' : 'levels')
  const [word, setWord] = useState(spec.tries[0])
  const [asked, setAsked] = useState(false)
  const id = useId()
  const frames = useMemo(() => treeFrames(word, how), [word, how])
  const names: ['levels' | 'deep' | 'swap', string][] = spec.swap ? [['levels', 'The machine'], ['swap', 'Yes and no swapped']] : [['levels', 'Level by level'], ['deep', 'One branch first']]
  return (
    <div className="am tm nm">
      <div className="am-bar">
        <Tabs label={spec.title} value={how} options={names} panel={id} onChange={(h) => (setAsked(false), setHow(h))} />
      </div>
      <div id={id} role="tabpanel" aria-label={names.find(([h]) => h === how)![1]}>
        <Words alphabet={['a', 'b']} max={INPUT_MAX.tree} tries={spec.tries} word={word} onRun={(w) => (setAsked(true), setWord(w))} />
        <Shown spec={spec} frames={frames} asked={asked} start={frames.length - 1} draw={(s) => <TreeStage s={s} frames={frames} word={word} swap={how === 'swap'} />} />
      </div>
    </div>
  )
}

function Snapshots({ spec }: { spec: Of<'snapshots'> }) {
  const [cells, setCells] = useState(spec.cells)
  const [word, setWord] = useState(spec.tries[0])
  const [asked, setAsked] = useState(false)
  const frames = useMemo(() => snapFrames(cells, word), [cells, word])
  return (
    <div className="am tm nm">
      <Words alphabet={['a', 'b']} max={INPUT_MAX.snapshots} tries={spec.tries} word={word} onRun={(w) => (setAsked(true), setWord(w))}>
        <Stepper label="Work cells" value={cells} min={1} max={3} onChange={(v) => (setAsked(false), setCells(v))} />
      </Words>
      <Shown spec={spec} frames={frames} asked={asked} dwell={1400} draw={(s) => <SnapStage s={s} frames={frames} cells={cells} word={word} />} />
    </div>
  )
}

const OP_NAME: Record<BoxOp, string> = { union: 'Union', intersection: 'Intersection', complement: 'Complement', decide: 'L and L̄' }
function Boxes({ spec }: { spec: Of<'boxes'> }) {
  const [op, setOp] = useState(spec.ops[0])
  const [cls, setCls] = useState(spec.cls)
  const [inA, setA] = useState(op !== 'decide')
  const [inB, setB] = useState(false)
  const [asked, setAsked] = useState(false)
  const frames = useMemo(() => boxFrames(op, op === 'decide' ? 'RE' : cls, inA, inB), [op, cls, inA, inB])
  const ask = (f: () => void) => {
    setAsked(true)
    f()
  }
  const where = (name: string, v: boolean, set: (b: boolean) => void) => <Choice label={`The string and ${name}`} value={v ? 'in' : 'out'} options={[['in', `in ${name}`], ['out', `not in ${name}`]]} onChange={(x) => ask(() => set(x === 'in'))} />
  return (
    <div className="am tm nm">
      <div className="tm-controls">
        {spec.ops.length > 1 && <Choice label="Operation" value={op} options={spec.ops.map((o) => [o, OP_NAME[o]])} onChange={(o) => ask(() => setOp(o))} />}
        {op !== 'decide' && <Choice label="Class" value={cls} options={[['REC', 'Recursive'], ['RE', 'RE']]} onChange={(c) => ask(() => setCls(c))} />}
        <span className="tm-where">
          <span>The string is</span>
          {where(op === 'decide' ? 'L' : 'A', inA, setA)}
          {(op === 'union' || op === 'intersection') && where('B', inB, setB)}
        </span>
      </div>
      <Shown spec={spec} frames={frames} asked={asked} draw={(s) => <BoxStage s={s} frames={frames} />} />
    </div>
  )
}

function Switch({ spec }: { spec: Of<'switch'> }) {
  const [fact, setFact] = useState<'true' | 'false' | 'unknown'>('unknown')
  const [asked, setAsked] = useState(false)
  const frames = useMemo(() => switchFrames(fact), [fact])
  return (
    <div className="am tm nm">
      <div className="tm-controls">
        <span className="tm-where">
          <span>Suppose P = NP is</span>
          <Choice label="Suppose P = NP is" value={fact} options={[['unknown', 'unknown'], ['true', 'true'], ['false', 'false']]} onChange={(f) => (setAsked(true), setFact(f))} />
        </span>
      </div>
      <Shown spec={spec} frames={frames} asked={asked} draw={(s) => <SwitchStage s={s} frames={frames} />} />
    </div>
  )
}

function Printers({ spec }: { spec: Of<'printers'> }) {
  const [word, setWord] = useState(spec.tries[0])
  const [asked, setAsked] = useState(false)
  const frames = useMemo(() => printerFrames(word), [word])
  return (
    <div className="am tm nm">
      <Words alphabet={['a', 'b']} max={INPUT_MAX.printers} tries={spec.tries} word={word} onRun={(w) => (setAsked(true), setWord(w))} />
      <Shown spec={spec} frames={frames} asked={asked} dwell={1500} start={frames.length - 1} draw={(s) => <ListStage s={s} frames={frames} />} />
    </div>
  )
}

function Graph({ spec }: { spec: Of<'graph'> }) {
  const [way, setWay] = useState<'compute' | 'test'>('compute')
  const [x, setX] = useState(spec.tries[0])
  const [match, setMatch] = useState(true)
  const [asked, setAsked] = useState(false)
  const id = useId()
  const y = match ? [...x].map((c) => (c === '0' ? '1' : '0')).join('') : x
  const frames = useMemo(() => graphFrames(way, x, y), [way, x, y])
  return (
    <div className="am tm nm">
      <div className="am-bar">
        <Tabs label={spec.title} value={way} options={[['compute', 'From the test to f'], ['test', 'From f to the test']]} panel={id} onChange={(w) => (setAsked(false), setWay(w))} />
      </div>
      <div id={id} role="tabpanel" aria-label={way === 'test' ? 'From f to the test' : 'From the test to f'}>
        <Words alphabet={['0', '1']} max={INPUT_MAX.graph} tries={spec.tries} word={x} empty={false} onRun={(w) => (setAsked(true), setX(w))}>
          {way === 'test' && <Choice label="The pair" value={match ? 'right' : 'wrong'} options={[['right', 'right y'], ['wrong', 'wrong y']]} onChange={(v) => (setAsked(true), setMatch(v === 'right'))} />}
        </Words>
        <Shown spec={spec} frames={frames} asked={asked} dwell={way === 'compute' ? 1300 : undefined} start={frames.length - 1} draw={(s) => <ListStage s={s} frames={frames} />} />
      </div>
    </div>
  )
}

function Subsets({ spec }: { spec: Of<'subsets'> }) {
  const [goal, setGoal] = useState(spec.goal)
  const frames = useMemo(() => subsetFrames(goal), [goal])
  return (
    <div className="am tm nm">
      <div className="tm-controls">
        <Stepper label="Wanted sum" value={goal} min={0} max={14} onChange={setGoal} />
      </div>
      <Shown spec={spec} frames={frames} asked={false} dwell={1200} start={frames.length - 1} draw={(s) => <ListStage s={s} frames={frames} />} />
    </div>
  )
}

const OPS: [ClimbAsk['op'], string][] = [['union', 'A ∪ B'], ['intersection', 'A ∩ B'], ['difference', 'A − B'], ['concatenation', 'A · B']]
function ClimbFigure({ spec }: { spec: Of<'climb'> }) {
  const [ask, setAsk] = useState<ClimbAsk>({ op: spec.op, a: spec.a, b: spec.b, notA: spec.notA, notB: spec.notB })
  const [asked, setAsked] = useState(false)
  const frames = useMemo(() => climbFrames(ask), [ask])
  const set = (p: Partial<ClimbAsk>) => {
    setAsked(true)
    setAsk((x) => ({ ...x, ...p }))
  }
  const side = (k: 'a' | 'b', n: 'notA' | 'notB') => (
    <span className="am-field tm-side">
      <span>{k.toUpperCase()} is</span>
      <Dropdown aria-label={`Class of ${k.toUpperCase()}`} value={ask[k]} onChange={(e) => set({ [k]: e.target.value as Cls })} options={CLASSES.map((c) => ({ value: c, label: CLASS_NAME[c] }))} />
      <button type="button" className="am-try" aria-pressed={!!ask[n]} title={`Use the complement of ${k.toUpperCase()}`} onClick={() => set({ [n]: !ask[n] })}>
        use {k.toUpperCase()}{'\u0304'}
      </button>
    </span>
  )
  return (
    <div className="am tm nm">
      <div className="tm-controls">
        <Choice label="Operation" value={ask.op} options={OPS} onChange={(op) => set({ op })} />
        {side('a', 'notA')}
        {side('b', 'notB')}
      </div>
      <Shown spec={spec} frames={frames} asked={asked} draw={(s) => <RingStage s={s} frames={frames} />} />
    </div>
  )
}

function RingsFigure({ spec }: { spec: Of<'rings'> }) {
  const [tab, setTab] = useState<'watch' | 'place'>('watch')
  const id = useId()
  const frames = useMemo(() => dropFrames(spec.drops), [spec])
  return (
    <div className="am tm nm">
      {spec.quiz && (
        <div className="am-bar">
          <Tabs label={spec.title} value={tab} options={[['watch', 'Watch'], ['place', 'Place them yourself']]} panel={id} onChange={setTab} />
        </div>
      )}
      <div id={id} role={spec.quiz ? 'tabpanel' : undefined} aria-label={spec.quiz ? (tab === 'watch' ? 'Watch' : 'Place them yourself') : undefined}>
        {tab === 'watch' ? <Shown spec={spec} frames={frames} asked={false} start={frames.length - 1} draw={(s) => <RingStage s={s} frames={frames} />} /> : <Place quiz={spec.quiz!} />}
      </div>
    </div>
  )
}
/** One language at a time: the reader presses the smallest ring that holds it. */
function Place({ quiz }: { quiz: NonNullable<Of<'rings'>['quiz']> }) {
  const [at, setAt] = useState(0)
  const [said, setSaid] = useState<{ ok: boolean; ring: string } | null>(null)
  const [first, setFirst] = useState(0)
  const [missed, setMissed] = useState(false)
  const reduced = usePrefersReduced()
  const q = quiz[at]
  const over = at >= quiz.length
  const chips = useMemo<Chip[]>(() => quiz.slice(0, at + (said?.ok ? 1 : 0)).map((x, i) => ({ id: String(i), label: x.label, ring: x.ring, tone: i === at ? 'now' : undefined })), [quiz, at, said])
  return (
    <div className="tm-place">
      <p className="am-ask" aria-live="polite">
        {over ? `Done: ${first} of ${quiz.length} at the first try.` : <>Press the smallest class that holds <code>{q.label}</code></>}
      </p>
      <Rings
        chips={chips}
        ms={reduced ? 0 : 420}
        onPick={(r) => {
          if (over || said?.ok) return
          const ok = r === q.ring
          if (ok && !missed) setFirst((n) => n + 1)
          if (!ok) setMissed(true)
          setSaid({ ok, ring: CLASS_NAME[r] })
        }}
      />
      <div aria-live="polite">
        {said && !over && (
          <div className="am-result" data-ok={said.ok}>
            <span>
              <b>{said.ok ? 'Right.' : `Not ${said.ring}.`}</b> {said.ok ? q.why : 'Try again: what must a machine remember here?'}
            </span>
            {said.ok && (
              <button type="button" className="am-btn" onClick={() => (setAt(at + 1), setSaid(null), setMissed(false))}>
                {at + 1 < quiz.length ? 'Next' : 'Finish'}
              </button>
            )}
          </div>
        )}
        {over && (
          <button type="button" className="am-btn" onClick={() => (setAt(0), setFirst(0), setSaid(null))}>
            Start again
          </button>
        )}
      </div>
    </div>
  )
}

function Gates({ spec }: { spec: Of<'gates'> }) {
  const [text, setText] = useState(spec.tries[0])
  const [draft, setDraft] = useState('')
  const [error, setError] = useState('')
  const [asked, setAsked] = useState(false)
  const id = useId()
  const frames = useMemo(() => gateFrames(parseGrammar(text)), [text])
  const run = (t: string) => {
    try {
      parseGrammar(t)
    } catch (e) {
      return setError((e as Error).message)
    }
    setError('')
    setAsked(true)
    setText(t)
  }
  return (
    <div className="am tm nm">
      <form
        className="am-run tm-grammar"
        onSubmit={(e) => {
          e.preventDefault()
          run(draft)
        }}
      >
        {spec.tries.map((t) => (
          <button key={t} type="button" className="am-try" aria-pressed={t === text} onClick={() => run(t)}>
            {t.replace(/->/g, '→')}
          </button>
        ))}
        <input className="am-input" value={draft} maxLength={70} onChange={(e) => setDraft(e.target.value)} placeholder="S -> aS | b, A -> a" aria-label="Your own grammar: rules with commas between them, capital letters are variables" aria-describedby={error ? id : undefined} autoComplete="off" autoCapitalize="off" spellCheck={false} />
        <button type="submit" className="am-btn">
          Check
        </button>
        {error && (
          <p className="am-error" id={id} role="alert">
            {error}
          </p>
        )}
      </form>
      <Shown spec={spec} frames={frames} asked={asked} start={frames.length - 1} draw={(s) => <GateStage s={s} frames={frames} />} />
    </div>
  )
}

function Stacks({ spec }: { spec: Of<'stacks'> }) {
  const [word, setWord] = useState(spec.tries[0])
  const [asked, setAsked] = useState(false)
  const frames = useMemo(() => stacksFrames(spec.machine, word), [spec, word])
  return (
    <div className="am tm nm">
      <Words alphabet={spec.machine.input} max={INPUT_MAX.stacks} tries={spec.tries} word={word} onRun={(w) => (setAsked(true), setWord(w))} />
      <Shown spec={spec} frames={frames} asked={asked} dwell={1400} draw={(s) => <StacksStage s={s} frames={frames} />} />
    </div>
  )
}

function Derive({ spec }: { spec: Of<'derive'> }) {
  const [goal, setGoal] = useState(spec.tries[0])
  const [asked, setAsked] = useState(false)
  const rules = useMemo(() => parseGrammar(spec.grammar), [spec])
  const frames = useMemo(() => deriveFrames(rules, spec.says, goal), [rules, spec, goal])
  return (
    <div className="am tm nm">
      <Words alphabet={terminals(rules)} max={INPUT_MAX.derive} tries={spec.tries} word={goal} empty={false} onRun={(w) => (setAsked(true), setGoal(w))} />
      <Shown spec={spec} frames={frames} asked={asked} dwell={1300} draw={(s) => <DeriveStage s={s} frames={frames} rules={rules} />} />
    </div>
  )
}

function Memory({ spec }: { spec: Of<'counters'> | Of<'queue'> }) {
  const [word, setWord] = useState(spec.tries[0])
  const [asked, setAsked] = useState(false)
  const frames = useMemo(() => (spec.show === 'queue' ? queueFrames(word) : counterFrames(spec.machine, word)), [spec, word])
  return (
    <div className="am tm nm">
      <Words alphabet={spec.show === 'queue' ? ['a', 'b', '#'] : spec.machine.input} max={INPUT_MAX[spec.show]} tries={spec.tries} word={word} onRun={(w) => (setAsked(true), setWord(w))} />
      <Shown spec={spec} frames={frames} asked={asked} dwell={1200} draw={(s) => <MemoryStage s={s} frames={frames} word={word} />} />
    </div>
  )
}

function Fold({ spec }: { spec: Of<'fold'> }) {
  const [goal, setGoal] = useState(spec.goal)
  const frames = useMemo(() => foldFrames(goal), [goal])
  return (
    <div className="am tm nm">
      <div className="tm-controls">
        <Stepper label="Walk to cell" value={goal} min={-4} max={3} onChange={setGoal} />
      </div>
      <Shown spec={spec} frames={frames} asked={false} start={frames.length - 1} draw={(s) => <FoldStage s={s} frames={frames} />} />
    </div>
  )
}

function Heads({ spec }: { spec: Of<'heads'> }) {
  const [word, setWord] = useState(spec.tries[0])
  const [asked, setAsked] = useState(false)
  const frames = useMemo(() => headsFrames(word), [word])
  return (
    <div className="am tm nm">
      <Words alphabet={['a', 'b', 'c']} max={INPUT_MAX.heads} tries={spec.tries} word={word} onRun={(w) => (setAsked(true), setWord(w))} />
      <Shown spec={spec} frames={frames} asked={asked} dwell={1100} draw={(s) => <HeadsStage s={s} frames={frames} word={word} />} />
    </div>
  )
}

function Turns({ spec }: { spec: Of<'turns'> }) {
  const [rows, setRows] = useState(spec.rows)
  const [who, setWho] = useState(0)
  const [asked, setAsked] = useState(false)
  const frames = useMemo(() => turnsFrames({ ...spec, rows: spec.together ? rows.map((r, i) => (i === who ? r : { label: r.label })) : rows }), [spec, rows, who])
  const labels = useMemo(() => spec.rows.map((r) => r.label), [spec])
  return (
    <div className="am tm nm">
      <div className="tm-controls">
        <span className="tm-where">
          <span>{spec.together ? 'The one that answers' : 'Change'}</span>
          <Choice label={spec.together ? 'The machine that answers' : 'The machine to change'} value={String(who)} options={labels.map((l, i) => [String(i), l])} onChange={(v) => (spec.together && setAsked(true), setWho(Number(v)))} />
        </span>
        <Stepper label={spec.together ? 'Moves it needs' : 'Moves until its yes (0: never)'} value={rows[who].yes ?? 0} min={spec.together ? 1 : 0} max={5} onChange={(v) => (setAsked(false), setRows(rows.map((r, i) => (i === who ? { label: r.label, yes: v || undefined } : r))))} />
      </div>
      <Shown spec={spec} frames={frames} asked={asked} dwell={1200} start={frames.length - 1} draw={(s) => <TurnsStage s={s} frames={frames} labels={labels} />} />
    </div>
  )
}

const SIFT_ASK = { divisor: 'The number n', square: 'The wanted square', digit: 'Digit', print: 'Strings to print' }
function SiftFigure({ spec }: { spec: Of<'sift'> }) {
  const [n, setN] = useState(spec.start)
  const frames = useMemo(() => siftFrames(spec.what, n), [spec, n])
  const [lo, hi] = SIFTS[spec.what]
  return (
    <div className="am tm nm">
      <div className="tm-controls">
        <Stepper label={SIFT_ASK[spec.what]} value={n} min={lo} max={hi} onChange={setN} />
      </div>
      <Shown spec={spec} frames={frames} asked={false} dwell={1000} start={frames.length - 1} draw={(s) => <ListStage s={s} frames={frames} />} />
    </div>
  )
}

function Cut({ spec }: { spec: Of<'cut'> }) {
  const [word, setWord] = useState(spec.tries[0])
  const [asked, setAsked] = useState(false)
  const frames = useMemo(() => (spec.b ? cutFrames(spec.a, spec.b, word) : starFrames(spec.a, word)), [spec, word])
  return (
    <div className="am tm nm">
      <Words alphabet={['a', 'b']} max={INPUT_MAX.cut} tries={spec.tries} word={word} onRun={(w) => (setAsked(true), setWord(w))} />
      <Shown spec={spec} frames={frames} asked={asked} dwell={1300} draw={(s) => <CutStage s={s} frames={frames} word={word} />} />
    </div>
  )
}
