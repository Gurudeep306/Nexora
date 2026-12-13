# Nexora Engineering — how the build is organised

Releases (`RELEASES.md`) decide what ships when; the work itself is split into **47 independent phases**, listed with their
dependencies, the parallel map and their status in `phases/README.md`. Each
phase has its own file in `phases/` that is complete on its own: goal,
dependencies, what to read, the contracts it provides and uses
(`CONTRACTS.md`), the exact files, the steps, the tests, and when it is done.

## The order, in one view

1. **Evidence, readiness and design** (P00, P01, P28, in parallel): measure
   every open risk; make the animation library ready; design the pages and
   get the owner's approval of the look.
2. **Foundations** (P02): the contracts as code, the content format, the
   checker, translation.
3. **Engines, views, the player and the hub** (P03–P11, P16, P17, P19,
   P22, P29, P30, P31; many in parallel): each against the contracts, tested
   with fakes and fixtures.
4. **The pilot lesson** (P12): the bar, approved by the owner.
5. **Modules, one at a time, in curriculum order** (P13–P15, P18, P20, P21,
   P23–P26, P32), each through the module procedure in `phases/README.md`.
6. **Proof, Study together and the value features** (P27, P33–P36), beside
   the module phases: seeded variants and the daily incident, the interview
   simulator, the classroom, replayable proof and readiness by role.

## Building it with Hive

Each phase can be given to Hive as a task (Hive's guide is `docs/hive/GUIDE.md` in `Gurudeep306/hivedev`): the phase
file is the brief. Following the project's rules (`CLAUDE.md`):

- **Claude only:** the design prototype (P28), Motion readiness (P01), the
  views kit (P06), the foundations and contracts (P02), and the final review
  of every phase. These are signature UI and architecture.
- **Any capable model, reviewed by a different model family:** engines with
  strong test suites (P03, P05, P16, P17, P19, P22), and lesson drafts in the
  module phases, which then pass every gate in `LESSON-SPEC.md` §8.
- The owner approves the pilot, the design prototype, and each release
  before it is announced.

## Rules for every pull request in this project

- It names its phase (`Engineering P05: …`) and ticks that phase's
  "Done when" items it completes.
- It runs `npm test`, the client typecheck (`cd client && npx tsc -b`), the
  build (`cd client && npx vite build`), `npm run engineering:check` (from
  P02 on), `node scripts/engineering/check-plan.mjs`, and the site crawl
  when pages changed, and reports each result.
- It changes the plan files first when it changes the plan, and keeps
  `check-plan.mjs` passing.
- It never adds a library that `TECH.md` doesn't list.
- It never touches another phase's files except through `CONTRACTS.md`.
- A pull request that changes how something behaves updates the plan file
  that describes it, in the same pull request (`PREMORTEM.md` F5).
- It never merges without the owner's own instruction.
- It follows every rule in `AGENTS.md`.
