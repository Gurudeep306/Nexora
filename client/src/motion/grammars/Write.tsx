/*
  Nexora Motion, grammars: write it yourself. Check compares every string up
  to a length with the answer and gives back the shortest one that is wrong,
  which the reader can watch their own grammar make.
*/
import { useId, useMemo, useState } from 'react'
import { Figure } from '../Figure.tsx'
import { asLesson } from '../automata/frames.ts'
import { checkGrammar, type Verdict } from './check.ts'
import { GrammarStage } from './GrammarStage.tsx'
import type { Grammar } from './grammar.ts'
import type { GrammarSpec } from './spec.ts'
import { deriveFrames, twoTreeFrames } from './views.ts'

export function Write({ spec }: { spec: GrammarSpec }) {
  const [text, setText] = useState('')
  const [seen, setSeen] = useState<{ verdict: Verdict; grammar?: Grammar } | null>(null)
  const [watch, setWatch] = useState(false)
  const [answer, setAnswer] = useState(false)
  const id = useId()
  const v = seen?.verdict
  const word = v && (v.kind === 'wrong' || v.kind === 'trees') ? v.word : null

  return (
    <div className="am gm nm">
      <p className="am-ask">{spec.ask}</p>
      <div className="gm-own">
        <textarea
          className="gm-area"
          value={text}
          onChange={(e) => {
            setText(e.target.value)
            setSeen(null)
            setWatch(false)
          }}
          placeholder="S ->"
          aria-label="Your grammar, one variable per line"
          aria-describedby={`${id}-tip`}
          spellCheck={false}
          autoCapitalize="off"
        />
        <p className="gm-tip" id={`${id}-tip`}>
          One line for each variable, like <code>S -&gt; aSb | eps</code>, where <code>eps</code> is the empty string. The first line is the start.
        </p>
      </div>
      <div className="am-actions">
        <button
          type="button"
          className="am-btn am-btn-main"
          onClick={() => {
            setWatch(false)
            setSeen(checkGrammar(spec, text))
          }}
        >
          Check
        </button>
        {seen && (
          <button type="button" className="am-btn" aria-pressed={answer} onClick={() => setAnswer(!answer)}>
            {answer ? 'Hide the answer' : 'Show an answer'}
          </button>
        )}
      </div>
      <div aria-live="polite">
        {v && (
          <div className="am-result" data-ok={v.kind === 'right' ? 'true' : v.kind === 'unread' ? undefined : 'false'}>
            {v.kind === 'unread' && (
              <span>
                <b>Not read yet.</b> {v.say}
              </span>
            )}
            {v.kind === 'wrong' && (
              <span>
                <b>Not yet.</b> The shortest string it gets wrong is <code>{v.word || 'ε'}</code>: your grammar {v.makes ? 'makes it, but it is not in the language.' : 'cannot make it, but it is in the language.'}
              </span>
            )}
            {v.kind === 'form' && (
              <span>
                <b>Right language, wrong form.</b> <code>{v.rule}</code> is neither two variables nor one terminal.
              </span>
            )}
            {v.kind === 'trees' && (
              <span>
                <b>Right language, but ambiguous.</b> <code>{v.word || 'ε'}</code> has two parse trees.
              </span>
            )}
            {v.kind === 'cycle' && (
              <span>
                <b>Right language, but ambiguous.</b> {v.variable} can turn back into {v.variable} alone, so one string has endless trees.
              </span>
            )}
            {v.kind === 'right' && (
              <span>
                <b>Correct.</b> It agrees with the language on every string of up to {v.upto} symbols{spec.also === 'one-tree' ? ', and each has one tree' : spec.also === 'cnf' ? ', and it is in Chomsky normal form' : ''}.
              </span>
            )}
            {!watch && ((v.kind === 'wrong' && v.makes) || v.kind === 'trees') && (
              <span>
                <button type="button" className="am-btn" onClick={() => setWatch(true)}>
                  Watch it
                </button>
              </span>
            )}
          </div>
        )}
        {!v && spec.clue && <p className="am-language">Hint: {spec.clue}</p>}
        {seen && answer && (
          <p className="am-language">
            One answer: <b className="gm-mono">{spec.rules!.join('; ')}</b>
          </p>
        )}
      </div>
      {watch && word !== null && seen?.grammar && <Watch grammar={seen.grammar} word={word} two={v!.kind === 'trees'} />}
    </div>
  )
}

function Watch({ grammar, word, two }: { grammar: Grammar; word: string; two: boolean }) {
  const frames = useMemo(() => (two ? twoTreeFrames(grammar, [...word]) : deriveFrames(grammar, [...word])), [grammar, word, two])
  const lesson = useMemo(() => asLesson('Your grammar', frames), [frames])
  return <Figure lesson={lesson} caption="Your grammar at work." width="wide" draw={(s) => <GrammarStage frames={frames} index={s.step} speed={s.speed} still={s.paused} label={s.label} onSettled={s.onSettled} />} />
}
