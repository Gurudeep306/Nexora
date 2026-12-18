/*
  CheckQuestion — one check question in a lesson: choices or a number
  (docs/redesign/03-learn.md §A8). DSA lessons and notes lessons draw their
  checks through this one part, so both look the same.

  After an answer the chosen row gets a short ink line and a word — "Right."
  or "Not quite." — with an icon, never colour alone, then the explanation.
  Answers count toward finishing right or wrong (AGENTS.md); the page owns
  saving them and passes back `result`.
*/
import { useId, useState, type FormEvent, type KeyboardEvent, type ReactNode } from 'react'
import { Button } from '@/components/sc/button'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/sc/collapsible'
import { RadioGroup, RadioGroupItem } from '@/components/sc/radio-group'
import { Status } from '@/components/sc/status'
import { Input } from '@/components/sc/input'
import { cn } from '@/lib/utils'

export interface CheckOption {
  id: string
  text: ReactNode
}

export interface CheckQuestionProps {
  /** "Check 3 of 5". */
  n?: number
  of?: number
  stem: ReactNode
  /** Choices; leave out for a numeric answer. */
  options?: CheckOption[]
  /** Called with the chosen option id, or the typed number as text. */
  onCheck: (answer: string) => void
  /** Set once answered: right or wrong, the chosen answer and the explanation. */
  result?: { right: boolean; chosen: string; explanation?: ReactNode }
  hint?: ReactNode
  checking?: boolean
  /** "Couldn't save your answer" — shown with Retry. */
  error?: string
  onRetry?: () => void
  /** Numeric answers: the unit after the field ("ms"). */
  unit?: string
  className?: string
}

const LETTERS = 'ABCDEFGH'

export function CheckQuestion({ n, of, stem, options, onCheck, result, hint, checking = false, error, onRetry, unit, className }: CheckQuestionProps) {
  const legend = useId()
  const [choice, setChoice] = useState<string>(result?.chosen ?? '')
  const answered = !!result
  const submit = (e?: FormEvent) => {
    e?.preventDefault()
    if (choice.trim()) onCheck(choice.trim())
  }
  // a–d choose, Enter checks (03 §A8).
  const onKey = (e: KeyboardEvent<HTMLFormElement>) => {
    if (!options || e.metaKey || e.ctrlKey || e.altKey) return
    if (e.target instanceof HTMLInputElement && e.target.type !== 'radio') return
    const i = LETTERS.toLowerCase().indexOf(e.key)
    if (i >= 0 && i < options.length) {
      e.preventDefault()
      setChoice(options[i]!.id)
    }
  }

  return (
    <form className={cn('lk-check', className)} onSubmit={submit} onKeyDown={onKey} data-result={result ? (result.right ? 'right' : 'wrong') : undefined}>
      {n !== undefined && (
        <p className="lk-check-n t-num">
          Check {n}
          {of ? ` of ${of}` : ''}
        </p>
      )}
      <fieldset disabled={checking}>
        <legend id={legend} className="lk-check-stem">
          {stem}
        </legend>
        {options ? (
          <RadioGroup value={choice} onValueChange={(v) => setChoice(String(v))} className="lk-check-options" aria-labelledby={legend}>
            {options.map((o, i) => (
              <label key={o.id} className="lk-check-option" data-chosen={result?.chosen === o.id || undefined}>
                <RadioGroupItem value={o.id} />
                <span className="lk-check-letter t-num" aria-hidden>
                  {LETTERS[i]}
                </span>
                <span className="lk-check-text">{o.text}</span>
              </label>
            ))}
          </RadioGroup>
        ) : (
          <div className="lk-check-number">
            <Input inputMode="decimal" value={choice} onChange={(e) => setChoice(e.target.value)} aria-labelledby={legend} placeholder="Your answer" />
            {unit && <span className="lk-check-unit">{unit}</span>}
          </div>
        )}
      </fieldset>
      <div className="lk-check-foot">
        <Button type="submit" variant="secondary" disabled={!choice.trim()} loading={checking}>
          {answered ? 'Check again' : 'Check'}
        </Button>
        {hint && !answered && (
          <Collapsible className="lk-check-hint">
            <CollapsibleTrigger className="lk-link">Hint</CollapsibleTrigger>
            <CollapsibleContent className="lk-check-hint-body">{hint}</CollapsibleContent>
          </Collapsible>
        )}
      </div>
      <div aria-live="polite" className="lk-check-result">
        {error ? (
          <p className="lk-check-error">
            <Status tone="err">{error}</Status>
            {onRetry && (
              <button type="button" className="lk-link" onClick={onRetry}>
                Retry
              </button>
            )}
          </p>
        ) : result ? (
          <>
            <Status tone={result.right ? 'ok' : 'err'} solo>
              {result.right ? 'Right.' : 'Not quite.'}
            </Status>
            {result.explanation && <div className="lk-check-why">{result.explanation}</div>}
          </>
        ) : null}
      </div>
    </form>
  )
}
