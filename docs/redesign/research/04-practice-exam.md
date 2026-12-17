# 04 — Practice, Solve, GATE exam, gamification and analytics: research for the final redesign

Scope: Problems list, problem sets, contests, Solve page (statement, editor, run/submit, verdicts, dry run, AI hints), Submissions, GATE (PYQs browser, one-at-a-time practice, CBT mock console, review queue, report, planner, syllabus, notebook, daily, leaderboards), Achievements/levels/XP/streaks, Analytics, Profile.

Date of research: 2026-12-16. Every claim below is tied to a URL in the "Sources" list at the end (numbers in [brackets]).

Already installed in `client/package.json` (so no new dependency is needed for most of this): `monaco-editor` 0.58 + `@monaco-editor/react` 4.7, CodeMirror 6 (`@codemirror/*`), `react-resizable-panels` ^4.24, `@tanstack/react-table` 9.3.1, `@tanstack/react-virtual` 3.14, `recharts` ^3.11, `@number-flow/react` 0.6.2, `motion` 13, `lucide-react`, `@fontsource-variable/geist` and `geist-mono`. The redesign should mostly re-skin and re-structure, not add libraries.

---

## 0. The one-paragraph direction (what "premium, not childish" means here)

The premium tools in this space (Linear, Vercel, GitHub, Zed, Raycast, Bluebook, Lichess) share five habits:
1. **Neutral first, one accent.** Linear rebuilt its theme engine on three variables (base, accent, contrast) in LCH and deliberately *reduced* the blue in chrome so the UI is more neutral [1]. Vercel's Geist gives every hue the same 10-step role ladder (100 bg … 400 border … 900 secondary text, 1000 primary text) and two backgrounds only [2]. Stripe built its scales in a perceptually uniform space so "5 steps apart = text contrast, 4 steps = icon contrast" [3].
2. **Numbers, not mascots.** Progress is shown as a rating, a count, a chart, a calendar — never a flame, gem or cartoon. GitHub *removed* streak counters in 2016 "to focus on the work you're doing rather than the duration of your activity" [4]; a later study found the counters had been pushing developers into weekend and one-commit days [5].
3. **Dense, aligned tables** with numbers right-aligned in tabular figures, neutral labels, one sorted column by default (GitHub Primer DataTable [6]).
4. **Tool chrome recedes.** Exam apps (Bluebook) hide the timer, offer a line reader and an option eliminator [7]; editors highlight less, not more (tonsky: "if everything is highlighted, nothing stands out"; 4 colours max) [8].
5. **Motion explains state change only** (a number rolling with NumberFlow, which respects reduced motion by default [9]).

So, for NexoraGuru: drop the game vocabulary from the *surface*, keep the data underneath. Levels named Bit … ∞ Overflow become a quiet rating/level number with a name shown only on the profile; XP becomes "points" or disappears into the rating; streak flames become a contribution calendar; quests become "This week" goals; achievements become a small, typeset "Milestones" list.

---

## 1. Problems list, problem sets, contests

### What the references do
- **LeetCode's All-New Problem Library (release notes 2026.4)**: rule-based "Smart Lists" — filter by ID range, contest-points range, AC status, topic, difficulty, company, language; lists update themselves from the rules [10]. This is the model for NexoraGuru "problem sets": a set = saved filter + optional manual order.
- **Codeforces**: difficulty is a single integer rating on the same scale as user ratings ("a contestant rated at a problem's rating would solve it about half the time") [11][12]; tags are plain text. Its rank colours (grey → green → cyan → blue → violet → orange → red) [13] are exactly the "colour soup" to avoid in a premium UI; keep the *number* and drop the colour.
- **Linear issue lists**: views (list, board, split, fullscreen) share one header that "holds filters and display options"; navigation density was raised and chrome made more neutral [1].
- **GitHub Primer DataTable**: three densities (condensed / normal / spacious), left-align text, right-align numbers, exactly one column sorted by default, single row action in the last column with a visually hidden header, multiple actions in one overflow menu [6]. Primer Label has a neutral `default` variant first; coloured variants exist but are opt-in [14].

### Recommendation (Problems page)
- **One table, not cards.** TanStack Table v9 (MIT, headless) [15] + TanStack Virtual for 5k+ rows. Columns: status glyph (solved / tried / none, 16 px, neutral) · Title (+ source in muted text: "CF 1915C") · Topic tags (max 2 visible, `+3`) · Difficulty · Solved by (right-aligned, tabular) · Acceptance % (right-aligned). Row height 40 px normal / 32 px condensed toggle in "Display" (Primer densities) [6].
- **Difficulty without colour soup.** Normalise every judge to one numeric scale (Codeforces-style rating, since CF, AtCoder and LeetCode contest points already map to it [10][11]). Show it as **the number in tabular mono plus a 3-tick "difficulty meter"** (three 4 px bars, filled with `--text-primary` at 1/2/3 levels; unfilled bars `--gray-400`). Easy/Medium/Hard words appear only in the tooltip and the filter. No green/yellow/red.
- **Status glyphs**: solved = filled circle-check in text colour; attempted = half-filled circle; untouched = nothing. Accent colour only on the row under keyboard focus/hover selection.
- **Filters as a Linear-style filter bar**: a single "Filter" button opens a ⌘K-like list (Difficulty range slider, Topic, Source judge, Status, Company/Contest); each applied filter becomes a removable token in the header row ("Difficulty 1200–1600 ×"). "Display" button for density/columns. Save as a problem set = LeetCode Smart List [10].
- **Problem sets** page: a list (not tiles) of sets with name, count, your progress as `23 / 80` + a 2 px progress hairline, owner, last updated. Inside a set: the same table, with a manual-order handle column.
- **Contests**: table with Name · Judge · Starts (relative time, absolute on hover) · Length · Registered. Live contest gets the single accent dot. Standings use the same DataTable with right-aligned penalty/score, your row pinned and highlighted with `--gray-200` background, not colour.
- Tags: neutral filled chips (`--gray-100` bg, `--gray-900` text, 12 px, sentence case), per the AGENTS.md "quietly filled" rule. Never one colour per tag.

---

## 2. Solve page (statement, editor, run/submit, verdicts, dry run, AI hints)

### What the references do
- **LeetCode Dynamic Layout (2023)**: re-arrangeable panels (description, editor, testcases, results) as tabs that can be dragged; users praised it, but early versions dropped features such as Format — keep feature parity across layouts [16].
- **react-resizable-panels v4** (MIT [17]): `Group`/`Panel`/`Separator`; `defaultLayout` + `onLayoutChanged` for persistence keyed by panel `id`; `collapsible`, `collapsedSize`, `snapSizes`; sizes in px/rem/%/vh; Separators are `role="separator"` with keyboard resizing; v4 also ships `Workspace` for dockable tab sets [18]. That covers a LeetCode-style dynamic layout without a new library.
- **Exercism test-runner contract**: overall status `pass | fail | error` (error = nothing ran, e.g. compile error); per test `name`, `status`, `message` (why it failed), `output` (what the user printed, capped at 500 chars), `test_code` [19]. This is a clean vocabulary for results.
- **Boot.dev** separates "console output must match" lessons from "unit-test" lessons [20] — the results panel should say which kind of check it ran.
- **Editor theme**: tonsky's rules — highlight only strings, constants, comments and top-level definitions; grey out punctuation; don't colour keywords, calls or variable references; no bold/italic; ≤4 colours; light themes can use background tints [8]. His Alabaster theme is MIT [21] and its light values are `#F7F7F7` bg, `#000` fg, strings `#448C27`, constants `#7A3E9D`, comments `#AA3731`, definitions `#325CC0`, punctuation `#777777` [22]. Vesper (Rauno Freiberg, MIT per index) is the well-known near-monochrome dark theme with one warm accent [23].
- Monaco themes: `monaco.editor.defineTheme(name, { base: 'vs' | 'vs-dark' | 'hc-black', inherit, rules, colors })`; `rules` match token scopes by prefix, `colors` style chrome (cursor, selection) [24]. CodeMirror: `@uiw/codemirror-themes` `createTheme({ theme, settings, styles })` (MIT) [25].

### Recommendation
- **Layout**: three panels — Statement (left), Editor (right top), Console (right bottom, collapsible to a 36 px bar). Persist per user with `onLayoutChanged` → `localStorage` (v4 API [18]). On < 900 px: a segmented control "Problem · Code · Results" instead of panels. Panel headers are 36 px tabs in the interface face, sentence case; separators are 1 px lines that thicken to 3 px accent on hover/drag (a line separates — allowed by the solid-box rule).
- **Editor theme "Nexora Ink"** (write it once as a Monaco theme and mirror it as a CodeMirror theme for read-only snippets):
  - Dark: bg = page surface step (not pure black), fg `--gray-1000`; strings and numbers = one muted warm tone; comments = the *accent at reduced chroma* (bright, readable, per tonsky); definitions = fg + weight via colour only; keywords, calls, variables = fg; punctuation = `--gray-900`.
  - Light: Alabaster's palette adapted to Radix steps (it is MIT [21][22]).
  - Gutter numbers `--gray-800`, current line `--gray-100` fill, selection = accent at 25% alpha. Font: Geist Mono (OFL [26], already installed) 14 px / 1.6.
- **Run / Submit**: two buttons top-right of the editor: "Run" (secondary, `⌘'`) and "Submit" (the one accent primary button on the screen, `⌘↵`). Language picker is a quiet select to the left.
- **Verdict display** (borrow Exercism's shape [19]):
  - A single verdict line at the top of the Console: a 8 px status dot + word ("Accepted", "Wrong answer on test 7", "Time limit exceeded", "Compile error") + runtime / memory in tabular mono, right-aligned. Success uses `state-success`, failure `state-error` — *only the dot and the word*, never a coloured slab.
  - Below: a test list as rows (Test 1 … n) with pass/fail glyph; clicking a failed row opens a three-column diff: Input · Expected · Your output, with the first differing character underlined. "Your printed output" shown separately and capped (Exercism caps at 500 chars [19]).
  - Accepted → NumberFlow counts the runtime percentile in once (respects reduced motion by default [9]); no confetti.
- **Dry run**: lives as a fourth tab in the Console ("Dry run"), full width on demand via the panel `expand()`; transport controls (step back / play / step / speed) in a 36 px bar under the stage, keyboard `←/→/space`. Stage uses the existing Nexora Motion solid look; no colour per variable — the *changed* variable gets the accent outline for one step.
- **AI hints**: a "Hint" ghost button in the Statement header opening a side sheet; hints are numbered ("Hint 1 of 6") with a ladder, each revealed by click, so it reads like a reference margin, not a chatbot. Typing shine border only while the model streams.

---

## 3. Submissions list
- DataTable [6]: When (relative) · Problem · Language · Verdict (dot + word) · Runtime (right, tabular) · Memory (right, tabular). Default sort When desc (Primer requires one default sort [6]). Filters reuse the Problems filter bar. Row click opens a right-side drawer with the code (read-only CodeMirror in Nexora Ink) and a "Compare with previous" toggle (diff).
- No colour bars per verdict; the only colour is the 8 px dot.

---

## 4. GATE exam console and practice

### The real GATE CBT (primary sources)
- Official GATE 2027 brochure (IIT Madras): MCQ, MSQ and NAT; NAT answers "must be keyed in using a virtual keypad" with "the keyboard of the computer … disabled"; the stem says how many decimals; MSQ has no partial marks; negative marking only for MCQ (1/3 and 2/3); a virtual scientific calculator on screen; scribble pads; mock links and the calculator on the official site [27].
- The TCS-iON style CBT manual (same vendor style used by GATE/NTA): countdown timer top-right "will display the time remaining"; exam ends itself at zero; **Question Palette on the right** with five states — Not visited, Not answered, Answered, Marked for review (not answered — *not evaluated*), Answered + marked for review (*evaluated*); the palette can be collapsed to maximise the question; buttons Save & Next, Mark for Review & Next, Clear Response; clicking a palette number does **not** save the current answer [28][29].
- Colour coding commonly used (NTA): white = not visited, red = not answered, green = answered, purple = marked, purple + green tick = answered and marked [30].
- GATE calculator: sin/cos/tan, inverse and hyperbolic as their own keys (no SHIFT), log/ln, x^y, n!, memory MC/MS/MR/M+/M−, brackets; input order is *value then function* (30 then cos) [31].

### Bluebook (College Board) — the premium benchmark for a calm exam
Timer that can be hidden until 5 minutes remain; Mark for Review via a bookmark icon; a Question Menu showing skipped and marked questions; Highlights & Notes; **Option Eliminator** (cross out choices, undo); Desmos calculator draggable anywhere; Reference sheet; Zoom; **Line Reader** [7]. Hide/show timer shortcut is Cmd+Option+T [32].

### UWorld / question banks
Tutor mode (answer + explanation after each question) vs Timed mode (results only at the end); flag, highlight, strike-out, notes, calculator, lab-values side panel [33][34].

### GRE
A Review screen lists every question with its status and lets you jump [35].

### Recommendation — GATE mock console ("Exam mode")
Two goals collide: *fidelity* to the real GATE CBT (muscle memory) and *calm premium* look. Resolve it by keeping the **exact structure and state semantics** of the real CBT, re-drawn in the monochrome system:
- **Frame**: full-screen, no Dock, no top bar. Header 48 px: paper name · section tabs (GA / CS) · candidate name · countdown `02:47:13` in tabular mono, top right as in the real CBT [28]. "Hide timer" toggle (Bluebook [7]); timer turns `state-warning` text at 15 min and `state-error` at 5 min — text colour only.
- **Question area**: max 72 ch reading column, question number + type + marks ("Q 23 · NAT · 2 marks · no negative marking") as a muted line above the stem. Options are full-width solid rows (filled `--gray-100`), selected = accent outline + filled radio; **Option eliminator** = a small strike button at each option's right edge (Bluebook [7]). NAT = an on-screen numeric keypad (digits, `.`, `−`, backspace, clear) mirroring the brochure; keyboard typing still allowed in practice mode but *off* in "Strict GATE mode" [27].
- **Palette** (right, 280 px, collapsible like the real one [28]): 5-column grid of 40 px numbered squares. Encode the five real states by **shape and fill, not hue** so it works in black/white:
  - Not visited: outline only (1 px `--gray-500`), muted number.
  - Not answered (visited): `--gray-200` fill, a 2 px bottom bar in `state-error`.
  - Answered: solid `--gray-1000` fill, inverted number (white on dark ink / black on light).
  - Marked for review: ring (circle) shape, no fill.
  - Answered + marked: ring + solid fill + a small dot top-right.
  A legend with live counts sits under the grid ("Answered 31 · Not answered 4 · Marked 3 · Not visited 27"), exactly like the CBT. In "Classic colours" setting, swap to the NTA colours [30] for students who want 1:1 practice.
- **Action bar** (bottom): left "Mark for review & next", "Clear response"; right "Save & next" (the one accent primary). Keep the real rule that palette jumps don't save [29], but show a one-line toast "Answer not saved" if the student leaves an unsaved selection (a premium improvement that doesn't change semantics).
- **Tools**: Calculator opens as a draggable floating panel (Bluebook-style [7]) that reproduces the GATE key set and value-then-function order [31]; Scribble = a side whiteboard (reuse the Live board). Line reader and zoom from Bluebook [7].
- **Submit**: summary table identical to the CBT summary (per section counts of the five states) then confirm.
- **Result**: score, rank estimate, time per question — see §7.

### Recommendation — Practice (one question at a time)
UWorld Tutor vs Timed split [33]: a mode switch at the top ("Learn" shows solution after each answer, "Test" shows nothing until the end). After answering: verdict line (dot + "Correct, +2" / "Incorrect, −0.67"), then the solution in the reader typography (serif body if the reader uses it), figures with captions, "Related questions" fold. Tools row: Flag, Notes, Highlight, Calculator — all icon buttons in a quiet 32 px toolbar. Question meta (paper, year, subject → topic, marks, type) as a single muted breadcrumb line, not chips.

### Recommendation — PYQs browser
A three-pane "library": left rail = Subject → Topic tree (counts right-aligned, tabular); centre = DataTable of questions (Year · Paper · Q no. · Type · Marks · Your status · Accuracy of all users); right = preview of the selected question (stem only). The four shortcuts (Not tried, Got wrong, Saved, Due) become **saved views** in the left rail's top section (Linear "views" [1]). By paper: a year × set grid as a compact table, each cell "Practise · Mock" links.

---

## 5. Review queue (spaced repetition), daily question, notebook

### References
- **Anki**: question only → Show answer (Space) → Again (1), Hard (2), Good (3/Space/Enter), Easy (4); each button shows the next interval; "Good" should be 80–95% of answers; you may use only Again/Good; deck overview shows New · Learning · To review counts [36]. FSRS docs advise choosing by recall difficulty, not the interval shown [37]; some users hide intervals [37].
- **Mochi**: only two grades, Forgot / Remembered (F / Space); forgotten cards go to a re-review queue first [38]. Reviewers call Mochi's review screen "intuitive, good looking, shortcut-rich. No jank" and Anki's review screen "ugly" [39].

### Recommendation
- Review home: a single line "18 due · 4 learning · 6 new" (tabular numbers) + "Start review" primary button + a 7-day forecast as a tiny monochrome bar row (one bar per day). Nothing else above the fold.
- Review session: full-bleed reading column; the question as in practice; after answer, the grading row = **two big buttons by default (Forgot / Remembered, Mochi [38])** with an "Advanced grading" setting that shows Again/Hard/Good/Easy with intervals under each (Anki [36]). Keys 1–4 / F / Space always work. Progress = "12 of 18" text + 2 px hairline at the top — no timers (anxiety) and no XP pop.
- Daily question: a single card on GATE Home with date, subject, "Answer" button; afterwards shows "62% of students got this right" (a fact, not a reward). History = a 30-day row of small squares (answered right = ink, wrong = outline with error bar, missed = empty).
- Notebook: a two-pane list/detail like Apple Notes — left list of saved questions / highlights / notes with filters (Saved, Wrong, Highlights), right the item.

---

## 6. Gamification: keep the motivation, drop the cartoon

### Evidence
- GitHub removed streak counters (2016): "focuses on the work you're doing rather than the duration of your activity" [4]. A study of the change: long streaks (≥100 days) fell from 4.4% to 2.0%, weekend share fell, single-contribution "streak saver" days fell from ~36% to 32% — i.e. the counter was generating low-value activity [5].
- Mobbin's study of 859 streak designs: streaks measure opening the app, not learning; breaking one can collapse motivation ("what the hell" effect); Lally's UCL habit study found one missed day had almost no effect on habit formation; recommendations: low bar, built-in forgiveness, show gaps as repairable, avoid countdown urgency [40]. Duolingo itself documents using loss aversion [41]; academic work describes "dark nudges" and gamification misuse harming learning in Duolingo [42].
- Brilliant: weekly leagues of 30 learners, XP resets weekly [43]; critics argue "XP-hoarding" undermines thinking [44].
- Lichess (AGPL-3.0 [45]): a rating with a "?" while provisional (rating deviation ≥ 110) [46] — the most adult way to show "level": a number with an uncertainty marker. Codeforces likewise defines problem difficulty on the same scale as user rating [11].
- Monkeytype (GPL-3.0 [47]): results are wpm / acc / raw / consistency with a single line chart over the test, icons with tooltips instead of labels [48] — gamification as pure measurement.
- Strava Fitness & Freshness: one long line chart of fitness/fatigue/form, the 7-day delta beside the number, events marked on the line [49]. Apple Fitness awards are "digital equivalents of enamel pins" with distinctive shapes per category [50] — craft objects, not cartoons.
- Exercism frames learning as a journey, "fun and empowering rather than competitive" [51].

### What to do with each NexoraGuru mechanic
| Current | Keep? | Premium presentation |
|---|---|---|
| XP | Keep internally; hide from chrome | Show only on Profile as "Points" in tabular figures with NumberFlow on change [9]. No "+25 XP" toasts. |
| 11 Rift levels (Bit … ∞ Overflow) | Keep the *ladder*, retire the *badge art* | Present as **Rating** (a number, Lichess/Codeforces style [46][11]) with the level name as small text under it on Profile only ("1684 · Kernel"). Provisional "?" until enough solves [46]. A level-up is a single line in the activity feed. |
| Streak flame | Replace | **Activity calendar** (GitHub-style, single-hue ramp of the accent at 5 steps) + "Active 5 of the last 7 days" (weekly, forgiving [40]). Never show a lost streak as 0 with a red flame; show the calendar gap. Optional "streak" number lives in Settings, off by default (GitHub precedent [4][5]). |
| Quests | Rename/restyle | "This week" — 3 plain goals with checkboxes and `2 / 5` counts. |
| Achievements | Keep, re-craft | "Milestones": a typeset list (name, date earned, one-line description, % of members who have it). Optional small monochrome engraved medallion (SVG, line only, Apple-awards-style distinct *shapes* per category [50]); locked ones hidden behind "Show all". |
| Leaderboards | Keep, calm | DataTable with Rank · Name · Rating · Solved (right-aligned, tabular). Your row pinned. Default scope "Friends" and "Your college" before "Everyone" (social layer [40]). Weekly reset optional, not Brilliant-style leagues by default [43]. |
| Daily question | Keep | See §5. |

Rules: no fire/gem/trophy emoji or glyph colours; celebration = one NumberFlow roll + a sentence ("Accepted. Your rating moved 1662 → 1684."); reduced motion → no roll.

---

## 7. Analytics, GATE report, planner, syllabus, profile

### References
- **Linear Insights**: right side panel, slice (x) + measure (y) + optional segment (the *only* place colour enters), percentile markers 25/50/75/95 on scatterplots, hover syncs with a table under the chart, export CSV [52].
- **Vercel Speed Insights**: one score over time, three bands (poor / needs improvement / good) shown as colour on the *score*, filters by route/country [53] — colour is reserved for state.
- **Stripe**: perceptually uniform colour steps so contrast is predictable [3].
- **Tremor** (Vercel acquired it Jan 2025; everything free/open source, Apache-2.0; copy-paste Tailwind components) [54]; chart colours come from one `chartColors` array, with `showGridLines`, `showLegend`, `valueFormatter`, `type: stacked|percent` [55]. **shadcn Chart** = Recharts + `ChartContainer`/`ChartConfig`, colours as CSS variables `--chart-1…`, `accessibilityLayer` for keyboard and screen readers; in Recharts v3 use `var(--chart-1)` directly [56]. visx (Airbnb, MIT, low-level d3+React) [57]; Observable Plot (ISC, layered grammar of graphics) [58].
- Apple HIG "Charting data" (page title retrieved; contents not readable via fetch) [59] — general guidance: one message per chart, titles that state the takeaway, accessible descriptions.

### Recommendation
- **Chart style**: Recharts via shadcn Chart (already the stack) with a monochrome ramp: `--chart-1` = accent; `--chart-2..5` = gray steps 1000/800/600/400. Gridlines horizontal only, `--gray-200`, 3 ticks max; no legend when one series (label the line end instead); values formatted with `valueFormatter` [55]; `accessibilityLayer` on [56]. Area fills at 8% opacity. Tooltips are solid floating boxes (`--ui-elev-2`).
- **Analytics page** layout (Vercel/Stripe pattern): a row of 4 KPI tiles (Solved, Rating, Accuracy, Active days) — big tabular number, small label, 7-day delta in muted text with ↑/↓ (Strava style [49]); then one large line chart (rating over time with contest markers); then two tables: "By topic" (topic · solved · accuracy bar · median time) and "By difficulty band". Accuracy bars are 4 px ink bars in a cell, not coloured pills.
- **GATE report** ("what is strong, what needs work, where the next marks are"): a sentence-first page — three headed sections each with a short list:
  - *Strong*: subjects with ≥5 answers and high `rightShare`.
  - *Needs work*: lowest `rightShare` topics (≥3 answers).
  - *Next marks*: topics weighted by GATE marks × (1 − rightShare).
  Each row: name · answers · accuracy (tabular %) · a dot-plot strip (your accuracy dot vs. all-members median tick) — Linear-style percentile markers [52]. Colour only for the "needs work" dot (`state-warning`).
- **Mock result**: score, marks by section, a question-by-question strip (65 cells in the palette's shape language), time-per-question scatter with 50/75/95 percentile markers (Linear [52]), then "Review answers".
- **Planner**: a week view (7 columns) with plain text blocks; today highlighted with `--gray-100`. **Syllabus tracker**: an outline (subject → section → item) with a 3-state checkbox (not started / in progress / done) and right-aligned `12 / 40`; no rings.
- **Profile**: header = avatar, name, college, rating (big, tabular) + level name small; activity calendar; Milestones list; recent submissions table. No banner art.

---

## 8. Type, colour and component tokens for these surfaces (consistent with the site's Radix tokens)
- Faces: Geist Sans for interface, Geist Mono for code, numbers in tables and timers (OFL [26]); headings may use a display cut (Linear uses Inter Display for headings and Inter for text [1]).
- Numbers: `font-variant-numeric: tabular-nums` everywhere numbers align (NumberFlow docs recommend it [9]).
- Colour roles per Geist ladder [2]: 100 bg, 200 hover, 300 active, 400 border/separator, 900 secondary text, 1000 primary text. One accent for: primary button, current item, focused row, the "changed" thing in animations, chart series 1.
- State colours only on dots, words and thin bars (verdicts, palette "not answered" bar, timer text).

---

## 9. Library list (licences, pinned versions already in the repo)
| Need | Library | Licence | URL |
|---|---|---|---|
| Split panes / dynamic layout | react-resizable-panels ^4.24 (`Group`, `Panel`, `Separator`, `Workspace`) | MIT | https://github.com/bvaughn/react-resizable-panels [17][18] |
| Tables (problems, submissions, leaderboards, PYQs) | @tanstack/react-table 9.3.1 + @tanstack/react-virtual 3.14 | MIT | https://github.com/TanStack/table [15] |
| Code editor | monaco-editor 0.58 / @monaco-editor/react 4.7 (`defineTheme`) | MIT | https://github.com/microsoft/monaco-editor [24] |
| Read-only code, snippets | CodeMirror 6 + @uiw/codemirror-themes `createTheme` | MIT | https://www.npmjs.com/package/@uiw/codemirror-themes [25] |
| Editor theme basis | Alabaster (tonsky) | MIT | https://github.com/tonsky/vscode-theme-alabaster [21] |
| Dark editor reference | Vesper (Rauno Freiberg) | MIT (per index; check LICENSE) | https://github.com/raunofreiberg/vesper [23] |
| Animated numbers | @number-flow/react 0.6.2 | MIT | https://github.com/barvian/number-flow [9][60] |
| Charts | Recharts 3 via shadcn Chart | MIT | https://ui.shadcn.com/docs/components/chart [56] |
| Chart blocks (copy-paste) | Tremor (Raw) | Apache-2.0 | https://tremor.so [54][55] |
| Custom viz (dot plots, calendars) | visx | MIT | https://github.com/airbnb/visx [57] |
| Exploratory/static viz | Observable Plot | ISC | https://github.com/observablehq/plot [58] |
| Fonts | Geist Sans / Mono | SIL OFL 1.1 | https://github.com/vercel/geist-font [26] |
| Design reference only (copyleft — do NOT copy code) | Lichess lila | AGPL-3.0 | https://github.com/lichess-org/lila [45] |
| Design reference only (copyleft — do NOT copy code) | Monkeytype | GPL-3.0 | https://github.com/monkeytypegame/monkeytype [47] |

---

## 10. Checklist for the implementing agent (per surface)
1. Problems: TanStack table, numeric difficulty + 3-tick meter, filter tokens, saved views = problem sets. No difficulty colours.
2. Solve: resizable 3-panel layout persisted; Nexora Ink Monaco theme (≤4 token colours); verdict line + test rows + diff; dry run tab; hint ladder sheet.
3. Submissions: DataTable + code drawer + diff.
4. GATE CBT: real structure (timer top-right, palette right, five states, Save & Next / Mark for Review & Next / Clear Response, NAT keypad, value-then-function calculator), drawn with shape-coded monochrome palette; Bluebook extras (hide timer, eliminator, line reader).
5. Practice: Learn vs Test mode, one quiet tool row, solution in reader type.
6. Review: two-button default, four-button advanced with intervals, count + hairline progress, no timer.
7. Gamification: rating with "?" provisional, level name small; activity calendar replaces flames; "This week" replaces quests; Milestones list replaces badge wall; no XP toasts.
8. Analytics/report: monochrome ramp + one accent, KPI tiles with deltas, dot-plot strips vs median, sentence-first report.
9. Everything: tabular numerals, Geist faces, sentence case, solid filled boxes per AGENTS.md, reduced motion respected (NumberFlow default).

---

## Sources
1. Linear — How we redesigned the Linear UI: https://linear.app/now/how-we-redesigned-the-linear-ui
2. Vercel Geist colours: https://vercel.com/geist/colors (and https://vercel.com/geist/introduction)
3. Stripe — Designing accessible color systems: https://stripe.com/blog/accessible-color-systems
4. GitHub blog, 2016-05-19, More contributions on your profile: https://blog.github.com/2016-05-19-more-contributions-on-your-profile/
5. Moldon et al., How Gamification Affects Software Developers (arXiv 2006.02371): https://arxiv.org/abs/2006.02371
6. GitHub Primer DataTable: https://primer.style/product/components/data-table/
7. College Board Bluebook testing tools: https://bluebook.collegeboard.org/students/tools
8. Nikita Prokopov (tonsky), I am sorry, but everyone is getting syntax highlighting wrong: https://tonsky.me/blog/syntax-highlighting/
9. NumberFlow docs: https://number-flow.barvian.me/
10. LeetCode Feature Release Notes (problem library, Smart List): https://leetcode.com/discuss/post/5736503/feature-release-notes-by-leetcode-9awg/
11. Codeforces — Rating the difficulty of problems: https://codeforces.com/topic/46525/en3
12. Codeforces blog on problem ratings: https://codeforces.com/blog/chenmark?locale=en
13. Codeforces — Wikipedia (rank bands): https://en.wikipedia.org/wiki/Codeforces ; colours blog: https://mirror.codeforces.com/blog/entry/68288?locale=en
14. GitHub Primer Label: https://primer.style/product/components/label/
15. TanStack Table: https://github.com/TanStack/table
16. LeetCode Dynamic Layout user reports: https://chromewebstore.google.com/detail/imogghebhifnnlgogigikjecilkicfpp/reviews?hl=en ; https://leetcode.com/discuss/feedback/4303480/The-New-Leetcode-UIUX-Update-is-NOT-Good-oror-Full-Explanation-and-Breakdown/
17. react-resizable-panels npm (MIT): https://npmjs.com/package/react-resizable-panels
18. react-resizable-panels README (v4 API): https://github.com/bvaughn/react-resizable-panels/blob/main/README.md
19. Exercism test-runner interface: https://exercism.org/docs/building/tooling/test-runners/interface
20. Boot.dev lesson types: https://www.boot.dev/lessons/3968faa9-bd13-453e-a13e-a135c57e730f
21. Alabaster for VS Code (MIT): https://github.com/tonsky/vscode-theme-alabaster
22. Alabaster theme JSON: https://raw.githubusercontent.com/tonsky/vscode-theme-alabaster/master/theme/alabaster-color-theme.json
23. Vesper theme: https://github.com/raunofreiberg/vesper ; licence index: https://awesome.ecosyste.ms/projects/github.com%2Fraunofreiberg%2Fvesper
24. Monaco themes (defineTheme usage): https://github.com/brijeshb42/monaco-themes ; Monaco repo: https://github.com/microsoft/monaco-editor
25. @uiw/codemirror-themes: https://npmjs.com/package/@uiw/codemirror-themes
26. Geist font (OFL 1.1): https://github.com/vercel/geist-font
27. GATE 2027 Information Brochure (IIT Madras): https://gate2027.iitm.ac.in/static/doc/IB/GATE2027-IB.pdf
28. TCS-iON-style CBT candidate manual (BHU): https://bhuonline.in/pdfs20/CBTManualEnglish.pdf
29. NTA bulletin (palette semantics, marked for review evaluation): https://cdnbbsr.s3waas.gov.in/s3d1a21da7bca4abff8b0b61b87597de73/uploads/2026/01/202601031633478370.pdf
30. JEE Main CBT palette colours: https://www.pw.live/iit-jee/exams/jee-main-2026-online-exam-tips
31. GATE virtual calculator guide (MADE EASY): https://www.madeeasy.in/blog/gate-virtual-calculator
32. Bluebook accessing features (shortcuts): https://bluebook.collegeboard.org/students/accommodations-assistive-technology/accessing-bluebook-features-content
33. UWorld QBank student guide (WSU): https://tech.medicine.wsu.edu/technology/medical-education/uworld/question-bank-students/
34. UWorld accessibility review (UW–Madison): https://kb.wisc.edu/accessibility/164649
35. ETS GRE strategies (review screen): https://www.ets.org/content/ets-org/ca/en/gre/test-takers/general-test/prepare/strategies-tips.html
36. Anki manual — Studying: https://docs.ankiweb.net/studying.html
37. Anki deck options / FSRS: https://docs.ankiweb.net/deck-options.html
38. Mochi — Reviewing cards: https://mochi.cards/docs/getting-started/reviewing-cards/
39. Fernando Borretti — Hashcards (on Anki vs Mochi UI): https://borretti.me/article/hashcards-plain-text-spaced-repetition
40. Mobbin — Streaks are about losing (859 streak designs): https://mobbin.com/blog/streaks-are-about-losing-a-study-of-859-streak-designs
41. Duolingo — How the streak builds habit: https://blog.duolingo.com/how-duolingo-streak-builds-habit
42. When Gamification Spoils Your Learning (arXiv 2203.16175): https://ar5iv.labs.arxiv.org/html/2203.16175
43. Brilliant Leagues FAQ: https://help.brilliant.org/en/articles/6399120-leagues-faq
44. Thinkable Letters — If Brilliant copies Duolingo: https://thinkableletters.substack.com/p/brilliant-is-brilliant-but-should
45. Lichess lila (AGPL-3.0): https://github.com/lichess-org/lila
46. Lichess forum — provisional rating "?": https://lichess.org/forum/general-chess-discussion/what-does-a-question-mark-after-a-rating-mean ; FAQ: https://lichess.org/faq
47. Monkeytype (GPL-3.0): https://sourceforge.net/projects/monkeytype.mirror/ ; https://github.com/monkeytypegame/monkeytype
48. Monkeytype About (metrics, result graph): https://monkeytype.com/about
49. Strava Fitness & Freshness: https://support.strava.com/hc/en-us/articles/216918477-Fitness-Freshness
50. MacRumors — Apple Fitness+ awards in iOS 16: https://www.macrumors.com/2022/07/07/apple-fitness-gains-dedicated-awards-in-ios-16/ ; https://www.macrumors.com/review/activity-awards-magnets
51. Exercism About: https://exercism.org/about
52. Linear Insights docs: https://linear.app/docs/insights
53. Vercel Speed Insights metrics: https://vercel.com/docs/speed-insights/metrics
54. Vercel acquires Tremor: https://vercel.com/blog/vercel-acquires-tremor
55. Tremor Area chart: https://tremor.so/docs/visualizations/area-chart
56. shadcn/ui Chart: https://ui.shadcn.com/docs/components/chart
57. visx: https://github.com/airbnb/visx
58. Observable Plot: https://github.com/observablehq/plot
59. Apple HIG — Charting data: https://developer.apple.com/design/human-interface-guidelines/charting-data
60. @number-flow/react on npm: https://npmjs.com/package/@number-flow/react
61. Raycast — A fresh look and feel: https://raycast.com/blog/a-fresh-look-and-feel

Notes on source quality: Codeforces problemset, LeetCode release notes and Lichess FAQ returned 403 to the fetcher, so their details come from search snippets of those pages. The GATE palette's five states and buttons are from the TCS-iON CBT manual text (extracted locally) and the NTA bulletin; GATE's own brochure confirms question types, NAT keypad, calculator and scribble pads but does not print the palette legend — the implementing agent should open the official GATE mock (link on the GATE site) and match it before shipping "Classic" mode.
