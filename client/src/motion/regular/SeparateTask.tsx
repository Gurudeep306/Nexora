/* Find an ending that separates two strings, or say that none exists. The answer is checked against every ending. */
import { useState } from 'react'
import { languageOf, separator, type LanguageId } from './rules.ts'
import { MAX_WORD } from './spec.ts'

const say = (w: string) => w || 'ε'

export function SeparateTask({ rounds }: { rounds: { language: LanguageId; u: string; v: string }[] }) {
  const [at, setAt] = useState(0)
  const [z, setZ] = useState('')
  const [said, setSaid] = useState<{ ok: boolean; head: string; text: string } | null>(null)
  const { language, u, v } = rounds[at]
  const { test, alphabet, name } = languageOf(language)
  const answer = separator(test, alphabet, u, v)
  const verdict = (w: string) => (test(w) ? 'in' : 'out')
  const go = (n: number) => {
    setAt(n)
    setZ('')
    setSaid(null)
  }
  return (
    <div className="am nm rg">
      <p className="am-ask">
        L: {name}. Find an ending that puts exactly one of <code>{say(u)}</code> and <code>{say(v)}</code> in L.
      </p>
      <form
        className="am-run"
        onSubmit={(e) => {
          e.preventDefault()
          const w = z.replace(/[\sε]/g, '')
          if ([...w].some((c) => !alphabet.includes(c))) return setSaid({ ok: false, head: 'Other symbols.', text: `Use only ${alphabet.join(' and ')}.` })
          const split = test(u + w) !== test(v + w)
          setSaid({ ok: split, head: split ? 'Separated.' : 'Same answer.', text: `${say(u + w)} is ${verdict(u + w)}, ${say(v + w)} is ${verdict(v + w)}.${split ? ' Two different states are needed.' : ' Try another ending.'}` })
        }}
      >
        <input className="am-input" value={z} maxLength={MAX_WORD} onChange={(e) => setZ(e.target.value)} placeholder="An ending" aria-label={`An ending of ${alphabet.join(' and ')}; leave it empty for ε`} autoComplete="off" autoCapitalize="off" spellCheck={false} />
        <button type="submit" className="am-btn am-btn-main">
          Try it
        </button>
        <button type="button" className="am-btn" onClick={() => setSaid(answer === null ? { ok: true, head: 'Right, none exists.', text: 'They always get the same answer, so they share one state.' } : { ok: false, head: 'There is one.', text: `Its shortest length is ${answer.length}.` })}>
          No ending exists
        </button>
      </form>
      <div aria-live="polite">
        {said && (
          <div className="am-result" data-ok={said.ok}>
            <span>
              <b>{said.head}</b> {said.text}
            </span>
          </div>
        )}
      </div>
      <div className="am-actions rg-rounds">
        <button type="button" className="am-btn" disabled={at === 0} onClick={() => go(at - 1)}>
          Back
        </button>
        <span>
          Pair {at + 1} of {rounds.length}
        </span>
        <button type="button" className="am-btn" disabled={at === rounds.length - 1} onClick={() => go(at + 1)}>
          Next pair
        </button>
      </div>
    </div>
  )
}
