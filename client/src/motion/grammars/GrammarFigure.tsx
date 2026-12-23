/*
  Nexora Motion, grammars: the figure a lesson shows (docs/ui/grammars.md).
  The reader's own case goes in through a string, a number or a whole grammar;
  the same functions that drew ours then draw theirs. Play, the scrubber, keys
  and speed are the library's Figure shell.
*/
import { useId, useMemo, useState } from 'react'
import { Figure } from '../Figure.tsx'
import { asLesson } from '../automata/frames.ts'
import { FillTable } from './FillTable.tsx'
import { GrammarStage } from './GrammarStage.tsx'
import { Write } from './Write.tsx'
import { parseGrammar, ruleText, symbols } from './grammar.ts'
import { nestRules } from './more.ts'
import type { GrammarFrame } from './scene.ts'
import { framesOf, frameProblems, grammarOf, inputOf, lettersOf, LIMITS, maxWord, type GrammarInput, type GrammarSpec } from './spec.ts'
import { firstAmbiguous } from './views.ts'

export function GrammarFigure({ spec }: { spec: GrammarSpec }) {
  if (spec.view === 'write') return <Write spec={spec} />
  if (spec.view === 'fill') return <FillTable spec={spec} />
  return <Shown spec={spec} />
}

const TAKES_WORD = ['derive', 'search', 'plane', 'charge', 'two-trees', 'blocks', 'cyk', 'order']

function Shown({ spec }: { spec: GrammarSpec }) {
  const [input, setInput] = useState<GrammarInput>(() => inputOf(spec))
  // The reader asked for this run: it plays at once, even where figures do not start by themselves (../inView.ts).
  const [asked, setAsked] = useState(false)
  const frames = useMemo(() => framesOf(spec, input), [spec, input])
  const lesson = useMemo(() => asLesson(spec.title, frames), [spec.title, frames])
  const set = (patch: Partial<GrammarInput>) => {
    setAsked(true)
    setInput((x) => ({ ...x, ...patch }))
  }
  const setCount = (k: number, v: number) => set({ counts: input.counts.map((x, i) => (i === k ? v : x)) })

  return (
    <div className="am gm nm">
      {TAKES_WORD.includes(spec.view) && <Word spec={spec} word={input.word} onWord={(word) => set({ word })} />}
      {spec.orders && <Choice label="Order" value={input.flag} options={[[false, 'Leftmost first'], [true, 'Rightmost first']]} onChange={(flag) => set({ flag })} />}
      {spec.view === 'tally' && (
        <div className="am-vary">
          {spec.tally!.uses.map((u, k) => (
            <Stepper key={u.rule} label={u.rule} mono value={input.counts[k]} min={0} max={LIMITS.uses} onChange={(v) => setCount(k, v)} />
          ))}
        </div>
      )}
      {spec.view === 'pairs' && (
        <div className="am-bar">
          <Choice label="Grammar" mono value={input.flag} options={[[true, 'S → 0S0 | 00'], [false, 'S → 0S1 | 01']]} onChange={(flag) => set({ flag })} />
          <Stepper label="Pairs" value={input.n} min={LIMITS.pairs[0]} max={LIMITS.pairs[1]} onChange={(n) => set({ n })} />
        </div>
      )}
      {spec.view === 'splits' && (
        <div className="am-vary">
          <Stepper label="Number of +" value={input.n} min={LIMITS.splits[0]} max={LIMITS.splits[1]} onChange={(n) => set({ n })} />
        </div>
      )}
      {spec.view === 'cnf-tree' && (
        <div className="am-bar">
          <Stepper label="Length of the string" value={input.n} min={LIMITS.leaves[0]} max={LIMITS.leaves[1]} onChange={(n) => set({ n })} />
          <Choice label="Shape" value={input.flag} options={[[false, 'Balanced'], [true, 'Leaning']]} onChange={(flag) => set({ flag })} />
        </div>
      )}
      {spec.view === 'overlap' && (
        <div className="am-vary">
          {['i', 'j', 'k'].map((name, k) => (
            <Stepper key={name} label={`${name} (${'abc'[k]}’s)`} value={input.counts[k]} min={k === 1 ? 1 : 0} max={LIMITS.each} onChange={(v) => setCount(k, v)} />
          ))}
        </div>
      )}
      {(spec.view === 'order' || spec.view === 'nests') && (
        <div className="am-seg" role="group" aria-label={spec.view === 'order' ? 'Grammar' : 'Relation'} style={{ justifySelf: 'start' }}>
          {spec.grammars!.map((g) => (
            <button key={g.name} type="button" aria-pressed={g.rules.join() === input.rules!.join()} onClick={() => set({ rules: g.rules })}>
              {g.name}
            </button>
          ))}
        </div>
      )}
      {spec.view === 'nests' && (
        <div className="am-vary">
          {nestRules(parseGrammar(input.rules!)).map((r, k) => (
            <Stepper key={ruleText(r)} label={ruleText(r)} mono value={input.counts[k]} min={0} max={LIMITS.uses} onChange={(v) => setCount(k, v)} />
          ))}
        </div>
      )}
      {spec.view === 'height' && (
        <div className="am-bar">
          <Stepper label="Height" value={input.n} min={LIMITS.height[0]} max={LIMITS.height[1]} onChange={(n) => set({ n })} />
          <Choice label="Shape" value={input.flag} options={[[false, 'Fullest'], [true, 'Thinnest']]} onChange={(flag) => set({ flag })} />
        </div>
      )}
      {(spec.view === 'simplify' || spec.view === 'loops') && <Grammars spec={spec} rules={input.rules!} onRules={(rules) => set({ rules })} />}
      <Figure
        lesson={lesson}
        caption={spec.hint ?? ''}
        width="wide"
        autoplay={asked}
        dwell={asked ? 1500 : undefined}
        draw={(s) => <GrammarStage frames={frames} index={s.step} speed={s.speed} still={s.paused} label={s.label} onSettled={s.onSettled} />}
      />
    </div>
  )
}

/** Strings to try, and a field for the reader's own. */
function Word({ spec, word, onWord }: { spec: GrammarSpec; word: string; onWord: (w: string) => void }) {
  const [draft, setDraft] = useState('')
  const [error, setError] = useState('')
  const [note, setNote] = useState('')
  const id = useId()
  const letters = lettersOf(spec)
  const max = maxWord(spec)
  const run = (w: string) => {
    setError('')
    setNote('')
    onWord(w)
  }
  return (
    <form
      className="am-run"
      onSubmit={(e) => {
        e.preventDefault()
        const w = draft.replace(/\s|ε/g, '')
        const s = symbols(w, spec.tokens)
        if (s.some((c) => !letters.includes(c))) return setError(spec.view === 'order' ? `Use only digits and ${letters.filter((c) => !/\d/.test(c)).join(', ')}.` : `Use only ${letters.join(', ')}.`)
        if (s.length > max) return setError(`Use at most ${max} symbols.`)
        if (spec.view === 'cyk' && !s.length) return setError('Type at least one symbol. A grammar in CNF never makes ε.')
        run(w)
      }}
    >
      {spec.tries!.map((w) => (
        <button key={w} type="button" className="am-try" aria-pressed={w === word} onClick={() => run(w)}>
          {w || 'ε (empty)'}
        </button>
      ))}
      <span className="gm-type">
        <input className="am-input" value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Your own string" aria-label={spec.view === 'order' ? 'Your own expression' : `Your own string of ${letters.join(', ')}`} aria-describedby={error ? id : undefined} autoComplete="off" autoCapitalize="off" spellCheck={false} />
        <button type="submit" className="am-btn">
          Run
        </button>
      </span>
      {spec.view === 'two-trees' && (
        <button
          type="button"
          className="am-btn"
          onClick={() => {
            const w = firstAmbiguous(grammarOf(spec), max)
            if (w) {
              run(w.join(''))
              setNote(`${w.join('') || 'ε'} is the shortest string with two trees.`)
            } else setNote(`No string of up to ${max} symbols has two trees.`)
          }}
        >
          Find the shortest
        </button>
      )}
      {error && (
        <p className="am-error" id={id} role="alert">
          {error}
        </p>
      )}
      {note && (
        <p className="am-language" role="status">
          {note}
        </p>
      )}
    </form>
  )
}

/** Grammars to choose from, and a field for the reader's own. */
function Grammars({ spec, rules, onRules }: { spec: GrammarSpec; rules: string[]; onRules: (r: string[]) => void }) {
  const [own, setOwn] = useState(false)
  const [draft, setDraft] = useState(rules.join('\n'))
  const [error, setError] = useState('')
  const id = useId()
  const run = () => {
    const lines = draft.split(/[\n;]/)
    try {
      const frames: GrammarFrame[] = framesOf(spec, { ...inputOf(spec), rules: lines })
      if (frameProblems(frames).length) return setError('This grammar grows too large to draw. Use shorter right sides.')
      setError('')
      onRules(lines)
    } catch (e) {
      setError((e as Error).message)
    }
  }
  return (
    <div className="gm-own">
      <div className="am-seg" role="group" aria-label="Grammar" style={{ justifySelf: 'start' }}>
        {spec.grammars!.map((g) => (
          <button
            key={g.name}
            type="button"
            aria-pressed={!own && g.rules.join() === rules.join()}
            onClick={() => {
              setOwn(false)
              setError('')
              onRules(g.rules)
            }}
          >
            {g.name}
          </button>
        ))}
        <button type="button" aria-pressed={own} onClick={() => setOwn(true)}>
          Your own
        </button>
      </div>
      {own && (
        <>
          <textarea className="gm-area" rows={Math.max(4, draft.split('\n').length)} value={draft} onChange={(e) => setDraft(e.target.value)} aria-label="Your own grammar, one variable per line" aria-describedby={`${id}-tip`} spellCheck={false} autoCapitalize="off" />
          <p className="gm-tip" id={`${id}-tip`}>
            One line for each variable, like <code>S -&gt; aSb | eps</code>. Capital letters are variables. The first line is the start.
          </p>
          <div className="am-actions">
            <button type="button" className="am-btn" onClick={run}>
              Run
            </button>
          </div>
          {error && (
            <p className="am-error" role="alert">
              {error}
            </p>
          )}
        </>
      )}
    </div>
  )
}

function Stepper({ label, value, min, max, mono, onChange }: { label: string; value: number; min: number; max: number; mono?: boolean; onChange: (v: number) => void }) {
  return (
    <span className="am-field" role="group" aria-label={label}>
      <span className={mono ? 'gm-mono' : undefined}>{label}</span>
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

function Choice<T extends boolean>({ label, value, options, mono, onChange }: { label: string; value: T; options: [T, string][]; mono?: boolean; onChange: (v: T) => void }) {
  return (
    <span className="am-seg" role="group" aria-label={label} style={{ justifySelf: 'start' }}>
      {options.map(([v, text]) => (
        <button key={text} type="button" className={mono ? 'gm-mono' : undefined} aria-pressed={v === value} onClick={() => onChange(v)}>
          {text}
        </button>
      ))}
    </span>
  )
}
