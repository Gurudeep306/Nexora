# P28 — Design prototype: the look, approved before it is built

**Status:** done (the owner approved the prototypes on 2026-12-09; the spec is `../design/README.md`; the student interviews and usability check still wait for the owner). **Size:** M (estimate for one focused session: S about 1 week, M about 2–3 weeks, L about 4–6 weeks; past 1.5× the estimate, stop and ask the owner: cut, split or continue, `PREMORTEM.md` F1). **Branch:** `claude/eng-p28-design-prototype-<timestamp>`.
**Pull request title:** `Engineering P28: Design prototype: the look, approved before it is built`.

## Goal

Design the hub, a module page, a lesson with its stage and panels, interview practice and the Build page, on computer and phone, in light and dark, as clickable high-fidelity prototypes built with the site's own kit and fake data, and get the owner's approval before any real page or view is built (`PRESENTATION.md` §6).

## Before you start

- **Depends on:** nothing; it can start at once.
- **Can run at the same time as:** P00, P01.
- **Read first:** `README.md`, `phases/README.md`, and:
  - `PRESENTATION.md` (all)
  - `UX.md` (all)
  - `VISUALS.md` (all)
  - `docs/ui/benchmark.md`, `docs/ui/libraries.md`, `docs/ui/premium.md`
  - `AGENTS.md`: design and UI conventions

## Contracts

- **Provides:**
  - Approved prototypes and a written design spec (`docs/engineering/design/`): layouts, spacing, type sizes, components and their sources, every state (empty, loading, error, blocked, long labels), phone versions
- **Uses:**
  - None.

Where a provider is not built yet, build against a fake that follows `CONTRACTS.md`.

## Files

- `client/src/pages/engineering/prototype/` (staff-only route `/engineering-prototype`, removed after P30)
- `docs/engineering/design/README.md` (the spec, with screenshots)

## Steps

1. Talk to at least 15 students (final year, freshers, working juniors) about what they struggle with in interviews and jobs; write the findings into `IDEAS.md` and propose plan changes if they point elsewhere (`PREMORTEM.md` F3).
2. Research sources for each part (shadcn/ui blocks, coss ui, Radix, Magic UI, React Flow) and record which piece comes from where.
3. Design every screen for the phone first, then the laptop (`PREMORTEM.md` F4).
4. Build the prototypes on the site's tokens, solid boxes and box material, with fake data, including the hub's live panel and the path.
5. Check against `docs/ui/benchmark.md` gates and `VISUALS.md`.
6. Usability check: five people new to it try the hub and a lesson while thinking aloud; fix every hesitation (`PRESENTATION.md` §6).
7. The owner reviews on a computer, a phone and the desktop app, and approves or lists changes.

## Tests and checks

- axe with 0 violations on every prototype page; light, dark and 360 px without sideways scroll.
- Always: `npm test`, `cd client && npx tsc -b`, `cd client && npx vite build`, `npm run engineering:check` (from P02 on), `node scripts/engineering/check-plan.mjs`, and the site crawl when pages changed.

## Done when

- The owner has approved the prototypes; the design spec is written; P06, P08 and P30 build to it.

## Out of scope

- Real data, engines or lesson content.

## Hand-off

- Link the approved screenshots from `PRESENTATION.md`.
- Set this phase to done in the status table in `phases/README.md`, with the pull request link.
- Write any new risk or finding into `RISKS.md`; change the plan files first if the plan must change.
