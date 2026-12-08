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
| **Actors** (browser, server, cache, database, queue, file, service) | A solid box (`ui-solid`) with one quiet icon and its name; each kind has one fixed icon in the whole course |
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
  label is always whole. This is a Motion extension done in Phase 1 (step
  1.0).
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
   settled frame in light, dark and 360 px, compared with approved images.
   Animations are paused, fonts are awaited (`document.fonts.ready`), and CI
   runs in one pinned browser and font image so images are comparable. A
   change is reviewed by a person and the new image approved in the pull
   request.
5. **Smoothness:** on the mid-range phone profile, no frame takes longer than
   32 ms during a transition (measured with the browser's performance
   timeline in the lesson run).
6. **The view gallery:** a staff page in the lesson studio shows every view
   kind in every state (empty, busy, error, blocked, long labels, light,
   dark, phone). Visual changes are reviewed there before any lesson uses
   them.
7. **Design review:** each new view is checked against this file by a
   reviewer and approved by the owner with the pilot (`BUILD-PLAN.md`, 2.4).

## Sources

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
