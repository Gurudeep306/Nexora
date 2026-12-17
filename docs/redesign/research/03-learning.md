# 03 — Learning surfaces: research and recommendations

Scope: lesson reader, algorithm animations, the Courses map and catalogue, subject pages, GATE notes (figures, KaTeX, worked examples), the programming-languages course (code in 7 languages), and the engineering stage.
Goal: a final, premium, adult, black-and-white look (two modes), with less "diagram on every page".
Research date: 2026-12-16. Every claim below has a source URL. Where I measured something myself (CSS files, package registry, licence files), the URL is the file I read.

---

## 0. The diagnosis in one paragraph

The best explanation sites share four habits:

1. **One reading column of about 65 characters.** Tailwind's `prose` uses `max-width: 65ch` [T1]. Ciechanowski uses 44rem [C1]. Tufte CSS uses 55% of the page plus a margin for notes [U1].
2. **Diagrams only where an idea needs one,** each with a single purpose. Red Blob Games "removed all the radii because it felt too busy" [R1].
3. **Grey for almost everything,** with bright colour "only for important items, and only in small areas" [R2]. Python Tutor draws the active frame's arrows in colour and every other arrow in light grey, "to reduce visual clutter" [P1].
4. **Nothing jiggles.** Python Tutor: "Once an object has been rendered, it stays in the same location … makes objects not 'jiggle'" [P1].

NexoraGuru breaks habits 1 and 2 today. Its reader column grows to `clamp(44rem, 60vw, 62rem)` (`client/src/theme/styles.css:524`), which is far past 90 characters at body size. The Courses page leads with a 66-box React Flow graph. The font list also still ships hand-drawn and toy faces (Patrick Hand, Kalam, Mali, Architects Daughter, Pixelify Sans, Shantell Sans in `client/package.json`, offered in `theme/fonts.ts` and `gate/notes/prefs.ts`). Those faces alone make a page feel "childish".

---

## 1. Reading experience (lesson reader, GATE notes, subject pages)

### 1.1 What the references actually do (measured)

| Reference | Body type | Measure | Leading | Notes | Source |
|---|---|---|---|---|---|
| Tailwind Typography `prose` | 16px (base) / 18px (`prose-lg`) / 20px (`prose-xl`) | `max-width: 65ch` | 28/16 = 1.75; 32/18 = 1.78; 36/20 = 1.8 | Headings tighten to 40/36 and 32/24 | [T1] |
| Tufte CSS | `html {font-size: 15px}`, `p` at 1.4rem (21px), ETBook serif | text width 55% of body; body 87.5% wide, max 1400px | `line-height: 2rem` (30px, about 1.43) | Sidenotes 1.1rem / 1.3; full-width figures; ⊕ toggle on phones; MIT | [U1][U2] |
| Ciechanowski | IBM Plex Sans body, Inter headings (600, optical sizing) | `max-width: 44rem` | about 1.5 | `#444` text on `#F8F8F8`; figures between paragraphs; prose introduces each figure ("In the demonstration below…"); no captions or TOC; colour in figures matches **bold** words in the prose | [C1][C2] |
| Distill | Layout classes, not sizes | `.l-body` for text; `.l-middle`, `.l-page`, `.l-screen`, `-outset` variants; `.l-gutter` for asides and footnotes | — | Hover footnotes (`dt-fn`) and citations | [D1] |
| Butterick, *Practical Typography* | 15–25px on the web | 45–90 characters | 120–145% of the point size | The canonical rule set | [B1][B2] |
| Readwise Reader | User-set | Line width default "medium", web only | Default 1.4; Shift+: and Shift+" to change | Reading controls a reader can change | [W1] |
| iA, *Responsive Typography* | Size depends on reading distance; phones held closer, so smaller type and tighter leading | — | — | — | [I1] |

### 1.2 Recommendations for the NexoraGuru reader

**Measure.** Cap the reading column at **68ch** (about 40–42rem at 17–18px), not 62rem. Keep `--nr-wide` for breakouts only.
Replace `--nr-col: clamp(44rem, 60vw, 62rem)` with `--nr-col: min(68ch, 100%)`. Keep the existing `--nr-wide` ladder (68rem, then 78rem, then 100%) for figures, animations and code. That matches Distill's `.l-body` / `.l-page` split [D1].

**Size and leading.**
- Desktop body: 18px / 1.7 (between `prose-lg` [T1] and Butterick's 145% cap [B2]; the leading can be generous because the column is short).
- Phone body: 17px / 1.6 (iA: held closer, so tighter [I1]).
- Headings: h1 40/1.1, h2 26/1.25, h3 20/1.35, all weight 600, tracking -0.01em, sentence case.
- Lesson titles and part openers may use one serif display face. Newsreader or Literata (both already installed) give an "editorial" adult feel, as Quanta's Noe Display does over a sans [Q1]. Body stays in one quiet sans (Inter or Geist; Geist is OFL [F1]) or one text serif. **Pick one body face site-wide and delete the toy faces.**

**Colour.** Ciechanowski's off-black text on off-white (`#444` on `#F8F8F8`) [C1] and Tufte's `#111` on `#fffff8` [U2] both avoid pure black on pure white. Light mode: text at about 88% ink on a 98% paper. Dark mode: about 88% white on a near-black.

**Sidenotes instead of boxes.** The "On this page" rail is good. Remarks, definitions and "why" notes should go in the margin as **sidenotes** (Tufte's `.sidenote` / `.marginnote`, MIT [U1]), not in coloured callout boxes. On phones they fold behind a small ⊕ or number toggle, exactly as Tufte CSS does. This cuts the number of boxes in a lesson, which is the "diagram on every page" complaint.

**Callouts.** Keep at most three kinds, all monochrome:
- **Note** (neutral)
- **Pitfall** (left hairline in the state-warning colour; the only coloured one)
- **Go deeper** (collapsed `<details>`)

react.dev uses this family (`YouWillLearn`, Pitfall, DeepDive, Note) [RD1]. Callouts are a filled solid surface, never outlined (owner's rule), with no icon tile and no emoji.

**Figures.**
- The prose introduces every figure ("Below, drag the pointer…") and the colour words in the prose are set in **bold** in the same tone the figure uses, as Ciechanowski does [C2].
- Captions are small (14px), muted, under the figure, left-aligned to the text column.
- Figures break out to `--nr-wide` only when they need it; otherwise they stay in the column.

**Maths (KaTeX).**
- KaTeX renders at 1.21× the surrounding text by default. With an 18px body that is about 22px, which is too loud inline. Use `.katex { font-size: 1.1em }` inline and keep 1.21em for display maths [K1].
- Display equations scroll on their own: `.katex-display { overflow: auto hidden }`. Hiding the vertical axis avoids the stray vertical scrollbar [K1][K2].
- Numbered equations take the number in the right margin, in the muted ink.

**TOC behaviour.**
- Fumadocs' TOC has three published styles [FD1]:
  - "normal": a track line with a thumb on the active heading
  - "clerk": a track that follows heading depth
  - "block": a block slides behind the active heading
- For an adult look, use the **clerk-style thin track**: a 1px line, with the active section shown by a 2px ink segment and the active label in full ink (others at 60%). No pills, no coloured block.
- Fold to a popover on narrow screens [FD1].

**Progress.**
- Show read-to-the-end progress as a 1–2px ink line at the very top of the reader, not as a badge.
- Show the "N checks left" finish button as one quiet text button at the end of the lesson.

**Interaction quality.** From Red Blob Games' "little things" [R2]:
- Put controls **below** a figure, so a finger does not cover it.
- Make sliders larger on phones.
- Drag areas get a larger invisible hit area.
- Touch drags must not trap page scrolling.

### 1.3 Subject pages and worked examples

- **A subject page is a book, not a dashboard.** Open on a numbered table of contents: chapter number in tabular figures, title, lesson count, and a thin progress rule at the right. This is how MDN's Curriculum presents its modules: numbered cards in three groups (Getting started, Core, Extensions), no flowchart [M1].
- Replace the subject's "chapter web" above the tabs with a one-line **reading line**: "12 of 40 lessons · next: Pipelining hazards →". Move the web behind a "Map" toggle (see section 3).
- **Worked examples** in GATE notes are an indented block with a small-caps "Example 4.2" run-in label, the question in the body face, and the solution in a fold ("Show working"). One shade of surface, no border, no icon.

---

## 2. Algorithm animations in an adult monochrome style

### 2.1 What the references teach

- **3Blue1Brown / Manim.** Default stroke width 4 at a 1080p frame, default font size 48 [MN1]. Default animation `run_time = 1.0` s with the `smooth` rate function [MN2], a sigmoid with zero overshoot [MN3]. Bouncy and elastic easings exist but are not the default [MN3]. The palette is greys (`GRAY_A #DDDDDD` … `GRAY_E #222222`) plus a few accents (`BLUE_C #58C4DD`, `YELLOW_C #F7D96F`) [MN4]. On a dark ground, the look is thin light strokes plus one highlight colour at a time.
- **Python Tutor** (Guo, SIGCSE 2013) [P1]:
  - The active frame and its arrows are blue; all other arrows are **light grey**.
  - New variables and objects append at the bottom, never in the middle.
  - Objects keep their place until nothing points to them, so they never jiggle.
  - Nested objects are drawn inside their parent rather than with more arrows.
  - On the code, a red arrow marks the next line and a light green arrow the line just run.
  - The authors held back on animation: "which animations are pedagogically effective without becoming distractions."
- **Red Blob Games.**
  - Use SVG, not canvas or WebGL [R3].
  - Diagrams are a pipeline of controls, input, algorithm, output and visualisation [R4].
  - "Remove elements that don't serve the goal."
  - Prefer "faint solid instead of bold dashed" lines [R1].
  - Bright colour only for important items, in small areas.
  - Match diagram colours to colours in the text and code.
  - Use transitions only between discrete states.
  - Keep overshoot "subtle" [R2].
- **Bret Victor, *Ladder of Abstraction*.** Every point on an abstraction should let you step down to a concrete state [V1]. For NexoraGuru: the step slider is the abstraction, and each frame is a concrete state you can scrub to.
- **Visualgo (the counter-example)**, and the research behind it. Hundhausen, Douglas and Stasko's meta-study of 24 experiments found that **how students use** a visualisation matters more than what it shows [H1]. Naps et al. add that a visualisation is of little value unless learners actively engage [H1]. Visualgo's many simultaneous colours, legends and panels are the "show everything" style to avoid. The fix is fewer channels plus a prediction ("what happens next?") before each key step.
- **Tufte.** Maximise data-ink; remove chartjunk; use **small multiples** (the same picture repeated for comparison) [TU1]. For sorting, three still snapshots side by side often teach better than one long animation.
- **Vercel Geist Grid** [VG1]. A technical look built from thin rule lines and cross marks at intersections. The guides are decorative (`aria-hidden`) and need 3:1 contrast in both themes. This is a good "stage" texture for the engineering simulator, and much quieter than boxes and arrows.

### 2.2 The NexoraGuru animation style (proposal for Nexora Motion)

**Strokes**
- 1.5px for structure (cells, nodes, edges).
- 1px at 40% ink for guides and indices.
- 2px for the one highlighted thing.
- Never dashed for structure. Dashed is reserved for "would be" or ghost states.

**Shapes**
- Array cells: square, radius 4.
- Tree and graph nodes: circles of 28–32px.
- Stack frames and variables: rectangles of radius 6.
- Pointers: 1.5px lines with a small solid arrowhead (an SVG marker whose colour comes from `fill` [R2]).
- No hexagons, gradients or shadows inside the stage.

**Fill and colour**
- Everything sits on the stage surface. Cells are a filled surface one step up, with no outline.
- **One highlight ink per step**: the site accent, or full-contrast ink in strict monochrome.
- Past states fade to 35% ink. Visited is a 10% ink fill. The current item is a full-ink fill with inverted text.
- Use two tones for comparison (i vs j, low vs high) only when the step needs both, and never a rainbow.
- Error or mismatch is the one place for state-error red [R2].

**Labels**
- Values in the mono face (tabular), indices in 11–12px muted ink under cells.
- Pointer names (`lo`, `mid`, `hi`) sit as small lowercase labels on a 1px stem above the cell, the same face as the code panel.
- Labels go next to the thing they describe [R1].

**Easing and time**
- One `smooth` curve everywhere: Manim's sigmoid, or CSS `cubic-bezier(.4,0,.2,1)`.
- 0.4–0.6 s per micro-move and 1.0 s per full step (Manim default [MN2]).
- In Motion, use a spring with `bounce: 0` (critically damped, no overshoot; the default is 0.25) and `visualDuration: 0.45` [MO1].
- Nothing bounces. Swaps travel on a shallow arc so the paths don't cross through each other.

**Stability.** Keep Python Tutor's rules: append, never reorder, and objects hold their place [P1]. This matches the repo's "foresighted layout" rule; keep it.

**Controls**
- One slim transport bar **below** the stage [R2]: ◀ step, ▶/❚❚, step ▶, a scrubber with step ticks, and speed (0.5×, 1×, 2×).
- The step note is one sentence in the body face, left of the controls, with "Step 7 of 23" in tabular figures.
- Use icons only for transport, with a 1.5px stroke icon set.

**Code panel**
- The current line gets a full-width 8% ink band plus a 2px ink bar in the gutter.
- The line just run gets a faint 4% band. This is Python Tutor's next/just-ran pair, made monochrome [P1].
- Variables changed in this step are underlined in the variables strip for one step.

**Predict mode.** Before key steps, the scrubber stops and asks a one-tap prediction. Research says engagement is what makes animations work [H1].

**Clutter rules**
- At most **one** live animation in view per lesson section.
- Additional animations sit as a still poster frame (the final state, drawn in the same style) with a small "Play" text button. Tufte's small multiples can replace a second animation [TU1].
- On index, subject and dashboard pages, **no animations and no diagrams**: typography and numbers only.

---

## 3. The course catalogue: replacing the boxes-and-arrows graph

### 3.1 How premium catalogues present many courses

- **MDN Curriculum.** Numbered modules in three groups, each a card with a one-sentence description and a category tag. "Let's begin" per group. **No dependency diagram** [M1].
- **Frontend Masters, Learning Paths.** Ordered lists of courses per goal ("Your Path to Senior Web Developer", 61 h 13 min), with core courses then electives, and total running time per path [FM1].
- **Brilliant.** Courses are now "topics"; learning paths are guided sequences of topics, and topics need not be unlocked in order [BR1]. The ustwo case study: "clear direction and progression while maintaining the user's freedom of choice" [BR2]. A user critique notes that progress bars disagreeing across the UI hurt trust [BR3]. **One progress number, shown the same everywhere.**
- **Khan Academy.** Skill levels (Attempted, Familiar, Proficient, Mastered), and course progress is the share of skills at Proficient or above [KA1]. It is an honest, simple progress unit.
- **Apple Developer Pathways.** "Easy-to-navigate collections of videos, documentation, and tools" per topic, ending with next steps [AP1].
- **Are.na.** Two units only (blocks and channels) and a calm, two-column grid that "displays content at a human pace" [AR1][AR2].
- **Metro maps.** Beck's rule: only horizontal, vertical and 45° lines, joined by tight curves. Travellers care about how to get from A to B and where to change, not geography [MB1]. Octilinear layout is a solved research problem (Nöllenburg & Wolff's mixed-integer programme, the only method that guarantees octilinearity) [MB2]. It is too heavy to run live, but fine at build time for a few lines.

### 3.2 Recommendation

**Main catalogue: an index, not a graph.**

`/courses` opens on a typographic **index**, like the contents page of a good book:
- Group subjects by stream, which already exists in `content/nexus/_streams.json` (for example "Foundations", "Systems", "Theory", "Data & AI").
- Each subject is one row: number, title in the display face, a one-line description, lessons count, and progress as "12 / 40" plus a 1px rule that fills.
- On wide screens, use a two-column grid of rows (Are.na's calm pace [AR2]). On phones, one column (`minmax(0,1fr)`).

Two rails sit above the index, Apple TV and MasterClass style, but made of text, not posters:
- **"Continue"**: at most 3 items, the next lesson in each subject in progress.
- **"Paths"**: GATE CSE, GATE DA, Placement DSA and Systems engineer as ordered lists with total hours, Frontend Masters style [FM1].

**Where the map belongs.**
- Keep the map as a **secondary view**: a "Map" tab, or a "View prerequisites" link on a subject.
- Redraw it as a **metro map, not a box graph**. Each path (GATE CSE, GATE DA, …) is one line; subjects are stations (small 8px rings, labels beside them); interchanges are subjects shared by several paths. Use octilinear segments [MB1], drawn in grey with the chosen path in full ink. Compute it at build time (the repo already runs dagre and ELK at build time; ELK's orthogonal routing is close enough, and a true octilinear MIP is optional [MB2]).
- If the full prerequisite web must stay, make it a **"quiet constellation"**:
  - No boxes: dots plus labels on hover or focus.
  - Hairline edges at 15% ink.
  - Only the focused subject's prerequisites and dependents light up (Python Tutor's "grey everything else" rule [P1]).
- **React Flow styling** if it stays: import `@xyflow/react/dist/base.css` rather than `style.css`, so no default node chrome ships. Set `--xy-edge-stroke`, `--xy-edge-stroke-width`, `--xy-node-border-radius`, `--xy-background-pattern-dots-color` and the others to the site's tokens [RF1]. Hide the MiniMap and Controls by default. React Flow follows `data-theme` or `.dark` on an ancestor, or `forceColorMode` [RF1].

**Subject page.** Lessons first, as a numbered table of contents (section 1.3). The chapter web becomes a small "Map" link, not a hero.

**GATE → Lessons.** The same index, cut to the paper's subjects, with each subject's "past questions" count as a right-aligned number.

---

## 4. Premium code display

### 4.1 Options measured

- **Shiki** (MIT; npm `shiki` 4.6.1 [N1]).
  - Bundled themes include `vesper`, `min-light`, `min-dark`, `poimandres`, `github-light-default`, `github-dark-default`, `vitesse-light`, `vitesse-dark`, `vitesse-black` and `houston`, each under its own permissive licence. All the ones named here are MIT [S1].
  - **Dual themes**: tokens carry `--shiki-dark` variables, with `defaultColor: false` or `'light-dark()'` [S2].
  - `createCssVariablesTheme` maps tokens to `--shiki-token-keyword`, `-string`, `-comment`, `-constant`, `-function`, `-parameter`, `-punctuation`, `-string-expression` and `-link`. It is "less granular" [S3].
  - Transformers [S4]:
    - `// [!code ++]` / `// [!code --]` give classes `diff add` / `diff remove`
    - `// [!code highlight]`
    - `// [!code focus]`
    - `// [!code word:x]`
    - error, warning and info levels
    - meta `{1,3-4}`
    - line numbers and indent guides
- **Vesper** (MIT) is *the* premium monochrome-leaning theme: `#101010` background, white and `#A0A0A0` greys, plus one warm accent `#FFC799` (its most-used token colour) and a mint `#99FFE4` for strings [S5]. **It has no light variant.**
- **Min Light / Min Dark** (MIT). Minimal, but the light theme uses purple, green and blue accents [S6].
- **Expressive Code** (MIT, 0.44.4). Editor and terminal frames, text markers, collapsible sections, copy button. Framework-agnostic, Shiki-based [E1][N1].
- **Code Hike** (MIT, 1.1.0). Annotations, scrollycoding, spotlight and token transitions. Needs React plus MDX, best with server components [CH1].

### 4.2 Recommendation: one exclusive "Nexora Ink" code theme

- **Write our own pair of Shiki themes** (JSON, a light and a dark), modelled on Vesper's restraint [S5]:
  - Light: foreground 90% ink, keywords in full ink at weight 600, comments at 50% ink in italic, strings in the single accent (or 70% ink in strict mono), numbers and constants in full ink, punctuation at 55%.
  - Dark: the same roles inverted.
  - Use font-weight and italic, which Shiki themes support through `fontStyle`, to carry meaning instead of hue. This is "exclusive to the site" and fully black and white.
  - Ship it with `defaultColor: false` and switch on `[data-theme]` [S2].
- **Replace the in-house tokenizer** (`client/src/learn/engine/code.ts`) with Shiki for reading surfaces, and keep the CodeMirror editor for editing (`@lezer/highlight`'s class highlighter can map to the same token variables).
- **Mono face.** One of these, already installed:
  - Geist Mono (OFL [F1]): matches Geist sans
  - JetBrains Mono (OFL [F2])
  - Commit Mono (MIT [F3])
  - IBM Plex Mono (OFL [F4])

  Size 14.5–15px, line-height 1.6, ligatures off.
- **Language tabs** for the 7-language course: a single row of text tabs ("C · C++ · Java · Python · JS · Go · Rust") with a 2px ink underline on the active one, no pills. The choice persists site-wide, as Stripe's language choice persists across pages [SD1].
- **Two-column lab layout** on wide screens: prose left, sticky code right. This is the Stripe API reference pattern. It works only when every step has a matching example in every language, which the languages course already guarantees [SD1][SD2].
- **Line highlight** uses the same band as the animation code panel (8% ink plus a 2px gutter bar). **Diff** uses `+`/`−` gutter glyphs plus a 6% tint (accent for add, state-error for remove). **Focus** dims other lines to 40%, not blur.
- Code blocks are a filled surface one step from the page, radius 8, no outline. A frame title (filename or language) in 12px muted text sits top-left and the copy button top-right, shown on hover or focus (Expressive Code's frame model [E1]).

---

## 5. Libraries, licences and versions (checked 2026-12-16)

| Library | Use | Licence (file read) | Latest npm | Repo already has |
|---|---|---|---|---|
| Shiki | Code highlighting, dual themes | MIT [L1] | 4.6.1 | No (custom tokenizer) |
| @shikijs/transformers | Diff, highlight, focus | MIT | 4.6.1 | No |
| Expressive Code (@expressive-code/core) | Code frames, markers | MIT [L2] | 0.44.4 | No |
| Code Hike | Scrollycoding, annotations | MIT [L3] | 1.1.0 | No |
| Fumadocs (core, ui) | Docs patterns (TOC styles, page layout). Supports Next, React Router, TanStack Start, Waku and Astro, not plain Vite [FD2], so borrow components and patterns, not the framework | MIT [L4] | 17.0.1 | No |
| Tufte CSS | Sidenotes, margin notes, full-width figures | MIT [U3] | — (copy the CSS) | No |
| KaTeX | Maths | MIT [L5] | 0.19.1 | Yes (^0.19.1) |
| Temml | MathML alternative (lighter, native) | MIT | 0.14.1 | No (optional) |
| Motion | UI and stage motion; springs with `bounce`, `visualDuration` | MIT [L6] | 15.0.3 | Yes (^13.5.1; upgrade is optional) |
| React Flow (@xyflow/react) | Map view only; theme via `--xy-*` and `base.css` | MIT [L7] | 13.1.0 | Yes (13.0.2) |
| D3 | Scales and shapes for custom stage drawings | ISC [L8] | 7.9.2 | No (dagre and ELK present) |
| Scrollama | Scroll-driven steps (scrollytelling lessons) | MIT [L9] | 3.2.0 | No |
| Rive (@rive-app/react-canvas) | Runtime is MIT [L10] and royalty-free; the **editor is closed and free only in part, with export on paid tiers per Rive's blog** [RV1]. Not needed: Nexora Motion already covers teaching animation | MIT runtime | 4.44.0 | No |
| Lottie (lottie-web, @lottiefiles/dotlottie-react) | MIT [L11]. Decorative by nature; the site rules forbid decoration-only motion. **Do not add** | MIT | 0.22.4 | No |
| Manim | Reference for style constants only (or offline video renders) | MIT [L12] | — | No |
| Fonts: Geist and Geist Mono | Body and code | OFL [F1] | — | Yes |
| Fonts: JetBrains Mono | Code | OFL [F2] | — | Yes |
| Fonts: Commit Mono | Code | MIT [F3] | — | Yes |
| Fonts: IBM Plex (Ciechanowski's body face) | Body or code | OFL [F4] | — | Yes |

---

## 6. Per-surface checklist for the build agent

**(a) Lesson reader**
- 68ch column, 18/1.7 type, one body face, an optional serif for titles.
- Sidenotes replace most callouts; at most three callout kinds.
- Clerk-style thin TOC track; a 1–2px reading-progress rule.
- KaTeX inline at 1.1em, display maths scrolls on its own.
- Highlights and read-aloud keep their current behaviour, restyled to ink tints.

**(b) Algorithm animations**
- 1.5px strokes; one highlight ink; past states at 35%.
- `smooth` easing, or a Motion spring with bounce 0 at about 0.45 s.
- Transport bar below the stage.
- Code panel with a current-line band and a just-ran band.
- Predict stops before key steps.
- One live animation per section; the rest are still poster frames.

**(c) Courses**
- Typographic index grouped by stream, with Continue and Paths rails.
- The map moves to a secondary tab, drawn as a metro or quiet constellation with `base.css` React Flow and no chrome.

**(d) Subject pages**
- Numbered table of contents with progress figures.
- The chapter web goes behind a "Map" link.

**(e) GATE notes**
- Worked examples as run-in "Example n.m" blocks with folded working.
- Figures captioned under, at column width unless they need more.
- Sidenotes for remarks.

**(f) Languages course**
- Nexora Ink Shiki theme (light and dark).
- Text tabs for 7 languages with a persistent choice.
- Two-column sticky code on wide screens.
- Diff and focus via Shiki transformers.

**(g) Engineering stage**
- Geist-style hairline grid with cross marks as the stage ground (decorative, `aria-hidden`, 3:1 contrast) [VG1].
- Actors (browser, server, database) as filled solid surfaces with a 12px label.
- Requests as small ink dots moving on 1px paths with the `smooth` easing.
- Only the active hop in full ink; the rest at 30% (Python Tutor's rule [P1]).

**Site-wide**
- Remove the hand-drawn and toy faces (Patrick Hand, Kalam, Mali, Architects Daughter, Pixelify Sans, Shantell Sans) from what members can pick.
- No diagrams on index or dashboard pages.
- Bright colour only in small areas for important items [R2].

---

## Sources

- [T1] Tailwind Typography styles: https://raw.githubusercontent.com/tailwindlabs/tailwindcss-typography/main/src/styles.js
- [U1] Tufte CSS: https://edwardtufte.github.io/tufte-css/
- [U2] tufte.css source: https://raw.githubusercontent.com/edwardtufte/tufte-css/gh-pages/tufte.css
- [U3] Tufte CSS licence: https://raw.githubusercontent.com/edwardtufte/tufte-css/gh-pages/LICENSE
- [C1] Ciechanowski base CSS: https://ciechanow.ski/css/base.css
- [C2] Ciechanowski, *Bicycle*: https://ciechanow.ski/bicycle/
- [D1] Distill guide: https://distill.pub/guide/
- [B1] Practical Typography, summary of key rules: https://practicaltypography.com/summary-of-key-rules.html
- [B2] Practical Typography, line spacing: https://practicaltypography.com/line-spacing.html ; line length: https://practicaltypography.com/line-length.html
- [W1] Readwise Reader appearance FAQ: https://docs.readwise.io/reader/docs/faqs/appearance
- [I1] iA, *Responsive Typography: The Basics*: https://ia.net/topics/responsive-typography-the-basics
- [Q1] Quanta typefaces (Fonts In Use): https://fontsinuse.com/uses/36718/quanta-magazine-website ; Quanta relaunch: https://www.simonsfoundation.org/news/new-quanta-magazine-website-launched/
- [RD1] react.dev Quick Start (MDX components): https://react.dev/learn
- [K1] KaTeX font docs: https://katex.org/docs/font ; issues and overflow: https://katex.org/docs/issues
- [K2] KaTeX overflow discussion: https://www.github.com/KaTeX/KaTeX/discussions/2942
- [FD1] Fumadocs page layout (TOC styles): https://www.fumadocs.dev/docs/ui/layouts/page
- [FD2] Fumadocs frameworks: https://www.fumadocs.dev/docs
- [M1] MDN Curriculum: https://developer.mozilla.org/en-US/curriculum/
- [R1] Red Blob Games, *Diagram design*: https://www.redblobgames.com/making-of/diagram-design/
- [R2] Red Blob Games, *Little things*: https://www.redblobgames.com/making-of/little-things/
- [R3] Red Blob Games, line-drawing making-of: https://www.redblobgames.com/making-of/line-drawing/
- [R4] Red Blob Games, *Diagram structure*: https://www.redblobgames.com/making-of/diagram-structure/
- [P1] Guo, *Online Python Tutor*, SIGCSE 2013 (PDF): https://pg.ucsd.edu/publications/Online-Python-Tutor-web-based-program-visualization_SIGCSE-2013.pdf
- [V1] Bret Victor, *Up and Down the Ladder of Abstraction*: https://worrydream.com/LadderOfAbstraction/
- [H1] Hundhausen, Douglas, Stasko, *A Meta-Study of Algorithm Visualization Effectiveness*: https://www.academia.edu/15636659/A_Meta_Study_of_Algorithm_Visualization_Effectiveness ; engagement taxonomy: https://typeset.io/pdf/exploring-the-role-of-visualization-and-engagement-in-bhelf2687d.pdf
- [TU1] Tufte principles (lecture notes): https://faculty.cc.gatech.edu/~stasko/4460/Notes/tufte.pdf ; data-ink origins: https://data.europa.eu/apps/data-visualisation-guide/chart-junk-and-data-ink-origins
- [MN1] Manim constants: https://raw.githubusercontent.com/ManimCommunity/manim/main/manim/constants.py
- [MN2] Manim Animation defaults: https://raw.githubusercontent.com/ManimCommunity/manim/main/manim/animation/animation.py
- [MN3] Manim rate functions: https://raw.githubusercontent.com/ManimCommunity/manim/main/manim/utils/rate_functions.py
- [MN4] Manim colours: https://raw.githubusercontent.com/ManimCommunity/manim/main/manim/utils/color/manim_colors.py
- [MO1] Motion transitions: https://motion.dev/docs/react-transitions
- [VG1] Vercel Geist Grid: https://vercel.com/geist/grid.md
- [FM1] Frontend Masters Learning Paths: https://frontendmasters.com/learn ; FAQ: https://frontendmasters.com/faq/learning-paths/
- [BR1] Brilliant learning paths: https://brilliant.org/help/features/what-are-learning-paths
- [BR2] ustwo × Brilliant: https://ustwo.com/work/brilliant
- [BR3] *A Brilliant end* (user critique): https://benwheatley.github.io/blog/2024/03/11-12.00.16.html
- [KA1] Khan Academy mastery levels: https://support.khanacademy.org/hc/en-us/articles/115002552631
- [AP1] Apple Developer Pathways: https://developer.apple.com/pathways
- [AR1] Are.na, *Interface*: https://www.are.na/editorial/interface ; Sander web client: https://www.are.na/editorial/introducing-sander-our-new-web-client
- [AR2] Are.na iOS design critique: https://ixd.prattsi.org/2026/02/design-critique-are-na-ios-app-2/
- [MB1] Harry Beck: https://en.wikipedia.org/wiki/Harry_Beck ; London Museum: https://www.londonmuseum.org.uk/collections/london-stories/harry-beck-revolutionised-tube-map/
- [MB2] Nöllenburg & Wolff, metro map MIP: https://i11www.iti.kit.edu/extra/publications/nw-dlhqm-10.pdf
- [RF1] React Flow theming: https://reactflow.dev/learn/customization/theming
- [S1] Shiki bundled themes and licences: https://raw.githubusercontent.com/shikijs/textmate-grammars-themes/main/packages/tm-themes/README.md ; https://shiki.style/themes
- [S2] Shiki dual themes: https://shiki.style/guide/dual-themes
- [S3] Shiki CSS-variables theme: https://shiki.style/guide/theme-colors
- [S4] Shiki transformers: https://shiki.style/packages/transformers
- [S5] Vesper dark theme JSON: https://raw.githubusercontent.com/raunofreiberg/vesper/main/themes/Vesper-dark-color-theme.json
- [S6] Min Light JSON: https://raw.githubusercontent.com/miguelsolorio/min-theme/master/themes/min-light.json
- [E1] Expressive Code: https://expressive-code.com/
- [CH1] Code Hike docs: https://codehike.org/docs
- [SD1] Stripe API docs teardown (third party): https://docsio.co/blog/stripe-api-docs-teardown
- [SD2] Stripe, *Markdoc*: https://stripe.com/blog/markdoc
- [RV1] Rive pricing: https://rive.app/pricing ; Rive's $9 plan post: https://rive.app/blog/rive-s-new-9-mo-plan ; runtimes: https://rive.app/docs/runtimes
- [N1] npm registry (versions and licences): https://registry.npmjs.org/<package>/latest, checked for shiki, @shikijs/transformers, @expressive-code/core, codehike, fumadocs-ui, fumadocs-core, katex, temml, motion, @xyflow/react, d3, scrollama, @rive-app/react-canvas, @lottiefiles/dotlottie-react
- [L1] https://raw.githubusercontent.com/shikijs/shiki/HEAD/LICENSE
- [L2] https://raw.githubusercontent.com/expressive-code/expressive-code/HEAD/LICENSE
- [L3] https://raw.githubusercontent.com/code-hike/codehike/main/license
- [L4] https://raw.githubusercontent.com/fuma-nama/fumadocs/HEAD/LICENSE
- [L5] https://raw.githubusercontent.com/KaTeX/KaTeX/HEAD/LICENSE
- [L6] https://raw.githubusercontent.com/motiondivision/motion/HEAD/LICENSE.md
- [L7] https://raw.githubusercontent.com/xyflow/xyflow/HEAD/LICENSE
- [L8] https://raw.githubusercontent.com/d3/d3/HEAD/LICENSE (ISC)
- [L9] https://raw.githubusercontent.com/russellsamora/scrollama/main/LICENSE
- [L10] https://raw.githubusercontent.com/rive-app/rive-wasm/HEAD/LICENSE
- [L11] https://raw.githubusercontent.com/airbnb/lottie-web/HEAD/LICENSE.md
- [L12] https://raw.githubusercontent.com/3b1b/manim/HEAD/LICENSE.md
- [F1] Geist font licence: https://raw.githubusercontent.com/vercel/geist-font/main/LICENSE.txt
- [F2] JetBrains Mono OFL: https://raw.githubusercontent.com/JetBrains/JetBrainsMono/master/OFL.txt
- [F3] Commit Mono licence: https://raw.githubusercontent.com/eigilnikolajsen/commit-mono/main/LICENSE
- [F4] IBM Plex licence: https://raw.githubusercontent.com/IBM/plex/master/LICENSE.txt
