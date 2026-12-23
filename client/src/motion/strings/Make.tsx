/*
  Nexora Motion, strings and languages: make it yourself. The reader writes a
  small set L so that L* is the language asked for. The check is exact
  (rules.ts, starDifference), and a wrong set is answered with the shortest
  string it gets wrong, which the reader can watch being cut.
*/
import { useMemo, useState } from 'react'
import { cutFrames } from './frames.ts'
import { show, showSet, spare, starDifference } from './rules.ts'
import { SetField } from './SetField.tsx'
import { LIMITS, type StringsSpec } from './spec.ts'
import { Shown } from './Shown.tsx'

type Verdict = { kind: 'none' } | { kind: 'wrong'; word: string; mine: boolean } | { kind: 'spare'; words: string[] } | { kind: 'right' }

export function Make({ spec }: { spec: Extract<StringsSpec, { kind: 'make' }> }) {
  const [mine, setMine] = useState<string[]>([])
  const [verdict, setVerdict] = useState<Verdict | null>(null)
  const [watch, setWatch] = useState<string | null>(null)
  const [answer, setAnswer] = useState(false)
  const frames = useMemo(() => (watch ? cutFrames(watch, mine) : null), [watch, mine])

  const check = () => {
    setWatch(null)
    setAnswer(false)
    if (!mine.length) return setVerdict({ kind: 'none' })
    const d = starDifference(mine, spec.want)
    if (d) return setVerdict({ kind: 'wrong', ...d })
    const extra = spare(mine)
    setVerdict(extra.length ? { kind: 'spare', words: extra } : { kind: 'right' })
  }

  return (
    <div className="am nm">
      <p className="am-ask">{spec.ask}</p>
      <div className="st-own">
        <SetField
          label="L ="
          value={mine}
          most={LIMITS.pieces}
          longest={LIMITS.piece}
          special
          placeholder="a, b, …"
          onChange={(l) => {
            setMine(l.filter(Boolean))
            setVerdict(null)
            setWatch(null)
            setAnswer(false)
          }}
        />
        <button type="button" className="am-btn am-btn-main" onClick={check}>
          Check
        </button>
        {verdict && verdict.kind !== 'none' && verdict.kind !== 'right' && (
          <button type="button" className="am-btn" aria-pressed={answer} onClick={() => setAnswer(!answer)}>
            {answer ? 'Hide the answer' : 'Show an answer'}
          </button>
        )}
      </div>
      <div aria-live="polite">
        {!verdict && spec.clue && <p className="am-language">Hint: {spec.clue}</p>}
        {verdict && (
          <div className="am-result" data-ok={verdict.kind === 'right' ? 'true' : verdict.kind === 'wrong' ? 'false' : undefined}>
            {verdict.kind === 'none' && <span>Write your strings first, with commas between them.</span>}
            {verdict.kind === 'wrong' && (
              <>
                <span>
                  <b>Not yet.</b> The shortest string it gets wrong is <code>{show(verdict.word)}</code>: it {verdict.mine ? 'is in your L*, but it should not be' : 'should be in L*, but your pieces cannot make it'}.
                </span>
                <button type="button" className="am-btn" onClick={() => setWatch(verdict.word)}>
                  Watch it
                </button>
              </>
            )}
            {verdict.kind === 'spare' && (
              <span>
                <b>Correct language, with a spare piece.</b> The other pieces already make {verdict.words.length === 1 ? <code>{verdict.words[0]}</code> : 'some of yours'}.
              </span>
            )}
            {verdict.kind === 'right' && (
              <span>
                <b>Correct, with no spare piece.</b> Every string of the language can be cut into yours, and nothing else can.
              </span>
            )}
            {answer && (
              <span>
                One answer: <code>{showSet(spec.want)}</code>
              </span>
            )}
          </div>
        )}
      </div>
      {frames && <Shown spec={{ title: 'Your pieces at work', hint: `Your pieces on ${watch}` }} frames={frames} />}
    </div>
  )
}
