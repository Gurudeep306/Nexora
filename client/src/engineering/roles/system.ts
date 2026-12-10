/*
  Be the balancer, be the DNS server (FEATURES.md 15, phase P40): the learner
  plays one part of a sim design (engines/sim) while the rest runs. The
  simulator stops at each question the part would decide by itself (where a
  request goes; how long a DNS answer may be kept) and records sim.ask; the
  learner's answer is a `choose` action, so the whole role-play is the
  RunRecord and replays to the same events. "Let it decide" hands the rest of
  the run back to the part's own policy.
*/
import type { EngineEvent, RunRecord } from '../contracts.ts'
import { simEngine, SIM_VERSION, type SimAction } from '../engines/sim/core/engine.ts'
import type { Ask, Choice, Design } from '../engines/sim/core/sim.ts'

export interface SystemRole {
  /** the record so far: the design, the played parts and every choice */
  record(): RunRecord
  events(): readonly EngineEvent[]
  /** the question waiting for the learner, or null when the run has ended */
  asking(): Ask | null
  /** the learner's answer to the waiting question */
  choose(c: Choice): Promise<EngineEvent[]>
  /** the part decides by itself for the rest of this run */
  auto(): Promise<EngineEvent[]>
}

/** The question in the newest sim.ask after the last sim.report, if any. */
export function waitingAsk(events: readonly EngineEvent[]): Ask | null {
  for (let i = events.length - 1; i >= 0; i--) {
    const e = events[i]
    if (e.kind === 'sim.report') return null
    if (e.kind === 'sim.choice') return null
    if (e.kind === 'sim.ask') {
      const { n: _n, ...q } = e.data as Ask & { n: number }
      void _n
      return q as Ask
    }
  }
  return null
}

/** Start a role-play on a design: run it until `until` (µs), stopping at each question of a played part. */
export async function playSystem(o: { design: Design; played: string[]; until: number; seed?: number; sampleEveryUs?: number }): Promise<SystemRole> {
  const engine = simEngine()
  const run: SimAction = { type: 'run', until: o.until, ...(o.sampleEveryUs ? { sampleEveryUs: o.sampleEveryUs } : {}) }
  const record: RunRecord = { engine: 'sim', engineVersion: SIM_VERSION, seed: o.seed ?? 1, inputs: { kind: 'system', design: o.design, played: o.played }, knobs: {}, actions: [] }
  await engine.start(record)
  const actions: SimAction[] = []
  const act = async (a: SimAction) => {
    actions.push(a)
    return engine.act(a)
  }
  await act(run)
  return {
    record: () => ({ ...record, actions: [...actions] }),
    events: () => engine.events(),
    asking: () => waitingAsk(engine.events()),
    choose: (c) => act({ type: 'choose', choice: c }),
    auto: () => act({ type: 'auto' }),
  }
}

/** Seconds as the simulator's microseconds (the panel speaks in seconds). */
export const secondsToUs = (s: number) => Math.round(s * 1e6)

/** The TTLs the DNS role offers, in seconds. */
export const TTL_CHOICES = [0.25, 1, 5, 60] as const
