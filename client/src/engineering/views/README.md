# The views kit (P06)

The pictures of Nexora Engineering: the stage that holds them, and the views
inside it. Plan: `docs/engineering/phases/P06-views.md`, `VISUALS.md`, `UX.md`
§1–2, contract C5 in `CONTRACTS.md`, and `ENGINES.md` §10.

## How it works

A view never calls an engine (C5). It gets **the whole run** (`events`), the
**story steps** (`steps`: seq ranges, one per learner action), the current
`step`, the `selected` event and `lang`, and draws what the run looks like
at the end of that step.

```
engines ──events──► merge.ts (one numbered list, per-action steps)
                      │
                      ▼
                 Stage.tsx ── step, selection, speed, showcase, keys
                 │    │    │    │
             Browser Wire Server Code      each: picture + stepList()
```

| File | What it does |
|---|---|
| `Stage.tsx` | Tabs, the Live/Recorded/Model label, side by side from 1024 px, swipe on phones, the Code pane as a bottom sheet on phones, keys only while focused, the polite live region, showcase |
| `StepBar.tsx` | First, previous, "Step n of N", next, last, speed (0.5×, 1×, 2×), replay this step, showcase |
| `StepList.tsx` | A view's step in sentences: the screen reader's and keyboard's way through a picture |
| `run.ts` | Step ranges: `rangeOf` (clamped), `upTo`, `inStep`, `stepOf`, `requestAround`, `eventLine` |
| `merge.ts` | `merger()` puts several engines' events in one order and renumbers causes; `stepsByAction` makes the story steps |
| `grammar.ts` | The one visual grammar: actor icons, chips, state tones. Every view takes its look from here (a test checks) |
| `wire/` | The Wire: `m.wire` from `http.send`/`http.receive`/`cache.hit`/`cors.block` (or the server's `http.request`/`http.response`). Scrolls inside its own box on long runs |
| `server/` | The Server: `m.pipeline`, one token per request sliding through middleware, route, handler and stores |
| `browser/` | The browser window: address bar, page, dialog, history, cookies, cache, page requests (`state.ts` is pure) |
| `code/` | The Code pane (CodeMirror through `adapters/codemirror.ts`) and `lines.ts`: lines run per step, the line of an event, the event at a line |
| `diagrams/` | The diagram kinds of VISUALS.md §7.3 recorded with Motion, their gallery samples, and `DiagramStage` |

The parts (server, cache, database…) are drawn by Nexora Motion itself:
`client/src/motion/parts.tsx`, used as the `part` block shape and by
`m.system`. `PartIcon` shows one part on its own.

## See it

`/engineering-gallery` (staff only): every view, part and diagram in every
state, light and dark side by side, at phone width and in the
pseudo-language. `?section=stage|states|parts|diagrams`, `&mode=light|dark`.
It draws the recorded runs in `tests/fixtures/engineering/events/`.

## Check it

```bash
node --test tests/nexora-motion-engineering.test.js     # geometry, labels, unit tests
node scripts/engineering/views-fixtures.mjs --check     # fixture runs up to date
node scripts/engineering/gallery-check.cjs              # axe light/dark, 1280/360 px, keyboard
```

The last one needs a local server with the client built and a staff account
(see the script's header).

## Debug it

- **A picture looks wrong at one step:** open the gallery, step to it, and
  read the view's step list: it is built from the same events. Then run the
  view's frame builder in node (`wireFrames`, `serverFrames`) on the fixture
  and look at that frame's blocks.
- **A geometry test fails:** the message names the run, step, width and the
  two things that touch. Fix it in the Motion library (layout, sizes), never
  by positioning things in a view.
- **The fixture test fails:** an engine changed what it records. Run
  `node scripts/engineering/views-fixtures.mjs`, look at the diff, and keep it
  only if the new events are right.
- **Keys do nothing:** the stage must have focus, and focus must not be in
  the editor, a field, the tabs or the step list (on purpose, WCAG 2.1.4).

## Extend it

- **A new event kind:** add it to the view's `*_KINDS`, draw it in the
  view's frame builder, add it to a fixture story in `views-fixtures.mjs`,
  and give its words a message id in `i18n/en.json` (then
  `node scripts/engineering/i18n-pseudo.mjs`).
- **A new view:** a frame builder (pure, from events), a `stepList`, a React
  view that wraps `MotionStage`, a phone layout, and a gallery case. Add a
  `ViewId` to `Stage.tsx`.
- **A new diagram kind or part:** extend the Motion library (recorder,
  layout, renderer) with its own geometry tests; add a sample in
  `diagrams.ts` and it appears in the gallery and the tests.
- Every word on screen is an `eng.ui.*` message id. Third-party packages
  only through `../adapters/`.

## Known limits

From `docs/engineering/RISKS.md` R47:

- Three or more requests at once make the Server picture taller than wide, so
  at phone width it is scaled down (clean, but small). Lessons keep phone
  scenes to two requests in flight.
- A long Wire run is taller than the screen; it scrolls in its own box.
- The system map's links are straight lines, not yet orthogonal.
- At 360 px the system map is turned on its side and drawn at about 0.8×.
