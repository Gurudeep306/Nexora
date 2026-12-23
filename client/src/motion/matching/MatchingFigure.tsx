/*
  Nexora Motion, matching: the figure a lesson shows for "context-free or not".
  One small set of controls per figure, over the same stage and the library's
  Figure shell. Whatever the student changes is worked out again by rules.ts.
*/
import { useId, useMemo, useState, type ReactNode } from 'react'
import { Dropdown } from '@/components/sc/dropdown'
import { Figure } from '../Figure.tsx'
import { RunRow } from '../automata/RunRow.tsx'
import { MachineStage, Tape } from '../automata/MachineStage.tsx'
import type { Machine } from '../automata/machine.ts'
import type { MachineFrame } from '../automata/frames.ts'
import {
  closureFrames, countFrames, curveFrames, cutFrames, deterministicFrames, growFrames, jobFrames, lengthFrames, looseFrames, mirrorFrames, overlapFrames, pairFrames, prefixFrames, renameFrames, siftFrames, splitFrames, stepFrames, threeFrames, tourFrames, treeFrames,
  type Check, type Closure, type Deterministic, type Mirror,
} from './frames.ts'
import {
  allSplits, blockName, classes, condition, CURVE, CURVE_SETS, equalOn, EXP, IMAGES, isContextFree, killer, PUMP, RELS, relText, SET_OPS, shapeOf, shortestBlocks, splitOk, stackAccepts, JOB_LOOK,
  type CurveSet, type Image, type LengthSet, type Pair, type PrefixLanguage, type PumpId, type Rel, type SetOp, type Split,
} from './rules.ts'
import { MatchStage } from './MatchStage.tsx'
import { asLesson, type MatchFrame } from './picture.ts'
import { MAX_JUMP, MAX_REPEAT, MAX_STEP, MAX_WEIGHT, type MatchSpec } from './spec.ts'

type Of<F extends MatchSpec['figure']> = Extract<MatchSpec, { figure: F }>

/* ── Shared pieces ──────────────────────────────────────────────────────── */

function Show({ title, hint, frames, asked = false, end = false, dwell }: { title: string; hint?: string; frames: MatchFrame[]; asked?: boolean; end?: boolean; dwell?: number }) {
  const lesson = useMemo(() => asLesson(title, frames), [title, frames])
  return (
    <Figure
      lesson={lesson}
      caption={hint ?? ''}
      width="wide"
      start={end ? frames.length - 1 : 0}
      autoplay={asked}
      dwell={dwell}
      draw={(s) => <MatchStage frames={frames} index={s.step} speed={s.speed} still={s.paused} label={s.label} onSettled={s.onSettled} />}
    />
  )
}

function Tabs<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: [T, string][]; onChange: (v: T) => void }) {
  return (
    <div className="mt-seg-wrap">
      <span className="am-seg" role="group" aria-label={label}>
        {options.map(([v, text]) => (
          <button key={v} type="button" aria-pressed={v === value} onClick={() => onChange(v)}>
            {text}
          </button>
        ))}
      </span>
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
        <output aria-live="polite">{value < 0 ? `−${-value}` : value}</output>
        <button type="button" aria-label={`${label}: more`} disabled={value >= max} onClick={() => onChange(value + 1)}>
          +
        </button>
      </span>
    </span>
  )
}

/** The strings row; it only needs to know the symbols. */
const reads = (alphabet: string[]): Machine => ({ alphabet, states: [], start: '', accept: [], delta: {} })

function useWord(first: string) {
  const [word, setWord] = useState(first)
  const [asked, setAsked] = useState(false)
  return { word, asked, load: setWord, run: (w: string) => (setAsked(true), setWord(w)) }
}

const Language = ({ children }: { children: ReactNode }) => (
  <p className="am-language" aria-live="polite">
    {children}
  </p>
)

/* ── The figures ────────────────────────────────────────────────────────── */

function Count({ spec }: { spec: Of<'count'> }) {
  const [weights, setWeights] = useState(spec.weights)
  const [op, setOp] = useState(spec.op)
  const w = useWord(spec.tries[0])
  const b = useMemo(() => ({ syms: spec.syms, weights, op }), [spec.syms, weights, op])
  const frames = useMemo(() => countFrames(b, w.word), [b, w.word])
  return (
    <>
      <div className="am-vary">
        {spec.syms.map((c, i) => (
          <Stepper key={c} label={`each ${c}`} value={weights[i]} min={-MAX_WEIGHT} max={MAX_WEIGHT} onChange={(v) => setWeights(weights.map((x, k) => (k === i ? v : x)))} />
        ))}
        <Tabs label="The counter must end" value={op} options={[['=', 'at 0'], ['≠', 'not at 0'], ['>', 'above 0'], ['<', 'below 0']]} onChange={setOp} />
      </div>
      <Language>
        All strings{' '}
        <b>
          {blockName(spec.syms)} with {condition(b)}
        </b>
      </Language>
      <RunRow machine={reads(spec.syms)} tries={spec.tries} word={w.word} onRun={w.run} />
      <Show title={spec.title} hint={spec.hint} frames={frames} asked={w.asked} />
    </>
  )
}

const pairKey = (p: Pair) => p.join('-')
function LinkPicker({ syms, pairs, onChange, label }: { syms: string[]; pairs: Pair[]; onChange: (p: Pair[]) => void; label: string }) {
  const all = syms.flatMap((_, i) => syms.slice(i + 1).map((_s, k): Pair => [i, i + 1 + k]))
  return (
    <div className="mt-links" role="group" aria-label={label}>
      {all.map((p) => {
        const on = pairs.some((q) => pairKey(q) === pairKey(p))
        return (
          <button key={pairKey(p)} type="button" className="mt-chip" aria-pressed={on} onClick={() => onChange(on ? pairs.filter((q) => pairKey(q) !== pairKey(p)) : [...pairs, p])}>
            {syms[p[0]]} = {syms[p[1]]}
          </button>
        )
      })}
    </div>
  )
}

const rule = (syms: string[], pairs: Pair[]) => {
  const groups = classes(syms.length, pairs).filter((g) => g.length > 1)
  return groups.length ? groups.map((g) => g.map((i) => EXP[i]).join(' = ')).join(' and ') : 'no condition'
}

function Pairs({ spec }: { spec: Of<'pairs'> }) {
  const [pairs, setPairs] = useState(spec.pairs)
  const frames = useMemo(() => pairFrames(spec.syms, pairs), [spec.syms, pairs])
  return (
    <>
      <LinkPicker syms={spec.syms} pairs={pairs} onChange={setPairs} label="Blocks that must be equal" />
      <Language>
        All strings{' '}
        <b>
          {blockName(spec.syms)} with {rule(spec.syms, pairs)}
        </b>
      </Language>
      <Show title={spec.title} hint={spec.hint} frames={frames} end />
    </>
  )
}

function Three({ spec }: { spec: Of<'three'> }) {
  const [check, setCheck] = useState<Check>(spec.check)
  const w = useWord(spec.tries[0])
  const frames = useMemo(() => threeFrames(check, w.word), [check, w.word])
  return (
    <>
      <div className="am-vary">
        <span>The stack compares</span>
        <Tabs label="The stack compares" value={check} options={[['ab', 'a with b'], ['bc', 'b with c'], ['ac', 'a with c']]} onChange={setCheck} />
      </div>
      <RunRow machine={reads(['a', 'b', 'c'])} tries={spec.tries} word={w.word} onRun={w.run} />
      <Show title={spec.title} hint={spec.hint} frames={frames} asked={w.asked} />
    </>
  )
}

function MirrorFig({ spec }: { spec: Of<'mirror'> }) {
  const [mode, setMode] = useState<Mirror>(spec.start ?? 'reverse')
  const w = useWord(spec.tries[spec.start ?? 'reverse'][0])
  const frames = useMemo(() => mirrorFrames(mode, w.word), [mode, w.word])
  return (
    <>
      <Tabs
        label="Language"
        value={mode}
        options={[['reverse', 'Reverse'], ['copy', 'Copy'], ['differ', 'Not a copy']]}
        onChange={(m) => {
          setMode(m)
          w.load(spec.tries[m][0])
        }}
      />
      <RunRow machine={reads(['a', 'b'])} tries={spec.tries[mode]} word={w.word} onRun={w.run} />
      <Show title={spec.title} hint={spec.hint} frames={frames} asked={w.asked} />
    </>
  )
}

function Lengths({ spec }: { spec: Of<'lengths'> }) {
  const [set, setSet] = useState<LengthSet>(spec.set)
  const [step, setStep] = useState(spec.step)
  const frames = useMemo(() => lengthFrames(set, step), [set, step])
  return (
    <>
      <div className="am-vary">
        <Tabs label="Accepted lengths" value={set} options={[['primes', 'Primes'], ['squares', 'Squares'], ['powers', 'Powers of 2'], ['steps', '2, 5, 8, …']]} onChange={setSet} />
        <Stepper label="Try a step of" value={step} min={1} max={MAX_STEP} onChange={setStep} />
      </div>
      <Show title={spec.title} hint={spec.hint} frames={frames} end />
    </>
  )
}

function Pump({ spec }: { spec: Of<'pump'> }) {
  const [id, setId] = useState<PumpId>(spec.languages[0])
  const [own, setOwn] = useState(false)
  const l = PUMP[id]
  const [s, setS] = useState<Split>({ at: 3, v: 1, x: 0, y: 1 })
  const [found, setFound] = useState<{ good: number; all: number } | null>(null)
  const frames = useMemo(() => (own ? splitFrames(l, s) : tourFrames(l)), [own, l, s])
  const change = (patch: Partial<Split>) => {
    const next = { ...s, ...patch }
    if (splitOk(l, next)) setS(next)
  }
  const can = (patch: Partial<Split>) => splitOk(l, { ...s, ...patch })
  const knob = (k: keyof Split, label: string) => <Stepper key={k} label={label} value={s[k]} min={can({ [k]: s[k] - 1 }) ? s[k] - 1 : s[k]} max={can({ [k]: s[k] + 1 }) ? s[k] + 1 : s[k]} onChange={(v) => change({ [k]: v })} />
  return (
    <>
      <div className="am-bar">
        <Tabs label="Who cuts the string" value={own ? 'own' : 'tour'} options={[['tour', 'Watch the window'], ['own', 'Cut it yourself']]} onChange={(v) => setOwn(v === 'own')} />
        <Tabs
          label="Language"
          value={id}
          options={spec.languages.map((x): [PumpId, string] => [x, PUMP[x].name])}
          onChange={(x) => {
            setId(x)
            setS({ at: PUMP[x].p - 1, v: 1, x: 0, y: 1 })
            setFound(null)
          }}
        />
      </div>
      {own && (
        <>
          <Language>
            Find a split of <b>{l.word}</b> that survives every repeat. The window may hold {l.p} symbols.
          </Language>
          <div className="am-vary">
            {knob('at', 'Window starts after')}
            {knob('v', 'length of v')}
            {knob('x', 'length of x')}
            {knob('y', 'length of y')}
          </div>
        </>
      )}
      <Show title={spec.title} hint={spec.hint} frames={frames} end={own} />
      {own && (
        <div className="am-actions">
          <button
            type="button"
            className="am-btn"
            onClick={() => {
              const all = [...allSplits(l)]
              setFound({ good: all.filter((x) => killer(l, x) === null).length, all: all.length })
            }}
          >
            Try every split for me
          </button>
        </div>
      )}
      {own && found && (
        <p className="am-result" role="status">
          <b>
            {found.good} of {found.all} splits survive.
          </b>{' '}
          {found.good ? 'One survivor is enough for the opponent, so the lemma proves nothing here.' : `So the opponent has no good move, and ${l.name} is not context-free.`}
        </p>
      )}
    </>
  )
}

function Tree({ spec }: { spec: Of<'tree'> }) {
  const [i, setI] = useState(spec.repeat)
  const frames = useMemo(() => treeFrames(i, spec.letters), [i, spec.letters])
  return (
    <>
      <div className="am-vary">
        <Stepper label="Copies of v and y" value={i} min={0} max={MAX_REPEAT} onChange={setI} />
      </div>
      <Show title={spec.title} hint={spec.hint} frames={frames} end />
    </>
  )
}

const CLOSURE: Record<Closure, string> = { union: 'Union', concat: 'Concatenation', star: 'Star', meet: 'Intersection', complement: 'Complement' }
function ClosureFig({ spec }: { spec: Of<'closure'> }) {
  const [op, setOp] = useState<Closure>(spec.ops[0])
  const frames = useMemo(() => closureFrames(op), [op])
  return (
    <>
      <Tabs label="Operation" value={op} options={spec.ops.map((o): [Closure, string] => [o, CLOSURE[o]])} onChange={setOp} />
      <Show title={spec.title} hint={spec.hint} frames={frames} end />
    </>
  )
}

const PARITY: Machine = { alphabet: ['a', 'b'], states: [{ id: 'even', at: [0, 0] }, { id: 'odd', at: [1.5, 0] }], start: 'even', accept: ['even'], delta: { even: { a: 'odd', b: 'even' }, odd: { a: 'even', b: 'odd' } } }
const NOT_PARITY: Machine = { ...PARITY, accept: ['odd'] }

function InStep({ spec }: { spec: Of<'step'> }) {
  const [op, setOp] = useState<'∩' | '−'>('∩')
  const w = useWord(spec.tries[0])
  const frames = useMemo(() => stepFrames(op, w.word), [op, w.word])
  const lesson = useMemo(() => asLesson(spec.title, frames), [spec.title, frames])
  // The stack alone: the verdict stands on the tape.
  const stack = useMemo(() => frames.map((f): MatchFrame => ({ ...f, stamp: undefined })), [frames])
  const machine = op === '∩' ? PARITY : NOT_PARITY
  const states = useMemo(() => frames.map((f, i): MachineFrame => ({ title: f.title, active: [f.state], lit: f.sym ? [`${frames[i - 1].state}|${f.sym}|${f.state}`] : undefined })), [frames])
  return (
    <>
      <div className="am-bar">
        <Tabs label="Operation" value={op} options={[['∩', 'L ∩ R'], ['−', 'L − R']]} onChange={setOp} />
      </div>
      <Language>
        L is <b>aⁿbⁿ</b>, checked by a PDA. R is <b>an even number of a’s</b>, checked by a DFA.
      </Language>
      <RunRow machine={PARITY} tries={spec.tries} word={w.word} onRun={w.run} />
      <Figure
        lesson={lesson}
        caption={spec.hint ?? ''}
        width="wide"
        autoplay={w.asked}
        dwell={1100}
        draw={(s) => {
          const f = frames[s.step]
          return (
            <>
              <Tape cells={[...w.word]} read={f.read} verdict={f.stamp ? (f.stamp.ok ? 'accept' : 'reject') : undefined} />
              <div className="am-pair">
                <div className="am-side">
                  <p className="am-side-name">PDA for L</p>
                  <MatchStage frames={stack} index={s.step} speed={s.speed} still={s.paused} label={`The stack: ${f.pic.stack!.items.join(' ') || 'empty'}`} />
                </div>
                <div className="am-side">
                  <p className="am-side-name">{op === '∩' ? 'DFA for R' : 'DFA for “not R”'}</p>
                  <MachineStage machine={machine} frames={states} index={s.step} speed={s.speed} still={s.paused} label={`The DFA is in ${f.state}`} onSettled={s.onSettled} />
                </div>
              </div>
            </>
          )
        }}
      />
    </>
  )
}
function Overlap({ spec }: { spec: Of<'overlap'> }) {
  const [l, setL] = useState<Rel>(spec.left)
  const [r, setR] = useState<Rel>(spec.right)
  const [op, setOp] = useState<SetOp>(spec.op)
  const frames = useMemo(() => overlapFrames(l, r, op), [l, r, op])
  const options = RELS.map((x) => ({ value: x, text: relText(x) }))
  return (
    <>
      <div className="am-vary">
        <Dropdown className="mt-pick" aria-label="First language" value={l} options={options} onChange={(e) => setL(e.target.value as Rel)} />
        <Tabs label="Operation" value={op} options={SET_OPS.map((o): [SetOp, string] => [o, o])} onChange={setOp} />
        <Dropdown className="mt-pick" aria-label="Second language" value={r} options={options} onChange={(e) => setR(e.target.value as Rel)} />
      </div>
      <Show title={spec.title} hint={spec.hint} frames={frames} end />
    </>
  )
}

function Prefix({ spec }: { spec: Of<'prefix'> }) {
  const [lang, setLang] = useState<PrefixLanguage>(spec.language)
  const w = useWord(spec.tries[0])
  const frames = useMemo(() => prefixFrames(lang, w.word), [lang, w.word])
  return (
    <>
      {lang === 'marker' ? (
        <Language>
          L: all strings <b>w c wᴿ</b> with w over 0 and 1
        </Language>
      ) : (
        <Tabs label="Language" value={lang} options={[['equal', 'Equal a’s and b’s'], ['blocks', 'aⁿbⁿ']]} onChange={setLang} />
      )}
      <RunRow machine={reads(lang === 'marker' ? ['0', '1', 'c'] : ['a', 'b'])} tries={spec.tries} word={w.word} onRun={w.run} />
      <Show title={spec.title} hint={spec.hint} frames={frames} asked={w.asked} />
    </>
  )
}

function Curve({ spec }: { spec: Of<'curve'> }) {
  const [set, setSet] = useState<CurveSet>(spec.set)
  const [step, setStep] = useState(spec.step)
  const frames = useMemo(() => curveFrames(set, step), [set, step])
  // A jump of nothing is no jump, so the last one left cannot go to 0.
  const knob = (k: 0 | 1, label: string) => <Stepper label={label} value={step[k]} min={step[1 - k] ? 0 : 1} max={MAX_JUMP} onChange={(v) => setStep(k ? [step[0], v] : [v, step[1]])} />
  return (
    <>
      <Tabs label="Condition on aⁱbʲ" value={set} options={CURVE_SETS.map((x): [CurveSet, string] => [x, CURVE[x].name])} onChange={setSet} />
      <div className="am-vary">
        <span>One jump adds</span>
        {knob(0, 'a’s')}
        {knob(1, 'b’s')}
      </div>
      <Show title={spec.title} hint={spec.hint} frames={frames} end />
    </>
  )
}

function Loose({ spec }: { spec: Of<'loose'> }) {
  const w = useWord(spec.tries[0])
  const frames = useMemo(() => looseFrames(w.word), [w.word])
  return (
    <>
      <Language>
        L: all strings <b>aⁱbʲcᵏdˡ</b> where, if there is an a, <b>j = k = ℓ</b>
      </Language>
      <RunRow machine={reads(['a', 'b', 'c', 'd'])} tries={spec.tries} word={w.word} onRun={w.run} />
      <Show title={spec.title} hint={spec.hint} frames={frames} asked={w.asked} />
    </>
  )
}

const DETERMINISTIC: Record<Deterministic, string> = { swap: 'Complement', guess: 'With guesses', union: 'Union', reverse: 'Reversal' }
function DeterministicFig({ spec }: { spec: Of<'deterministic'> }) {
  const [op, setOp] = useState<Deterministic>(spec.ops[0])
  const frames = useMemo(() => deterministicFrames(op), [op])
  return (
    <>
      <Tabs label="What to look at" value={op} options={spec.ops.map((o): [Deterministic, string] => [o, DETERMINISTIC[o]])} onChange={setOp} />
      <Show title={spec.title} hint={spec.hint} frames={frames} end />
    </>
  )
}

function Rename({ spec }: { spec: Of<'rename'> }) {
  const [a, setA] = useState<Image>(spec.a)
  const [b, setB] = useState<Image>(spec.b)
  const frames = useMemo(() => renameFrames(a, b), [a, b])
  const pick = (letter: string, value: Image, set: (v: Image) => void) => (
    <span className="mt-swap">
      <span>h({letter}) =</span>
      <Tabs label={`Write for ${letter}`} value={value} options={IMAGES.map((x): [Image, string] => [x, x || 'ε'])} onChange={set} />
    </span>
  )
  return (
    <>
      <div className="am-vary">
        {pick('a', a, setA)}
        {pick('b', b, setB)}
      </div>
      <Show title={spec.title} hint={spec.hint} frames={frames} end />
    </>
  )
}

function Grow({ spec }: { spec: Of<'grow'> }) {
  const [times, setTimes] = useState(spec.times)
  const frames = useMemo(() => growFrames(spec.v, spec.y, spec.x, times), [spec, times])
  return (
    <>
      <div className="am-vary">
        <Stepper label="Uses of the rule" value={times} min={1} max={MAX_REPEAT} onChange={setTimes} />
      </div>
      <Show title={spec.title} hint={spec.hint} frames={frames} />
    </>
  )
}

function Sift({ spec }: { spec: Of<'sift'> }) {
  const frames = useMemo(() => siftFrames(spec.from, spec.words, spec.filter, spec.left), [spec])
  return <Show title={spec.title} hint={spec.hint} frames={frames} />
}

function Cutoff({ spec }: { spec: Of<'cutoff'> }) {
  const [n, setN] = useState(spec.n)
  const [least, setLeast] = useState(spec.least)
  const frames = useMemo(() => cutFrames(n, least), [n, least])
  return (
    <>
      <div className="am-vary">
        <Stepper label="n" value={n} min={2} max={4} onChange={setN} />
        <Tabs label="R" value={String(least)} options={[['1', 'R = bb*'], ['0', 'R = b*']]} onChange={(v) => setLeast(v === '1' ? 1 : 0)} />
      </div>
      <Show title={spec.title} hint={spec.hint} frames={frames} />
    </>
  )
}

/* ── Build it yourself ──────────────────────────────────────────────────── */

const JOBS: [string, string][] = [['2', 'push 2'], ['1', 'push 1'], ['0', 'ignore'], ['-1', 'pop 1'], ['-2', 'pop 2']]

function Jobs({ spec }: { spec: Of<'jobs'> }) {
  const { syms, answer } = spec
  const [jobs, setJobs] = useState<number[]>(() => syms.map(() => 0))
  const [wrong, setWrong] = useState<string | null | undefined>(undefined)
  const [watch, setWatch] = useState(false)
  const exps = useMemo(() => syms.map((c) => [...(wrong ?? '')].filter((x) => x === c).length), [syms, wrong])
  const frames = useMemo(() => jobFrames(syms, jobs, exps), [syms, jobs, exps])
  const mine = wrong != null && stackAccepts(jobs, exps)
  return (
    <>
      <p className="am-ask">{spec.ask}</p>
      <div className="mt-jobs">
        {syms.map((c, i) => (
          <div key={c} className="mt-job">
            <b>On each {c}</b>
            <Tabs
              label={`On each ${c}`}
              value={String(jobs[i])}
              options={JOBS}
              onChange={(v) => {
                setJobs(jobs.map((x, k) => (k === i ? Number(v) : x)))
                setWrong(undefined)
                setWatch(false)
              }}
            />
          </div>
        ))}
      </div>
      <div className="am-actions">
        <button
          type="button"
          className="am-btn am-btn-main"
          onClick={() => {
            setWatch(false)
            setWrong(shortestBlocks(syms, (e) => stackAccepts(jobs, e) !== stackAccepts(answer, e), JOB_LOOK))
          }}
        >
          Check
        </button>
      </div>
      <Verdicts hint={spec.hint}>
        {wrong === undefined ? null : wrong === null ? (
          <Right text="Your PDA gives the right answer for every string." />
        ) : (
          <Wrong word={wrong}>
            your PDA {mine ? 'accepts' : 'rejects'} it, but it should be {mine ? 'rejected' : 'accepted'}.
            <button type="button" className="am-btn" onClick={() => setWatch(true)}>
              Watch it
            </button>
          </Wrong>
        )}
      </Verdicts>
      {watch && <Show title="Your PDA" hint={`Your PDA on ${wrong || 'the empty string'}`} frames={frames} />}
    </>
  )
}

function Meet({ spec }: { spec: Of<'meet'> }) {
  const { syms, answer } = spec
  const [mine, setMine] = useState<[Pair[], Pair[]]>([[], []])
  const [checked, setChecked] = useState(false)
  const goal = answer.flat()
  const shapes = mine.map((p) => shapeOf(syms.length, p))
  const bad = shapes.findIndex((s) => !isContextFree(s))
  const wrong = shortestBlocks(syms, (e) => mine.every((p) => equalOn(e, p)) !== equalOn(e, goal), 2 * syms.length)
  const set = (k: 0 | 1) => (p: Pair[]) => {
    setMine(k ? [mine[0], p] : [p, mine[1]])
    setChecked(false)
  }
  return (
    <>
      <p className="am-ask">{spec.ask}</p>
      <div className="mt-two">
        {([0, 1] as const).map((k) => (
          <div key={k} className="mt-side">
            <span>L{k ? '₂' : '₁'}: {rule(syms, mine[k])}</span>
            <LinkPicker syms={syms} pairs={mine[k]} onChange={set(k)} label={`Conditions of L${k + 1}`} />
          </div>
        ))}
      </div>
      <div className="am-actions">
        <button type="button" className="am-btn am-btn-main" onClick={() => setChecked(true)}>
          Check
        </button>
      </div>
      <Verdicts hint={spec.hint}>
        {!checked ? null : bad >= 0 ? (
          <span>
            <b>Not allowed.</b> L{bad ? '₂' : '₁'} is not context-free itself: {shapes[bad].kind === 'three' ? 'three blocks hang together' : 'its arcs cross'}.
          </span>
        ) : wrong !== null ? (
          <Wrong word={wrong}>it is in both of your languages, but not in the one we want.</Wrong>
        ) : (
          <Right text="Two context-free languages, and their intersection is not context-free." />
        )}
      </Verdicts>
    </>
  )
}

function Verdicts({ children, hint }: { children: ReactNode; hint?: string }) {
  return <div aria-live="polite">{children ? <div className="am-result">{children}</div> : hint ? <p className="am-language">Hint: {hint}</p> : null}</div>
}
const Right = ({ text }: { text: string }) => (
  <span className="mt-ok">
    <b>Correct.</b> {text}
  </span>
)
const Wrong = ({ word, children }: { word: string; children: ReactNode }) => (
  <span className="mt-no">
    <b>Not yet.</b> The shortest string it gets wrong is <code>{word || 'ε'}</code>: {children}
  </span>
)

const FIGURES: { [F in MatchSpec['figure']]: (p: { spec: Of<F> }) => ReactNode } = {
  count: Count, pairs: Pairs, three: Three, mirror: MirrorFig, lengths: Lengths, pump: Pump, tree: Tree, closure: ClosureFig, step: InStep, overlap: Overlap, prefix: Prefix,
  curve: Curve, loose: Loose, deterministic: DeterministicFig, rename: Rename, grow: Grow, sift: Sift, cutoff: Cutoff, jobs: Jobs, meet: Meet,
}

export function MatchingFigure({ spec }: { spec: MatchSpec }) {
  const id = useId()
  const Fig = FIGURES[spec.figure] as (p: { spec: MatchSpec }) => ReactNode
  return (
    <div className="am nm" data-figure={spec.figure} id={id}>
      <Fig spec={spec} />
    </div>
  )
}
