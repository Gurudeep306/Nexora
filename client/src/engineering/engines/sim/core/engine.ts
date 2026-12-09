/*
  sim as an Engine (CONTRACTS.md C2). A RunRecord holds a design (or a Raft
  cluster), the failures to inject, and runs; every span, sample, failure and
  report becomes an event at its simulated time, and the same record always
  gives the same events.

    inputs:  { kind: 'system', design: Design, spanLimit? }
           | { kind: 'raft', nodes, electionTimeoutUs?, heartbeatUs?, latencyUs?, loss?, breakRule? }
    actions: { type: 'inject', failure: Failure }      (system: before a run)
             { type: 'raft', action: RaftAction }      (raft: before a run)
             { type: 'run', until: number, sampleEveryUs?: number }

  A second run starts again from time zero with everything injected so far;
  its events follow the first run's on the event log's clock.
*/
import type { Engine, EngineEvent, RunRecord } from '../../../contracts.ts'
import { eventLog, type EventLog } from '../../core/log.ts'
import { simulator, type Design, type Failure } from './sim.ts'
import { raft, type RaftAction, type RaftOptions } from './raft.ts'

export const SIM_VERSION = '1.0.0'

export type SimInputs = { kind: 'system'; design: Design; spanLimit?: number } | ({ kind: 'raft' } & Omit<RaftOptions, 'seed' | 'onEvent'>)
export type SimAction = { type: 'inject'; failure: Failure } | { type: 'raft'; action: RaftAction } | { type: 'run'; until: number; sampleEveryUs?: number }

export function simEngine(): Engine {
  let log: EventLog = eventLog()
  let record: RunRecord | null = null
  let failures: Failure[] = []
  let raftActions: RaftAction[] = []
  let base = 0
  let action = 0

  function act(a: SimAction) {
    const inputs = record!.inputs as SimInputs
    if (a.type === 'inject') return void failures.push(a.failure)
    if (a.type === 'raft') return void raftActions.push(a.action)
    const t = (us: number) => base + us
    if (inputs.kind === 'system') {
      const s = simulator({
        seed: record!.seed,
        design: inputs.design,
        spanLimit: inputs.spanLimit,
        onSpan: (x) => log.emit('sim.span', { ...x, hops: x.hops.map((h) => ({ ...h })) } as unknown as Record<string, unknown>, { t: t(x.end) }),
        onSample: (x) => log.emit('sim.sample', { part: x.part, queue: x.queue, busy: x.busy, utilization: x.utilization, hits: x.hits, misses: x.misses, done: x.done, errors: x.errors }, { t: t(x.t) }),
        onFailure: (f) => log.emit('sim.failure', { ...f } as unknown as Record<string, unknown>, { t: t(f.at) }),
      })
      for (const f of failures) s.inject(f)
      const report = s.run({ until: a.until, sampleEveryUs: a.sampleEveryUs })
      log.emit('sim.report', report as unknown as Record<string, unknown>, { t: t(a.until) })
    } else {
      const { kind: _kind, ...rest } = inputs
      void _kind
      const c = raft({ ...rest, seed: record!.seed, onEvent: (kind, data, at) => log.emit(kind, data, { t: t(at) }) })
      for (const x of raftActions) c.act(x)
      const report = c.run(a.until)
      log.emit('raft.report', report as unknown as Record<string, unknown>, { t: t(a.until) })
    }
    base += a.until
  }

  const engine: Engine = {
    async start(r: RunRecord) {
      if (r.engine !== 'sim') throw new Error(`simEngine: a "${r.engine}" record`)
      record = { ...r, actions: [...r.actions] }
      log = eventLog()
      failures = []
      raftActions = []
      base = 0
      action = 0
      for (const a of r.actions) {
        action += 1
        log.beginAction(action)
        act(a as SimAction)
      }
    },
    async act(a: unknown): Promise<EngineEvent[]> {
      if (!record) throw new Error('simEngine: start() first')
      const from = log.nextSeq()
      action += 1
      log.beginAction(action)
      record.actions.push(a)
      act(a as SimAction)
      return log.since(from)
    },
    events: () => log.events(),
    async replay(r: RunRecord) {
      await engine.start(r)
      return log.events()
    },
    stop() {
      record = null
    },
  }
  return engine
}

/** The interface ENGINES.md §6 shows. */
export const Sim = {
  create({ seed, design }: { seed: number; design: Design }) {
    const s = simulator({ seed, design })
    return {
      inject: (f: Failure) => s.inject(f),
      run: (o: { until: number; sampleEveryUs?: number }) => s.run(o),
    }
  },
}
