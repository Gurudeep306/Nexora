# Courses: the one tree, the lesson book, the animations, GATE and Home

The owner's brief (2026-12): merge Nexus and Lessons into one part,
**Courses**; one premium tree of every subject, its chapters and lessons, with
real prerequisite links; lessons that read like a premium book; every lesson
trackable; GATE notes inside Courses; GATE PYQs, mocks and review as their
own part, linked both ways with lessons; better animations; and a Home page
that ties it together. "Simple, premium, never laggy." This file is the plan
every agent follows. The tree section improves the owner's
"Solid Subject & Chapter Box Architecture and Optical Linkage System"
specification (kept as the base design).

## 0. Decisions the owner made (2026-12)

| Question | Decision |
|---|---|
| Name | **Courses** (menu, Dock, URLs `/courses/...`) |
| GATE part | **GATE**: PYQs + mocks + review (daily, analytics, planner, notebook, leaderboard stay). Notes move to Courses. |
| Tree | The owner's spec is the main plan, improved below |
| Lesson | Book chapter, scrolling |
| Done | A lesson is done when it is **read to the end and its check questions are answered** |
| Look of progress | Not started faded; in progress half lit in the accent; done solid accent |
| Animations | No border at rest, frame and controls on hover/focus; speed on every one; drawing quality fixed; **one player** for DSA and GATE notes |
| Home | Continue lesson, chapter progress, next GATE questions, today's plan, in a new, distinctive layout (shown first as options) |
| Cursor light on tree boxes | **None** (site rule: nothing follows the pointer) |
| Arrow colours | **Four meaning colours, muted** (Radix steps, not neon); grey dashed for paths not open yet |
| Unmet prerequisites | **Faded but open**, with "needs" chips; nothing is ever locked |
| Ticking | **Earned only**: boxes light up from real progress; keep the bookmark star and a personal note per subject |

## 1. What exists today (measured)

- `content/nexus/<subject>.json` (69 subjects): `zones` (= chapters, with a
  level) and `nodes` (concepts) whose `requires` lists prerequisites,
  1,326 of them, including **cross-subject** ones (`"coa:io-interrupts"`).
- GATE notes lessons (`content/gate-notes/<subject>/<NN-chapter>/<NN-lesson>.md`)
  carry `chapter`, `order`, `prerequisites` (lesson ids), `pyq_topics`.
  Written today: OS, Digital Logic, Discrete Maths (part); DSA lives in
  `client/src/learn/content/dsa` (24 chapters of pages).
- Two animation players: `client/src/viz` (`nxv-*`, GATE notes) and the DSA
  frame player (`learn/engine`). In the notes player, edges (arrows) between
  states do not draw: labels float without lines. The DSA player has speed
  0.5×–3×; the notes player has none.
- `@xyflow/react` (React Flow, MIT) is already a dependency.

## 2. Information architecture

```
Courses  /courses                 the tree (all subjects) + subject list
         /courses/:subject        the subject: its own tree + chapters (the book's contents)
         /courses/:subject/:lesson   the lesson (book chapter), chapter tree on top
GATE     /gate                    exam desk: PYQs (practice, by subject/year/topic), mocks (CBT),
                                  review queue, daily, analytics, planner, notebook, leaderboard
```

- Old addresses redirect, nothing breaks: `/learn` → `/courses`,
  `/learn/:subject(/...)` → `/courses/:subject(/...)`, `/nexus` → `/courses`,
  `/gate/notes(/...)` → `/courses/...`, `/learn/dsa/:topic/:page` →
  `/courses/dsa/...`. Links inside the site are updated, not only redirected.
- Dock and nav: **Courses** replaces Learn and Nexus; **GATE** stays.
  `pages/explore/features.ts` is updated with true names and addresses.

## 3. The tree (improves the owner's spec)

### 3.1 Data: one graph, three levels, all from real files

Built at **build time** by `scripts/courses/build-tree.mjs` into
`content/courses/_tree.json` (checked by a test), so the browser never lays
anything out:

- **Subjects** (69): from `content/nexus/*.json` (`name`, `stream`).
- **Chapters**: a subject's `zones`; for written subjects the real chapter
  folders (`_meta.json` titles) take their place.
- **Lessons**: GATE notes lessons and DSA pages, ordered by `order`.
- **Subject → subject**: from cross-subject `requires`, reduced by
  *transitive reduction* (if A→B→C, drop A→C) so only the needed arrows stay.
- **Chapter → chapter**: from lesson `prerequisites` and concept `requires`
  across zones, reduced the same way; chapters with no link fall back to
  `level` order.
- **Lesson → lesson** inside a chapter: lesson `prerequisites`, else `order`.
- **Links out**: every lesson keeps its `pyq_topics` and GATE syllabus items,
  so the tree, the lesson and GATE can point at the same questions.
- **Layout**: dagre (MIT), left to right (prerequisites left, what they unlock
  right), computed per level: the whole subject graph, each subject's chapter
  graph, each chapter's lesson graph. Positions are written into the JSON.

### 3.2 The boxes (the spec's sizes, the site's material)

- **Subject box** 248 × 112, radius 18, the site's solid box and material
  (`ui-solid`, `--ui-grain`; never glass). Top row: stream label (quiet) and
  a status pip. Title 16 px semibold. Status line: "4 of 7 chapters · 52%",
  "Ready", or "Needs Discrete Maths, COA". A 2 px progress hairline at the
  bottom in the subject's tone.
- **Chapter box** 204 × 82 (82% × 73% of a subject box), radius 15: chapter
  number and title, "5 lessons · 1 h 40 m", bookmark star, progress hairline.
- **Lesson chip** 168 × 44: title, time, a done tick; shown when a chapter is
  opened.
- **Each subject has its own character**: its stream tone (from
  `content/nexus/_streams.json`, muted to Radix step 9/11) on the pip, the
  hairline and its chapter boxes. Never a rainbow: one tone per subject,
  neutral surfaces everywhere.
- **States** (no locks): *not started* 60% opacity, desaturated; *in
  progress* full colour, half-lit outline in the tone; *done* full colour,
  filled pip, full hairline; *prerequisites unmet* faded + "needs" chips that
  jump to the prerequisite. *Receded* (while another subject is open):
  35% opacity, no blur (blur costs frames).

### 3.2a Every subject and chapter has its own small web (owner, 2026-12)

- Each subject's chapter graph (and each chapter's lesson graph) has its own
  shape, laid out from its real links, so no two subjects look alike.
- In the big tree each subject box carries its **mini web**: a tiny,
  precomputed SVG of its chapters and links (about 96 × 40, no text), drawn
  as static paths (no React per mini node, so it costs nothing).
- Opening the subject page shows **the same web** full size; opening a lesson
  shows its chapter's web at the top.
- The same states everywhere: a completed chapter or lesson is
  **highlighted** (solid, bright in the subject's tone); an unfinished one
  **fades**. Highlighted means bright, not a glow halo (site rule).

### 3.3 The arrows (spec's optical links, made calm and light)

- **Four meanings, muted**: subject → subject (amber 9), subject → first
  chapter (blue 9), chapter → chapter (jade 9), last chapter → next subject
  (violet 9). Paths not open yet: grey, dashed hairline.
- **Three layers, not five**: a soft wide underlay (opacity .12), the core
  line with a gradient from 35% at the source to 100% at the arrow, and the
  machined **dart** arrowhead (the spec's chamfered dart path) stopping 8 px
  before the box with a small receptor mark on the edge. The white filament
  and per-edge aura are dropped: on dozens of edges they cost frames and read
  as glow.
- **Motion only where it means something**: the comet runs only along the
  student's **next** path (one chain at a time), as a CSS `stroke-dashoffset`
  animation; it stops off screen and under reduced motion.
- Routing: cubic curves with horizontal entry (spec §4.4) and
  barycentre-sorted entry ports so arrows into one box never stack.

### 3.4 The plane (bounded, draggable, never lost)

- React Flow canvas inside one solid **frame** box; `translateExtent` keeps
  the plane inside its bounds (you can never drag out into nothing);
  `minZoom .35`, `maxZoom 1.4`; scroll zooms around the cursor; drag pans
  with inertia; pinch on touch.
- **Open a subject** (click): its chapters unfold to the right (spec §3.2,
  precomputed positions), later subjects shift right, the camera springs to
  fit. **Open a chapter**: its lessons unfold the same way. `Esc` folds back,
  `F` fits all, arrow keys move between boxes, `Enter` opens.
- **Lineage focus**: hovering or focusing a box keeps its prerequisites and
  what it unlocks sharp and dims the rest (spec's `collectFocusSet`).
- **Tools** (from the web's best graph UIs, all light): minimap, zoom
  controls, "Where am I" (centres on the next lesson), search that jumps to
  any subject/chapter/lesson, filter by goal (GATE CSE, everything, a route),
  show only what's left, a legend pill, and a **list view** that shows the
  same tree as an accessible outline (also the phone default).
- **Each lesson shows its chapter's tree** at the top of the page (§4).

### 3.5 Never laggy (budgets that CI checks)

- The tree page is its own lazy chunk; React Flow + the tree under 150 KB
  gzipped; the JSON is fetched, not bundled.
- No layout in the browser; no per-frame JavaScript; only the "next path"
  comet animates; `onlyRenderVisibleElements` measured before use (it can
  cost more on edges).
- Gate: 55 fps or better while panning at 4× CPU slowdown on the full tree
  (the `scratchpad perf` harness becomes `scripts/perf/tree.cjs`).

## 4. The lesson book

- One scrolling chapter per lesson: book typography (serif prose, 68–74
  characters a line), figure numbers, margin notes, generous margins, the
  existing reader panels (`styles/reader.css`), light and dark.
- **Top of the page**: the chapter's mini tree (lesson chips with
  prerequisite links, this lesson highlighted, done ones lit), then title,
  time, what you need first ("needs" chips).
- **Done = read + checked**: reading progress is tracked per section; the
  "Check yourself" questions at the end are answered; then the lesson is
  marked done on the server (`lesson_progress`), the Nexus/Courses mastery
  cache is invalidated, the tree lights up.
- **Bottom**: "GATE questions on this lesson" (its `pyq_topics`), opens GATE
  practice filtered to exactly those; next lesson; back to the tree.
- GATE notes and DSA pages use the same book: one unified, premium notes
  design for every subject (owner, 2026-12): same typography, figures,
  tables, worked examples, definitions, "GATE radar" and summary blocks.

## 5. One animation player

- DSA and GATE notes animations use **one** player (scene schema stays).
- **At rest**: no border, no frame: the drawing sits on the page. **On
  hover or keyboard focus** (always on touch): the solid frame fades in with
  the controls: play/pause, step back/forward, scrubber, **speed 0.5× · 1× ·
  1.5× · 2×**, full screen.
- **Drawing quality**: fix the missing edges/arrows, the same dart arrowhead
  as the tree, node and label sizes on a 4 px grid, the interface face for
  labels (no mono except code), contrast checked in both modes, smooth
  tweened steps (already in `viz/tween.ts`), captions as calm sentences
  under the drawing.
- Reduced motion: steps change without tweening.

## 6. GATE: PYQs, mocks and review

- Notes leave GATE's nav (they are in Courses). PYQs (by subject, topic,
  year), mocks (CBT console), review queue, daily, analytics, planner,
  notebook, leaderboard stay, redesigned on the calm kit.
- **Links both ways**: lesson → its PYQs; every PYQ solution → "Learn this"
  (the exact lesson and section); a wrong answer in practice or a mock →
  "Revise: <lesson>"; tree boxes show their PYQ count.

## 7. Home

Three layouts built from published blocks are shown to the owner first; all
carry: continue the lesson (with its place in the chapter tree), the
chapter's progress, the GATE questions waiting from finished lessons, and
today's plan.

## 8. Phases (each shown to the owner before it goes live)

1. **Animation player**: one player, hover chrome, speed, drawing fixes.
2. **Tracking**: lesson progress (read + check), server table, mastery and
   tree states fed from it.
3. **Tree data + layout**: `build-tree.mjs`, `_tree.json`, tests.
4. **Tree UI**: React Flow canvas, boxes, arrows, plane, tools, list view;
   perf gate.
5. **Courses**: routes, redirects, subject page, lesson book with chapter
   tree; Learn and Nexus fold in.
6. **GATE split + links** both ways.
7. **Home**.

## 9. Sources (licences checked when each is added)

React Flow `@xyflow/react` (MIT); dagre `@dagrejs/dagre` (MIT); shadcn/ui
on Base UI (MIT, `components/sc`); Magic UI (MIT) for the featured effects;
Radix Colors (MIT). The owner's specification for the boxes and arrows.
