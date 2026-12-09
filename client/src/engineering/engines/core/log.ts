/*
  The event log every engine writes (CONTRACTS.md C2). It numbers events
  (`seq` 0, 1, 2…), stamps the learner action that caused them, keeps time
  moving forward only, refuses unregistered kinds and data that does not match
  the kind's registered shape, and checks that causes point backwards.
*/
import type { Cause, CodeRef, EngineEvent } from '../../contracts.ts'
import { checkEventData, KINDS, type KindRegistry } from '../kinds.ts'

export interface EmitOptions {
  /** simulated time in microseconds; defaults to the previous event's time (0 at the start) */
  t?: number
  at?: CodeRef
  cause?: Cause
}

export interface EventLog {
  /** records one event and returns it */
  emit(kind: string, data: Record<string, unknown>, options?: EmitOptions): EngineEvent
  /** starts a new learner action: events from now on carry this index (0 = the run's start) */
  beginAction(index: number): void
  /** the current action index */
  action(): number
  /** every event so far, in order */
  events(): readonly EngineEvent[]
  /** events since a given seq (for Engine.act's answer) */
  since(seq: number): EngineEvent[]
  /** the next seq that will be given out */
  nextSeq(): number
}

export function eventLog(registry: KindRegistry = KINDS): EventLog {
  const all: EngineEvent[] = []
  let current = 0
  let lastT = 0

  return {
    emit(kind, data, options = {}) {
      const problems = checkEventData(registry, kind, data)
      if (problems.length) throw new Error(`event log: ${problems.join('; ')}`)
      const t = options.t ?? lastT
      if (!Number.isSafeInteger(t) || t < 0) throw new RangeError(`event log: t must be whole microseconds ≥ 0, got ${t}`)
      if (t < lastT) throw new RangeError(`event log: time went back (${t} µs after ${lastT} µs)`)
      const seq = all.length
      if (options.cause?.event !== undefined && !(options.cause.event >= 0 && options.cause.event < seq))
        throw new RangeError(`event log: cause.event ${options.cause.event} is not an earlier event (seq ${seq})`)
      const event: EngineEvent = { seq, action: current, t, kind, data }
      if (options.at) event.at = options.at
      if (options.cause) event.cause = options.cause
      all.push(event)
      lastT = t
      return event
    },
    beginAction(index) {
      if (!Number.isInteger(index) || index < current) throw new RangeError(`event log: action ${index} cannot follow action ${current}`)
      current = index
    },
    action: () => current,
    events: () => all,
    since: (seq) => all.slice(seq),
    nextSeq: () => all.length,
  }
}
