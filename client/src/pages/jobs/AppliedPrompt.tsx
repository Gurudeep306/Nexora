/*
  "Did you apply?" (docs/jobs/README.md §10): Apply opens the company's own
  site in a new tab; when the member comes back, one quiet card asks, and one
  tap moves the opening to Applied in their tracker. Asked once, only after at
  least a few seconds away, and never for an opening already past Saved.
*/
import { useEffect, useState } from 'react'
import { Button } from '@/components/sc/button'
import { X } from '@/components/icon/lucide'
import { applying, doneApplying, type Applying } from './device'
import { useTracker } from './useTracker'

const AWAY_MS = 6000
const KEEP_MS = 3 * 3600e3

export function AppliedPrompt() {
  const tracker = useTracker()
  const [ask, setAsk] = useState<Applying | null>(null)
  const [state, setState] = useState<'ask' | 'busy' | 'done' | 'error'>('ask')
  const { signedIn, states } = tracker
  useEffect(() => {
    if (!signedIn) return
    const look = () => {
      if (document.visibilityState !== 'visible') return
      const a = applying()
      if (!a || Date.now() - a.at < AWAY_MS) return
      const now = states[a.id]
      if (Date.now() - a.at > KEEP_MS || (now && now !== 'saved')) return doneApplying()
      setState('ask')
      setAsk(a)
    }
    look()
    document.addEventListener('visibilitychange', look)
    window.addEventListener('focus', look)
    return () => {
      document.removeEventListener('visibilitychange', look)
      window.removeEventListener('focus', look)
    }
  }, [signedIn, states])
  useEffect(() => {
    if (state !== 'done') return
    const t = window.setTimeout(() => setAsk(null), 3500)
    return () => window.clearTimeout(t)
  }, [state])
  if (!ask) return null
  const close = () => {
    doneApplying()
    setAsk(null)
  }
  const yes = async () => {
    setState('busy')
    try {
      doneApplying()
      await tracker.set(ask.id, 'applied')
      setState('done')
    } catch {
      setState('error')
    }
  }
  return (
    <section className="ja" role="status" aria-label="Did you apply?">
      {state === 'done' ? (
        <p className="ja-text">
          <b>Marked as applied.</b> Good luck! It is in My tracker.
        </p>
      ) : (
        <>
          <div className="ja-text">
            <b>{state === 'error' ? "Couldn't save that. Try again?" : 'Did you apply?'}</b>
            <span>
              {ask.title}, {ask.company}
            </span>
          </div>
          <div className="ja-acts">
            <Button size="sm" onClick={() => void yes()} disabled={state === 'busy'}>
              {state === 'busy' ? 'Saving…' : 'Yes, I applied'}
            </Button>
            <Button size="sm" variant="ghost" onClick={close}>
              Not yet
            </Button>
          </div>
          <button type="button" className="ja-x" onClick={close} aria-label="Close">
            <X aria-hidden="true" />
          </button>
        </>
      )}
    </section>
  )
}
