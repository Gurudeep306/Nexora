// Records of the simulator (P19) for the cross-browser determinism test
// (scripts/engineering/determinism.mjs): a system with a load balancer,
// servers, a cache and failures, and a Raft cluster with a crash and a
// partition. Every browser must give the same canonical event log as Node.
import type { RunRecord } from '../../../client/src/engineering/contracts.ts'

export const SIM_RECORDS: RunRecord[] = [
  {
    engine: 'sim',
    engineVersion: '1.0.0',
    seed: 42,
    knobs: {},
    inputs: {
      kind: 'system',
      spanLimit: 200,
      design: {
        parts: [
          { id: 'users', kind: 'client', target: 'cdn', load: { type: 'poisson', perSecond: 300 }, timeoutUs: 400_000, retries: 2, backoffUs: 20_000, keys: { count: 200, zipf: 1.1 } },
          { id: 'cdn', kind: 'cdn', capacity: 50, ttlUs: 2_000_000, lookupUs: { uniform: [200, 600] }, origin: 'lb' },
          { id: 'lb', kind: 'lb', targets: ['a', 'b'], policy: 'least-connections' },
          { id: 'a', kind: 'server', workers: 2, serviceUs: { exp: 6_000 }, calls: ['db'], queueLimit: 40 },
          { id: 'b', kind: 'server', workers: 2, serviceUs: { exp: 6_000 }, calls: ['db'], queueLimit: 40 },
          { id: 'db', kind: 'db', role: 'primary', workers: 4, serviceUs: { exp: 2_000 } },
        ],
        links: [{ a: 'users', b: 'cdn', latencyUs: { exp: 20_000 }, loss: 0.01 }],
      },
    },
    actions: [
      { type: 'inject', failure: { at: 4_000_000, kind: 'kill', part: 'a' } },
      { type: 'inject', failure: { at: 6_000_000, kind: 'restore', part: 'a' } },
      { type: 'run', until: 10_000_000, sampleEveryUs: 250_000 },
    ],
  },
  {
    engine: 'sim',
    engineVersion: '1.0.0',
    seed: 9,
    knobs: {},
    inputs: { kind: 'raft', nodes: 5, loss: 0.05 },
    actions: [
      ...Array.from({ length: 20 }, (_, k) => ({ type: 'raft', action: { at: 500_000 + k * 300_000, kind: 'submit', command: `set x ${k}` } })),
      { type: 'raft', action: { at: 2_000_000, kind: 'kill', node: 0 } },
      { type: 'raft', action: { at: 3_000_000, kind: 'restart', node: 0 } },
      { type: 'raft', action: { at: 4_000_000, kind: 'partition', groups: [[0, 1], [2, 3, 4]] } },
      { type: 'raft', action: { at: 5_500_000, kind: 'heal' } },
      { type: 'run', until: 8_000_000 },
    ],
  },
]
