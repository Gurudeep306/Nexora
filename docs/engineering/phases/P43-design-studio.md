# P43 — The Design Studio: design anything, then run it

**Status:** done (the Studio's own screens wait for the owner's approval, step 1). **Size:** L (estimate for one focused session: S about 1 week, M about 2–3 weeks, L about 4–6 weeks; past 1.5× the estimate, stop and ask the owner: cut, split or continue, `PREMORTEM.md` F1). **Branch:** `claude/eng-p43-design-studio-<timestamp>`.
**Pull request title:** `Engineering P43: The Design Studio`.

## Goal

Build the Design Studio (`FEATURES.md` B18): one guided method for designing any system, building blocks whose behaviour comes from the lessons and the simulator, a full run with traffic and failures, a design review, and export to a design document or to Module 14. Module 11's lessons (P20) are written in it, and it stays open to every learner for good.

## Before you start

- **Depends on:** P19 (sim), P06 (the views kit), P07 (Why chain, time travel, knobs), P28 (the design prototype). Check their status in `phases/README.md`; do not start until each is done.
- **Can run at the same time as:** P18, P16, P17, P22, any phase whose dependencies are done.
- **Read first:** `README.md`, `phases/README.md`, and:
  - `FEATURES.md` B18 (all of it, with its sources)
  - `ENGINES.md` §6 (sim) and §10 (views)
  - `CURRICULUM.md`: Module 11, lessons 11-00 and 11-07
  - `RISKS.md` R43
  - `VISUALS.md`, `UX.md`, P28's approved designs

## Contracts

- **Provides:**
  - the design file format (`client/src/engineering/studio/design.ts`): blocks, links, settings, the method's answers, decisions; canonical JSON (`CONTRACTS.md` C2) so a design replays exactly
  - the review rules (`client/src/engineering/studio/review.ts`): each rule has an id, what it checks, why (a lesson id and a cited source) and how to fix it
- **Uses:**
  - C2 (runs and events), C5 (views), C6 (lesson content)
  - sim (P19) through its interface only

Where a provider is not built yet, build against a fake that follows `CONTRACTS.md`.

## Files

- `client/src/engineering/studio/` (method, blocks, design, review, export)
- `client/src/engineering/views/StudioView.tsx` (the canvas, with the Design view's layout from ELK, `TECH.md` §4)
- `content/engineering/studio/blocks.json` (each block's settings, defaults and allowed ranges, each range cited)
- `content/engineering/studio/guide/` (the method's step cards, translatable like lessons)
- `tests/engineering/studio-*.test.js`

## Steps

1. **Do not redo P28.** Design only the Studio's own screens in P28's approved style, phone first (on a phone the canvas is read and run; building is easiest on a laptop, and says so), light and dark, and get the owner's approval for those screens alone.
2. The method (`FEATURES.md` B18): the eight steps as cards, each linking the lessons it uses, each with a worked example from Module 11.
3. The blocks: every block's behaviour is a sim part (`ENGINES.md` §6); its default numbers are ranges with a source, and the panel shows the source. Every block is drawn with its illustration from P06 (`VISUALS.md` §7.2), showing its live state while a run plays (workers busy, queue length, cache hits, replica lag); traffic flows as particles along the links. No code is needed anywhere in the Studio.
4. Guided first (`VISUALS.md` §7.1): the Studio opens on a guided scenario that points at one thing at a time; the empty canvas is offered after.
5. Run: traffic patterns (steady, daily curve, spike), failures (kill, slow, partition, a cache emptied), retries and timeouts as settings; the views show where requests go, queues, what broke first, p50/p95/p99, errors and a cost estimate (free-tier and cloud price lists cited, with their date).
6. The review: at least 15 rules to start (single point of failure, no timeout, retries without back-off or a limit, a cache without an eviction rule, a hot key, writes beyond one database's measured rate, no idempotency on payments, synchronous calls chained deeper than a limit, no queue in front of slow work, no rate limit at the edge, data with no backup, a replica read after a write without warning, unbounded queues, no health checks behind a load balancer, no capacity headroom). Each rule is tested with a design that breaks it and one that doesn't.
7. Export: a design document in our own outline (the method's eight answers, the diagram, each decision with its reason and the alternatives rejected, the run's results); and a hand-off to Module 14 that becomes the starting spec of the learner's product.
8. Save and share: designs are runs (`RunRecord`), so they replay exactly and can go on the Proof page (P27, P36).

9. Accessibility (`UX.md` §5): every Studio view has its `stepList` for screen readers; the whole Studio can be built and run with the keyboard alone (add a block, link, set a value, run, read the review); results are readable without colour.

## Tests and checks

- Simulator fidelity (`ENGINES.md` §6, `RISKS.md` R43): every Studio run checks Little's law within its tolerance; the reference designs reproduce the closed-form results for M/M/1 and M/M/c (Erlang C waiting probability and mean wait, and the exponential tail of the wait) within stated tolerances over many seeds.
- A retry storm design shows goodput falling as offered load rises past capacity, the known shape.
- The same design and seed give byte-identical reports in Chromium, Firefox and WebKit (`RISKS.md` R38).
- Every review rule: a failing and a passing design.
- Always: `npm test`, `cd client && npx tsc -b`, `cd client && npx vite build`, `npm run engineering:check` (from P02 on), `node scripts/engineering/check-plan.mjs`, and the site crawl when pages changed.

## Done when

- A learner can take a new idea through all eight steps, run it under traffic and failures, read the review, fix it, and export the document, on a laptop and (reading and running) on a phone.
- Every number a block uses shows its source; every result is labelled Model.
- The six Module 11 designs are rebuilt in the Studio as reference designs, each passing the review.
- The status table in `phases/README.md` says done, with the pull request link.

## Out of scope

- Writing Module 11's lessons (P20 does, in the Studio).
- Real cloud deployment (Module 14).

## Hand-off

- Update the status table in `phases/README.md`.
- Set this phase to done in the status table in `phases/README.md`, with the pull request link.
- Write any new risk or finding into `RISKS.md`; change the plan files first if the plan must change.

## Built (2026-12)

- `client/src/engineering/studio/`: `design.ts` (the design file, canonical
  JSON, `problems()`, `toSim()`), `run.ts` (`studioRecord`, `runDesign`,
  frames, cost), `review.ts` (15 rules), `export.ts` (document and hand-off),
  `layout.ts` (ELK through `adapters/layout.ts`, in a worker); README there.
  The canvas scene is `views/studio/scene.ts` (Nexora Motion frames and their
  sentences, colours from the grammar).
- sim 1.2.0: the `curve` load, the `flush` failure, balancer health checks
  (`ENGINES.md` §6).
- Nexora Motion: `SystemApi.traffic` draws moving dots on a link
  (`docs/ui/motion-library.md`).
- `views/studio/StudioView.tsx` and the page
  `pages/engineering/design/DesignStudioPage.tsx` at `/engineering-design`
  (staff only): guided first design, Method, Build, Run, Review, Export.
- Content: `content/engineering/studio/blocks.json` (settings and 32
  sources, prices checked 2026-12-10), `designs/` (11-00 to 11-06),
  `guide/en.json` (the eight cards) and `guide/guided-en.json`.
- Tests: `tests/engineering-studio.test.js` (every rule both ways, the
  reference designs, M/M/1, M/M/c, a retry storm, curve, flush, health
  checks, replay, problems, layout, canvas, export, messages); the Studio's
  records are in the cross-browser determinism check
  (`scripts/engineering/studio-records.mjs`).
- Step 1 (the owner's approval of the Studio's screens) is open: the
  screenshots are in the pull request.
