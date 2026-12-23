/*
  Nexora Motion, automata: the strings a reader can run, and a field for
  their own. Shared by every figure that reads an input.
*/
import { useId, useState, type ReactNode } from 'react'
import type { Machine } from './machine.ts'
import { MAX_INPUT } from './spec.ts'

export function RunRow({ machine, tries, word, onRun, children }: { machine: Machine; tries: string[]; word: string; onRun: (w: string) => void; children?: ReactNode }) {
  const [draft, setDraft] = useState('')
  const [error, setError] = useState('')
  const id = useId()
  return (
    <form
      className="am-run"
      onSubmit={(e) => {
        e.preventDefault()
        const w = draft.replace(/\s/g, '')
        if ([...w].some((c) => !machine.alphabet.includes(c))) return setError(`This machine reads only ${machine.alphabet.join(' and ')}.`)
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
      <input className="am-input" value={draft} maxLength={MAX_INPUT} onChange={(e) => setDraft(e.target.value)} placeholder="Your own string" aria-label={`Your own string of ${machine.alphabet.join(' and ')}`} aria-describedby={error ? id : undefined} autoComplete="off" autoCapitalize="off" spellCheck={false} />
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
