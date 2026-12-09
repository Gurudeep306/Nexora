# P44 — The code design view: low-level design made visible

**Status:** not started. **Size:** L (estimate for one focused session: S about 1 week, M about 2–3 weeks, L about 4–6 weeks; past 1.5× the estimate, stop and ask the owner: cut, split or continue, `PREMORTEM.md` F1). **Branch:** `claude/eng-p44-code-design-view-<timestamp>`.
**Pull request title:** `Engineering P44: The code design view`.

## Goal

Build the code design view (`FEATURES.md` B19): a project's classes, interfaces and how they relate, drawn from the real code, and then the same diagram alive while the code runs (objects appearing with their field values, method calls travelling between them, a sequence diagram written as it happens, threads as lanes). It is to low-level design what the Design Studio (P43) is to system design. Module 13 is taught in it.

## Before you start

- **Depends on:** P03 (jsrun), P06 (the views kit, with its illustration set), P11 (the Project map), P28 (the design prototype), and spike S12 done (`RISKS.md`, R45). Check their status in `phases/README.md`; do not start until each is done.
- **Can run at the same time as:** P43, P16, P17, P22, any phase whose dependencies are done.
- **Read first:** `README.md`, `phases/README.md`, and:
  - `FEATURES.md` B19, B11 (the change request) and B18 (the Design Studio, for the zoom from a service to its classes)
  - `ENGINES.md` §5 (jsrun) and §8 (the Project map)
  - `CURRICULUM.md`: Module 13, lessons 13-00 to 13-11
  - `VISUALS.md` §7 (picture first), `UX.md`
  - `RISKS.md` R45

## Contracts

- **Provides:**
  - static design extraction in the Project map (`ProjectMap.design()`): classes, interfaces, fields, methods, and the relationships between them (extends, implements, has, uses), each with its source line
  - runtime event kinds registered in `engines/kinds.ts`: `obj.create`, `obj.field`, `call.enter`, `call.exit`, `thread.switch`
  - the code design view (`views/CodeDesignView.tsx`) and the sequence view (`views/SequenceView.tsx`), as C5 views
- **Uses:**
  - C2 (events and runs), C5 (views)
  - jsrun (P03) and the Project map (P11) through their interfaces only

Where a provider is not built yet, build against a fake that follows `CONTRACTS.md`.

## Files

- `client/src/engineering/engines/map/design.ts` (static extraction, tests)
- `client/src/engineering/engines/jsrun/` (the new event kinds only; no other change to jsrun)
- `client/src/engineering/views/CodeDesignView.tsx`, `views/SequenceView.tsx`
- `client/src/engineering/design/smells.ts` (the design checks)
- `tests/engineering/code-design-*.test.js`

## Steps

1. **Do not redo P28 or P06.** Draw classes, objects and calls with the P06 illustration set's style; design only the new pieces (a class card, an object card with live field values, a call travelling, a thread lane) and get the owner's approval for those alone.
2. Static design: classes, interfaces, fields, methods and the four relationships from the real code (JavaScript and TypeScript live; Java, C++ and Python read with their tree-sitter grammars and drawn the same way, `RISKS.md` R45). Laid out with ELK (`TECH.md` §4), grouped by folder or layer, as the Project map is (R42).
3. Live design: as the program runs in jsrun, objects appear as cards beside their class with field values changing, each call travels as an arrow from caller to callee and returns, and the sequence view writes the same calls as a sequence diagram line by line. Everything linked both ways with the code (`VISUALS.md` §7.1) and the Why chain.
4. Threads (13-07): with the simulated scheduler in jsrun, each thread is a lane; two threads touching the same field at once light up as a race, step by step.
5. Design checks (`smells.ts`): a class with too many responsibilities (fields and methods used by unrelated callers), dependency cycles, a class that many others depend on and that changes often, subclasses that break what their parent promised, and long chains of calls through other objects. Each check names the Module 13 lesson that explains it and how to fix it.
6. The change request (`FEATURES.md` B11): a new requirement highlights every class, method and line it touches, before and after the learner's change, so a good design visibly touches less.
7. The zoom from the Design Studio: a service block in P43 opens its own code design view when the learner has written that service (Module 14).

8. Accessibility (`UX.md` §5): the code design view and the sequence view each have their `stepList` (objects created, each call and return, in order); every class, object and call is reachable by keyboard; races and design checks are announced in words, not colour alone.

## Tests and checks

- Static extraction compared with hand-checked answers on fixture projects in every supported language (every class, member and relationship, with its line).
- The live events of fixture programs (a parking lot, a library, an expense splitter) compared with hand-checked call sequences; the same run gives byte-identical events in Chromium, Firefox and WebKit (`RISKS.md` R38).
- Each design check: a fixture that triggers it and one that doesn't.
- The race fixture shows the race on the same step every time for the same seed.
- Always: `npm test`, `cd client && npx tsc -b`, `cd client && npx vite build`, `npm run engineering:check`, `node scripts/engineering/check-plan.mjs`, and the site crawl when pages changed.

## Done when

- A learner's own class design is drawn from their code, comes alive when it runs, and is checked, on a laptop and (reading and running) on a phone.
- Module 13's lesson outline (P26) can use every picture it needs from this phase.
- The status table in `phases/README.md` says done, with the pull request link.

## Out of scope

- Running Java or C++ code live (R45): they are drawn from their code, not run.
- Writing Module 13's lessons (P26 does).

## Hand-off

- Update the status table in `phases/README.md`.
- Set this phase to done in the status table in `phases/README.md`, with the pull request link.
- Write any new risk or finding into `RISKS.md`; change the plan files first if the plan must change.
