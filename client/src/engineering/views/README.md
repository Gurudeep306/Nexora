# The views kit (P06, P07)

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
| `data/` | The Data view (lane A's ask 3): what each of the server's stores holds after the step, from the Sandbox's `db.*` events; one table per store (shadcn/ui's table parts), rows marked New, Changed or Removed in words and colour; a wide table scrolls in its own box (`tests/engineering-data-view.test.js`, gallery `?section=data`) |
| `wire/` | The Wire: `m.wire` from `http.send`/`http.receive`/`cache.hit`/`cors.block` (or the server's `http.request`/`http.response`). Scrolls inside its own box on long runs |
| `server/` | The Server: `m.pipeline`, one token per request sliding through middleware, route, handler and stores |
| `message/` | The message view: one HTTP exchange as HTTP/1.1 writes it on the wire (RFC 9112 §2–4), each message in four labelled parts (start line with its three words named, field lines, the empty line, the content with its length in bytes); a button per exchange so far picks which one is shown (it selects that request's event). `message.ts` is pure (`messageState`, `wireText`, `byteLength`, `fieldOf`); tests in `tests/engineering-message-view.test.js` |
| `read/` | The Reading view (lesson 15-03): a program as jsrun read it (knob `read`): each line as a row of its words with their kinds under them, then one tree per statement (Nexora Motion's tree kind), then run a statement at a time, each worked out from the inside (`price → 40`, `+ → 42`, `show(42)`), with the variables and what was printed; a program the reader cannot read keeps its words, marks the one it stopped at and says where and why. `read.ts` is pure (`readFrames`, `valueOf`, `statementAt`, `stepTitle`); tests in `tests/engineering-lesson-15-03.test.js` |
| `browser/` | The browser window: address bar, page, dialog, history, cookies, cache, page requests (`state.ts` is pure) |
| `code/` | The Code pane (CodeMirror through `adapters/codemirror.ts`) and `lines.ts`: lines run per step, the line of an event, the event at a line |
| `diagrams/` | The diagram kinds of VISUALS.md §7.3 recorded with Motion, their gallery samples, and `DiagramStage` |
| `why/` | P07. `chain.ts`: an event's causes walked back to a line, a sourced rule or the learner's action; `WhyPanel.tsx`: the panel beside the stage (a sheet on phones) |
| `time/` | P07. `story.ts`: a story as a `RunRecord` played on the real Browser model and Sandbox; `Scrubber.tsx`: the time scrubber; `worlds.ts` + `TwoWorlds.tsx`: two runs lined up, first difference marked |
| `knobs/` | P07. `knobs.ts`: knob definitions (the Browser model's `latencyMs`, `laxByDefault`); `KnobLab.tsx`: turn a knob, the story plays again, compare with the first run |
| `CodeDesignView.tsx`, `design/` | P44. The code design view (Nexora Motion's `classes` kind): Classes (a project's class cards and their four relationships, laid out by ELK; a design check lights what it names), Running (objects appear beside their class with live field values, the latest call drawn between object cards, a lost update marked on its field and in words), Change (a requirement's footprint before and after). `design/scene.ts` builds the frames; `design/LoadedDesign.tsx` reads files in the browser first; on a phone the picture keeps readable text and scrolls inside its box, following what each step lights |
| `SequenceView.tsx`, `design/sequence.ts` | P44. The same run as a sequence: each message (new, call, return) written as it happens between objects, and, when the program has threads, a lane per thread on a timeline with the running one lit |

The parts (server, cache, database…) are drawn by Nexora Motion itself:
`client/src/motion/parts.tsx`, used as the `part` block shape and by
`m.system`. `PartIcon` shows one part on its own.

## See it

`/engineering-gallery` (staff only): every view, part and diagram in every
state, light and dark side by side, at phone width and in the
pseudo-language. `?section=stage|states|parts|diagrams|why|time|worlds|knobs|map|roles|design|message`, `&mode=light|dark`.
It draws the recorded runs in `tests/fixtures/engineering/events/`.

## Check it

```bash
node --test tests/nexora-motion-engineering.test.js     # geometry, labels, unit tests
node --test tests/engineering-why.test.js               # Why chains, scrub = run, two worlds, knobs
node scripts/engineering/views-fixtures.mjs --check     # fixture runs up to date
node --test tests/engineering-code-design-view.test.js  # P44: class, object and sequence pictures
node scripts/engineering/design-fixture.mjs --check    # P44: the gallery's stored runs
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
- **A Why chain stops early:** the chain shows only what the engines
  recorded (`RISKS.md` R48). Look at the event's `cause` in the fixture; if
  it is missing, the engine should record it, never the panel.
- **Two worlds differ everywhere:** a value that changes on every run (a
  time inside `data`) makes every event "changed". Keep times in `t`, not in
  `data`.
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

- **A new knob:** the engine reads it from `record.knobs` (C2); add a
  `KnobDef` with its allowed values and a message id for its name. The lab
  checks values against the list, never trusting a record.
- **A new two-worlds pair:** add a record in `views-fixtures.mjs`'s
  `buildRuns` (one change from its partner) and a test of where they first
  differ.

## Known limits

From `docs/engineering/RISKS.md` R47:

- Three or more requests at once make the Server picture taller than wide, so
  at phone width it is scaled down (clean, but small). Lessons keep phone
  scenes to two requests in flight.
- A long Wire run is taller than the screen; it scrolls in its own box.
- The system map's links are straight lines, not yet orthogonal.
- At 360 px the system map is turned on its side and drawn at about 0.8×.
