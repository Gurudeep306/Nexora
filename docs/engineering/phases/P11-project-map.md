# P11 — The Project map

**Status:** done. **Branch:** `claude/eng-p11-project-map-<timestamp>`.
**Pull request title:** `Engineering P11: The Project map`.

## Goal

Build the Project map engine and view of `ENGINES.md` §8 and `FEATURES.md` B10.

## Before you start

- **Depends on:** P02 (Foundations: contracts, content format, checker), P06 (The views kit: stage, step bar, Code pane, Wire, Server, Browser window). Check their status in `phases/README.md`; do not start until each is done.
- **Can run at the same time as:** P07, P08, P09, P10.
- **Read first:** `README.md`, `phases/README.md`, and:
  - `ENGINES.md` §8
  - `FEATURES.md` B10
  - `UX.md` §4
  - `RISKS.md` R24

## Contracts

- **Provides:**
  - `ProjectMap.read(files)`, `.flow(events)`, `.impact(file)`; the `m.filemap` view
- **Uses:**
  - C2
  - C5
  - web-tree-sitter (adapter)

Where a provider is not built yet, build against a fake that follows `CONTRACTS.md`.

## Files

- `client/src/engineering/engines/map/`, `views/map/`
- `tests/fixtures/engineering/projects/`
- `src/routes/engineering.js` (public repository fetch, R24)

## Steps

1. Static reading per language with tree-sitter: imports, exports, functions, calls, layers.
2. Impact (reverse dependencies, transitive).
3. Live flow from events with `at.file`.
4. The view and its phone list form.
5. Public repository fetch with the limits of R24.

## Tests and checks

- Fixture projects with hand-checked answers; flow matched to fixture events; R24 limits enforced.
- Always: `npm test`, `cd client && npx tsc -b`, `cd client && npx vite build`, `npm run engineering:check` (from P02 on), `node scripts/engineering/check-plan.mjs`, and the site crawl when pages changed.

## Done when

- All tests pass; gallery states shown.

## Out of scope

- None.

## Hand-off

- Write `engines/<name>/README.md` for future maintainers: how it works, how to debug it, how to extend it.
- Set this phase to done in the status table in `phases/README.md`, with the pull request link.
- Write any new risk or finding into `RISKS.md`; change the plan files first if the plan must change.

## Built

- The engine, `client/src/engineering/engines/map/` (README there): tree-sitter
  reading of JavaScript, TypeScript, TSX and Python; resolution as Node,
  TypeScript and Python resolve; layers; joined cross-file calls; impact;
  the live flow from jsrun's calls (jsrun 1.1.0 records parameters).
- Four fixture projects with hand-checked answers in
  `tests/fixtures/engineering/projects/` (ES modules, TypeScript with TSX,
  CommonJS, Python/Flask); `tests/engineering-map.test.js`.
- Nexora Motion's `filemap` kind (`m.filemap`, layer bands, solid files,
  quiet imports, the live path) and the view `views/map/`: the file card,
  "What breaks if I change this?", the phone list of layers and the numbered
  hops; `tests/engineering-map-view.test.js` (geometry at 880 and 330 px, in
  English and the pseudo-language).
- `GET /api/engineering/repo` and the browser's archive reader with R24's
  limits; `tests/engineering-repo.test.js`.
- The gallery's "Project map" section: the shop read in the browser with its
  stored run (`scripts/engineering/map-fixture.mjs`), "What breaks", the
  phone list in the pseudo-language, and a public GitHub project.
