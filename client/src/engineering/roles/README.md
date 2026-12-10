# Be the system (P40)

The learner plays one part of the system while the rest runs for real
(`docs/engineering/FEATURES.md` B15, phase file `P40-be-the-system.md`).
Every answer the learner gives is an action in the run's record (C3), so a
role-play replays exactly, shows in the Why chain and can be shared.

| Role | Model | Panel | Engine side |
|---|---|---|---|
| The server | `server.ts` (presets, `respondAction`, hints) | `ResponseBuilder.tsx`, `ServerRole.tsx` | Browser 1.1.0: a played host emits `role.ask` and waits for `respond` |
| The balancer, the DNS server | `system.ts` (`playSystem`, `TTL_CHOICES`) | `SystemRole.tsx` | sim 1.1.0: a played `lb` or `dns` part emits `sim.ask` and pauses until `choose` (or `auto`) |
| The database's scheduler | `database.ts` (`playSchedule`) | `DatabaseRole.tsx` | NexoraDB: each session's next statement runs when the learner says so |

- A lesson step plays the server with `kind: "be-the-system"` and a scene
  with `play: 'server'` (`lesson/scene.ts`). The scene's first action opens
  it; each answer and each next move is appended to the record and the stage
  plays it again from the start (`pages/engineering/player/LessonStage.tsx`).
- The browser checks the learner's answer the way a real one would: a
  status outside 100–599 (`http-status-range`) or a header name that is not
  a token (`http-field-name`) is refused. The hints in the builder only say
  what a real server would usually do differently; they never block.
- Nothing here writes numbers by hand: the balancer's and DNS server's
  report comes from sim's run.
- Tests: `tests/engineering-roles.test.js`. Gallery: `/engineering-gallery?section=roles`.
