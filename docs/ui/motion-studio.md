# Nexora Motion — the animation studio and its language

`/studio` (staff only; linked from Admin → Tools → Motion studio) authors
VizSpec scenes for the existing `VizScene` / `VizPlayer` pipeline. Other lesson
systems, including trace-based DSA views, still exist. The catalog contains 49
starting points; schema validity does not establish instructional or visual quality.

## Isolated solid collection (not deployed)

`client/src/viz/solid/` is an opt-in replacement experiment, not a production
migration. It reuses VizSpec validation and frame construction, with a separate
`{ spec, cues }` envelope for operation intent. Existing routes do not import it.

```tsx
import { insertionLesson, cacheLesson, treeLesson } from './viz/solid/scenes'
import { SolidPlayer } from './viz/solid/SolidPlayer'
import { solidChapter, parseSolidLesson } from './viz/solid/core'

const chapter = solidChapter('Mechanisms', [
  insertionLesson([8, 3, 6, 2]), cacheLesson(), treeLesson(),
])
const restored = parseSolidLesson(JSON.stringify(chapter.lessons[0]))
// Render inside the existing Nexora theme provider/styles:
<SolidPlayer lesson={restored} />
```

Implemented: solid HTML cards inside SVG, outline-attached orthogonal connectors,
transfer tokens, explicit gap-preserving sorting steps, desktop/mobile compositions,
explanations, seek, previous/next, pause/resume, speed and JSON export/import parsing.
The installed Motion 13.5.1 (MIT) supplies the clock; the pure sampler owns scene
state. Data-transfer state commits on arrival, not departure. Offscreen/hidden
players suspend; reduced motion disables continuous playback and permits steps.

Supported primitives: box, circle, node, arrow, line and text. Unsupported types
are rejected rather than silently omitted. `solidLesson(spec, cues)` accepts a
validated authored spec, including one compiled from MotionScript. Cue count must
match step count. Transfer cues require an arrow ID and an optional short token.
Other cue names describe authored intent; they do not infer an algorithm or route
from arbitrary content. Wide/narrow geometry must be authored explicitly.

Not completed: full catalog migration, obstacle-avoiding routing, arbitrary text
collision resolution, video export, a published package/CLI, studio integration,
voice synchronization or general chapter generation. Insertion composition accepts
four finite numbers; test coverage includes duplicates and negative values. JSON
exports include cues and are not directly consumable by the existing studio unless
the `spec` member is extracted (which loses the new choreography).

Validation: `node --test tests/solid-motion.test.js`, client typecheck and scoped
lint. The offline showcase was checked in Chrome at 1440px and 360px, light/dark,
with axe, seeking/pause and reduced-motion changes. These checks do not establish
user acceptance, cross-browser compatibility or a completed production audit.

Research informing this experiment:
- [Motion manual controls](https://motion.dev/docs/react-use-animate): scoped
  control/cleanup and visibility composition. The installed reduced-motion hook
  snapshots its initial value; the player uses a media-query listener for live changes.
- [Motion Canvas](https://github.com/motion-canvas/motion-canvas): explicit sequences
  and teaching-focused authoring; MIT. No code copied into the scene renderer.
- [Manim examples](https://docs.manim.community/en/stable/examples.html): attached
  geometry and deliberate movement paths; useful for mathematical video authoring,
  not selected as the interactive website runtime.
- [Rive state machines](https://rive.app/docs/editor/state-machine/state-machine):
  state/transition separation. No Rive runtime installed.
- [GSAP license](https://gsap.com/standard-license): not MIT; restrictions cover
  some competing visual animation builders. Not adopted for this experiment.

The new visual components and semantic sampling are Nexora-specific. The external
references are architectural inputs, not evidence that this design is finalized.

```
 MotionScript (a few commands)          visual editing
 ─────────────────────────────          ──────────────────────────────
 title, canvas, motion, explain,        palette of 17 element types,
 array, tree, linked, flow, pointer,    inspector, nudge, highlight/dim,
 box, node, arrow, step, set, …         per-frame teaching notes
                │                                  │
                ▼                                  ▼
        compileScript()  ────────►  studio/model.ts  (pure VizSpec transforms)
                                     frame 0 = the authored elements
                                     frame n = a minimal patch on step n
                                                │
                                                ▼
                                        validateVizSpec()  (the content validator)
                                                │
                              ┌─────────────────┴──────────────────┐
                              ▼                                    ▼
                        VizScene (canvas)                    VizPlayer (preview)
                        exact frame, phone                   autoplay, scrub, speed,
                        layout switch                        sketch, full screen
                                                │
                                                ▼
                        content/gate-notes/<subject>/viz/<name>.json
                        → npm run notes:check → :::viz{spec="name"}
```

## The three layers

| Layer | Files | Job |
| --- | --- | --- |
| Document model | `client/src/viz/studio/model.ts` | Pure spec transforms: defaults for all 17 types, add/duplicate/reorder/delete (deleting a node also deletes its arrows, loops and patches), step editing, and `updateElementAt` — the rule that a base edit changes the element while a step edit writes only the keys that differ from the previous frame. Also the inspector's field descriptors and their text ⇄ value parsers. |
| Language | `client/src/viz/studio/script.ts` | `compileScript`: MotionScript → validated VizSpec, with errors reported against the offending line. `specToScript`: any scene (including every existing lesson scene) back into commands, so the language covers the whole library and a visually built scene teaches its own source. |
| Studio | `client/src/viz/studio/StudioPage.tsx`, `studio.css`, `templates.ts`, `catalog.ts` | Three panes (templates + palette + elements / canvas + transport + step / inspector + commands), undo/redo, debounced localStorage draft, a named local library, JSON and script import/export, live validation, and the real player as preview. The searchable, category-filtered library contains 49 editable starting points spanning algorithms, trees, graphs, data structures, operating systems, compilers, programming, networks, databases, math/AI, product flows, analytics and digital logic. |

Everything in the model and the language is pure and dependency-free, and
`tests/motion-studio.test.js` runs those exact modules in Node (type-stripped,
the same way `scripts/build-gate-notes.js` loads the schema): default validity
for all 17 types, patch minimality, cascading deletes, step operations, compiler
errors, all templates, and a compile → script → compile round-trip over every
real lesson scene.

## MotionScript in one minute

```
title "Linear search"                       # scene: title, canvas, narrow-canvas, intro
canvas 640 280
motion smooth duration=680 stagger=32
intro "Looking for 14."
explain "Start with the full array" "Every element is still a candidate." key="A linear scan takes O(n) time."
array a x=48 y=110 cell=52 gap=12 values=9,3,21,14,7     # macro: five boxes
pointer i on=a0 label=i                   # macro: a label plus an arrow that follows it
step "9 is not 14."                       # everything after a step belongs to it
  explain "Check one candidate" "The first cell is highlighted." why="Search proceeds from left to right."
  highlight a0
step "Move to 3."
  restore a0
  highlight a1
  move iText 64 0                         # the pointer's arrow follows its label
```

- **Elements** (before the first step): `box circle node text arrow line table
  grid bits arc gate loop gantt queue stack code chart`, with positional
  geometry then any property as `key=value`. `bars` is an alias for `chart`.
  Values may be numbers, quoted strings, booleans, JSON arrays/objects, or
  shorthand lists (`items=a,b,c`, `bars="A: 3, B: 7"`, `highlight=0,2`,
  `rows="h1|h2;a|b"`, `labels=8,4,2,1`, `from=10,20` or `from=nodeId`).
- **Macros**: `array`, `pointer`, `tree`, `linked` and `flow` expand into ordinary
  editable elements. Trees generate deterministic node/edge ids (`t0`, `tEdge0`,
  …), linked lists generate connected nodes, and flows generate connected boxes.
- **Choreography**: `motion smooth duration=680 stagger=32` sets the scene default;
  the same command inside a step overrides it. `standard`, `smooth` and `snappy`
  are calm easing presets (160–1200 ms, stagger 0–120 ms). There is deliberately
  no bounce or spring overshoot in educational geometry.
- **Explanations**: `explain "Heading" "What changed" why="…" key="…"` before the
  first step describes the opening; inside a step it describes that transition.
  The player places the notes beside the canvas on wide screens and below it on
  smaller screens. Captions remain the concise text alternative.
- **Steps**: `step "caption"` then `set id key=value …`, `tone/fill ids value`,
  `highlight ids [tone=…]`, `dim ids`, `restore ids`, `at id x y`,
  `move id dx dy`, `swap a b`, `show/hide ids`, `label id "text"` (on a `text`
  element it changes the text itself). `set` is the escape hatch: every property
  of every element type, including nested data as JSON. `set id` with no values
  intentionally marks the element as changed without changing its appearance.
- Patches **persist**. A highlight set in step 1 is still there in step 4 unless
  you `restore` it — and a list that shrinks must also shrink its `highlight`
  indexes (`set s items=a,b highlight=`). The validator reports exactly this.

## Publishing a scene

1. Build it in `/studio`, watch Preview (that is the lesson player, including
   reduced-motion and print behaviour), and check the wide **and** phone canvas.
2. **Download JSON** into `content/gate-notes/<subject>/viz/<name>.json` and
   embed it with `:::viz{spec="<name>"}`.
3. `npm run notes:check` validates the file with the same validator the studio
   runs live; `tests/motion-studio.test.js` covers the tooling itself.
4. The binding rule in `docs/gate/notes-pipeline/animations.md` still stands:
   scenes that show *computed* content are generated from the reference
   implementation. For those, keep the MotionScript in the generator and write
   the compiled JSON out — the studio is the fastest way to design the scene and
   its geometry before you parameterise it.

## Why it stays light and smooth

- The studio is its own lazy chunk (~18 KB gzip of JS, ~3 KB of CSS) behind a
  staff-only route guard; readers never download it, and non-staff get the
  ordinary 404 without the chunk loading.
- Scenes are SVG text and shapes, not video or canvas bitmaps: crisp at any
  size, themeable by role (`tone`/`fill`, never literal colours), readable by
  screen readers through the captions, and printable.
- One rAF tween per scene, id-matched, geometry only (`viz/tween.ts`); unchanged
  elements keep their object identity so memoised renderers skip them. Colour,
  opacity and item motion are CSS transitions with the theme's easing, and all
  of it is off under `prefers-reduced-motion`, in static mode and in print.
- Nothing in a scene fetches, evaluates code or loads a third-party runtime. The
  studio's drafts and library are localStorage in the author's own browser; no
  scene data is sent anywhere.

## Design decisions (researched, not improvised)

- **Keep the existing pipeline compatible.** Existing lessons retain their SVG
  renderer while the isolated solid collection is evaluated. SVG supports the
  current theme roles and text alternatives without migrating content. Rive,
  Canvas and WebGL remain alternatives; they are not inherently incapable of
  dynamic text, theming or accessible companion content.
- **A compiler, not a drawing-only tool.** Most lesson animations are the same
  grammar — a row of cells, pointers, a queue, code, a timeline — so macros plus
  a general `set` give "any animation in a few commands" while staying exactly
  as expressive as the underlying format.
- **Edits land where you are looking.** Frame 0 edits the element; a later frame
  writes a minimal patch. That is what makes a visual editor produce files that
  read well in a diff, and it is why generated and hand-edited scenes are
  interchangeable.
