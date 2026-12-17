/*
  One way to change data on the server (docs/redesign/02-shell.md §14):

    const save = useMutate()
    save.run({
      key: '/api/bookmarks',                          // the useApi cacheKey to update
      optimistic: (list) => list?.filter((b) => b.id !== id) ?? null,
      request: ({ headers }) => api.delete(`/api/bookmarks/${id}`, { headers }),
      undo: { label: 'Removed “Graph notes”', run: () => api.post('/api/bookmarks', item) },
    })
    {save.error && <ErrorRow message="Couldn't save." onRetry={save.retry} />}

  1. The screen changes at once (React's optimistic pattern,
     https://react.dev/reference/react/useOptimistic, applied to the useApi cache).
  2. The request carries an `Idempotency-Key`; Retry sends the same key, so a
     write whose answer was lost is done once (src/idempotency.js).
  3. On failure the cache goes back to what it was and the caller shows
     "Couldn't save · Retry" inline, where the control is. Never a toast.
  4. On success, `undo` offers "<label> · Undo" for 6 s and joins the ⌘Z stack.

  `mutate()` is the plain function; `useMutate()` keeps the pending flag and
  the error for one control.
*/
import { useCallback, useRef, useState } from 'react'
import { readApiCache, writeApiCache } from '@/hooks/useApi'
import { toastUndo } from '@/lib/undo'
import { createMutate, type MutateOptions, type MutateResult } from '@/lib/mutateCore'

export type { MutateOptions, MutateRequest, MutateResult } from '@/lib/mutateCore'
export { newIdempotencyKey, saveErrorMessage } from '@/lib/mutateCore'

/** Changes data on the server with an optimistic update, rollback, retry with the same key, and Undo. */
export const mutate = createMutate({
  read: (key) => readApiCache(key),
  write: (key, data) => writeApiCache(key, data),
  offerUndo: (label, run, opts) => toastUndo(label, run, opts),
})

/** One control's mutation: run it, know when it's pending, show its error inline with Retry. */
export function useMutate() {
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const last = useRef<(() => Promise<MutateResult<unknown>>) | null>(null)

  const settle = useCallback(<R,>(p: Promise<MutateResult<R>>) => {
    setPending(true)
    setError(null)
    return p.then((r) => {
      setPending(false)
      if (r.ok) last.current = null
      else {
        setError(r.error)
        last.current = r.retry as () => Promise<MutateResult<unknown>>
      }
      return r
    })
  }, [])

  const run = useCallback(<T, R>(opts: MutateOptions<T, R>) => settle(mutate(opts)), [settle])
  const retry = useCallback(() => {
    const again = last.current
    return again ? settle(again()) : Promise.resolve(null)
  }, [settle])
  const clear = useCallback(() => {
    setError(null)
    last.current = null
  }, [])

  return { run, retry, clear, pending, error }
}
