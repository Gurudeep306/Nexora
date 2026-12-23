# Nexora Engineering — the visual standard

How every view looks and moves, and how we prove it. The bar: **the clearest
technical visuals on the web**, in the site's calm look. Every rule here comes
from research on how people read pictures and motion, or from the site's own
rules in `AGENTS.md`. Built on Nexora Motion (`docs/ui/motion-library.md`).

## 1. Principles (with their evidence)

1. **Change in stages.** A complex change is shown as a few simple ones, one
   after another. Controlled experiments on animated transitions found that
   animation helps people track objects and read values, and that simple
   staging works best (Heer and Robertson, "Animated Transitions in
   Statistical Data Graphics", InfoVis 2007). Nexora Motion's three beats
   (detach, move, attach) are this rule; every new kind keeps them.
2. **Things keep their identity and place.** An object that exists across
   steps stays the same object on screen, in the same place unless its move
   *is* the point (object constancy; "preserving the mental map" in dynamic
   graph drawing). Landmarks never move: lanes, layer bands, axes, the
   browser and server positions. The same research found that rescaling axes
   during a transition hurt perception, so scales are fixed for a whole run.
3. **Lay out the whole run before showing any of it.** Because every run is
   deterministic and replayable (`ENGINES.md`), we compute the layout for
   every object that will *ever* appear in the run first, then show it step
   by step. Nothing jumps when something new arrives, because its place was
   already reserved. (The idea is "foresighted layout", Diehl and Görg,
   applied to our runs.) Free exploration after the story extends the layout
   without moving what exists.
4. **One change at a time is lit.** Only the current event, its line and its
   file are highlighted; everything else stays still and quiet (signalling,
   `PEDAGOGY.md` §5).
5. **Every representation is linked.** Selecting an object in any view
   selects it in all of them: the request in the Wire view, its handler in the
   Server view, its line in the Code pane, its file in the Project map, its
   row in the Data view (brushing and linking; Bret Victor's "Explorable
   Explanations" argues for exactly this kind of active reading).
6. **Up and down the ladder of abstraction.** The same run can be seen as a
   system, a service, files, code and bytes (`FEATURES.md`, B4); moving
   between levels is a smooth zoom that keeps the selected event in view.
7. **Guided first, then free.** Interactive articles are most powerful when a
   real system can be changed live (Distill, "Communicating with Interactive
   Articles", 2020), but a sandbox with no guidance leaves people to "figure
   it out". Each view first tells its story step by step; free play (knobs,
   editing, your own code) opens after.
8. **Words sit on the picture.** Labels are inside or beside what they name,
   never in a legend to look up (spatial contiguity).

## 2. One visual grammar for every view

The same thing always looks the same, in every lesson and every view, so
learners read new scenes at once.

| Thing | How it is drawn |
|---|---|
| **Actors** (browser, server, cache, database, queue, file, service) | Zoomed out (many parts at once): a compact solid card (`ui-solid`) with its fixed icon, its name and its live state drawn on it (fill, queue, hit rate). Zoomed in on one part: its designed illustration with its insides (§7.2). The same object morphs between the two, never swapped |
| **A request** | An arrow from sender to receiver with a filled chip for its method and path (`POST /orders`) |
| **A response** | A return arrow with a chip for its status (`303 See Other`); the chip uses the state colours only for outcome (success, warning, error) |
| **Data passing a boundary** | A small value chip riding the arrow, readable when paused |
| **A value that changed** | Cross-fades and glows once (Motion's rule), then rests |
| **The current item** | The accent colour, one item at a time |
| **Waiting or pending** | The muted fill with a slow, reduced-motion-safe pulse; never a dashed outline (boxes are solid, never drawn with lines) |
| **Blocked or refused** | The error colour plus an icon and a word ("Blocked: CORS"); colour is never the only signal |
| **Time** | Flows downward in sequence views (Wire), left to right in timelines (transactions, the event loop) |
| **A cause** (the Why chain) | A thin path drawn back through earlier events, numbered |
| **Live / Recorded / Model** | One small label on the stage's top edge, same place and look everywhere |

The icon set comes from the site's lucide icons; each actor kind's icon is
fixed in `views/grammar.ts`, and a test fails if a view uses another.

## 3. Motion

- **Durations:** each beat lasts 150–400 ms, longer for longer distances
  (common guidance from design systems: small, frequent changes fast; nothing
  in product UI beyond about 500 ms). A whole step's transition stays under
  about 1.2 s.
- **Easing:** entering things ease out, leaving things ease in, moving things
  ease in and out. No bounce, no overshoot (site rule: no bouncy motion).
- **Speed control:** 0.5×, 1× and 2× on the step bar, and "replay this step".
- **Reduced motion:** every change becomes instant or a short cross-fade;
  nothing meaningful is carried only by movement.
- **Busy scenes** follow the drawing budget (`ENGINES.md` §9): flows and
  counts on a canvas layer, never one moving element per request.

## 4. Text in views

- **Teaching labels never truncate.** Nexora Motion today shrinks text to
  12 px and then trims it with an ellipsis; for this course, labels **wrap**
  (word boundaries from `Intl.Segmenter`) and the box grows, so a translated
  label is always whole. This is a Motion extension done in phase P01.
- Minimum 12 px for labels and 14 px for anything the learner must read to
  answer a question; contrast at least 4.5:1 against the box it sits on, in
  light and dark.
- Values that are long (a JWT, a header) show their start and end with a
  visible "expand", never a silent cut.
- Text is measured with the real font after it has loaded.

## 5. Craft details

- Lines and arrow tips land on whole device pixels (sharp on every screen
  density); 2 px arrows with solid darts, as Motion draws them.
- One spacing scale (multiples of 4 px) inside views.
- At most one accent and the three state colours in any scene, plus
  neutrals; colours only from the site's tokens.
- Every view works in light and dark, at 360 px and on a 27-inch screen
  (the stage grows with the reading column, `--nr-wide`).

## 6. How we prove it (no bad frame reaches a learner)

1. **Geometry tests** (as `tests/nexora-motion*.test.js` do today), extended
   for every new kind: no overlaps, no arrow through a box, tips on edges, at
   880 and 330 px, **with the longest translated labels** we can generate
   (a pseudo-language that makes every label 40% longer).
2. **Mid-transition tests:** today's tests check that each transition starts
   and lands exactly; ours also sample each transition at 25%, 50% and 75%
   and check that moving objects never pass through each other or through
   fixed boxes, and that nothing leaves the stage.
3. **Stability tests:** across a whole run, landmarks never move and any
   object's position changes only on steps whose event moves it (principle 2).
4. **Visual regression:** Playwright screenshots of every lesson step's
   settled frame in light, dark and 360 px, compared with approved images
   (`tests/engineering-shots/<source>/<lesson>/<set-up>/<step>.png`; more
   than 0.1% of pixels changed is a difference). A pixel counts as changed
   when it differs by more than 48 of 255 in a channel and no pixel within
   one step of it in the other picture matches, both ways, because letter
   and line edges land up to a pixel apart between two runs of the same page.
   Animations are paused, fonts are awaited (`document.fonts.ready`), and CI
   runs in one pinned browser and font image so images are comparable. A
   change is reviewed by a person and the new image approved in the pull
   request.
5. **Smoothness:** on the mid-range phone profile, no frame takes longer than
   32 ms during a transition (measured with the browser's performance
   timeline in the lesson run: the longest main-thread task of each step
   change, five runs in fresh tabs, judged by the median, and five more
   for a scene with a step over the limit; frames that only
   wait on drawing are not counted, since CI has no graphics chip; `RISKS.md`
   R51).
6. **The view gallery:** a staff page in the lesson studio shows every view
   kind in every state (empty, busy, error, blocked, long labels, light,
   dark, phone). Visual changes are reviewed there before any lesson uses
   them.
7. **Design review:** each new view is checked against this file by a
   reviewer and approved by the owner with the pilot (phase P12).

## 7. Picture first, and pictures worth looking at

The owner's rule (2026-12): most of what a learner understands must be in
front of their eyes, everywhere (lessons, the Studio, the Project map, the
Build track), and the pictures must be of the highest quality, never a few
boxes and links.

### 7.1 Picture first, code second

1. **Every step has a picture on the stage.** No step is text only or code
   only (the checker, `LESSON-SPEC.md` §6 rule 12).
2. **The picture comes first.** A step shows the thing happening before the
   code that does it. The code is a second way in, never the only one.
3. **Code in short slices, linked both ways.** A step points at a slice of
   at most 12 lines (6 in Module 15, where code is optional); the whole file
   stays in the Code pane for anyone who wants it. Tapping a line lights the
   part of the picture it changes; tapping a part of the picture lights the
   line that caused it (the Why chain, `FEATURES.md` B1). Research on
   multiple coordinated views in introductory programming supports this
   linking (Sources).
4. **The Code pane is closed until asked for** on phones and in Module 15;
   elsewhere it sits beside the picture, never in front of it.
5. **Data as things, not dumps.** Requests are envelopes with their headers
   on a tag, rows are rows, bytes are cells; the raw form (JSON, hex, the
   real header text) is one tap away, labelled "the raw form".
6. **Numbers drawn on the thing they describe**: a server's load as how
   full it is, a queue as its visible line, a cache's hit rate on the cache,
   latency as distance and time on a strip. The exact number is on the label
   or one tap away. Never a table of numbers as the main picture.
7. **Failures visible where they happen**: the broken link, the full queue,
   the request turned away, each with its cause chain one tap away and one
   plain sentence.
8. **Guided, not dumped in a sandbox.** Every view opens with the narration
   pointing at one thing (the rest dimmed), as explorable explanations do;
   free play comes after (Sources: Victor's explorable explanations, Red
   Blob Games, Nicky Case).

### 7.2 Pictures worth looking at

1. **A designed illustration for every part**, in one style that matches the
   site's calm look (solid surfaces, the box material, Radix colours), drawn
   for us in SVG, crisp at any zoom, tuned for light and dark. Each shows its
   insides and its states, not a labelled rectangle:
   - a **server**: its workers, the request each is on, and the line of
     requests waiting;
   - a **load balancer**: the rule it uses, the choice it is making;
   - a **cache**: slots that light on a hit, an entry sliding out on
     eviction, the TTL running down;
   - a **database**: pages and rows, the index tree, locks held, the write
     log growing, a replica a little behind;
   - a **queue**: its messages in order, consumers taking them;
   - a **network link**: length that matches its delay, packets travelling
     along it, loss as a packet that never arrives;
   - **DNS**, the **CDN**, **storage**, the **browser** (the real page
     inside its window) and the **phone**, each with its own drawing.
   Every part has at least four drawn states: idle, busy, overloaded and
   failed.
2. **Zoom through the levels** (`FEATURES.md` B4): the whole system, then one
   part, then its insides, then the bytes, with the same objects carried
   across each zoom (object constancy, §1).
3. **Motion that explains cause**: a packet's arrival starts the next action;
   staged transitions (§3); traffic as particle flows whose density is the
   rate; slow motion and replay for any moment.
4. **Craft**: real typography, our own drawn icons (no clip-art, no emoji),
   colour only with meaning and never as the only signal (shape and label
   too), smooth at 60 fps within the measured limits (`RISKS.md` R6).
5. **The illustration set is designed once and reused everywhere** (P06,
   in P28's approved style), reviewed by the owner in the view gallery
   before any lesson uses it. A view that draws a part as a plain box fails
   the design review (§6).

**As built (P06, 2026-12).** The eleven parts are drawn in
`client/src/motion/parts.tsx` (server, load balancer, cache, database,
queue, network link, DNS, CDN, storage, browser, phone), each with its
insides and four states. A state is shape as well as colour: the insides
fill as the part gets busier, an overloaded part spills past its edge with
a warning triangle, a failed part greys out with a dashed edge and a cross.
They use only the stage's tokens, so light, dark and every accent follow.
Motion draws them as the `part` shape (a system map's machines); `PartIcon`
shows one on its own. All of them are in the staff gallery
(`/engineering-gallery?section=parts`), waiting for the owner's approval.

### 7.3 The right picture for each kind of idea

Each kind of idea has one best way to be drawn, used everywhere so learners
learn to read it once (built in P06, extended by the phase that first needs
a kind):

| Idea | Picture |
|---|---|
| A conversation between parts (a protocol, a request) | A sequence diagram, time flowing down, messages as arrows with chips |
| Something that changes state (TCP, a transaction, an order) | A state machine with the current state lit and the event that moved it |
| Where time goes | A timeline or waterfall, to scale, with the slow part named |
| Where work goes (profiling) | A flame graph, widths to scale |
| Things in parallel (threads, async, replicas) | Lanes side by side on one time axis |
| Structure on disk or in memory (B+tree, pages, heap) | The structure itself, with the item being searched travelling through it |
| Many machines | The system map (§7.2 illustrations) with traffic as flows |
| Layers (the network stack, an app's layers) | A stack, the current layer lit, data wrapped and unwrapped as it moves |
| Geography (latency, CDNs, cables) | A map of India and the world, distances to scale |
| Comparisons (consistency models, isolation levels) | A small grid: rows are guarantees, columns are anomalies, each cell runnable |
| Hashing and partitioning | A ring or a table of buckets, keys moving as nodes join or leave |
| Change over time (the shop's versions, Git) | A timeline of versions with the diff between any two |

**As built (P06, 2026-12).** Sequence (the Wire), state machine, timeline,
lanes, layers and the system map are built (`views/diagrams/diagrams.ts`,
recorded with Motion), each with a sample from the first modules in the
gallery (`?section=diagrams`), in English and the pseudo-language, wide and
at phone width. The first of each kind waits for the owner's approval.
Known gaps are in `RISKS.md` R47 (the system map's links are straight, not
yet orthogonal; at 360 px it is turned and drawn about 0.8× size).

### 7.4 Craft rules for every diagram

1. **A grid and a type scale**: positions on an 8-px grid; three text sizes
   only (label, detail, number), in the interface face; numbers in tabular
   figures.
2. **Lines**: orthogonal with rounded corners for system diagrams (ELK,
   `TECH.md` §4); never crossing a box; crossings kept to the fewest the
   layout allows; one arrowhead style; a label sits beside its line, never on
   top of it.
3. **Density**: at most about seven things competing for attention at once;
   more is grouped and opened on demand (progressive disclosure).
4. **Annotation**: the one thing that matters now gets a callout in plain
   words, pointing at it; everything else is quieter.
5. **Legends only when needed**, inside the picture, never a separate key to
   decode.
6. **Same object, same place**: an object keeps its position and look across
   steps and zooms (object constancy, §1).
7. **Both modes and every size**: tuned separately for light and dark; at
   360 px the diagram reflows (vertical sequence, stacked lanes) instead of
   shrinking until unreadable.

### 7.5 The diagram review (scored, before any lesson ships)

Every new diagram is scored 1 to 5 by a reviewer on five things: **correct**
(matches the engine and the source), **clear** (the point is seen in five
seconds), **beautiful** (meets §7.2 and §7.4), **accessible** (step list,
keyboard, not colour alone) and **alive** (it moves only to explain). Any
score below 4 sends it back. The owner approves the first diagram of each
kind in §7.3 in the gallery (§6); later ones of that kind follow it.

### 7.6 The showcase, everywhere

- **Every lesson opens with its showcase**: the live picture of the whole
  idea working, guided, in under a minute, before any explanation. It is
  the lesson's first view and its share preview.
- **Showcase mode**: any view full screen with large type and slower steps,
  for a classroom projector or a live class (`VALUE.md` V5), driven by
  keyboard, clicker or the teacher's phone.
- **The gallery of everything** (`/engineering/gallery`, built in P37): every
  showcase in the course on one page, grouped by module and by kind of
  picture (§7.3), each runnable in place, searchable, linkable and
  embeddable (`PRESENTATION.md` §7). It is the course's front window.
- **The shop's life story** (`FEATURES.md` B20) is the showcase of the whole
  course: one system's growth, playable from start to end.

### 7.7 Where this applies

- **Lessons**: every view.
- **The Design Studio** (`FEATURES.md` B18): no code at all to design or run;
  everything by dragging, sliders and switches; each block drawn with its
  illustration and live state; what broke first highlighted on the canvas;
  two runs side by side.
- **The Project map**: files as the layers they belong to, a request drawn
  travelling through them, the code slice beside it.
- **The Build track and Module 14**: the learner's code always beside its
  picture (the App preview, the request flow, the Project map); AI output
  shown as a diff and as its effect on the picture.

## Sources

- J. Sorva, V. Karavirta, L. Malmi, "A Review of Generic Program
  Visualization Systems for Introductory Programming Education", ACM
  Transactions on Computing Education 13(4), 2013 (evaluations largely
  support program visualisation; more research needed on which designs
  work best): https://www.doi.org/10.1145/2490822
- "From Code to Concept: Evaluating Multiple Coordinated Views in
  Introductory Programming", 2025: https://arxiv.org/pdf/2509.26466
- Explorable explanations (Bret Victor; guided attention, not isolated
  widgets): https://en.wikipedia.org/wiki/Explorable_explanation; Nicky
  Case, https://blog.ncase.me/explorable-explanations; Red Blob Games on
  sandboxes vs explanations: https://redblobgames.com/x/2306-educ432
- J. Heer and G. Robertson, "Animated Transitions in Statistical Data
  Graphics", IEEE InfoVis 2007:
  https://homes.cs.washington.edu/~jheer/files/2007-AnimatedTrans-InfoVis.pdf
- S. Diehl, C. Görg, "Preserving the Mental Map using Foresighted Layout":
  https://www.researchgate.net/publication/2565942_Preserving_the_Mental_Map_using_Foresighted_Layout
- "The 'Map' in the mental map: Experimental results in dynamic graph
  drawing": https://www.sciencedirect.com/science/article/pii/S107158191300102X
- B. Victor, "Explorable Explanations": https://worrydream.com/ExplorableExplanations/
- F. Hohman et al., "Communicating with Interactive Articles", Distill, 2020:
  https://distill.pub/2020/communicating-with-interactive-articles/
- Motion durations: Material motion (https://m1.material.io/motion/duration-easing.html),
  Atlassian motion (https://atlassian.design/foundations/motion)
- Stable screenshot tests with Playwright:
  https://camoa.github.io/dev-guides/testing/visual-regression/playwright/pw-vr-stability-controls/
