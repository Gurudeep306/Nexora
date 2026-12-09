/*
  NexoraDB as an Engine (CONTRACTS.md C2): a RunRecord's actions are SQL
  scripts; every page read, B+tree step, plan and result becomes an event,
  and the same record always gives the same events.

    inputs:  { setup?: string }          SQL run before the first action (its events are recorded too)
    knobs:   { frames?: number, btreeMaxKeys?: number }
    actions: { type: 'exec', sql: string, session?: number }   SQL in a session (default 1)
             { type: 'crash' }                                 the server crashes and recovers

  A script stops at its first error, which is recorded as db.error and does
  not stop the run: the next action goes on, as a SQL console would. A
  statement that has to wait (db.lock.wait) goes on by itself, inside a later
  action, when the transaction it waits for ends (db.lock.grant). Sending SQL
  to a session that is still waiting is refused with db.error 55000.
*/
import type { Engine, EngineEvent, RunRecord } from '../../../contracts.ts'
import { eventLog, type EventLog } from '../../core/log.ts'
import { database, type Database } from './database.ts'
import { SqlError } from './values.ts'

export const DB_VERSION = '1.0.0'

export type DbAction = { type: 'exec'; sql: string; session?: number } | { type: 'crash' }

export function nexoraDB(): Engine & { db(): Database | null } {
  let log: EventLog = eventLog()
  let db: Database | null = null
  let record: RunRecord | null = null
  let action = 0

  const run = (a: DbAction) => {
    if (a.type === 'crash') return db!.crash()
    try {
      db!.exec(a.session ?? 1, a.sql)
    } catch (e) {
      // a SQL error is recorded as db.error by the database; anything else is a bug in the engine
      if (!(e instanceof SqlError)) throw e
      log.emit('db.error', { session: a.session ?? 1, code: e.code, message: e.message })
    }
  }

  function reset(r: RunRecord) {
    record = r
    log = eventLog()
    action = 0
    const knobs = r.knobs
    db = database({
      frames: typeof knobs.frames === 'number' ? knobs.frames : 16,
      ...(typeof knobs.btreeMaxKeys === 'number' ? { btreeMaxKeys: knobs.btreeMaxKeys } : {}),
      onEvent: (e) => log.emit(e.kind, e.data),
    })
  }

  const engine = {
    async start(r: RunRecord) {
      if (r.engine !== 'db') throw new Error(`nexoraDB: a "${r.engine}" record`)
      reset(r)
      const inputs = (r.inputs ?? {}) as { setup?: string }
      if (inputs.setup) run({ type: 'exec', sql: inputs.setup })
      for (const a of r.actions) {
        action += 1
        log.beginAction(action)
        run(a as DbAction)
      }
    },
    async act(a: unknown): Promise<EngineEvent[]> {
      if (!record || !db) throw new Error('nexoraDB: start() first')
      const from = log.nextSeq()
      action += 1
      log.beginAction(action)
      record.actions.push(a)
      run(a as DbAction)
      return log.since(from)
    },
    events: () => log.events(),
    async replay(r: RunRecord) {
      await engine.start({ ...r, actions: [...r.actions] })
      return log.events()
    },
    stop() {
      record = null
    },
    db: () => db,
  }
  return engine
}

/** The interface ENGINES.md §3 shows: sessions are numbers; each runs its own transaction. */
export const NexoraDB = {
  create(options: { seed?: number; knobs?: Record<string, string | number | boolean>; setup?: string } = {}) {
    const engine = nexoraDB()
    const record: RunRecord = { engine: 'db', engineVersion: DB_VERSION, seed: options.seed ?? 1, inputs: options.setup ? { setup: options.setup } : {}, knobs: options.knobs ?? {}, actions: [] }
    let started: Promise<void> | null = null
    const ready = () => (started ??= engine.start({ ...record, actions: [] }))
    return {
      engine,
      record: () => record,
      async exec(sql: string, session = 1) {
        await ready()
        return engine.act({ type: 'exec', sql, session })
      },
      async crash() {
        await ready()
        return engine.act({ type: 'crash' })
      },
      events: () => engine.events(),
    }
  },
}
