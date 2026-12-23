/*
  Nexora Motion, strings and languages: a field for a set of strings, written
  as in a book: a, ab, ε. The figure follows as soon as what is typed is a set.
*/
import { useId, useState } from 'react'
import { readSet, show } from './rules.ts'

/** `special`: ε and ∅ may be written. `quick`: buttons for them. */
export function SetField({ label, value, most, longest, special = false, quick = false, placeholder, onChange }: { label: string; value: string[]; most: number; longest: number; special?: boolean; quick?: boolean; placeholder?: string; onChange: (v: string[]) => void }) {
  const write = (l: string[]) => (l.length ? l.map(show).join(', ') : quick ? '∅' : '')
  const [draft, setDraft] = useState(write(value))
  const [error, setError] = useState('')
  const id = useId()
  const type = (text: string) => {
    setDraft(text)
    const got = readSet(text, most, longest, special)
    if (typeof got === 'string') return setError(got)
    setError('')
    if (got.join() !== value.join() || got.length !== value.length) onChange(got)
  }
  return (
    <span className="am-field">
      <label htmlFor={`${id}-in`}>{label}</label>
      <input id={`${id}-in`} className="am-input" value={draft} placeholder={placeholder} maxLength={40} aria-describedby={error ? id : undefined} aria-invalid={!!error || undefined} autoComplete="off" autoCapitalize="off" spellCheck={false} onChange={(e) => type(e.target.value)} />
      {quick && (
        <>
          <button type="button" className="am-try" aria-label={`∅, the empty set, as ${label.toLowerCase()}`} onClick={() => type('∅')}>
            ∅
          </button>
          <button type="button" className="am-try" aria-label={`{ε}, only the empty string, as ${label.toLowerCase()}`} onClick={() => type('ε')}>
            {'{ε}'}
          </button>
        </>
      )}
      {error && (
        <span className="am-error" id={id} role="alert">
          {error}
        </span>
      )}
    </span>
  )
}
