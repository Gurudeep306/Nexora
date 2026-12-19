# Nexora Engineering — the phases

The build is split into **47 phases** (P00–P46). What ships when is decided by `RELEASES.md`. Each phase is a self-contained package
of work: one file says its goal, what it depends on, what it may run beside,
what to read, the contracts it provides and uses, the exact files, the steps,
the tests and when it is done. **Any session or agent can pick up any phase
whose dependencies are done, read only the files that phase lists, and finish
it without asking what the project is.**

## How to work on a phase

1. Read `docs/engineering/README.md`, this file, and the phase's own file.
2. Check the status table below: every phase in its **Depends on** list must
   be done. If one isn't, pick another phase.
3. **Check that nobody has taken it already.** The table on `main` only
   changes when a pull request merges, so a phase another session started
   today still shows "not started". List the open pull requests
   (`gh api "repos/Gurudeep306/Nexora/pulls?state=open&per_page=100" --jq '.[].title'`):
   if one is titled `Engineering <your phase>:`, pick another phase.
4. **Claim it at once:** within your first few minutes, push your branch and
   open a **draft** pull request with the phase's title, whose only change
   marks the phase **in progress** in the table. Then do the work on that
   branch.
5. Work on a branch named as the phase file says. Never commit to `main`.
6. Build against `CONTRACTS.md`. Where a provider phase isn't done yet, use a
   fake that follows the contract; never reach into another phase's files.
7. Run every check the phase lists. A pull request reports each with its
   result.
8. When the phase's **Done when** list is complete, set it to **done** with
   the pull request link. The owner merges; never merge yourself.
   (Work done under `docs/engineering/HANDOFF.md` follows its §1 instead:
   the agent merges after green CI and checks the live site.)
9. If you find that the plan is wrong or incomplete, stop, write the finding
   into `RISKS.md` and change the plan files first (with
   `node scripts/engineering/check-plan.mjs` passing), then continue.

A phase may take several pull requests. Each one must leave CI green and the
site working.

## What can run at the same time

```
Start at once, in parallel:
  P00 Evidence      P01 Motion readiness      P28 Design prototype (owner approves)

After P00 is merged (S2, S6 and S11 may still wait for the owner; they gate
P06's Code pane, P12's wording and P29 instead):
  P02 Foundations

After P02 (all in parallel):
  P03 jsrun ─► P04 Sandbox ─┐
  P05 Browser + lab base ───┼─► P29 Live probes
                            └─► P31 App preview (needs P04 and P05)
  P16 NexoraDB 1 ─► P17 NexoraDB 2
  P19 sim ─► P43 Design Studio (also needs P06, P07, P28)
  P44 Code design view (needs P03, P06, P11, P28 and spike S12)
  P22 Git model
  P06 Views (also needs P01, P28) ─► P07 Why and time
                                 ─► P08 Player and site (also needs P28)
                                       ─► P09 Ask and voice
                                       ─► P10 Quality rig (needs P06, P08)
                                 ─► P11 Project map
  P30 Hub and presentation (needs P08, P28, P29)

After P02, also:
  P46 The university bar (coverage map, "Go deeper", labs)

The pilot:
  P12 Pilot (needs P03–P10, P29 and P46), approved by the owner; then 00-01,
  02-02 and 02-03 for Release 1

Then the modules, one after another (curriculum order):
  P42 Module 15, start from zero (needs P12, P03, P06, P28) ─► P13 Module 2 ─► P14 Modules 0–1 (+P29) ─► P15 Modules 3–5
  ─► P18 Module 6 (+P17) ─► P20 Modules 7, 11 (+P19, P43) ─► P45 Module 16 ─► P21 Module 8
  ─► P23 Module 9 (+P22) ─► P24 Module 10 ─► P25 Module 12
  ─► P26 Module 13 (+P11) ─► P32 Module 14 (+P31)

Beside the modules, after the pilot:
  P27 Teach it back, Proof page, Study together
  P33 Seeded variants and the daily incident (needs P08, P12)
  P34 Interview simulator (needs P09, P20, P33)
  P35 Classroom (needs P27, P33)
  P36 Replayable proof and readiness by role (needs P27, P33)
  P37 Discovery and mistakes (needs P08, P30)
  P38 X-ray any website (needs P29, P37)
  P39 Launch readiness (needs P29, P30), before Release 1 is announced
  P40 Be the system (needs P04, P05, P06)
  P41 Your next best step (needs P15, P33)
```

At the very start three sessions can work at once (P00, P01, P28). After P02,
six more can (P03, P05, P06, P16, P19, P22), then P04, P07, P08, P11, P29,
P30 and P31 as their inputs land. **Lesson content is
written in curriculum order, one module after another** (the owner's rule),
and only after the pilot's bar is approved.

## The module procedure (used by every module phase)

For each module, in curriculum order:

1. **Outline** `docs/engineering/modules/<nn>.md`:
   - the module's purpose and its line from `CURRICULUM.md`;
   - the **placement check** (`PEDAGOGY.md` §4): 6–10 questions covering the
     module's essentials;
   - per lesson: its sections, its predictions (with the misconception each
     wrong option reveals), its Break it, its AI check, its drill questions,
     its sources, the engines and views it uses, its knobs;
   - the **module check** (the post-test): 10–15 questions across the module;
   - the **detective case**: the broken system, its symptoms, logs and
     graphs, the cause, the fix, and the test that catches it;
   - the **Constructing** task (`PEDAGOGY.md` §1): what the learner builds
     themselves in this module, and the module's **lab** (`UNIVERSITY.md`
     §4) with its hidden tests;
   - **the shop's version for this module** (`FEATURES.md` B20): built
     from the previous module's version, opening with the incident that
     forced the change, with its timeline entry;
   - per lesson, its **Go deeper** layer (`UNIVERSITY.md` §2): the formal
     model, the primary source and the problems;
   - which units of `content/engineering/coverage.json` the module covers,
     checked against its benchmark course (`UNIVERSITY.md` §1).
   The owner or a reviewer from a different model family approves the
   outline before any lesson is written.
2. **Any new view or engine feature** the outline needs is built first, to
   `VISUALS.md`, with its own tests.
3. **Lessons**, one pull request each, through the authoring workflow
   (`LESSON-SPEC.md` §7) and every gate (`LESSON-SPEC.md` §8).
4. **The module check and the detective case**, through the same gates.
5. **Publish the module** in Courses; update the status table.

## Status

| Phase | Title | Depends on | Status | Pull request |
|---|---|---|---|---|
| [P00](P00-evidence.md) | Evidence: measure before building | — | done (S2, S6's dialogs and S11 still wait for the owner's phone and server; they gate P06, P12 and P29) | [#343](https://github.com/Gurudeep306/Nexora/pull/343) |
| [P01](P01-motion-readiness.md) | Motion readiness | — | done | [#344](https://github.com/Gurudeep306/Nexora/pull/344) |
| [P02](P02-foundations.md) | Foundations: contracts, content format, checker | P00 (merged; S2, S6, S11 may still wait) | done | [Gurudeep306/Nexora#347](https://github.com/Gurudeep306/Nexora/pull/347) |
| [P03](P03-jsrun.md) | jsrun: JavaScript with every step recorded | P02 | done | [Gurudeep306/Nexora#348](https://github.com/Gurudeep306/Nexora/pull/348) |
| [P04](P04-sandbox.md) | Sandbox: the server framework, in the browser and in Node | P02, P03 | done | [Gurudeep306/Nexora#351](https://github.com/Gurudeep306/Nexora/pull/351) |
| [P05](P05-browser-model.md) | Nexora Browser and the lab server base | P02 | done | [Gurudeep306/Nexora#352](https://github.com/Gurudeep306/Nexora/pull/352) |
| [P06](P06-views.md) | The views kit: stage, step bar, Code pane, Wire, Server, Browser window | P01, P02, P28 | done (the illustrations and the first diagram of each kind wait for the owner's approval in the gallery; spike S2 still waits for the owner's phone) | [Gurudeep306/Nexora#358](https://github.com/Gurudeep306/Nexora/pull/358) |
| [P07](P07-why-time.md) | The Why chain, time travel, two worlds and knobs | P06 | done | [Gurudeep306/Nexora#362](https://github.com/Gurudeep306/Nexora/pull/362) |
| [P08](P08-player-and-site.md) | The lesson player, progress API and the course on the site | P02, P06, P28 | done | [Gurudeep306/Nexora#366](https://github.com/Gurudeep306/Nexora/pull/366) |
| [P09](P09-ask-voice.md) | "Ask about this" and voice | P08 | done | [Gurudeep306/Nexora#368](https://github.com/Gurudeep306/Nexora/pull/368) |
| [P10](P10-quality-rig.md) | The quality rig and the lesson studio | P06, P08 | done | [Gurudeep306/Nexora#371](https://github.com/Gurudeep306/Nexora/pull/371) |
| [P11](P11-project-map.md) | The Project map | P02, P06 | done | [Gurudeep306/Nexora#374](https://github.com/Gurudeep306/Nexora/pull/374) |
| [P12](P12-pilot.md) | The pilot lesson (owner approval required) | P03, P04, P05, P06, P07, P08, P09, P10, P29, P46 | done (00-01 waits for lane B's ask 4, `HANDOFF.md` §4): 02-01 published (owner approved 2026-12-11); 02-02, 02-03 and 00-00 published 2026-12-16 | [#404](https://github.com/Gurudeep306/Nexora/pull/404), [#406](https://github.com/Gurudeep306/Nexora/pull/406), [#414](https://github.com/Gurudeep306/Nexora/pull/414) |
| [P13](P13-module-2.md) | Module 2: HTTP in depth (the rest) | P12, P42 | not started | — |
| [P14](P14-modules-0-and-1.md) | Modules 0 and 1: the whole path, and networks | P13, P29, P11 | not started | — |
| [P15](P15-modules-3-to-5.md) | Modules 3, 4 and 5: APIs, inside the server, identity and security | P14 | not started | — |
| [P16](P16-nexoradb-1.md) | NexoraDB, stage 1: storage, B+tree, SQL, planner | P02 | done | [Gurudeep306/Nexora#353](https://github.com/Gurudeep306/Nexora/pull/353) |
| [P17](P17-nexoradb-2.md) | NexoraDB, stage 2: transactions, row versions, isolation | P16 | done | [Gurudeep306/Nexora#354](https://github.com/Gurudeep306/Nexora/pull/354) |
| [P18](P18-module-6.md) | Module 6: data | P15, P17 | not started | — |
| [P19](P19-sim.md) | sim: the scale and failure simulator, with Raft | P02 | done | [Gurudeep306/Nexora#355](https://github.com/Gurudeep306/Nexora/pull/355) |
| [P20](P20-modules-7-and-11.md) | Modules 7 and 11: speed and scale, system design | P18, P19, P43 | not started | — |
| [P21](P21-module-8.md) | Module 8: inside the browser | P20, P45 | not started | — |
| [P22](P22-git-model.md) | The Git model | P02 | done | [Gurudeep306/Nexora#356](https://github.com/Gurudeep306/Nexora/pull/356) |
| [P23](P23-module-9.md) | Module 9: shipping software | P21, P22 | not started | — |
| [P24](P24-module-10.md) | Module 10: apps on devices | P23 | not started | — |
| [P25](P25-module-12.md) | Module 12: building with AI, and the AI workbench | P24 | not started | — |
| [P26](P26-module-13.md) | Module 13: designing and testing code | P25, P11, P44 | not started | — |
| [P32](P32-module-14.md) | Module 14: build anything, from an idea to a running product | P26, P31 | not started | — |
| [P27](P27-proof-together.md) | Teach it back, the Proof page, and Study together | P12 | not started | — |
| [P28](P28-design-prototype.md) | Design prototype: the look, approved before it is built | — | done (approved 2026-12-09; student interviews and usability check wait for the owner) | [Gurudeep306/Nexora#346](https://github.com/Gurudeep306/Nexora/pull/346) |
| [P29](P29-live-probes.md) | Live probes: your own connection | P05 | done (the server step waits for the owner: `OWNER-REVIEW.md`) | [Gurudeep306/Nexora#413](https://github.com/Gurudeep306/Nexora/pull/413) |
| [P30](P30-hub-and-presentation.md) | The hub, module pages, interview practice and the course on the site | P08, P28, P29 | built and live (lane B); waits for the owner's approval on a computer, a phone and the desktop app, then the design prototype is removed | [Gurudeep306/Nexora#415](https://github.com/Gurudeep306/Nexora/pull/415), [Gurudeep306/Nexora#428](https://github.com/Gurudeep306/Nexora/pull/428), the landing (this pull request) |
| [P31](P31-app-preview.md) | App preview and export | P04, P05 | done | [Gurudeep306/Nexora#357](https://github.com/Gurudeep306/Nexora/pull/357) |
| [P33](P33-seeded-variants.md) | Seeded variants and the daily incident | P08, P12 | done | contract [Gurudeep306/Nexora#478](https://github.com/Gurudeep306/Nexora/pull/478), variants [Gurudeep306/Nexora#481](https://github.com/Gurudeep306/Nexora/pull/481), the daily incident (this pull request) |
| [P34](P34-interview-simulator.md) | The interview simulator | P09, P20, P33 | not started | — |
| [P35](P35-classroom.md) | The classroom: colleges and teachers | P27, P33 | not started | — |
| [P36](P36-replay-proof.md) | Replayable proof and readiness by role | P27, P33 | not started | — |
| [P37](P37-discovery-and-errata.md) | Discovery and mistakes: share pages, embeds, public concept pages, "Report a mistake" | P08, P30 | not started | — |
| [P38](P38-xray-website.md) | X-ray any website | P29, P37 | not started | — |
| [P39](P39-launch-readiness.md) | Launch readiness: hosting, capacity, rehearsal | P29, P30 | not started | — |
| [P40](P40-be-the-system.md) | Be the system: the learner plays a part | P04, P05, P06 | done | [Gurudeep306/Nexora#376](https://github.com/Gurudeep306/Nexora/pull/376) |
| [P41](P41-next-best-step.md) | Your next best step: the adaptive path | P15, P33 | not started | — |
| [P42](P42-module-15-from-zero.md) | Module 15: start from zero (studied first) | P12, P03, P06, P28 | in progress (lane A): the toy machine, the Machine, Bytes and Picture views and machine scenes built; outline; lessons 15-01 (with the placement check and lab), 15-02 and 15-03 (with the Reading view and jsrun 1.3.0's reading) | [Gurudeep306/Nexora#416](https://github.com/Gurudeep306/Nexora/pull/416), [Gurudeep306/Nexora#455](https://github.com/Gurudeep306/Nexora/pull/455), [Gurudeep306/Nexora#485](https://github.com/Gurudeep306/Nexora/pull/485), [Gurudeep306/Nexora#492](https://github.com/Gurudeep306/Nexora/pull/492) |
| [P43](P43-design-studio.md) | The Design Studio: design anything, then run it | P19, P06, P07, P28 | done (the Studio's own screens wait for the owner's approval, step 1) | [Gurudeep306/Nexora#377](https://github.com/Gurudeep306/Nexora/pull/377) |
| [P44](P44-code-design-view.md) | The code design view: low-level design made visible | P03, P06, P11, P28, S12 | done (the new pieces, class card, object card, call and thread lane, wait for the owner's approval, step 1) | [Gurudeep306/Nexora#379](https://github.com/Gurudeep306/Nexora/pull/379) |
| [P45](P45-module-16.md) | Module 16: distributed systems | P20, P19, P43 | not started | — |
| [P46](P46-university-bar.md) | The university bar: coverage map, deeper layer and labs | P02 | done (four proposed lessons, 04-09, 04-10, 06-13 and 09-12, wait for the owner) | [Gurudeep306/Nexora#360](https://github.com/Gurudeep306/Nexora/pull/360) |
