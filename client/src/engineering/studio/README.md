# The Design Studio

Design any system with one method, run it under traffic and failures, read
a review of its weak points, and take it out as a design document or as the
starting spec of a product (phase P43; `docs/engineering/FEATURES.md` B18).
The page is `/engineering-design` (staff only until the course is presented,
P30); Module 11's lessons are written in it (P20).

## How it fits together

```
content/engineering/studio/blocks.json   every block's settings: default, range, unit, cited source
content/engineering/studio/designs/       the reference designs (11-00 … 11-06)
content/engineering/studio/guide/         the method's cards (en.json) and the guided first design
                 │
                 ▼
design.ts   the design file (blocks, links, traffic, failures, the eight answers, decisions),
            its canonical JSON, problems() (what keeps it from running), toSim() (→ sim's design)
run.ts      studioRecord() (a RunRecord: what replays it), runDesign() (sim's replay → report,
            Little's law, cost, the canvas frames)
review.ts   the design review: 15 rules, each with a lesson and a cited source
export.ts   the design document (Markdown) and the Module 14 hand-off (JSON)
layout.ts   where blocks sit: ELK's layered layout (adapters/layout.ts, in a worker), or a
            quick layered stand-in until it loads
                 │
                 ▼
views/studio/scene.ts         the canvas as Nexora Motion frames (colours from views/grammar.ts),
                              with each moment said in words
views/studio/StudioView.tsx   the canvas;  pages/engineering/design/DesignStudioPage.tsx   the page
```

## The model, and where it is simpler than real systems

- Every block is a part of sim (`engines/sim/README.md`): users are a
  client, a balancer an `lb`, a server a server, object storage a server
  whose workers are its parallel requests, a database a primary, a replica a
  replica, a cache or CDN a cache, a queue a queue.
- Service times are exponential with the block's mean. A link's delay is the
  catalog's (inside a data centre, or over the internet when it starts at
  the users) unless the design sets one.
- **A server calls every block it links to, on every request, reads and
  writes alike, one after another.** Real servers choose; when that matters,
  draw two servers.
- **Settings marked `model: false` are not simulated** (a rate limit, backups,
  a standby, idempotency keys, a managed balancer, a queue's longest length,
  stored data). Only the review and the cost read them, and the settings
  panel says so beside each one.
- A cache with no eviction rule holds everything; with no time limit, for
  the whole run. The review warns about both.
- Traffic: `steady` is Poisson at the users' rate; `daily` and `spike` are
  `curve` loads whose peak is that rate (`trafficLoad`).
- Health checks: a balancer leaves out a server that has been down for the
  check interval times the failed checks in a row its provider needs
  (`healthChecksToFail`, from the provider's documentation).
- Cost is one small instance per server, database, replica, cache, queue and
  self-run balancer for 730 hours, plus stored data, from the cited price
  list with its date. Free tiers are cited, never promised.

Every run checks Little's law (L = λW within 2%); a run that breaks it is
shown as a bug in the simulator, never as a result. Every result is labelled
Model.

## The review

Each rule in `review.ts` has an id, the lesson that explains it and a source
in `blocks.json`; its words are `eng.ui.design.rule.<id>.{title,why,fix}`. A
rule reads the design; `no-headroom` also reads the run (peak utilisation
before the first injected failure). `tests/engineering-studio.test.js` has a
design that breaks each rule and one that keeps it.

## Adding to it

- A setting: add it to the block in `blocks.json` with its default, range,
  unit and source (and `model: false` if sim does not run it), its name as
  `eng.ui.design.setting.<key in kebab-case>` (`settingMessage`), and read it in `toSim` or `review`.
- A block type: `BLOCK_TYPES`, `blocks.json` (its illustration in `art`,
  one of `motion/parts.tsx`), `toSim`, `problems` (which links make sense),
  `eng.ui.design.block.<type>`.
- A rule: `RULES`, its check in `review()`, its three messages, and both
  test designs in `tests/engineering-studio.test.js`.
- After any change that alters a run, rebuild the determinism records:
  `node scripts/engineering/studio-records.mjs`.
