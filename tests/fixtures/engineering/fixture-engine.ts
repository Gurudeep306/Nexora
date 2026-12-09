/*
  A small engine for the tests and the cross-browser determinism harness
  (scripts/engineering/determinism.mjs). It follows the Engine contract (C2)
  and uses every deterministic helper an engine core may use: the seeded
  generator, the clock, ids, exp, ln and pow. It models a queue: each action
  sends a burst of requests whose service times are drawn from an exponential
  distribution (−ln(u)/rate), so any last-bit difference in maths between
  browsers would show in the events.
*/
import type { Engine, EngineEvent, RunRecord } from '../../../client/src/engineering/contracts.ts'
import { eventLog, type EventLog } from '../../../client/src/engineering/engines/core/log.ts'
import { clock, ids, rng, token, type Clock, type Rng } from '../../../client/src/engineering/engines/core/seed.ts'
import { exp, ln, pow } from '../../../client/src/engineering/engines/core/math.ts'
import { runRecord } from '../../../client/src/engineering/engines/core/replay.ts'
import type { KindRegistry } from '../../../client/src/engineering/engines/kinds.ts'

export const FIXTURE_KINDS: KindRegistry = {
  'fixture.start': { engine: 'sim', data: { rate: 'number', key: 'string' } },
  'fixture.request': { engine: 'sim', data: { id: 'string', service: 'integer', weight: 'number' } },
  'fixture.done': { engine: 'sim', data: { id: 'string', waited: 'integer' } },
}

export function fixtureEngine(): Engine {
  let log: EventLog = eventLog(FIXTURE_KINDS)
  let r: Rng = rng(0)
  let time: Clock = clock()
  let nextId = ids('req')
  let rate = 1
  let actions = 0

  const engine: Engine = {
    async start(record: RunRecord) {
      log = eventLog(FIXTURE_KINDS)
      r = rng(record.seed)
      time = clock()
      nextId = ids('req')
      rate = Number(record.knobs.rate ?? 1)
      actions = 0
      log.emit('fixture.start', { rate, key: token(r, 8) })
    },
    async act(action: unknown) {
      actions += 1
      log.beginAction(actions)
      const from = log.nextSeq()
      const burst = Number((action as { burst?: number }).burst ?? 3)
      const now = time.now()
      const queued: { seq: number; id: string; service: number }[] = []
      for (let i = 0; i < burst; i++) {
        const id = nextId()
        // exponential service time in microseconds, from −ln(u)/rate
        const u = 1 - r.float()
        const service = Math.max(1, Math.round((-ln(u) / rate) * 1000000))
        const weight = exp(-service / 1000000) * pow(1.5, r.int(0, 3)) + pow(2, 0.5)
        const req = log.emit('fixture.request', { id, service, weight }, { t: now })
        queued.push({ seq: req.seq, id, service })
      }
      // one server, first come first served: each finishes after the ones before it
      let free = now
      for (const q of queued) {
        const start = free
        free = start + q.service
        log.emit('fixture.done', { id: q.id, waited: start - now }, { t: free, cause: { event: q.seq } })
      }
      time.to(free)
      return log.since(from)
    },
    events: () => log.events(),
    async replay(record: RunRecord): Promise<readonly EngineEvent[]> {
      return runRecord(fixtureEngine(), record)
    },
    stop() {},
  }
  return engine
}

/** The records the harness runs in every browser: fixed seeds and knobs. */
export const FIXTURE_RECORDS: RunRecord[] = [1, 42, 2026, 4294967295].map((seed, i) => ({
  engine: 'sim',
  engineVersion: '0.0.0',
  seed,
  inputs: null,
  knobs: { rate: [1, 2.5, 0.3, 7][i] },
  actions: [{ burst: 3 }, { burst: 5 }, { burst: 8 }],
}))
