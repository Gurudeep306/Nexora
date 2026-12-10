/*
  sim as an Engine (CONTRACTS.md C2). A RunRecord holds a design (or a Raft
  cluster), the failures to inject, and runs; every span, sample, failure and
  report becomes an event at its simulated time, and the same record always
  gives the same events.

    inputs:  { kind: 'system', design: Design, spanLimit?, played? }
           | { kind: 'raft', nodes, electionTimeoutUs?, heartbeatUs?, latencyUs?, loss?, breakRule? }
    actions: { type: 'inject', failure: Failure }      (system: before a run)
             { type: 'raft', action: RaftAction }      (raft: before a run)
             { type: 'run', until: number, sampleEveryUs?: number }
             { type: 'choose', choice: Choice }        (a played part's question: Be the system)
             { type: 'auto' }                          (played parts decide as designed for the rest of this run)

  A second run starts again from time zero with everything injected so far;
  its events follow the first run's on the event log's clock.

  Be the system (FEATURES.md 15): parts named in `played` (a balancer, a DNS
  server) ask the learner. A run stops at the first question (sim.ask); each
  `choose` records sim.choice and runs the same simulation again from time
  zero with every choice so far. The simulator is deterministic, so the run
  is the same up to the question, and only what happens after it is new:
  those events are recorded, and the run goes on to the next question or its
  end. The choices are the record's actions, so a role-play run replays.
*/
import type { Engine, EngineEvent, RunRecord } from '../../../contracts.ts'
import { eventLog, type EventLog } from '../../core/log.ts'
import { simulator, type Ask, type Choice, type Design, type Failure } from './sim.ts'
import { raft, type RaftAction, type RaftOptions } from './raft.ts'

export const SIM_VERSION = '1.2.0'

export type SimInputs = { kind: 'system'; design: Design; spanLimit?: number; played?: string[] } | ({ kind: 'raft' } & Omit<RaftOptions, 'seed' | 'onEvent'>)
export type SimAction = { type: 'inject'; failure: Failure } | { type: 'raft'; action: RaftAction } | { type: 'run'; until: number; sampleEveryUs?: number } | { type: 'choose'; choice: Choice } | { type: 'auto' }

export function simEngine(): Engine {
  let log: EventLog = eventLog()
  let record: RunRecord | null = null
  let failures: Failure[] = []
  let raftActions: RaftAction[] = []
  let base = 0
  let action = 0
  // Be the system: the run waiting for a choice, the choices made in it, and how many of its events are already recorded
  let waiting: { run: Extract<SimAction, { type: 'run' }>; ask: Ask } | null = null
  let choices: Choice[] = []
  let auto = false
  let recorded = 0

  /** run the system from time zero with the choices so far; record only what is new */
  function runSystem(inputs: Extract<SimInputs, { kind: 'system' }>, a: Extract<SimAction, { type: 'run' }>) {
    const t = (us: number) => base + us
    const buf: [string, Record<string, unknown>, number][] = []
    let k = 0
    const s = simulator({
      seed: record!.seed,
      design: inputs.design,
      spanLimit: inputs.spanLimit,
      played: inputs.played,
      decide: () => (k < choices.length ? choices[k++] : auto ? 'auto' : undefined),
      onSpan: (x) => buf.push(['sim.span', { ...x, hops: x.hops.map((h) => ({ ...h })) } as unknown as Record<string, unknown>, t(x.end)]),
      onSample: (x) => buf.push(['sim.sample', { part: x.part, queue: x.queue, busy: x.busy, utilization: x.utilization, hits: x.hits, misses: x.misses, done: x.done, errors: x.errors }, t(x.t)]),
      onFailure: (f) => buf.push(['sim.failure', { ...f } as unknown as Record<string, unknown>, t(f.at)]),
    })
    for (const f of failures) s.inject(f)
    const report = s.run({ until: a.until, sampleEveryUs: a.sampleEveryUs })
    for (const [kind, data, at] of buf.slice(recorded)) log.emit(kind, data, { t: at })
    recorded = buf.length
    if (report.paused) {
      waiting = { run: a, ask: report.paused }
      const q = report.paused
      log.emit('sim.ask', { ...q, n: choices.length + 1 } as unknown as Record<string, unknown>, { t: t(q.t) })
      return
    }
    const { paused: _p, ...done } = report
    void _p
    log.emit('sim.report', done as unknown as Record<string, unknown>, { t: t(a.until) })
    waiting = null
    choices = []
    auto = false
    recorded = 0
    base += a.until
  }

  function act(a: SimAction) {
    const inputs = record!.inputs as SimInputs
    if (a.type === 'choose' || a.type === 'auto') {
      if (!waiting || inputs.kind !== 'system') return void log.emit('sim.refuse', { action: a.type, reason: 'nothingAsked' })
      const q = waiting.ask
      if (a.type === 'choose') {
        const c = a.choice
        const ok = q.role === 'lb' ? 'target' in c && q.targets.some((x) => x.id === c.target) : 'ttlUs' in c && Number.isSafeInteger(c.ttlUs) && c.ttlUs >= 0
        if (!ok) return void log.emit('sim.refuse', { action: a.type, reason: 'badChoice', part: q.part })
        log.emit('sim.choice', { part: q.part, role: q.role, request: q.request, n: choices.length + 1, ...c }, { t: base + q.t })
        choices.push(c)
      } else {
        log.emit('sim.choice', { part: q.part, role: q.role, request: q.request, n: choices.length + 1, auto: true }, { t: base + q.t })
        auto = true
      }
      return runSystem(inputs, waiting.run)
    }
    if (waiting) return void log.emit('sim.refuse', { action: a.type, reason: 'answerFirst', part: waiting.ask.part })
    if (a.type === 'inject') return void failures.push(a.failure)
    if (a.type === 'raft') return void raftActions.push(a.action)
    const t = (us: number) => base + us
    if (inputs.kind === 'system') return runSystem(inputs, a)
    else {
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
      waiting = null
      choices = []
      auto = false
      recorded = 0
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
