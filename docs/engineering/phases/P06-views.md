# P06 — The views kit: stage, step bar, Code pane, Wire, Server, Browser window

**Status:** done (the illustration set and the first diagram of each kind wait for the owner's approval in the gallery, `/engineering-gallery`; spike S2, CodeMirror on a real phone, still waits for the owner, `../evidence/p00/OWNER-STEPS.md`). **Size:** L (estimate for one focused session: S about 1 week, M about 2–3 weeks, L about 4–6 weeks; past 1.5× the estimate, stop and ask the owner: cut, split or continue, `PREMORTEM.md` F1). **Branch:** `claude/eng-p06-views-<timestamp>`.
**Pull request title:** `Engineering P06: The views kit: stage, step bar, Code pane, Wire, Server, Browser window`.

## Goal

Build the stage and the first views to the visual standard and the approved design prototype (P28), driven by fixture event logs, so they don't wait for the engines.

## Before you start

- **Depends on:** spike S2 passed (for the Code pane only), P01 (Motion readiness), P02 (Foundations: contracts, content format, checker), P28 (Design prototype: the look, approved before it is built). Check their status in `phases/README.md`; do not start until each is done.
- **Can run at the same time as:** P03, P04, P05, P11, P16, P19, P22.
- **Read first:** `README.md`, `phases/README.md`, and:
  - `VISUALS.md` (all)
  - `UX.md` §1, §2, §5, §6
  - `CONTRACTS.md` C5
  - `ENGINES.md` §9

## Contracts

- **Provides:**
  - `<Stage>` with view tabs, the step bar, labels (Live, Recorded, Model) and shared selection
  - Views (C5): Code pane (CodeMirror 6, read-only and editable, line↔event links), Wire (`m.wire`), Server (`m.pipeline`), Browser window (address bar, page area, history, cookie jar and cache panels)
  - Each view's step list and phone layout
  - The view gallery (fixture states)
- **Uses:**
  - C2
  - C5

Where a provider is not built yet, build against a fake that follows `CONTRACTS.md`.

## Files

- `client/src/engineering/views/` (`Stage.tsx`, `StepBar.tsx`, `code/`, `wire/`, `server/`, `browser/`)
- `client/src/motion/` new kinds `m.wire`, `m.pipeline`
- `tests/fixtures/engineering/events/` (hand-written event logs per view)
- `tests/nexora-motion-engineering.test.js`

## Steps

1. Stage and step bar (keyboard shortcuts active only while the stage has focus, WCAG 2.1.4).
2. Code pane on CodeMirror 6 (adapter): highlight, line marks, selection links.
3. `m.wire`, `m.pipeline` with geometry, mid-transition and stability tests.
4. Browser window view and its panels.
5. Step lists and phone layouts for each view.
6. The gallery page entry (used by the lesson studio, P10).
7. **The illustration set** (`VISUALS.md` §7.2): every part (server, load
   balancer, cache, database, queue, link, DNS, CDN, storage, browser,
   phone) drawn in P28's approved style with its insides and at least four
   states (idle, busy, overloaded, failed), light and dark, crisp at every
   zoom; the owner approves it in the gallery. Do not redo P28: extend its
   style.
8. The diagram kinds of `VISUALS.md` §7.3 needed by the first modules (sequence, state machine, timeline, lanes, stack, system map), each following the craft rules (§7.4) and passing the scored review (§7.5), with the owner approving the first of each kind; and showcase mode (§7.6).
9. Code and picture linked both ways (`VISUALS.md` §7.1), and the Code pane
   closed by default on phones.

## Tests and checks

- Geometry, mid-transition and stability tests with long pseudo-language labels at 880 and 330 px.
- axe on each view in light and dark; keyboard-only pass.
- Always: `npm test`, `cd client && npx tsc -b`, `cd client && npx vite build`, `npm run engineering:check` (from P02 on), `node scripts/engineering/check-plan.mjs`, and the site crawl when pages changed.

## Done when

- Every view shows every fixture state correctly in the gallery, in light, dark and 360 px.
- The illustration set is approved by the owner, and no view draws a part as a plain box.

## Out of scope

- Why chain and time controls (P07); data, system and runtime views (later phases).

## Hand-off

- Add fixture logs for any new event kind you draw.
- Set this phase to done in the status table in `phases/README.md`, with the pull request link.
- Write any new risk or finding into `RISKS.md`; change the plan files first if the plan must change.
