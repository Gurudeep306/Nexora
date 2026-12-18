/*
  Be the database's scheduler (FEATURES.md 15, phase P40): two or more
  sessions each have a script of statements, and the learner decides which
  session's next statement runs. NexoraDB (stage 2, P17) does the rest for
  real: row versions, a writer that has to wait for another (db.lock.wait),
  the wait ending at the other's commit (db.lock.grant), a deadlock, a
  serialization failure. The learner's choice is the record's action (an
  `exec` in that session), so the run replays exactly.
*/
import type { EngineEvent, RunRecord } from '../contracts.ts'
import { nexoraDB, DB_VERSION } from '../engines/db/core/engine.ts'

export interface ScheduleState {
  /** per session: how many of its statements have been sent */
  sent: Record<number, number>
  /** sessions whose statement is waiting for another transaction */
  waiting: number[]
  /** every session's script is sent and none is waiting */
  done: boolean
}

export interface ScheduleRole {
  record(): RunRecord
  events(): readonly EngineEvent[]
  state(): ScheduleState
  /** the next statement of a session, or null when its script is done */
  next(session: number): string | null
  /** run that session's next statement (refused while it waits, as the engine refuses it) */
  step(session: number): Promise<EngineEvent[]>
}

/** Sessions waiting now: a db.lock.wait not yet followed by that session's db.lock.grant (or its error). */
export function waitingSessions(events: readonly EngineEvent[]): number[] {
  const w = new Set<number>()
  for (const e of events) {
    const s = (e.data as { session?: number }).session
    if (typeof s !== 'number') continue
    if (e.kind === 'db.lock.wait') w.add(s)
    else if (e.kind === 'db.lock.grant' || e.kind === 'db.deadlock') w.delete(s)
  }
  return [...w].sort((a, b) => a - b)
}

export async function playSchedule(o: { setup?: string; sessions: Record<number, string[]>; seed?: number }): Promise<ScheduleRole> {
  const engine = nexoraDB()
  const record: RunRecord = { engine: 'db', engineVersion: DB_VERSION, seed: o.seed ?? 1, inputs: o.setup ? { setup: o.setup } : {}, knobs: {}, actions: [] }
  await engine.start(record)
  const sent: Record<number, number> = Object.fromEntries(Object.keys(o.sessions).map((k) => [Number(k), 0]))
  const actions: unknown[] = []
  const next = (s: number) => o.sessions[s]?.[sent[s] ?? 0] ?? null
  const state = (): ScheduleState => {
    const waiting = waitingSessions(engine.events())
    return { sent: { ...sent }, waiting, done: !waiting.length && Object.keys(o.sessions).every((k) => next(Number(k)) === null) }
  }
  return {
    record: () => ({ ...record, actions: [...actions] }),
    events: () => engine.events(),
    state,
    next,
    async step(s) {
      const sql = next(s)
      if (sql === null || state().waiting.includes(s)) return []
      sent[s] += 1
      const a = { type: 'exec', sql, session: s }
      actions.push(a)
      return engine.act(a)
    },
  }
}
