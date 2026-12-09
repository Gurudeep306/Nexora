/*
  One run, several engines: a lesson's stage shows the Browser model and the
  Sandbox side by side, so their events are put in one list in the order they
  happened (CONTRACTS.md C5: a view gets "the whole run"). Each engine numbers
  its own events from 0; here they are numbered again from 0 in the merged
  order, every `cause.event` is moved to the new number of the event it named
  in its own engine, and each event keeps the name of its engine and the
  learner action it belongs to.

  Only the merge sees both sides of a request, so it records the two causes
  that cross engines (the Why chain follows them, FEATURES.md B1): the
  server's `http.request` was caused by the browser's `http.send` of the same
  method and URL, and the browser's `http.receive` by the server's
  `http.response` to it (or by the send itself when no server of ours
  answered). Requests are paired first come, first served, as they happened.
*/
import type { EngineEvent, EngineName } from '../contracts.ts'

export interface MergedEvent extends EngineEvent {
  /** the engine that recorded it */
  engine: EngineName
}

/** A run being merged: hand it each engine's new events, in the order they happened. */
export interface Merger {
  /** Takes the events an engine recorded since the last call (by its own seq), as part of learner action `action`. */
  take(engine: EngineName, events: readonly EngineEvent[], action: number): void
  events(): MergedEvent[]
}

export function merger(): Merger {
  const out: MergedEvent[] = []
  /** per engine: its own seq → the merged seq */
  const renumber = new Map<EngineName, Map<number, number>>()
  /** per engine: the next own seq not yet taken */
  const next = new Map<EngineName, number>()
  /** sends not yet seen by a server or answered, in order: [merged seq, method + url, engine] */
  const sends: { seq: number; key: string; engine: EngineName; response?: number; served: boolean }[] = []
  /** merged seq of a server's request → the send it came from */
  const fromSend = new Map<number, (typeof sends)[number]>()
  const keyOf = (data: Readonly<Record<string, unknown>>) => `${String(data.method ?? '')} ${String(data.url ?? '')}`
  /** The cause only the merge can see, for an event that has none of its own. */
  const crossCause = (engine: EngineName, kind: string, data: Readonly<Record<string, unknown>>, cause: { event?: number } | undefined, seq: number): number | undefined => {
    if (kind === 'http.send') {
      sends.push({ seq, key: keyOf(data), engine, served: false })
      return undefined
    }
    if (kind === 'http.request' && cause?.event === undefined) {
      const s = sends.find((x) => !x.served && x.engine !== engine && x.key === keyOf(data))
      if (!s) return undefined
      s.served = true
      fromSend.set(seq, s)
      return s.seq
    }
    if (kind === 'http.response' && cause?.event !== undefined) {
      const s = fromSend.get(cause.event)
      if (s && s.response === undefined) s.response = seq
      return undefined
    }
    if (kind === 'http.receive' && cause?.event === undefined) {
      const url = String(data.url ?? '')
      const i = sends.findIndex((x) => x.engine === engine && x.key.endsWith(` ${url}`))
      if (i < 0) return undefined
      const [s] = sends.splice(i, 1)
      return s.response ?? s.seq
    }
    return undefined
  }
  return {
    take(engine, events, action) {
      const map = renumber.get(engine) ?? new Map<number, number>()
      renumber.set(engine, map)
      const from = next.get(engine) ?? 0
      for (const e of events) {
        if (e.seq < from) continue
        const seq = out.length
        map.set(e.seq, seq)
        const cause = e.cause ? { ...e.cause, ...(e.cause.event !== undefined ? { event: map.get(e.cause.event) } : {}) } : undefined
        if (cause && cause.event === undefined) delete cause.event
        const cross = crossCause(engine, e.kind, e.data, cause, seq)
        const full = cross === undefined ? cause : { ...(cause ?? {}), event: cross }
        out.push({ ...e, seq, action, engine, ...(full ? { cause: full } : {}) })
        next.set(engine, e.seq + 1)
      }
    },
    events: () => out.slice(),
  }
}

/** The story steps of a merged run: one step per learner action that caused anything, as seq ranges. */
export function stepsByAction(events: readonly EngineEvent[]): { from: number; to: number }[] {
  const steps: { from: number; to: number }[] = []
  for (const e of events) {
    const last = steps[steps.length - 1]
    if (last && events[last.to]?.action === e.action) last.to = e.seq
    else steps.push({ from: e.seq, to: e.seq })
  }
  return steps
}
