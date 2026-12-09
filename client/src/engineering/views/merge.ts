/*
  One run, several engines: a lesson's stage shows the Browser model and the
  Sandbox side by side, so their events are put in one list in the order they
  happened (CONTRACTS.md C5: a view gets "the whole run"). Each engine numbers
  its own events from 0; here they are numbered again from 0 in the merged
  order, every `cause.event` is moved to the new number of the event it named
  in its own engine, and each event keeps the name of its engine and the
  learner action it belongs to.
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
        out.push({ ...e, seq, action, engine, ...(cause ? { cause } : {}) })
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
