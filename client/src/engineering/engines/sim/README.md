# sim: the scale and failure simulator

A deterministic discrete-event simulator of a system design, and a Raft
cluster (`docs/engineering/ENGINES.md` §6). Built in phase P19; the System
view and the Design Studio (P20, P43) draw it.

## How it works

```
design (parts + links) ─► sim.ts: clients start requests ─► links (latency, loss, partitions)
                                │                              │
                                ▼                              ▼
             queue.ts: one event queue, whole microseconds ─► parts: lb, cache/cdn, dns, server, queue, db
                                │
                                ▼
          spans (per request), samples (per part, every sampleEveryUs), failures, the report
```

| File | What it does |
|---|---|
| `core/queue.ts` | the event queue: a binary heap by time, then by the order events were scheduled |
| `core/dist.ts` | durations from the seed: fixed, exponential (inverse transform with the engine's own `ln`), uniform; Zipf keys; nearest-rank percentiles |
| `core/sim.ts` | the parts and the run: requests, links, failures, samples, the report |
| `core/raft.ts` | Raft from the paper's Figure 2, with its safety checker |
| `core/engine.ts` | `simEngine()`, the Engine (C2), and `Sim.create()` |

### Parts

| Kind | What it does |
|---|---|
| `client` | starts requests: Poisson arrivals, a rate that changes over the run (`curve`), a fixed interval, or closed-loop users with think time; timeouts, retries with backoff, DNS first, a share of writes, keys (uniform or Zipf) |
| `lb` | round robin, least connections (fewest in flight), or by key (key modulo the targets); with `healthCheckUs`, targets down that long are left out |
| `server` | workers, a queue (with an optional limit: beyond it, requests are refused), service time, then downstream calls in order while the worker waits |
| `cache` / `cdn` | hits for a key it holds within its TTL; misses go to the origin; least-recently-used eviction at capacity; a write removes the key; a `flush` failure empties it |
| `dns` | answers after its lookup time; the client keeps the answer for the TTL |
| `queue` | answers the producer once the message is stored; consumers work through the backlog, optionally passing each message on |
| `db` | a primary (workers, service time, key versions) or a replica (reads served locally, writes passed to the primary, writes from the primary applied after the replication lag; a read of an older version counts as stale) |

Links join two parts with a latency and a loss probability; a part with no
link to another reaches it at once.

Failures, injected at a time: `kill` (the part refuses everything),
`slow` (service times times a factor), `partition` (a link carries
nothing), `restore`.

**No part has default numbers.** Every rate, duration and size comes from
the design (`RISKS.md` R43). The Design Studio's blocks (P43) give the cited
ranges. The one exception is Raft's election timeout, whose default is the
paper's example range (150–300 ms, §5.2 and §9.3); the heartbeat defaults to
a third of the shortest timeout, our choice, so a leader is heard well
before anyone times out.

### The report

Requests, successes, errors and timeouts; goodput; latency p50, p95, p99,
mean and max (nearest rank); per part: served, refused, the wait before
service (mean, p50, p95, p99, the share that waited), cache hits and misses,
stale reads; what broke first; and **Little's law**: L (the time-average
number of requests in the system, integrated over the run) against λW
(arrival rate times mean time in the system). A run where they disagree is
a bug in the simulator, never a result.

## How we know it is right (`tests/engineering-sim.test.js`)

- **M/M/1:** the mean wait matches ρ/(μ − λ) within 5% over six seeds.
- **M/M/c:** the chance of waiting matches Erlang C, and the mean wait and
  the p95 and p99 of the wait match C/(cμ − λ) and ln(C/(1 − p))/(cμ − λ),
  within stated tolerances.
- **Little's law** within 2% on every run, including a design with a load
  balancer, two servers and a database.
- **A retry storm:** with timeouts and retries, goodput follows the load
  below capacity and collapses past it.
- **Failures:** a killed server is named as what broke first; a partition
  turns into timeouts; restore brings it back.
- **Caches, replicas and balancing** behave as described above.
- **Raft:** 120 seeded runs with crashes, restarts, partitions and lost
  messages keep every safety property (Election Safety, Log Matching,
  Leader Completeness, State Machine Safety) while committing thousands of
  entries. The checker is proved too: leaving out the vote's log check
  breaks safety in most runs, and committing an old-term entry by count
  (the paper's Figure 8) loses a committed entry in seeds found for it,
  which the real rule keeps safe.
- **Determinism:** the same record gives the same events (replay), and
  `scripts/engineering/determinism.mjs` checks that Chromium, Firefox and
  WebKit give byte-identical event logs to Node.

## Using it

```ts
import { Sim } from './core/engine.ts'
const s = Sim.create({ seed: 7, design })
s.inject({ at: 30_000_000, kind: 'kill', part: 'db' })
const report = s.run({ until: 120_000_000, sampleEveryUs: 100_000 })
```

As an Engine: `simEngine()` with `inputs: { kind: 'system', design }` or
`{ kind: 'raft', nodes, … }`, and actions `inject`, `raft` and `run`.

Raft can leave out a rule on purpose (`breakRule: 'vote-without-log-check'`
or `'commit-old-terms'`), so a lesson can show what goes wrong without it.

## Events

| Kind | Data |
|---|---|
| `sim.span` | one request: client, op, key, start, end, status, attempts, hops (part, arrive, start, end) |
| `sim.sample` | one part at a sampling time: queue, busy, utilization, hits, misses, done, errors |
| `sim.failure` | an injected failure |
| `sim.report` | the report above |
| `raft.role` / `raft.vote` / `raft.commit` / `raft.submit` / `raft.dropped` / `raft.down` / `raft.up` / `raft.report` | Raft: role changes, votes, commits, commands, crashes and restarts, and the checker's findings |

## Where the model is simpler than real systems

- A server holds its worker while its downstream calls run (a synchronous
  handler); there is no asynchronous server.
- Health checks are a delay, not probes: a balancer with `healthCheckUs`
  leaves a target out once it has been down that long; one without keeps
  sending to a killed part. A slow but living server is never taken out.
- A `curve` load is straight lines between its points; a `flush` empties a
  cache at once (no gradual eviction).
- Hashing is key modulo the targets, not consistent hashing.
- Raft has no membership changes, log compaction or snapshots, and clients
  send commands to the current leader directly.
- Spans are kept for the first `spanLimit` requests (1,000 by default); the
  report counts all of them.

## How to debug it

- **A number looks wrong:** check Little's law in the report first; then
  compare the part's waits with the closed-form result for that queue.
- **A request vanished:** its span lists every hop; a lost message has no
  answer, so the client's timeout ends it.
- **A Raft violation:** the report gives the property, the time and the
  nodes; run the same seed with `onEvent` and read the roles, votes and
  commits around that time.

## How to extend it

- A new part: add its kind to `PartSpec`, its handling in `handle()`, its
  numbers to the design (never as defaults), and a test against a known
  result where one exists.
- Random draws only through `dist.ts` (the engine's `ln` and `pow`, never
  `Math.log` or `Math.exp`), so every browser draws the same numbers.
- A new event kind: register it in `engines/kinds.ts` with its line in
  `i18n/en.json`, then run `node scripts/engineering/i18n-pseudo.mjs`.
