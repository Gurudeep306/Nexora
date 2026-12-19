/*
  The core of lib/mutate.ts, with its cache and toast passed in, so it is pure
  and tested in node (tests/mutate.test.js). Read lib/mutate.ts for the API.
*/

export interface MutateRequest {
  headers: Record<string, string>
  idempotencyKey: string
}

export interface MutateOptions<T, R> {
  /** The useApi cacheKey whose data changes. */
  key?: string
  /** The new cached value, from the old one. */
  optimistic?: (prev: T | null) => T | null
  /** The server call. Pass `headers` on to api.post / put / patch / delete. */
  request: (req: MutateRequest) => Promise<R>
  /** Offer Undo after success. */
  undo?: { label: string; run: () => unknown; route?: string }
  /** Reuse a key (Retry does this for you). */
  idempotencyKey?: string
}

export type MutateResult<R> = { ok: true; value: R } | { ok: false; error: string; status: number; retry: () => Promise<MutateResult<R>> }

export interface MutateDeps {
  read: (key: string) => unknown
  write: (key: string, data: unknown) => void
  offerUndo: (label: string, run: () => unknown, opts: { route?: string }) => unknown
}

/** A fresh key for one write. */
export function newIdempotencyKey(): string {
  const c = globalThis.crypto
  if (c?.randomUUID) return c.randomUUID()
  const bytes = new Uint8Array(16)
  if (c?.getRandomValues) c.getRandomValues(bytes)
  else for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256)
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')
}

/** The sentence shown inline when a write fails. Specific where we can be. */
export function saveErrorMessage(err: unknown): { message: string; status: number } {
  const status = err && typeof err === 'object' && typeof (err as { status?: unknown }).status === 'number' ? (err as { status: number }).status : null
  if (status === null) return { message: "Couldn't save.", status: 0 }
  if (status === 0) return { message: "Couldn't save. Check your connection.", status: 0 }
  if (status === 409) return { message: 'Still saving. Try again in a moment.', status }
  if (status >= 500) return { message: "Couldn't save. The server had a problem.", status }
  const msg = (err as { message?: unknown }).message
  return { message: typeof msg === 'string' && msg ? msg : "Couldn't save.", status }
}

/** Makes `mutate` over a cache: optimistic update, rollback, retry with the same key, and Undo. */
export function createMutate(deps: MutateDeps) {
  async function mutate<T, R>(opts: MutateOptions<T, R>): Promise<MutateResult<R>> {
    const idempotencyKey = opts.idempotencyKey ?? newIdempotencyKey()
    const { key, optimistic } = opts
    const before = key ? ((deps.read(key) as T | null) ?? null) : null
    if (key && optimistic) deps.write(key, optimistic(before))
    try {
      const value = await opts.request({ headers: { 'Idempotency-Key': idempotencyKey }, idempotencyKey })
      if (opts.undo) deps.offerUndo(opts.undo.label, opts.undo.run, { route: opts.undo.route })
      return { ok: true, value }
    } catch (err) {
      if (key && optimistic) deps.write(key, before)
      const { message, status } = saveErrorMessage(err)
      return { ok: false, error: message, status, retry: () => mutate({ ...opts, idempotencyKey }) }
    }
  }
  return mutate
}
