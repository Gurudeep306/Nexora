# 12 — Animation boxes and diagrams: the Ink figure grammar

Scope: every picture drawn by Nexora Motion (arrays, lists, trees, graphs, tables, grids, stacks, queues, hash maps, timelines, circuits, scope boxes, memory, file maps, UML class cards, sequence diagrams, system diagrams with traffic, the 66-subject course map, Gantt charts, state diagrams, automata), the box each one sits in (player, caption, code panel, controls), and a gallery page.
Direction: "Ink". Warm near-black and paper, one line of ink ending in a full stop as the signature, a serif display face, one rare accent. Black and white modes.
Date: 2026-12-16.
Builds on `03-learning.md` and does not repeat it. 03 already set: 1.5px strokes, one highlight ink, past states at 35%, Manim `smooth` easing, a Motion spring with bounce 0, the transport bar below the stage, a current-line band plus a just-ran band, predict stops, one live animation per section, poster frames, and the Geist grid for the engineering stage.

Method, in three passes, about 55 page and source reads:
1. **Survey.** Ciechanowski, Manim and 3b1b, Motion Canvas, Red Blob Games, Distill, Bret Victor, Nicky Case, Josh Comeau, samwho, PlanetScale, Python Tutor, VisuAlgo, Algorithm Visualizer, Penrose, D2, Mermaid, IBM, Carbon, Apple HIG, Vercel Geist, Linear, Brilliant.
2. **Depth, read in their own files.**
   - IBM's technical-diagram spec and Carbon's motion spec (downloaded and read in full).
   - Heer & Robertson 2007 and Tversky et al. 2002 (PDFs, read in full).
   - Manim's source (`rate_functions.py`, `indication.py`, `animation.py`) and 3b1b's own `custom_config.yml`.
   - Ciechanowski's `base.css`, Distill's `template.v2.js` CSS, and Observable Plot's mark source.
   - D2's theme source, Sedgewick's trace code, and Red Blob's making-of pages.
3. **Gaps.** Notation standards (UML, automata, gates, Gantt), WCAG and ARIA, object-tracking limits, D3 defaults and Apple's motion guidance.

Search budget: the shared web-search budget ran out in pass 3. Two planned look-ups were not done: Byrne/Catrambone/Stasko on prediction, and a primary source for Kurzgesagt's style. The gaps were filled by fetching known primary URLs directly. Nothing below depends on the two missing look-ups.

---

## 0. What looks childish now (from the screenshots and the code)

Screenshots read:
- `d_motion-lab.png`, `d_viz-lab.png` (both routes are 404 in production, so the only Motion boxes visible there are the 404 page's binary-search strip)
- `d_hub.png` ("Animation of the moment")
- `d_courses.png` (the map)
- `d_courses_os_process-states.png`, `p_courses_os_process-states.png`
- `d_engineering-gallery.png`, `d_engineering_02-01-refresh-warning.png`, `d_engineering-design.png`
- `d_courses_dsa_arrays.png`, `d_learn_languages_pl-loops.png`, `d_solve_learn_arr-c-sum.png`

**Note:** every `l_*.png` (light) capture is actually dark. The light-mode capture is broken, so light mode could not be judged from screenshots. Retake them.

The style values below are read from `client/src/motion/motion.css`, `Stage.tsx` and `choreo.ts`.

| What you see | Where it comes from | Why it reads as a toy |
|---|---|---|
| Boxes look like **raised keyboard keys or plastic blocks**: a lit top rim, a ring and a double drop shadow (`Browser`, `Cache`, `shop.example`, `GET /cart` in the engineering gallery; `Visitors`, `Load balancer` in the Design Studio) | `.nm-block { filter: var(--nm-shadow) }`; `.nm-rim` 1px white top highlight; `--nm-shadow: drop-shadow(0 1px 1px …) drop-shadow(0 8px 12px …)` | Skeuomorphic lighting turns every datum into a "button". Textbook and Tufte figures are flat. IBM's diagram spec uses a **1px outline or a flat fill**, never lighting [IBM1]. Tversky: animations should "lean toward the schematic and away from the realistic… [programmers] delight in graphic richness" [TV1]. |
| **Big round corners everywhere**: blocks `rx 12`, chips up to 17 (pills), the player card 20px, the stage 14px, buttons 10px | `Stage.tsx` `rx = 12`; `.nm-player { border-radius: 20px }` | Large radii on small items read as bubbles or candy. IBM uses **8px** on 48px nodes [IBM1]. CLRS and Sedgewick draw arrays as plain rectangles [CL1][SW1]. |
| **Labels in 18px semibold mono inside boxes** (`Browser`, `Web server A`, `Database`), plus mono for step counters, captions and chips (`Step 4 of 6`, `achievements`) | `.nm-value { font: 600 18px mono }`, `.nm-caption`, `.nm-corner`, and the 404 chips | Names are not code. Heavy mono names make a diagram look like a terminal toy or D2's "Terminal" theme, which sets `Mono`, `NoCornerRadius`, `CapsLock` and `ContainerDots` [D2T]. IBM sets node names in the **sans, 14/18 semibold**, and only connector labels and badges at 12/16 [IBM1]. Mono belongs to values and code only. |
| **Colour as decoration**: lavender-filled current chips (404 strip), a green `200 OK` pill with green wires, amber and red fills, and three "category" tones borrowed from syntax colours (`cat1–3`) | `[data-tone='done'|'warn'|'error'|'cat1-3']` fills at 18–30% tint plus a coloured outline | A rainbow of tinted pills is the VisuAlgo look. Bertin: hue is **selective and associative but not ordered**. Ordered states (untouched → compared → done) need **value**, not hue [BE1]. Sedgewick's trace uses exactly three: light grey, black and one red [SW1]. |
| **Dashed outlines on idle cells** (404 strip, map), dashed "tick" lines, and dashed failed parts | `.nm-tick` dasharray, the 404 chips, failed parts | Red Blob: "faint solid instead of bold dashed" [RB1]. Dashes should carry one meaning (a reply, a would-be state), as in UML [UML2]. |
| **Glow and pulse**: `nm-glow` 2px accent ring, "changed values cross-fade and **glow once**", traffic as **5px fat dashes** at 0.9 s loops, and a `translateY(5px)` tick on changed variables | `motion.css`, `docs/ui/motion-library.md` | Pulses and glows are attention tricks. Manim's `Indicate` (scale 1.2, yellow, there-and-back) is the video version [MA3]; on a reading page it is noise. Carbon: "Avoid easing curves that are unnatural, distracting, or purely decorative" [CB1]. |
| **Icons inside nodes** (server racks, a phone, a cylinder) next to big labels | `parts.tsx` drawings, Design Studio | Clip-art plus a label is the slide-deck look. IBM allows a 24px icon only in "small nodes" and warns against mixing node types [IBM1]. For a teaching site, a label alone is enough. |
| **Truncated labels with "…"** inside the hub diagram (`user programs (browser, co…`, `hardware: CPU, memory, di…`) | The fixed width of the poster on the hub | An ellipsis inside a figure looks unfinished. IBM: "Don't use unnecessarily long label names. Consider adding longer descriptions outside the diagram" [IBM1]. |
| **The figure sits in a card inside a card inside a card** (lesson card → `nm-player` 20px card → `nm-stage-wrap` 14px darker inset → blocks with shadows), plus a title bar and `Hide the stage` | `.nm-player`, `.nm-stage-wrap`, `.nm-embed` | Three nested surfaces read as a widget. Ciechanowski's figures have **no frame at all**: a canvas in a `.drawer_container` with an aspect-ratio pad and 2.3em margins [CI1]. Distill figures span the page grid with no frame, captions at 12–13px and 60% ink [DI1]. |
| **The step scrubber is a row of accent-coloured pills** (dots that fill accent), and the step count is in the accent | `.nm-dot[data-state='past']` at 45% accent; `.nm-count { color: accent }` | The progress-pill row looks like a game's level bar. The accent is for the one current thing [repo rule]; a scrubber is chrome. |
| **The course map**: 66 tiny cards with 6px text, lavender cluster panels, many crossing curves, minimap, zoom and fit buttons | React Flow defaults, cluster fills | Unreadable at first sight, with chrome everywhere (see 03 §3). IBM: dense networks should use **bullet nodes** (a dot plus a label), not boxes [IBM1]. |
| **Sparkle specks** across the hub card that holds the animation | `FeatureFx` sprinkles | Decoration behind a teaching figure competes with it. "Every movement on the screen should be deliberate, with an identifiable purpose" [3B2]. |
| **Phone**: the poster becomes a small box of tiny chips; controls wrap into two rows | Container queries | Red Blob: controls go below, bigger on phones [RB2]. Ciechanowski uses 44px buttons and a 40px slider knob [CI1]. |

In one sentence: the figures are drawn as **lit, rounded, tinted UI widgets** instead of **flat, thin, grey, typographic figures** in which one thing is dark.

---

## 1. What the best work does (new findings, beyond 03)

### 1.1 Figure craft

**Ciechanowski** (read in `base.css`) [CI1][CI2]:
- No frame around interactive figures: an absolute canvas in a `.drawer_container` with `margin: 2.3em auto 2em`.
- Aspect set by classes `.ratio_20` … `.ratio_130`. Widths: `.small_drawer` 400px, `.medium_drawer` 600px, otherwise full.
- Sliders: 4px track, `#777` fill with the right side at 20% opacity, a 40px round knob, `max-width: 380px`, 25px vertical padding.
- Buttons: 44×44px, radius 6, `rgba(0,0,0,.05)` fill, placed at the figure's bottom-left.
- Segmented control: 40px tall, radius 10, on `#ddd` (dark `#111`), active segment `#F8F8F8` (dark `#272727`).
- No figure captions; prose introduces each figure. A site-wide "pause all animations" toggle. Colour words are bolded in the prose. Static images get a white 15px matte and a 3px `#eaeaea` ring.

**Distill** [DI1]:
- `figcaption { color: rgba(0,0,0,.6); font-size: 12px (13px wide); line-height: 1.5em }`, and `figcaption b { font-weight: 600; color: #000 }`.
- Figures take `grid-column: page`, which is wider than the text column. No frame.

**Tufte CSS** [TF1]:
- Figures are "constrained to the main column" by default, with a `fullwidth` class to break out.
- Labels and attributions go "in a regular margin note inside the figure".

**IBM technical diagrams**, the most exact published diagram spec found [IBM1]:
- **Grid.** 8px grid; "all nodes and connectors should snap to the grid".
- **Nodes.** Default height 48px; **1px outline**; 8px corner radius; text margins 8px (small nodes) and 16px (large nodes).
- **Type.** Node primary label 14/18 semibold. Secondary text 14/18 regular. Connector label 12/16 regular. Badge 12/16. Left aligned, except centred under bullet and small nodes. "Don't use all caps except for acronyms." "Don't alter the color of the text."
- **Routing.** Orthogonal on the grid with square or rounded elbows by default; straight or Bézier when that reads better.
- **Colour.**
  - Light: canvas white, primary strokes at steps 50–80 or black, secondary fills white or step 10, text always black.
  - Dark: canvas Gray 100, primary at steps 30–50 or white, fills Gray 100 or step 90, text always white.
  - Primary colours exceed 3:1 against background and fills.
  - "Nodes should be monochromatic." "Never rely on color alone." "Don't rely on background fills to differentiate between categories."
- **Line styles** carry status and are always in a legend.
- **Badges**: 16px, "only … for one reason at a time".
- **Multiple instances**: "an offset effect… always show an additional two offset lines, regardless of the actual number", with the count in parentheses.
- **Dense networks** use bullet nodes: a dot plus a label.

**Observable Plot defaults** (source) [OP1]:
- Lines, dots and arrows use `strokeWidth: 1.5`.
- Arrow: `headAngle 60`, `headLength 8`, `bend: true` → 22.5°, optional `inset`.
- Text halo: `strokeWidth: 3` in the background colour, so labels stay legible over lines.

**Sedgewick & Wayne trace** (`TraceSelection.java`) [SW1]:
- Three inks only. `LIGHT_GRAY` = already in place, `BLACK` = still in play, `BOOK_RED` = the current minimum.
- `SansSerif` plain 13. Index labels in black above.
- The trace is a **table of rows, one row per pass**: small multiples as a single figure.

**CLRS figure 2.2 convention** [CL1]:
- "Array indices appear above the rectangles, and values stored in the array positions appear within the rectangles."
- The key being inserted is a **black** rectangle. Shaded cells are the ones compared. Dotted arrows are moves one place right; solid arrows are where the key lands.
- So: emphasis by value (black, grey, white) and line style (solid vs dotted), never hue.

**SICP box-and-pointer** [SI1]:
- A pair is a double box (car | cdr).
- A pointer starts as a dot inside the field and ends on the target's edge.
- The empty list is a **diagonal slash** in the field, not a "NULL" chip.

**Python Tutor** (beyond 03) [PT1]:
- Uninitialised memory shows `?`, not garbage.
- In address view, addresses are **grey** to separate them from values.
- Read-only storage carries a plain label.
- An out-of-bounds pointer gets an emoji (💀). That is the one thing not to copy.

### 1.2 Motion

**Tversky, Morrison & Bétrancourt 2002** [TV1]:
- **Congruence**: the change shown must match the concept's change.
- **Apprehension**: "animations must be slow and clear enough… lean toward the schematic… annotation, using arrows or highlighting… to direct attention to the critical changes."
- "Clever schematization of static diagrams may be just as effective as animation."
- "Interactivity may be the key": view, review, stop, start.
- **Consequence:** the default is a still, stepped picture; motion is only the short bridge between two states.

**Heer & Robertson 2007**, read in full [HR1]:
- "Maintain valid data graphics during transitions." Every in-between frame must still be a correct picture. The repo's tests at t = 0.25, 0.5 and 0.75 already do this; keep them.
- "Respect semantic correspondence": a mark never changes identity.
- "Group similar transitions" (common fate). "Minimize occlusion."
- "Maximize predictability… slow-in slow-out."
- "Use simple transitions… translation and divergence are easier to understand than rotation."
- "Use staging for complex transitions." In their tests, **staged transitions were preferred**, and the authors "recommend timing each stage around a full second, rather than around a half-second each". Heavy staging (many stages) increased error.
- "Make transitions as long as needed, but no longer"; about 1 s per transition, faster when movement is small.

**Carbon motion** [CB1]:
- Two styles: *productive* (tasks) and *expressive* ("when the movement itself conveys a meaning").
- Standard easing: productive `cubic-bezier(0.2, 0, 0.38, 0.9)`, expressive `cubic-bezier(0.4, 0.14, 0.3, 1)`.
- Entrance easing: `(0, 0, 0.38, 0.9)` and `(0, 0, 0.3, 1)`. Exit easing: `(0.2, 0, 1, 0.9)` and `(0.4, 0.14, 1, 1)`.
- Durations 70, 110, 150, 240, 400 and 700 ms. "The larger the change in distance… the longer the animation takes."
- Micro-interactions 90–120 ms with ease-out.

**Manim** (source) [MA1][MA2][MA3]:
- `DEFAULT_ANIMATION_RUN_TIME = 1.0`, `lag_ratio = 0`.
- `smooth(t, inflection=10)` is a clamped sigmoid.
- `Indicate` = scale 1.2, `PURE_YELLOW`, `there_and_back`. This is a pulse: right for video, wrong for this site.
- 3b1b's own `custom_config.yml`: background `#000000`, text font **CMU Serif**, 30 fps [3B1]. The ManimGL default is a `#333333` background, stroke 4.0, stroke `#DDDDDD`, fill `#888888` [3B3].
- So 3b1b's look is **black ground, serif text, grey strokes and one colour at a time**. That is very close to Ink.

**Motion Canvas** [MC1][MC2]:
- MIT licence. Property tweens default to `easeInOutCubic`.
- Code changes are tweened by a **patience diff** of the old and new snippet, and `selection(range, 0.6)` moves emphasis to a range in 0.6 s.
- This is the best published model for the code panel: the current line is a *selection* (others dim), and edits morph.

**D3 transitions** [D3T]: default 250 ms, `easeCubic` (cubic in-out). Nexora's `choreo.ts` `ease` is the same cubic in-out, which is fine to keep.

**Josh Comeau** [JC1]:
- "Most of the time" his springs are "not bouncy at all"; bounce is "a neat party trick".
- He uses springs for motion, not for colour or opacity.
- He keeps motion on under reduced motion only where the article depends on it, and tells the reader so.

**Apple HIG, Motion** [AP2]:
- "Add motion purposefully." "Make motion optional."
- "Let people cancel motion… don't make people wait for an animation to complete."
- "Aim for brevity and precision."

### 1.3 Teaching and engagement

- **Bret Victor, *Learnable Programming*** [BV1]:
  - "Show the data." "All state must be eliminated or shown."
  - A **timeline** where "each line of code that is executed leaves a dot behind".
  - Frames overlaid lightly so the active frame has context.
  - Labels are "simply labeling", not help.
- **Nicky Case** [NC1]: start with a question; concrete before abstract; "guided first, sandbox last".
- **Distill** [DI2]: "animation… effective specifically for communicating state transitions". Comprehension was better in **slideshow (stepped) layouts than scroll-based** ones. Prediction prompts (NYT "You Draw It") drive self-explanation. Aesthetic appeal predicts positive attitude.
- **Mayer** [MY1][MY2]:
  - Signalling: cues to essential material help in 26 of 28 tests, effect size 0.70.
  - Segmenting (learner-paced pieces) has a median d ≈ 0.79.
  - Both support step-by-step playback with one cue per step.
- **Object tracking** [MOT1]: no fixed limit, but accuracy falls steadily as tracked targets increase; individuals range from 1 to 6. Design for **one moving focus, at most two** (i and j). Never ask the eye to follow three or more moving things.

### 1.4 Counter-examples (what not to borrow)

- **Hand-drawn and sketchy styles (Excalidraw, D2 sketch, Mermaid "hand").** Wood et al. found sketchy rendering **impairs area and ratio judgement as sketchiness increases**, and signals "draft / open to critique" [WS1]. That suits a whiteboard, not a reference figure. Keep sketchiness for the Live whiteboard only.
- **D2 "Terminal"**: mono, all caps, no radius, dot-filled containers, double outer border [D2T]. This is the "diagram-type" look the owner dislikes. Mermaid's own grey option is `neutral` ("grayscale palette suited for print and documentation") [ME1]. If Mermaid or D2 output is ever embedded, use neutral or base with Ink variables.
- **VisuAlgo**: a dense legend of colours and many panels [VA1]. Algorithm Visualizer: generic tracers in a code-IDE frame [AV1]. Both are "tool" looks, not "book" looks.
- **Brilliant**: playful, game-like and Rive-animated for motivation [BR4][BR5]. That is a different brand promise.
- **Kurzgesagt-style flat saturated illustration**: wrong for Ink. (Search budget ran out before a primary source on their style was read, so this is a judgement, not a cited claim.)
- **Theatre.js**: the core is Apache-2.0 but the **studio is AGPL-3.0** [TH1]. Not needed, because Nexora Motion already sequences.

---

## 2. The Ink figure grammar (both modes)

Tokens are relative to the site's ink and paper, so they follow the theme. The hex values are a starting proposal for the Ink direction; check them with the theme contrast test.

### 2.1 Ground

- **No grid, no dots, no stage inset** for data-structure figures. The figure sits **directly on the page paper**, the same colour as the reading column. This is Ciechanowski [CI1], Distill [DI1] and Tufte [TF1].
- **Engineering and system stages only**: the Geist hairline grid from 03, at 1px and 6–8% ink, behind the figure; crosses at intersections are optional.
- **Course map**: no ground pattern; the clusters are typographic headings, not filled panels.

### 2.2 Ink ramp: value, not hue

One ink at five strengths, plus one accent. The light-mode percentages are of `--ink` on `--paper`; dark mode uses the same steps of paper-white on warm near-black.

| Token | Light | Dark | Use |
|---|---|---|---|
| `--fig-ink` | 92% ink | 90% paper | current item fill; the one emphasised stroke; labels of the current item |
| `--fig-line` | 70% | 68% | structure strokes (cell edges, node outlines, edges), values |
| `--fig-quiet` | 42% | 45% | indices, captions inside the figure, inactive pointers, lifelines |
| `--fig-faint` | 18% | 22% | done or retired items' strokes, guides, grid |
| `--fig-wash` | 6% | 9% | the fill of "visited" or "in range" regions |
| `--fig-accent` | the single Ink accent | same | at most **one** element per frame (see §2.6), plus the code panel's current-line bar |
| `--fig-error` | `state-error` | same | only for a real fault: overflow, invalid transition, a race found |

Rules:
- No other colours in a figure. Success green leaves the stage; "done" is shown by **settling to quiet**, as in Sedgewick's light grey [SW1].
- Categories (K-map groups, three zones) use **line style plus a label** (solid, long-dash, dot) or a 6% / 12% / 18% wash with a name, never three hues. IBM: never rely on colour or fill alone [IBM1]; Bertin: value orders, hue only groups [BE1].
- Error or warn tones are allowed once per frame, always with a word ("overflow", "lost").

### 2.3 Strokes

| Element | Weight |
|---|---|
| Structure (cells, nodes, edges, lifelines) | 1.25px (fine) on desktop, 1.5px on phone. Observable Plot's 1.5 is the floor for data marks [OP1]; IBM's node outline is 1px [IBM1] |
| Emphasised stroke (current node ring, active edge) | 2px in `--fig-ink`, or in accent if it is the frame's one accent |
| Guides (index ticks, alignment, would-be states) | 1px `--fig-faint` |
| Dashes | 4 / 4, and only for: UML reply or dependency, ghost or would-be states, lifelines (dotted 1 / 3) |

`vector-effect: non-scaling-stroke` keeps weights true when the figure scales.

### 2.4 Shapes

- **Cells and boxes**: rectangle, **radius 2** (data cells) or **4** (named boxes such as a scope, a class card or a server). Never pills, except a pointer *tag*, which is text with no box (see labels).
- **Filled, not outlined, for "things"; outlined for "slots".** An empty slot is a 1.25px outline with no fill. A slot holding a value is a `--fig-wash` fill with a 1.25px `--fig-line` outline. The current slot is a solid `--fig-ink` fill with paper-coloured text (CLRS's black key [CL1]).
- **No shadows, rims, glows or gradients inside figures.** The owner's "solid boxes" rule applies to the page's cards, not to marks inside a figure.
- **Circles** for graph and tree nodes: diameter 28px (dense) to 36px (with values). Red Blob: borderless circles emphasise nodes, bordered ones emphasise edges; choose per figure [RB2].
- **Bullet nodes** (an 8px dot plus a label beside it) for dense networks: the course map, large graphs, the file map [IBM1].

### 2.5 Labels

- **Names** (a box's title, a node's name, a class name) in the **interface sans, 13px / 500**, sentence case, inside or beside the shape. IBM: 14/18 semibold; 13px fits this site's stage scale [IBM1].
- **Values** in **mono 14px / 450, tabular**. Values are data, so mono is correct here. Bold only on the current cell.
- **Indices** in mono 11px `--fig-quiet`, **above** cells (CLRS [CL1]); addresses in grey (Python Tutor [PT1]).
- **Pointer names** (`lo`, `mid`, `hi`, `head`, `slow`, `fast`) in mono 12px, lowercase, set on a short 1px stem above or below the cell. **No chip behind them.** The pointer that moved this step is `--fig-ink`; the others are `--fig-quiet`.
- **Edge labels** in sans 12px `--fig-quiet` with a 3px paper halo (`paint-order: stroke`, Plot's text halo [OP1]), so lines never need a white box behind the label.
- **Never truncate inside a figure.** Wrap to two lines (the library's `textMode: 'wrap'`), or move the long text to the caption [IBM1].
- No all caps, no letter-spacing, no emoji anywhere in a figure.

### 2.6 States, and how many at once

| State | Drawing |
|---|---|
| untouched | outline `--fig-line`, value in `--fig-line` |
| in range / visited | `--fig-wash` fill (the Python Tutor "context" grey [PT1]) |
| compared (this step) | 2px `--fig-ink` outline, value bold |
| current / key / selected | solid `--fig-ink` fill, paper text (CLRS key [CL1]) |
| moved / swapped (this step) | current fill **while moving**; settles to compared after |
| done / final place | outline and value drop to `--fig-faint` and `--fig-quiet` (Sedgewick's light grey [SW1]) |
| ghost / would-be | 1px dashed `--fig-faint`, no value or a muted one |
| error | `--fig-error` 2px outline plus a word label |
| **the one accent** | used **only** when the step's sentence names a thing ("**mid** moves to 4"): that thing's label and stroke take the accent, and the same word in the step text is set in the accent. This is Ciechanowski's and Distill's colour-word link [CI2][DI1] |

**Limits per frame:** one current, at most two compared, one accent, and one error. Everything else is grey. Accuracy falls as tracked targets increase [MOT1]; signalling works when it marks the *essential* thing [MY1].

### 2.7 Arrows and pointers

- **Head**: a solid filled triangle, 60° and 7px long at 1.25px stroke (Plot's 60°/8 [OP1]; Red Blob's marker geometry [RB2]), drawn per state so the head's colour matches the shaft (Red Blob's marker-fill pitfall [RB2]). UML ends follow UML (§4).
- **Tail**: pointers start as a **2.5px dot inside the field** that holds them (SICP [SI1]). Null is a **diagonal slash** across the field, not a "NULL" chip [SI1].
- **Routing**: orthogonal with **rounded elbows of radius 6** for systems, UML and file maps [IBM1]; gentle arcs for array moves (already in `choreo.ts`); straight for trees and graphs. Keep the existing halo, but make it the paper colour, 4px.
- **The active edge** is 2px ink; all others 1.25px at `--fig-faint`. This is Python Tutor's "other arrows light grey" rule [03 P1], applied everywhere.

### 2.8 Motion

| Move | Duration at 1× | Easing |
|---|---|---|
| A value changes in place | 180 ms cross-fade, no glow, no translate | ease-out `cubic-bezier(0, 0, 0.3, 1)` [CB1] |
| A pointer slides one or more cells | 320–600 ms, growing with distance [CB1] | standard expressive `cubic-bezier(0.4, 0.14, 0.3, 1)` [CB1], or the current cubic in-out [D3T][MC1] |
| Swap (two values trade places) | about 1.0 s, as one stage [HR1] | the same curve; the arcs as now, one over and one under |
| Structure change (insert, rotate, re-layout) | staged: detach, move, attach, **each stage about 1 s at most** [HR1]; at most three stages | same |
| New element enters | 240 ms fade plus a 4px rise | entrance `(0, 0, 0.3, 1)` [CB1] |
| Element leaves | 180 ms fade | exit `(0.4, 0.14, 1, 1)` [CB1] |
| Traffic dot on a wire | 3px **round dots** (not 5px dashes), spacing by rate, steady linear speed (a flow is constant velocity) | linear |
| Controls (button press, scrubber thumb) | 110 ms | ease-out [CB1] |
| Autoplay dwell between steps | text-length based: 1.4 s plus 40 ms per word of the step sentence, at least 1.8 s. The current fixed 1.1 s is too fast to read | — |

Rules:
- **No bounce, overshoot, scale pulses, glows, shakes or rotation** [JC1][HR1]. The current "glow once" on changed values becomes a 180 ms cross-fade of the value plus the "compared" outline for that step.
- **Camera moves**: none by default. Only when a structure outgrows the frame, pan with the standard curve over 600 ms, and never zoom and pan at once [HR1: "simple transitions"].
- **Morph versus fade**: if a mark keeps its identity (same value or node), it **moves**. If it is a different thing, it fades out and the new one fades in. Never morph one item into another [HR1: semantic correspondence].
- Steps can always be interrupted. Pressing Next mid-move jumps to the end state at once [AP2].

### 2.9 Reduced motion

- Under `prefers-reduced-motion`: there are no tweens; each step **cuts** to its end state. The moved item keeps the "current" fill, so the change is still visible. Traffic dots stop; the rate shows as a number on the wire ("120 req/s").
- Autoplay is off; the reader steps.
- A figure that autoplays for more than 5 s while the page is readable needs a pause control (WCAG 2.2.2 [WC1]). Motion from interaction must be possible to switch off unless essential (2.3.3 [WC2]).
- The site-wide "pause all figures" switch is Ciechanowski's global toggle [CI2]; put it in the reader's display menu.

---

## 3. The box: how a figure sits on a page

### 3.1 In a lesson: the frameless figure

Replace the current stack (lesson card → `nm-player` 20px card → darker stage inset → lit blocks) with:

```
            [ figure drawing, on page paper, no frame ]         ← breaks out to --nr-wide only if it needs it
 ─────────────────────────────────────────────────────────────  ← 1px hairline, 10% ink
  Fig. 3.2  Binary search halves the range each step.          ← caption: sans 13px; "Fig. 3.2" in small caps or 600 weight; text 60% ink
  ◀  ▶  ▶|   ───────●───────────────  7 / 23     0.5× 1× 2×    ← transport row, 36px tall, quiet
  Step 7 · mid = (4 + 7) / 2 = 5. a[5] = 41 > 37, so hi = 4.    ← the step sentence, body face 15/1.5; the accent word links to the figure
```

- **No card.** The figure is one paper surface with the text. A single 1px hairline separates the drawing from its caption and controls. Distill's and Tufte's unframed figures, and Ciechanowski's frameless drawers, are the model [DI1][TF1][CI1].
  - If a surface must separate an interactive figure (for example the engineering stage with its tabs), use **one** flat surface one step from the paper, radius 8, no shadow, never nested.
- **Caption above or below?** Below. Numbered "Fig. *chapter*.*n*" in the reader. Distill's caption is 12–13px at 60% ink, with bold parts in full ink [DI1]; use 13px for this site's size.
- **Title**: none inside the figure. The caption's first sentence is the title.
- **Margins**: 2.25em above and 2em below, like Ciechanowski's 2.3em/2em [CI1]. Figure width:
  - `small` 400px, `medium` 600px (his classes [CI1]), the column, or `--nr-wide`.
  - Choose by content, and keep the **aspect ratio fixed per figure** so steps never change its height (no layout jumps).
- **Hide the stage** moves into a quiet "⋯" menu, together with *Pause all figures*, *Copy link to this step* and *Full screen*.

### 3.2 Controls

- One row, under the caption [RB2]. Icon buttons are 36×36px on desktop and 44×44px on phones (Ciechanowski's 44px [CI1]), with a 1.5px stroke icon, no fill, 6% ink on hover, radius 6.
- **Scrubber**:
  - Track: a 2px rule at 18% ink; the played part at 70% ink. No accent.
  - Thumb: 12px ink dot (desktop), 20px on touch, with a 44px hit area [CI1][RB2].
  - **Step ticks**: 1px × 6px marks for each step. Key steps (predict stops, phases) get a 10px tick, the YouTube-chapter idea in ink.
  - It is a real ARIA slider: arrows step, Home/End go to the ends, PageUp/PageDown move 5 steps, and `aria-valuetext="Step 7 of 23: hi moves to 4"` [AR1].
- **Step counter**: "7 / 23" in tabular figures, 13px, 60% ink. Not the accent.
- **Speed**: a three-item text segmented control `0.5× 1× 2×`, with the selected item in full ink. Ciechanowski's segmented control, made quiet [CI1].
- **Keyboard** while the figure has focus: ← → step, Space play/pause, Home/End.
- **Play** is the only filled button, and only before the first play. Once playing, it becomes an ordinary icon button.

### 3.3 Code panel (beside on wide, below on phone)

- Shiki "Nexora Ink" theme (03 §4) on a flat surface one step from the paper, radius 6, 13.5px mono, line height 1.65, no line numbers unless the step text cites them.
- **Current line**: an 8% ink band plus a 2px **accent** bar in the gutter. This is the one place the accent appears every step, and it is the frame's accent when no figure item claims it.
- **Just-ran line**: a 4% band (Python Tutor's pair [03 P1]).
- **Other lines** at 55% ink when a step focuses a range: Motion Canvas's *selection* model [MC2], with a 200 ms fade.
- **Edits** between versions (translate, fix) morph by **patience diff** [MC2], 600 ms.
- **Variables strip** above the code: `name = value` pairs in mono 13px, separated by thin spaces. A changed value gets a 1px underline in ink for one step, with no rise animation and no chip.
- **Learnable-programming timeline** (optional, for loops): a strip of small dots, one per executed step, under the scrubber. Hovering a code line highlights its dots [BV1]. It turns the scrubber into "the shape of execution".

### 3.4 Predict pauses

- At a key step, the scrubber stops at a long tick and the step line becomes a question:
  - Arrays and pointers: "Where does **mid** go next?" The reader taps a cell; the cell outline is the answer target.
  - Other figures: three text choices.
- After the answer, the figure plays the true move, and the step line says "Right." or "It goes to 5, because …".
- No confetti, no colour flash. A wrong guess draws a 1px dashed ghost where the reader pointed, beside the true move. This is the NYT "You Draw It" idea [DI2], with a learner-paced segment [MY2].
- At most one predict stop per figure at first; the lesson can unlock more.

### 3.5 Phone (360px)

- The figure keeps a fixed aspect and scales. Strokes stay at least 1.25px (non-scaling).
- The caption and step sentence wrap under the figure. Controls form one row:
  - `◀ ▶ ▶|`, then the scrubber taking the remaining width, then `7/23`.
  - Speed moves into the ⋯ menu.
- The code panel folds under the step line as a 4-line window that keeps the current line centred, with "Show all code" to expand.
- Swiping left or right on the figure steps, which is Distill's mobile note [DI2]. The swipe must not trap page scroll: use pointer capture only after horizontal intent (Red Blob's touch rules [RB3]).

### 3.6 Still frames (posters) for index pages, cards and the hub

- A poster is the figure's **most telling step**, chosen by the author (`poster: stepId`), not the last one. It is drawn in the same grammar at the same weights, with no controls and a caption line beneath.
- For processes, prefer a **small-multiple strip**: three or four thumbnails of key steps in one row with tiny step captions. This is Sedgewick's row-per-pass trace [SW1] and Tufte's "Compared to what?" [TU2].
- Posters never truncate labels. If the width is too small, choose a different poster step or drop the poster.
- No poster on dashboards (03 rule). The hub's "Animation of the moment" becomes a typographic card: title, one-line idea, and the small-multiple strip. No sparkles behind it.

---

## 4. Specs per structure kind

The common grammar is §2. Each item below lists only what is specific.

**Array / string**
- Cells 44×44px (desktop) and 36×36px (phone), radius 2, 0 gap with shared 1.25px edges, so it reads as one block of memory (CLRS [CL1]).
- Indices above in 11px mono quiet.
- Range brackets (`lo..hi`) are a 1px ink bracket under the cells with end ticks, labelled once, instead of tinting the cells.
- The excluded part of the range drops to `--fig-faint`.
- Swaps use arcs (keep).
- Sorting traces offer the **row-per-pass table** as a toggle "Show all passes" [SW1].

**Linked list**
- Records are two cells (value | next) of 44 + 22px, radius 2. The pointer tail is a dot in the `next` field; null is a slash [SI1].
- `head` and `tail` are text tags above with a stem.
- New records appear **below** the row until linked, then slide in (already in `tidy()`).

**Tree (BST, heap, trie, segment tree)**
- Circles of 32px (values) or 10px bullet nodes (big trees) [IBM1].
- Straight 1.25px edges stopping 2px short of the circle.
- Layout is tidy (Reingold–Tilford style). Level guides are optional 1px faint horizontal lines.
- Heap: show the array beneath, with the current index linked to its node by a 1px dotted line only for the step's item.
- Rotations: **staged**, first edges re-point, then the nodes move, each stage at most 1 s [HR1].

**Graph (BFS, DFS, Dijkstra, MST, topological sort)**
- Nodes are 28px circles with the label inside, or bullet nodes with the label beside.
- Edge weights at the midpoint in 12px with a paper halo.
- **Frontier** = 2px ink outline; **visited** = wash fill; **current** = ink fill.
- **Tree edges** found so far = 2px ink; non-tree edges = faint.
- Distance labels sit under nodes in mono 11px; when updated, a cross-fade with the old value struck through for one step.
- Directed edges get the 60° head.
- Layout is computed once and never moves (keep foresighted layout).

**Table / DP grid**
- Hairline-ruled table (only horizontal rules, 1px 12% ink), with the header row in 12px sans quiet. No boxes per cell.
- Current cell = ink fill. Its dependencies = 2px ink outlines with **1px arrows from the deps to the cell, for this step only**.
- Filled cells at full value ink; unfilled cells blank (not "0" or "?" unless semantically true).
- Long tables scroll horizontally inside the figure, with the current column kept in view (pan 600 ms).

**Grid (BFS on a maze, flood fill, matrix)**
- Square cells with 1px shared faint lines; walls are solid `--fig-line` fill; the start is a ring and the goal a cross (Red Blob's blob and cross [RB4]).
- The frontier is a wash plus a 2px outline; the path is a 2px ink polyline through the cell centres at the end.
- No per-cell colours for distance. If distance matters, write numbers in 10px mono.

**Stack / queue / deque**
- Vertical stack (top up), cells 120×32 with names on the left (call stacks) or values centred.
- Push and pop animate along one axis only (translation [HR1]). The top label "top" is a text tag.
- Queue is horizontal, with `front` and `rear` tags. Circular queues draw the ring as an array plus a wrap arrow, not a donut.

**Hash map**
- Bucket array as a vertical array of 28px slots with index labels. Chains are linked lists to the right.
- The hash computation is written as a one-line equation over the figure: `h("cat") = 312 mod 8 = 0`, with the result digit in ink.
- Collisions are noted with the word "collision" beside the bucket, not a red flash.
- Open addressing shows probe steps as small numbered dots under the slots visited.

**Variables / scope (dry run)**
- A frame is a named box (radius 4, 1.25px line, sans 13px name top-left, e.g. `main`, `f(n=3)`), with rows `name  value` in mono 13px separated by hairlines.
- The active frame has a 2px ink left rule. Other frames have quiet text [PT1].
- Uninitialised values show `?` [PT1]. A changed value is underlined for one step.

**Memory (bytes, stack and heap, pointers)**
- A byte row is a strip of 24×24 cells with addresses in grey mono 10px every 4 or 8 bytes [PT1]. Allocated blocks are a wash with a 1.25px outline around the whole block (not per byte); free space is blank.
- Pointer arrows go from the variable's dot to the block's left edge.
- samwho's darker/lighter split for allocated and free is the right idea [SA1]; here it is value, not colour.

**File map / project map**
- Files are bullet nodes (8px square dot) plus the file name in 12px mono, grouped in layer columns titled in 12px sans quiet.
- Import edges are faint orthogonal lines with rounded elbows; the selected file's imports and dependents are ink [IBM1].
- "Impact" = the dependents' names go to full ink and the count appears in the caption.

**UML class cards**
- Three compartments: name (sans 13px / 600, centred), attributes, operations (mono 12px), separated by hairlines. Radius 4, 1.25px line, no fill (or a 4% wash for the selected card) [UML1].
- Visibility `+ − # ~` in quiet. Static members are underlined [UML1].
- Relationship ends follow UML exactly:
  - hollow triangle = inheritance
  - dashed line with hollow triangle = realisation
  - hollow diamond = aggregation
  - filled diamond = composition
  - dashed line with open arrow = dependency [UML1]
- Multiplicities in 11px mono.

**Sequence diagrams**
- Participants are text headers (sans 13px / 600) over a hairline, **not boxes**. Lifelines are 1px dotted `--fig-quiet` [UML2].
- Activation bars are 8px wide `--fig-wash` with a 1px outline [UML2].
- Messages:
  - synchronous: solid line with a filled head
  - asynchronous: open head
  - reply: dashed line [UML2]
- The message being sent animates as a 3px ink dot along its line (400–600 ms); arrived messages settle to `--fig-line`. Message labels sit above the line in 12px mono.

**System diagrams with traffic (engineering)**
- Components are **text-first boxes**: sans 13px / 600 name and a 12px quiet role line ("load balancer · round robin"), radius 4, 1.25px line, flat paper fill. No icons; at most one 16px badge for status, for one reason at a time [IBM1].
- Multiple instances use IBM's two offset lines plus "(×3)" [IBM1].
- Wires are orthogonal with rounded elbows. Traffic is 3px round ink dots at constant speed. Rate is shown by spacing and by a number on hover or under reduced motion.
- Overload: the box's line turns 2px `--fig-error` with the word "overloaded" under it. Failed: the box drops to faint with a diagonal strike and the word "down".
- The Geist grid sits behind the figure [03 VG1].
- The "200 OK" green pill becomes plain text `200 OK` in mono on the wire, ink when current.

**Course map (66 subjects)** (see 03 §3; specifics here)
- Bullet nodes (8px rings), labels beside in sans 12px. Clusters are typographic headings (serif 15px) with no panels.
- Edges are 1px at 12% ink; the focused subject's prerequisites and dependents are 1.5px ink.
- No minimap or zoom buttons by default (keyboard and pinch only), and no React Flow chrome (`base.css`).
- The list view stays the default on phones.

**Gantt chart (CPU scheduling)**
- One row per process (P1 … Pn) **or** the classic single-lane chart. The GATE convention is the single lane, so offer both.
- Bars are 24px tall, radius 0 (they abut in time), with the process name inside in mono 12px.
- Idle time is a hatched or blank segment labelled "idle".
- The time axis below has integer ticks at every boundary (mono 11px) [GA1].
- The currently running bar is ink-filled; finished bars are outlines; the ready queue is shown as text beside the time cursor.
- A 1px ink vertical "now" line moves at constant speed, like Gantt's "TODAY" line [GA1].
- Per-process waiting and turnaround times appear as a small table beside it, not as more bars.

**State diagrams (process states, TCP, UML state machines)**
- States are rounded rectangles (radius 8) with sans 13px names. Transitions are labelled arrows "event / action" in 12px.
- Initial pseudostate: an 8px filled dot. Final state: a bullseye (UML practice; the state-diagram article covers the DFA conventions [SD1]).
- The token (the current state) is the **ink fill of the state box** while it is there. Moving along a transition draws the arrow in ink from tail to head over 500 ms; the target then fills. There is no separate travelling coin.
- Invalid transitions, when a lesson shows them, are dashed with an error cross and the word "not allowed".

**Automata (DFA, NFA, PDA, Turing machines)**
- Circles of 36px with names inside (q0, q1).
- **Accepting = double circle** (3px gap). **Start = an arrow with no origin** [SD1]. Labels are on the edges; self-loops sit above the node.
- The input tape under the automaton is an array strip with the head as a small ink caret.
- NFA sets of current states = several states in wash plus ink outline. This is the only case where several items share "current"; say so in the caption.
- PDA stack to the right, Turing tape below, both in array grammar.

**Circuits (digital logic)**
- Distinctive-shape gate symbols (ANSI/IEEE Std 91), with an inversion bubble for NOT [LG1].
- Wires are 1.25px orthogonal, with 3px junction dots.
- Signal value: a wire carrying **1 is 2px ink**, a wire carrying **0 is 1.25px faint**. A small `0` or `1` in mono 10px at the output pin. No red and green.
- Propagation: the change runs along the wire as the ink thickening from source to target over 300 ms per gate (staged per gate level [HR1]).
- K-maps: a table grammar with group loops drawn as 1.5px rounded rectangles in **different line styles** (solid, dash, dot) labelled with their term, not colours [IBM1].

**Timelines (events, processes over time)**
- A horizontal 1px axis, events as 6px ink dots with labels above in 12px, durations as 2px ink spans.
- Learnable Programming's dot-per-executed-line timeline is the model for code timelines [BV1].

---

## 5. The gallery / showcase page (`/motion-lab` for staff; a public "Figures" index later)

- **Typographic, like a book's list of figures, not a tool.**
  - Group by kind (Arrays, Lists, Trees, Graphs, Tables, Memory, Systems, UML, Machines, Circuits, Scheduling).
  - Each group has a serif heading, a count, and one line about the grammar for that kind.
- **Grid of posters**:
  - 3 columns ≥ 1100px, 2 ≥ 700px, 1 on phone (`minmax(0,1fr)`).
  - Each poster sits on page paper with no card: the still frame at a fixed 4:3 aspect, then "Fig. n — title" (13px), then the lesson it comes from (12px quiet).
  - Hover shows nothing; a click opens the figure in place, full width, with controls.
- **Contact-sheet mode** (a staff toggle): every step of one figure as small multiples in a grid, at t = 0.25, 0.5 and 0.75 between pictures as well. This mirrors the tests [HR1 "valid graphics during transitions"]. Light and dark side by side, plus a 360px column.
- **Grammar sheet** at the top (staff): the ink ramp swatches, stroke samples, the state table of §2.6 drawn with real cells, arrowheads and the label scale. This is the visual contract for authors, like IBM's diagram starter kit [IBM1].
- **Search**: one ledger-line field (the site's search style) that filters by kind, lesson and structure.
- **Fix the production 404.** `/motion-lab` and `/viz-lab` currently 404 in production (screenshots). Either serve the gallery to staff or remove the links.

---

## 6. Changes to Nexora Motion, in order of visible effect

1. **Flatten.**
   - Delete `.nm-rim`, `--nm-shadow` and `nm-glow`.
   - Set block radius to 2 (cells) and 4 (named boxes); tags have no box.
   - Stroke 1.25px; wires 1.25px; the active wire 2px.
2. **Recolour by value.**
   - Replace the tone fills (`active`, `done`, `warn`, `cat1–3`) with the ink ramp of §2.2 and the state table of §2.6.
   - Keep `error` only. "Done" = quiet.
3. **Retype.**
   - Names in sans 13/500; values in mono 14; indices in mono 11 quiet; no 18px semibold mono.
   - Never ellipsise: wrap, or move to the caption.
4. **Unframe the player.**
   - Remove the 20px card and the inset stage. The figure sits on paper, then a hairline, caption, controls and step line.
   - The engineering stage keeps one flat surface plus the Geist grid.
5. **Quiet controls.**
   - Ink scrubber with step ticks and an ARIA slider.
   - Counter in tabular figures, speed as a text segmented control, no accent on chrome.
6. **Motion.**
   - Staged transitions of about 1 s per stage, Carbon expressive curves, no glow or `translateY` ticks, 3px round traffic dots.
   - Text-length dwell for autoplay; interruptible steps.
7. **Posters and small multiples.** A `poster` step per lesson; a "Show all passes" table for sorts; the hub card uses the strip.
8. **Notation.** UML, automata and gate conventions exactly as §4. These are where "diagram-type" turns into "textbook" because the notation is right.
9. **Fix screenshot capture** of light mode, then retake every figure in both modes for review.

---

## Sources

- [CI1] Ciechanowski, site CSS (read in full): https://ciechanow.ski/css/base.css
- [CI2] Ciechanowski, *Internal Combustion Engine* (figure lead-ins, global pause, colour words): https://ciechanow.ski/internal-combustion-engine/
- [DI1] Distill template CSS (figcaption, figure grid): https://distill.pub/template.v2.js
- [DI2] Hohman et al., *Communicating with Interactive Articles*, Distill 2020: https://distill.pub/2020/communicating-with-interactive-articles/
- [TF1] Tufte CSS (figures, full-width, margin labels): https://edwardtufte.github.io/tufte-css/
- [TU2] Small multiples, "Compared to what?" (attributed to *Envisioning Information*, p. 67): https://en.wikipedia.org/wiki/Small_multiple ; Pew on small multiples: https://www.pewresearch.org/decoded/2018/12/20/how-pew-research-center-uses-small-multiple-charts/
- [IBM1] IBM Design Language, *Technical diagrams — Design* (downloaded and read in full): https://www.ibm.com/design/language/infographics/technical-diagrams/design/ ; Usage: https://www.ibm.com/design/language/infographics/technical-diagrams/usage
- [CB1] Carbon Design System, *Motion* (easing curves, duration tokens): https://carbondesignsystem.com/elements/motion/overview/
- [HR1] Heer & Robertson, *Animated Transitions in Statistical Data Graphics*, InfoVis 2007 (PDF, read in full): https://homes.cs.washington.edu/~jheer/files/2007-AnimatedTrans-InfoVis.pdf
- [TV1] Tversky, Morrison & Bétrancourt, *Animation: can it facilitate?*, IJHCS 2002 (PDF, read in full): https://hci.stanford.edu/courses/cs448b/papers/Tversky_AnimationFacilitate_IJHCS02.pdf
- [MA1] Manim rate functions (source): https://raw.githubusercontent.com/ManimCommunity/manim/main/manim/utils/rate_functions.py
- [MA2] Manim animation defaults (source): https://raw.githubusercontent.com/ManimCommunity/manim/main/manim/animation/animation.py ; composition `lag_ratio`: https://raw.githubusercontent.com/ManimCommunity/manim/main/manim/animation/composition.py
- [MA3] Manim `Indicate`, `Circumscribe` (source): https://raw.githubusercontent.com/ManimCommunity/manim/main/manim/animation/indication.py
- [3B1] 3b1b videos `custom_config.yml` (black ground, CMU Serif, 30 fps): https://raw.githubusercontent.com/3b1b/videos/master/custom_config.yml
- [3B2] 3Blue1Brown FAQ ("Every movement… deliberate"): https://www.3blue1brown.com/faq
- [3B3] ManimGL default config: https://raw.githubusercontent.com/3b1b/manim/master/manimlib/default_config.yml
- [MC1] Motion Canvas, tweening (default `easeInOutCubic`): https://motioncanvas.io/docs/tweening ; licence (MIT): https://raw.githubusercontent.com/motion-canvas/motion-canvas/main/LICENSE
- [MC2] Motion Canvas, code animation (patience diff, selection): https://motioncanvas.io/docs/code
- [D3T] d3-transition timing (250 ms, easeCubic): https://d3js.org/d3-transition/timing
- [OP1] Observable Plot mark source (line, dot, arrow, text defaults): https://raw.githubusercontent.com/observablehq/plot/main/src/marks/arrow.js (and `line.js`, `dot.js`, `text.js` in the same folder)
- [RB1] Red Blob Games, *Diagram design*: https://www.redblobgames.com/making-of/diagram-design/
- [RB2] Red Blob Games, *Little things* (arrow markers, hit areas, controls below, colour in small areas): https://www.redblobgames.com/making-of/little-things/
- [RB3] Red Blob Games, *Draggable* (touch and pointer capture): https://www.redblobgames.com/making-of/draggable/
- [RB4] Red Blob Games, *Introduction to A** (blob and cross, arrows for came_from): https://www.redblobgames.com/pathfinding/a-star/introduction.html
- [BV1] Bret Victor, *Learnable Programming*: https://worrydream.com/LearnableProgramming/
- [NC1] Nicky Case, *How I make an explorable explanation*: https://blog.ncase.me/how-i-make-an-explorable-explanation/
- [JC1] Josh Comeau, *A Friendly Introduction to Spring Physics*: https://www.joshwcomeau.com/animation/a-friendly-introduction-to-spring-physics/ ; *How I built my blog*: https://www.joshwcomeau.com/blog/how-i-built-my-blog-v2/
- [AP2] Apple HIG, *Motion*: https://developer.apple.com/design/human-interface-guidelines/motion (read via https://developer.apple.com/tutorials/data/design/human-interface-guidelines/motion.json) ; *Charting data*: https://developer.apple.com/design/human-interface-guidelines/charting-data
- [SW1] Sedgewick & Wayne, `TraceSelection.java` (grey, black, red trace): https://algs4.cs.princeton.edu/21elementary/TraceSelection.java.html ; slides: https://algs4.cs.princeton.edu/lectures/keynote/21ElementarySorts-2x2.pdf
- [CL1] CLRS Figure 2.2 conventions (as reproduced): https://walkccc.me/CLRS/Chap02/2.1/
- [SI1] SICP §2.2, box-and-pointer notation: https://mitp-content-server.mit.edu/books/content/sectbyfn/books_pres_0/6515/sicp.zip/full-text/book/book-Z-H-15.html ; HTML edition: https://sarabander.github.io/sicp/html/2_002e2.xhtml
- [PT1] Python Tutor, C/C++ visualiser conventions: https://pythontutor.com/articles/c-cpp-visualizer.html
- [SA1] samwho, *Memory allocation*: https://samwho.dev/memory-allocation/
- [PS1] PlanetScale, *IO devices and latency* (interactive figures): https://planetscale.com/blog/io-devices-and-latency
- [BE1] Bertin's visual variables (Axis Maps guide): https://www.axismaps.com/guide/visual-variables
- [MY1] Mayer, *Research-based principles for designing multimedia instruction*: https://www.unh.edu/teaching-learning-resource-hub/sites/default/files/media/2023-06/itow-research-based-principles-for-designing-multimedia-instruction-mayer.pdf
- [MY2] Mayer et al. 2017, segmenting (d = 0.79 cited): https://par.nsf.gov/servlets/purl/10061485
- [MOT1] Multiple object tracking: https://en.wikipedia.org/wiki/Multiple_object_tracking
- [WS1] Wood et al., *Sketchy Rendering for Information Visualization*, IEEE TVCG 2012: https://openaccess.city.ac.uk/id/eprint/1274/1/wood_sketchy_2012.pdf ; press summary: https://www.city.ac.uk/news/spotlight-on-research/sketchy-rendering-to-improve-data-engagement
- [D2T] D2 Terminal theme (source): https://raw.githubusercontent.com/terrastruct/d2/master/d2themes/d2themescatalog/terminal.go ; catalogue: https://raw.githubusercontent.com/terrastruct/d2/master/d2themes/d2themescatalog/catalog.go ; themes tour: https://d2lang.com/tour/themes/
- [ME1] Mermaid theming (`neutral` for print): https://mermaid.js.org/config/theming.html
- [PE1] Penrose (MIT): https://penrose.cs.cmu.edu/
- [VA1] VisuAlgo sorting: https://visualgo.net/en/sorting
- [AV1] Algorithm Visualizer README: https://cdn.jsdelivr.net/gh/algorithm-visualizer/algorithm-visualizer@master/README.md
- [BR4] Rive × Brilliant case study: https://rive.app/blog/how-brilliant-org-motivates-learners-with-rive-animations
- [BR5] ustwo × Brilliant: https://ustwo.com/work/brilliant
- [TH1] Theatre.js licence (core Apache-2.0, studio AGPL-3.0): https://raw.githubusercontent.com/theatre-js/theatre/main/LICENSE
- [VG2] Vercel Geist colours (step roles): https://vercel.com/geist/colors.md
- [LN1] Linear, *How we redesigned the Linear UI*: https://linear.app/blog/how-we-redesigned-the-linear-ui
- [UML1] UML class diagram notation: https://en.wikipedia.org/wiki/Class_diagram
- [UML2] UML sequence diagram notation: https://en.wikipedia.org/wiki/Sequence_diagram
- [SD1] State diagram and DFA notation: https://en.wikipedia.org/wiki/State_diagram
- [LG1] Logic gate symbols (ANSI/IEEE Std 91, IEC 60617-12): https://en.wikipedia.org/wiki/Logic_gate
- [GA1] Gantt chart: https://en.wikipedia.org/wiki/Gantt_chart
- [EL1] ELK Layered defaults: https://eclipse.dev/elk/reference/algorithms/org-eclipse-elk-layered.html
- [WC1] WCAG 2.2.2 Pause, Stop, Hide: https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html
- [WC2] WCAG 2.3.3 Animation from Interactions: https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html
- [AR1] WAI-ARIA APG slider pattern: https://www.w3.org/WAI/ARIA/apg/patterns/slider/
- Repo files read: `client/src/motion/motion.css`, `Stage.tsx`, `choreo.ts`, `Player.tsx`, `MotionStage.tsx`, `parts.tsx`, `docs/ui/motion-library.md`.
