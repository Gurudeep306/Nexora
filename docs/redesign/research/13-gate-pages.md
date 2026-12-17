# 13 — GATE pages, page by page (round 3 deep dive)

Scope: every page under `/gate` ("The Exam Hall"): Home, Past questions, Practice (question, options, numeric answer, solution with figures and KaTeX, related questions, handwritten solutions, video explanations), Tests, the CBT list and console `/gate/cbt/:paper`, Review, Report, Analytics, Syllabus, Planner, Notebook, Lessons (+ Map), Leaderboard, Daily, the CSE/DA switch and the exam countdown.

Date: 2026-12-16. This file builds on `04-practice-exam.md` and does not repeat it. Where 04 already decided something (the shape-coded palette, the Bluebook tools, the Anki/Mochi grading, the monochrome chart ramp, the "Rating not XP" rule), this file points to "04 §n" and goes one level deeper: exact layouts, every state, phone, copy and the facts that must stay true. Sources are numbered [n] and listed at the end with URLs.

How the research was done: three passes (broad; the eight best references read on their own sites, manuals and docs: the GATE 2027 brochure and site, the TCS-iON CBT instructions, College Board Bluebook, ETS GRE, Anki, Lichess, Strava, Sunsama/Linear/Things; then gaps). 31 web searches and 33 page/PDF reads. The shared web-search budget ran out near the end, so two last questions (research on visible timers and anxiety; the GATE normalisation worked example) were answered only from the GATE 2027 brochure text itself, not from further searches. Say so if anyone needs more.

---

## 0. What the screenshots show across all GATE pages

Screenshots read: `d_gate*.png`, `l_gate*.png`, `p_gate*.png` in `<captures>/`.

**Capture problems first (fix before the redesign is judged):**
- **Every `l_` (light) GATE screenshot is identical to its `d_` (dark) one.** Mean luminance matches to one decimal on all 16 pairs. The light captures never switched theme, so light mode on GATE has never been reviewed. Re-capture after setting the theme the way the app stores it (server-side look, not only `prefers-color-scheme`).
- **The exam console was never captured.** `/gate/cbt/cse-2024` is not a real paper id (the ids are `cse-2024-1`, `cse-2024-2`, …; see `src/routes/gate.js` `/api/gate/paper/:paperId` and the question files). The screenshot shows the "Couldn't start the mock · Paper not found" error inside the normal app frame. Capture `/gate/cbt/cse-2024-1` (instructions screen, then the exam screen, palette open and closed, calculator open, submit summary, result).
- **Numbers disagree between pages.** Past questions says "3,792 questions from 51 GATE CSE and IT papers"; Practice says "3,987 past-year questions from 54 papers"; Syllabus says "3,792 PYQs in bank". AGENTS.md says 3,987 from 54 papers (CSE + IT + DA). Both can be true, but only if the scope is named every time ("3,792 in GATE CSE · 3,987 across CSE, IT and DA"). Every count must come from one API field and carry its scope.

**Problems on every page (the shared frame):**
1. **The whole page lives in one grey-blue frosted slab with drifting specks,** and inside it sits a second box (Home, Review, Report, Notebook, Leaderboard, Analytics). Box in a box in a box. AGENTS.md already forbids boxes inside boxes in spirit; the redesign removes the slab entirely.
2. **Header stack is four layers deep** before any content: app top bar (8 icons, a search box labelled "Search problems…" even on GATE) → "The Exam Hall" + CSE/DA mono toggle + "Set exam date" + lavender "Start practising" → a 10-tab pill bar → a tracked-capitals mono eyebrow "The Exam Hall · GATE CSE" → a 40 px light title → a subtitle → a lone outlined button floated far right, bottom-aligned to the subtitle. That is ~280 px of chrome on a 900 px screen.
3. **Two primary buttons on most pages** (header "Start practising" lavender + an in-page lavender action: Planner "Save plan", Lessons "Start here", Review "Practise new questions"). The rule is one.
4. **Tabs overflow on phone** ("Rep…" is cut off at 390 px) with no sign that more exists.
5. **The floating Dock and AI button cover content** (Home's action row, PYQs rows, Practice's "Handwritten working", Lessons' cards).
6. **Breadcrumb "Grow > GATE"** in the top bar means nothing to a student.
7. **Mono everywhere it should not be** (eyebrow, CSE/DA toggle, question meta line, year headings), against the "no mono except code and numbers" rule.
8. **Game words remain**: "Daily challenge", "Streak 0 days · best 0", amber flame tile, trophy icons, "Novice · Kernel Whisperer" on subject pages linked from GATE.

---

## 1. The uniform GATE page template ("Exam Hall frame")

One frame, five body types. Every GATE page uses exactly one of them.

### 1.1 The frame (all pages except the console)

Anatomy follows GitHub Primer's PageHeader, which is the most complete published spec for this job: ContextArea (parent link, shown on narrow screens only), TitleArea (title + leading/trailing visual), Actions (right), Description, Navigation slot (an underline nav; when it is present the header draws no bottom border of its own) [33].

```
Desktop ≥ 1024 px (sidebar from 02 on the left)
┌───────────────────────────────────────────────────────────────────────┐
│ GATE  CSE ▾                          6 Feb 2027 · 52 days   [primary] │  48 px row: section name, paper switch, countdown, ONE primary
│ Home  Past questions  Tests  Review  Report  Syllabus  Planner  …     │  40 px underline nav (text only, 2 px ink underline on current)
├───────────────────────────────────────────────────────────────────────┤
│ Past questions                                         [secondary]    │  page title 28/34 serif display, actions right
│ 3,792 in GATE CSE from 51 papers, 1991–2026.                          │  one description line, muted
│                                                                       │
│ … body type A–E …                                                     │
└───────────────────────────────────────────────────────────────────────┘
```

Rules:
- **No eyebrow.** The section row already says "GATE · CSE"; the tracked mono "The Exam Hall · GATE CSE" goes.
- **One primary action per page, in the header row.** It changes per page: Home "Continue" (resumes the next planned item), Past questions "Practise", Tests "Start a test", Review "Start review (18)", Planner "Save" only while there are unsaved changes, otherwise none. Everything else is secondary or a text link.
- **Title size 28 px** (not 40 px) on GATE inner pages; the 40 px light title is reserved for landing-type pages. Description one line, ≤ 90 characters, true numbers with scope.
- **Tabs**: Primer's underline nav pattern [33]: text only, no pill fill, current = ink text + 2 px ink underline (accent is not used for nav; it is for the primary action and current *item*). Keep all ten tabs in one row as AGENTS.md requires; at < 1100 px the row scrolls horizontally with a 24 px fade mask on the right edge and the current tab scrolled into view; never a "More" menu.
- **Phone (< 640 px)**: the section row collapses to `GATE CSE ▾` + countdown chip; the tab row becomes a horizontally scrolling underline nav (fade mask) directly under it; the primary action moves to a sticky bottom bar *above* the phone tab bar (48 px, full width), so it is never hidden by the Dock.
- **No Dock/AI overlap**: GATE pages reserve the Dock height as bottom padding (`padding-bottom: calc(dock + 24px)`); the AI launcher lives in the top bar (02), not floating.

### 1.2 Body types

| Type | Used by | Shape |
|---|---|---|
| **A · Desk** | Home | One reading column (max 720 px) + a 320 px right rail on ≥ 1280 px. Lists, not cards. |
| **B · Library** | Past questions, Notebook, Tests list, CBT papers | Left filter/collection rail (240 px) + a list/table; optional right preview (Past questions). |
| **C · Workbench** | Practice, Daily, Review session | Question column (max 760 px) + slim right rail (palette/info), tools in one 36 px toolbar. |
| **D · Console** | CBT exam, custom test run | Full screen, no app chrome; mirrors TCS iON (§6). |
| **E · Ledger** | Report, Analytics, Syllabus, Leaderboard, Lessons | Sentence-first summary line, then tables and small charts. KPI tiles only where a number is the answer. |
| **F · Planner** | Planner | Settings rail left + week grid right. |

### 1.3 States (the same kit on every page)

- **Empty**: Primer Blankslate anatomy (optional visual, heading, description, one primary action, optional secondary link) [34]. Drawn **flat on the page, never in a box**, max width 480 px, left-aligned inside the content column (not centred in a slab). Visual = one of the custom one-line icons from 06 at 24 px in `text-muted`, never the logo mark (Review uses the NG mark as an illustration today). Copy is one fact + one next step: "Nothing is due. Questions you get wrong come back tomorrow." · [Practise new questions].
- **Loading**: skeletons that match the final layout row-for-row (table rows 40 px, list rows 56 px); no spinners except the console's "Preparing your report". Skeleton fill = `--gray-3`, no shimmer under reduced motion.
- **Error**: inline, where the content would have been: a one-line state sentence (`state-error` dot + text), what happened in plain words, [Try again] + a link to the nearest working page. Never a red warning triangle centred on an empty page.
- **Partial data** (an important GATE case: "too early to tell"): show the row with the value replaced by a muted "needs 2 more answers" instead of "—". Never show "—" with no reason.
- **Long content**: tables virtualise after 200 rows (TanStack Virtual, already installed, 04 §9); long topic names truncate with a tooltip; question stems never truncate in the Workbench.

---

## 2. GATE Home (`/gate`) — body type A · Desk

### What is wrong now (d_gate, p_gate)
- Greeting + "Your exam desk" + "Set your exam date for a countdown…" + "Today 0 of 12 questions" + "Streak 0 days · best 0" before any content.
- One giant frosted slab holding: "Today's plan", "Picks for now", an explanation paragraph, "Try today" + "Shuffle", a decorative sentence "Off the beaten path: three corners of the syllabus. New picks every 4 hours.", three link rows, and an action row (Start practising · Daily challenge · 10-question sprint) that is cut off by the Dock.
- "Set exam date" appears twice (header and body).
- The daily question is not on Home even though Home owns it.

### Premium target
Things 3's "Today" is the model for a calm daily list: one list per day, with a quieter "This Evening" part, and a countdown badge on items with a deadline [26]. Sunsama's weekly ritual sets 3–5 objectives and deliberately does *not* fill every day ahead, because falling behind early makes people feel crushed [24]. Wordle's stat line shows the facts (played, win %, current and max streak) under the puzzle, not as a mascot [32].

```
Desktop
┌ header: GATE CSE ▾   6 Feb 2027 · 52 days                       [Continue] ┐
│                                                                            │
│ Today                                       │ Right rail (≥1280)           │
│ 3 of 12 questions · 1 review due            │ Exam                         │
│ ───────────────────────────────── (2px)     │ CS1 · Sat 6 Feb 2027, 9:30   │
│ ○ Matrices, determinants, rank — 6 PYQs     │ 52 days · 7 weeks of plan    │
│ ○ Deadlock — lesson 2 of 3                  │ [Change]                     │
│ ● Review: 4 questions                       │                              │
│                                             │ This week                    │
│ Question of the day · Digital Logic · 1 mark│ Active 4 of 7 days           │
│ The 2's complement of −15 is …   [Answer]   │ ■■□■■□□  (7 squares)         │
│ 62% got it right yesterday                  │ 41 answered · 68% right      │
│                                             │                              │
│ Continue where you left off                 │ Next test                    │
│ GATE CSE 2025 Set 1 mock · 41 of 65 · 1h12m │ Sectional: OS · Sat          │
└────────────────────────────────────────────────────────────────────────────┘
```

- **Today list**: max 5 rows, each a plain row (circle check, title, one muted fact), from the planner; with no plan, the rows come from the "picks" logic and the list title says "Suggested for today" with a text link "Build a plan". No slab, no "Shuffle" link unless the list is suggested.
- **Question of the day** lives here as one row-card (the only filled surface in the column), opening `/gate/daily` in place (expand) or on its page. After answering: the verdict word + "62% of members got this right" (04 §5).
- **Continue** row resumes the last unfinished mock/test/practice session (the console already saves attempts in `localStorage`, `cbtCore.ts` `loadSaved`).
- **Right rail**: exam card, "This week" (forgiving weekly activity, 04 §6), next test. On phone the rail drops below the column in that order.
- **Exam countdown**: see §17.

### States
- First visit (no answers, no date): the Today list shows three suggested starts (one per weak-by-default high-weight subject), the exam card shows "Your exam: CS1 is on Sat 6 Feb 2027 (forenoon) per the GATE 2027 schedule. [Use this date]" — prefilled from the official schedule [5], one tap to confirm.
- Exam passed: rail card switches to "Results on 19 March 2027" [3] and then "How did it go?" (optional score entry for the member's own record).
- Loading: three 56 px skeleton rows + one card skeleton. Error: inline line under "Today".

---

## 3. Past questions (`/gate/pyqs`) — body type B · Library

### What is wrong now (d_gate_pyqs, p_gate_pyqs)
- Four equal shortcut cards (Not tried yet / Got wrong / Saved / Due for review) with icons and a "0" badge each; on phone they fill the whole first screen. Showing four zero-count doors is noise.
- Subject list = 14 tall slabs, each with an empty progress bar, a "Not started" chip *and* "Not tried yet" text (same fact twice), plus a "Practise" button and a "Test" link — repeated 14 times.
- "By subject / By paper / By kind" is a small segmented control after the cards; "All questions, newest first →" is a stray link.

### Premium target
04 §4 already sets the three-pane library (rail · table · preview). Deeper decisions:

- **Left rail = saved views + facets.** Top group "Views": All · Not tried · Got wrong · Saved · Due — each a row with a right-aligned count, rows with 0 are shown muted and are still clickable (UWorld lets you build a test straight from these pools; it also lets you start a test from the Reports section, i.e. from a weak area [17]). Under it, the facet tree switches with a three-way segmented control: Subject → topic · Paper (year → set) · Kind (MCQ/MSQ/NAT, 1/2 marks).
- **Centre = question table** (TanStack, 40 px rows): Q (paper · number, e.g. "2024 S1 · Q23") · first line of stem (plain text, KaTeX stripped via `texPlain.ts`) · Type · Marks · Your status (glyph: solved ✓ ink, wrong ✕ with state-error dot, seen ○) · "Right" % of all members (right-aligned, tabular). Default sort: paper newest first (Primer: exactly one default sort [04 §1]).
- **Right preview** (≥ 1280): the stem rendered with KaTeX and figures, the options, and two buttons: [Practise from here] (primary of the pane) and "Add to test". Phone: no preview; a row tap opens Practice.
- **Subject view as a table, not slabs**: Subject · Questions · Tried · Right % · last 5 years' marks per paper (the Syllabus weightage number, so students see where marks are) · actions in a row-end overflow (Practise, Test, Open lessons). One row = 48 px. Fourteen subjects fit on one screen.
- **Search** stays the ledger line (`SearchInput`), placed at the top of the centre pane; it filters the table live; `q=` ids work.
- **Phone**: Views become a horizontally scrolling chip row (only non-zero counts, plus "All"); facet switch becomes a select; table becomes a list (stem first line, meta line below, status glyph right).

### States
- Empty view ("Got wrong" with 0): Blankslate "No wrong answers yet. Questions you get wrong collect here." [Practise].
- Long: 3,792 rows virtualised; the count line above the table always reads "312 of 3,792 · filtered by Operating systems ×".
- Loading: 12 skeleton rows; rail counts show as `··`.

---

## 4. Practice (`/gate/practice`) — body type C · Workbench

### What is wrong now (d_gate_practice, p_gate_practice)
- Three navigation systems at once: the left "This page 1–25" list, Previous/Next with "1 of 3,987" and a progress line, and on phone a row of numbered pagination chips 1…10. "1 of 3,987" is printed three times.
- The meta line is mono, underlined, and prints the whole syllabus topic name ("Verbal ability (grammar, vocabulary, reading comprehension, analogies)"); on phone it wraps to six lines above the question.
- The action row mixes a outlined "Check" button, underlined text links (Skip, Show solution, Source ↗) and icon-text items (Write by hand, Solve together); "Next" is the lavender primary, so the eye goes to skipping, not answering.
- Options: letters in outlined squares, each option a tall frosted slab.
- Filters / Focus / Tests are three outlined buttons with icons; on phone two of them are icon-only with no labels.

### Premium target

**Layout (desktop ≥ 1280):**
```
┌ header (frame) ─────────────────────────────────────────────────────────────┐
│ ◂ Operating systems · Not tried        Q 14 of 312     [Learn | Test]  ⚙    │  36 px session bar
├──────────────────────────────────────────────┬──────────────────────────────┤
│ 2024 · Set 1 · Q37 · MSQ · 2 marks           │ Session                      │
│ Operating systems › Deadlock                 │ 14 / 312   ━━━━──────────    │
│                                              │ 9 right · 3 wrong · 2 skipped│
│ Stem (reader type, 17/28, max 68ch)          │                              │
│ [figure, captioned, click to zoom]           │ Questions (this filter)      │
│                                              │ 12 ✓  13 ✕  14 ●  15 ○ …     │  (compact list, jump)
│ A ┃ option row                           ⊘   │                              │
│ B ┃ option row                           ⊘   │                              │
│ C ┃ …                                        │                              │
│ D ┃ …                                        │                              │
│                                              │                              │
│ [Check]   Skip · ⌘→            0:47  ☆  ✎  ⋯ │                              │
├──────────────────────────────────────────────┴──────────────────────────────┤
│ after Check: verdict line → Solution → Related questions → Handwritten → Videos │
└─────────────────────────────────────────────────────────────────────────────┘
```

- **One navigation system**: the session bar ("Q 14 of 312" + prev/next arrows + keyboard ←/→) and the right-rail list. Drop the numbered chips and the second counter.
- **Meta line**: interface face, muted, *not* mono, *not* underlined: `2024 · Set 1 · Q37 · MSQ · 2 marks` then the topic as a short name ("Deadlock") linking to the topic; the long syllabus name moves to the link's tooltip. Negative marking said in words when it applies: "−0.67 if wrong" (MCQ 2-mark), "no negative marks" (MSQ/NAT) — these are the official GATE rules [2] (04 §4).
- **Check is the one primary** (accent) until answered; after Check it becomes "Next" (accent) and Check disappears. Skip is a text button. Show solution is in the ⋯ menu before answering (UWorld's Tutor mode shows the explanation after each answer; Timed mode only at the end [04 §4]). Source, Solve together, Write by hand, Add a note go into a 36 px tool row of icon buttons with labels in tooltips *and* visible labels ≥ 1280 px.
- **Option rows**: Bluebook-style rows (04 §4): full-width filled `--gray-2` rows 48 px min, letter as plain text in a 28 px quiet circle, the option eliminator ⊘ at the row end (Bluebook's Option Eliminator, undoable [12]; its keyboard map is Ctrl+Alt+1–5 to eliminate and Ctrl+Shift+1–5 to select [13] — use 1–4 / Shift+1–4 here since there is no browser chrome to avoid). MSQ shows square checkboxes and the line "Select all that apply · no partial marks" [2].
- **NAT answer**: a single numeric field with the brochure's virtual keypad below it (digits, `.`, `−`, backspace, clear, ← →) [2][1]. In Practice the physical keyboard also works; in Test mode with "Strict GATE" on, only the keypad works, as in the real exam where the keyboard is disabled [1].
- **Verdict line** after Check (04 §2 shape): dot + "Correct · +2" / "Incorrect · −0.67" / "Partly right — MSQ gives no partial marks" + "61% of members got this right · median 2:10". UWorld's Performance view compares your percentile and time per question with other users [16]; one line of that is enough here.
- **Solution** (reader typography from 03): KaTeX with `output: 'htmlAndMathml'` (the default; it pairs visual HTML with MathML for screen readers) and `throwOnError: false` so a bad formula shows its source, never breaks the page [35] — the site's `audit-render` script already guards this. Figures: captioned, full column width up to `--nr-wide`, click/tap to zoom in a native `<dialog>` with accessible "Expand image"/"Minimize image" names — `react-medium-image-zoom` does exactly this (BSD-3-Clause, check before adding) [36]. Scenes from Nexora Motion stay as they are (`gate/solution/`).
- **Related questions**: a fold under the solution with up to 5 rows (paper · Q · first line · your status), "Practise these 5" link — data already exists (`RelatedQuestions.tsx`).
- **Handwritten solutions**: a section header "Handwritten" with count; tiles 3-up of page thumbnails (filled surface, no border), author + "helpful 12"; your own are first and marked "Private" until shared. The three ways to add (tablet QR, phone camera, upload) are one split button "Add handwritten ▾". Hidden until the member has answered (already the rule).
- **Video explanations**: list rows (thumbnail 96×54, title, author, length, chapters count, helpful). The player: Vidstack (MIT) has a `TimeSlider.Chapters` component that segments the slider from a WebVTT `chapters` track [37] — a good match for the existing trim/chapters numbers if the current player is ever replaced; otherwise keep the player and only restyle.
- **Phone**: session bar sticky at top (back arrow, "14 / 312", ⋯). Question full width. A sticky 56 px bottom bar holds [Check] full width and a ⋯ for tools. The question list opens as a bottom sheet.

### States
- Loading: stem skeleton (3 lines) + 4 option skeleton rows; never shift layout when the figure arrives (reserve aspect ratio from the figure metadata).
- Error loading a question: inline line "Couldn't load Q37. [Try again] · Skip to Q38".
- Filter returns 0: Blankslate with the filter tokens shown and "Clear filters".
- Very long stems (GA reading comprehension): the stem scrolls with the page; the bottom action bar stays sticky; a "Back to question" pill appears when the student scrolls into the solution.

---

## 5. Tests (`/gate/tests`) and the papers list (`/gate/cbt`) — body type B

### What is wrong now (d_gate_tests, d_gate_cbt)
- Five equal tiles (Full mock, Sectional, 30-minute quick, Mistakes, Weak topics) with outlined icon squares and chevrons.
- "Build your own" is a huge slab with a chip cloud of 14 subjects, years chips, a paper select, question types, difficulty segmented (Easy/Medium/Hard — difficulty words again), a focus segmented, two sliders and a negative-marking checkbox. It also repeats the CSE/DA switch already in the header.
- `/gate/cbt` ("Official mock papers") is under the Tests tab but is a separate page: 3-column grid of cards each with a play icon; mono year headings; an All/CSE/IT/DA filter that again duplicates the global switch; the title says "Official mock papers" although these are past papers, not the official GATE mocks (the official mocks are on the GATE site [4]).

### Premium target
Merge both into one Tests page with three parts, top to bottom:

1. **Start a test** — a 3-row list (not tiles): "Full paper · 65 questions · 3 hours · GATE pattern" [Start], "Sectional · 20 questions · 45 min" (subject select inline), "Quick · 15 questions · 30 min". Mistakes and Weak topics become *sources* inside the builder, not separate tests.
2. **Past papers in the exam console** — a table: Year · Paper (CSE Set 1, CSE Set 2, IT, DA) · Questions · Your best · Last attempt · [Sit] / [Resume 41/65]. Grouped by year with sticky year rows (interface face, not mono). The global CSE/DA switch filters it; IT papers show under CSE (as GATE CS covers CS & IT). Rename to "Past papers as mock tests" and link out once to "Official GATE 2027 mock (on gate2027.iitm.ac.in)" for CS-1, CS-2 and DA [4] — the official mock is a TCS-iON page on `cdn4.digialm.com` that only shows the interface and does not grade [4][7].
3. **Build your own** — a two-step sheet (not an always-open slab): Step 1 "What" (source: All / Not tried / Mistakes / Weak topics; subjects as a multi-select list with counts; years as a range slider 1991–2026; types). Step 2 "How" (questions slider, time auto-computed at GATE pace = 180 min / 65 q ≈ 2 min 46 s per question — the Analytics page already uses this figure, made editable; negative marking on/off; "Strict GATE mode" = keypad only, no solutions until submit). A live summary line: "20 questions · 55 min · from 312 matching". One primary: [Start test].
4. **Your tests** — history table: Date · Test · Score (marks / total, tabular) · Accuracy · Time · [Review]. 

Difficulty: drop "Easy/Medium/Hard" as words; if kept, it is a filter by the "members right %" band (e.g. "< 30% right"), which is a fact.

### States
- No history: section hidden, not an empty box.
- Resumable attempt: the paper row shows [Resume 41/65 · 1:12:04 left] as the primary of that row; Home's "Continue" points here.
- Error starting a paper (today's screenshot): stay inside the Tests page as an inline error on that row: "This paper couldn't be loaded. [Try again]". A bad URL id gets a not-found page with "Did you mean GATE CSE 2024 Set 1 or Set 2?" (ids are `cse-2024-1/2`).

---

## 6. The exam console (`/gate/cbt/:paper`, `/gate/tests/:id`) — body type D

The existing `CbtConsole.tsx` already does the right things (instructions first; section bar; five statuses; Save & Next / Mark for Review & Next / Clear Response; calculator; question paper view; fullscreen; countdown that submits at zero; palette jump does not save; voice actions). The redesign is about exactness to the real GATE screen and the calm look, not features.

### Facts from primary sources (beyond 04 §4)
- The countdown is set by the server, sits top right, shows time remaining, and the exam ends by itself at zero; the candidate does not submit [1].
- The palette is on the right; an arrow **to the left of the palette** collapses it to widen the question; an arrow **on the right side of the question window** brings it back [1].
- There are buttons to **jump to the bottom and top of the question area** without scrolling [1].
- Sections are on a top bar; the current one is highlighted; Save & Next on the last question of a section goes to the first question of the next section; the **section summary is shown as part of the legend above the palette** in every section [1].
- The NAT virtual keypad is displayed **just below the question statement** [1].
- Clicking a palette number does not save the current answer; only Save & Next saves [1].
- "Answered and marked for review" is evaluated; "Marked for review" without an answer is not [1].
- GATE 2027: MCQ (one of four), MSQ (one or more of four), NAT keyed on a virtual keypad; only the on-screen virtual scientific calculator; three hours; scribble pads in the hall [2]. CS is two sessions, CS1 and CS2, on Sat 6 Feb 2027 (9:30–12:30 and 14:30–17:30); DA is DA1/DA2 on Sun 14 Feb 2027 [5].
- The official mocks for 2027 are TCS-iON pages: CS-1 `…?585@@M537`, CS-2 `…?585@@M536`, DA `…?585@@M530`; a dummy roll number is accepted; answers are not evaluated [4]. The first screen is a sign-in screen showing system name, candidate name, subject "Mock Exam" and "Sign in to Continue" [7].
- Palette colour conventions in TCS-iON-style exams: grey/white not visited, red not answered, green answered, purple marked, purple with a green mark for answered + marked [8][42]. Exact shapes vary by deployment, so the implementer must open the official 2027 mock and match it by eye before shipping "Classic" mode [8].
- After the exam, GOAPS lets the candidate "View answers, marks, and GATE score" [2].
- GATE score = Sq + (St − Sq)·(M − Mq)/(M̄t − Mq), with Sq = 350 and St = 900; qualifying marks for General = max(25, min(40, μ + σ)); multi-session papers are normalised first [2].

### Premium target: two looks, one structure
**"Classic"** (default for full papers and the official-paper list; muscle memory): TCS-iON layout and colours exactly as observed on the 2027 mock. **"Calm"** (default for custom tests; a setting): the same layout, statuses drawn by shape and fill in ink (04 §4).

```
Desktop (1440 × 900), full screen, no app chrome
┌───────────────────────────────────────────────────────────────────────────────┐
│ GATE CSE 2024 · Set 1            Question paper  Instructions  ⛶     02:47:13 │ 48 px; timer top right, tabular, "Hide" on hover
├───────────────────────────────────────────────────────────────┬───────────────┤
│ General Aptitude │ Computer Science  ←sections (current bold) │ ◂  ▢ Candidate│
├───────────────────────────────────────────────────────────────┤ Answered 31   │ legend = section summary,
│ Question 23 · NAT · 2 marks · no negative marks        ⤓ ⤒    │ Not ans.  4   │ live counts [1]
│                                                               │ Marked    3   │
│ stem …                                                        │ Ans+mark  1   │
│                                                               │ Not vis. 26   │
│ ┌───────────────┐                                             │               │
│ │ 42.5          │  keypad just below the stem [1]             │ ▢▢▢▢▢         │ 5 × n grid, 40 px
│ └───────────────┘                                             │ ▢▢▢▢▢         │
│ 7 8 9 ⌫  4 5 6 −  1 2 3 .  0 ← → Clear                         │ …             │
│                                                               │               │
├───────────────────────────────────────────────────────────────┼───────────────┤
│ Mark for review & next   Clear response           Save & next │    Submit     │ 56 px
└───────────────────────────────────────────────────────────────┴───────────────┘
```

Details:
- **Header**: paper name left; tools: Calculator, Question paper, Instructions, Fullscreen; timer right in Commit/Geist Mono tabular. "Hide timer" like Bluebook (hidden until 5 minutes remain, then an alert) [12]; colour changes only the timer *text* at 15 and 5 minutes (04 §4). Candidate block (avatar initial + name) at the top of the palette as on the real screen [1].
- **Section bar**: real GATE sections (General Aptitude, then the subject) [1]; each tab shows "12/10 answered" muted.
- **Question header**: number, type, marks, negative-marking rule in words, and the **⤓ ⤒ jump-to-bottom/top** buttons [1].
- **Palette collapse arrow** on the palette's left edge; reopen arrow on the question window's right edge [1]. On collapse the question column widens to 860 px max (reading measure).
- **Keyboard**: Bluebook's shortcut sheet is a good benchmark for completeness [13]: here `?` opens the list; `Ctrl/⌘ + ↵` Save & next; `Ctrl/⌘ + M` Mark for review & next; `Ctrl/⌘ + Backspace` Clear; `1–4` select option; `Alt+C` calculator; `Ctrl/⌘ + G` palette (Bluebook's question-menu key) [13]. In "Strict GATE mode" all typing into NAT is off (keypad only) as in the hall [1]; the shortcuts list says so.
- **Calculator**: floating, draggable with a keyboard "Move" handle (Bluebook makes its calculator draggable by Tab → Move → arrow keys [13]); key set and value-then-function order per 04 §4. The official calculator is said by many guides to be on TCS iON, but no official URL was found; the brochure only says it will be on the GATE website [2][40].
- **Scribble pad**: GATE gives paper pads [2]; offer an optional side whiteboard (Live board) for students without paper, off by default in "Classic".
- **Unsaved warning**: keep the real rule (palette jump doesn't save [1]); show a quiet one-line toast "Q23 not saved — Save & next keeps an answer".
- **Instructions screen** (phase 1): mirror the real two-page flow: general instructions (palette legend with the five real symbols, navigation, answering, sections) then paper-specific instructions (sections, marks, negative marking), the declaration checkbox, then [I am ready to begin]. Today's screen uses three `card` tiles and a ui-solid label; make it a single reading column, legend as a table with the actual chips.
- **Submit**: a summary table per section with the five counts (the real CBT shows this before final submit), then confirm; the countdown keeps running behind the dialog.
- **Phone**: the real GATE is desktop-only. On < 900 px the console shows a one-line notice "The GATE exam is on a desktop screen. This view is for practice." then: question full width, palette as a bottom sheet (button "Palette 31/65"), sticky footer with three buttons in two rows (Save & next full width; Mark & next · Clear). No calculator drag; calculator as a bottom sheet.

### Result page (after submit) — the deepest gap in 04
College Board's Score Details lists every question with the correct answer, your answer and a Review button that opens the explanation of each choice [14]; GRE's review screen lists status per question and jumps [10]; UWorld adds percentile and time per question vs. others [16], and an answer-change table (correct→incorrect, incorrect→correct, incorrect→incorrect) [16]; Magoosh tracks time per question for pacing review [18].

```
GATE CSE 2024 Set 1 · your attempt on 16 Dec 2026
54.67 / 100   ·   Right 38 · Wrong 9 (−4.33) · Unanswered 18   ·   2h 51m
Section   GA 11.33/15 · CS 43.33/85
Score as GATE would compute it: not shown — needs every candidate's marks.¹
────────────────────────────────────────────────────────────────────────
[Questions]  [Time]  [Topics]  [Changes]
Questions: table  Q · Section · Type · Marks · Your answer · Key · Result · Time · [Review]
           filters: Wrong · Unanswered · Marked · Slow (> 2× median)
Time:      65-cell strip in palette shapes; a dot plot of time per question with your median
Topics:    topic · right/total · marks lost · "Practise these" (UWorld builds a test from reports [17])
Changes:   answers changed: wrong→right 3 · right→wrong 2 · wrong→wrong 1 (from the console's save log)
```
¹ Be honest about the GATE score: the official formula needs the qualifying marks (μ + σ of all candidates) and the top-0.1% mean [2]. NexoraGuru may show an *estimate* only if it uses its own members' attempts on that paper, labelled "Estimate from 214 NexoraGuru attempts — not an official GATE score". Indian test series advertise "All India Rank" after each mock [38]; NexoraGuru should show "Rank among members who sat this paper" only when ≥ 30 have, with the count shown.

### States
- Resume after reload: "Resume GATE CSE 2024 Set 1 — 1:12:04 left" (already supported by `loadSaved`).
- Network down at submit: keep the attempt locally, "Couldn't submit — your answers are saved on this device. [Try again]" (the component already throws to show a retry).
- Time up: auto-submit (real rule [1]), then the result.

---

## 7. Review (`/gate/review`) — body type C (session) / E (home)

### What is wrong now (d_gate_review)
- Nothing due → a large slab with the NG logo as an illustration, "All caught up", two buttons, and a 14-day forecast chart with 14 empty bars, ambiguous single-letter days (T, F, S, S, M, T, W, …) and "0 due". "Browse due" in the header while nothing is due.

### Premium target (beyond 04 §5)
- **Review home** (when something is due): one line "18 due · 4 learning · 6 new" + [Start review] as the page's primary, then the forecast. Anki's own stats are the reference for what matters: Today (reviews done, again count), Future due (a forecast assuming no fails), a Calendar of past reviews, Retention vs. the desired retention, and Answer-button counts [20]. Show only Today, Future due (next 14 days as bars with two-letter weekday + date on hover) and Retention ("You recall 86% · target 90%") — Anki's FSRS default desired retention is 90%, with warnings that above 97% workload becomes overwhelming [21]. That target can be a setting with exactly that warning text.
- **Daily cap**: Anki has "Maximum reviews/day" and "New cards/day" limits [21]; RemNote has a daily goal and a streak goal shown on hover of a goal bar [22]. Offer "Max reviews a day" (default 50) — prevents the post-holiday pile — and nothing else.
- **Session**: 04 §5 (two buttons by default; four with intervals in Advanced). RemNote's four labels are more humane than Anki's: Forgot · Partially recalled · Recalled with effort · Easily recalled [22] — use those words for the advanced row.
- **Nothing due**: Blankslate flat on the page: "Nothing is due. Next: 6 questions tomorrow." [Practise new questions]; the forecast stays visible below (it is the useful part). Remove "Browse due" when 0.
- **Phone**: session full screen; grading buttons in a sticky bottom bar (2 or 4 equal buttons, 56 px).

---

## 8. Report (`/gate/report`) and Analytics (`/gate/analytics`) — body type E

### What is wrong now (d_gate_report, d_gate_analytics)
- Report: an empty slab with a heading, containing another box with an icon, a heading, two lines and two buttons. Analytics: four KPI tiles showing "—" and "0", then a box-in-box empty state, then an "Activity & accuracy" panel with an axis already drawn ("Attempts 4") despite no data. Analytics lights the "Report" tab but is a different page with its own title.

### Premium target
Make **Analytics a view of Report** (`/gate/report?view=charts`), with a two-way switch "Summary | Charts" under the title, so one tab = one page.

**Summary** (04 §7 rules: sentence-first, Strong / Needs work / Next marks). Deeper:
- Lead sentence computed from `gate/insights/report.ts`: "You're strongest in Databases (82% over 34 answers). The most marks are waiting in Computer networks: 8.3 marks a paper, you're at 41%."
- Each list row: subject or topic · answers · right % (tabular) · a dot-plot strip (you vs members' median) · "Practise 10" link. Thresholds stay as AGENTS.md defines (5 answers per subject, 3 per topic; `rightShare`).
- Lichess's Puzzle Dashboard is the closest premium analogue: strengths and "improvement areas" by theme, each with a performance number and solve %, over a chosen time window, with "replay failed puzzles" [29]. Copy that structure exactly: Strengths · Improvement areas · Recent mistakes [Retry all].

**Charts** (04 §7 ramp): KPI row (Answered · Right % · Median time vs GATE pace 2:46 · Net marks), then "Accuracy over time" (one line, 7-day delta beside the number as Strava does [30]), "By subject" table with an ink bar, "By type" (MCQ/MSQ/NAT) and "By year". Time range control: 7d · 30d · 90d · All (drop "1y" — fewer choices).

### States
- **Too early**: do not show empty charts or "—". Show the Summary with each subject row reading "needs 5 answers · you have 2" and a single progress hairline; the Charts view is disabled with a tooltip "Charts start after 20 answers".
- Long: the topic table can reach ~95 rows: virtualise, group by subject, collapsed by default except "Needs work".

---

## 9. Syllabus (`/gate/syllabus`) — body type E

### What is wrong now (d_gate_syllabus)
- Four KPI tiles (Subjects 14, PYQs 3,792, Coverage 0%, Proficient+ 0) drawn with outlines (against the solid-box rule).
- A filter slab with search, a segmented control (All/Not started/Weak/Strong) and a five-step legend of nearly identical lavender squares (Not started, Attempted, Familiar, Proficient, Mastered) that cannot be told apart.
- Subject rows are slabs with a heavy, letter-squeezed title and a crammed meta line in small type; "—" over "0 attempted".
- The weightage panel on the right is good data (average marks per paper over the last 5 years) but every bar is accent.

### Premium target
The five level words come from Khan Academy (Attempted, Familiar, Proficient, Mastered; each skill worth 100 mastery points: Familiar 50, Proficient 80, Mastered 100; course mastery % = share of skills at Proficient or Mastered) [19]. If NexoraGuru keeps those words it should also keep the honest rule behind them: say how a level is reached (e.g. "Proficient: ≥ 70% over 5+ attempts", the rule already printed on the tile).

- **One outline table** (subject → topic, expandable): Name · GATE marks/paper (last 5 years, tabular) · PYQs · Tried · Right % · Level (a 4-step *shape* meter: ○ ◔ ◑ ●, ink, one glyph, no colour; the word in a tooltip) · Lessons link. Sort default: marks/paper desc (that is the point of the page: where the marks are).
- **Weightage** stays as a right column on ≥ 1280 px as a sorted bar list in `--gray-11` bars with the *current hovered/selected row* in accent (colour = current item). On smaller screens it is the default sort of the table instead of a panel.
- Header summary sentence replaces the four tiles: "14 subjects, 95 topics. You've started 0. Highest-weight: General Aptitude 15 marks, Programming & DS 9.9." KPI tiles only if they each answer a question.
- Filter chips (All · Not started · Weak · Strong) as a segmented control left of the search, no legend bar (the meter explains itself via tooltip + a one-line key under the table).
- "Unseen PYQ test" becomes the header secondary action "Test me on unseen questions".
- **Official syllabus**: GATE 2027 revised the syllabi for most papers [2]; the page must state which syllabus version it follows ("GATE 2027 syllabus, IIT Madras") with a link, and flag topics new in 2027 with a muted "New in 2027" label.

### States
- Not started (today's state): the table still shows, every Level glyph is ○, Right % column shows "—" *with* header tooltip "after 3 answers". Search no result: inline "No topic matches 'xyz'".

---

## 10. Planner (`/gate/planner`) — body type F

### What is wrong now (d_gate_planner)
- Native date input ("mm/dd/yyyy") — US format on an Indian site.
- A settings slab with hours slider, day chips, and **14 rows of Skip/Low/Normal/High segmented controls** (56 buttons).
- Four KPI tiles (Days left "—", Study days 72, Total hours 216, Weeks 13 · 3 revision), "Today's tasks" with one truncated card inside a slab, "Where your hours go" bars — all accent.
- Two primaries ("Start practising" and "Save plan").

### Premium target
References: Sunsama's weekly planning (3–5 objectives, "What remains" card showing whether the planned work fits, no planning every day ahead) [24]; Linear's cycle graph (grey total scope line, started and completed lines, scope added/removed shown) [25]; Notion Calendar's keys (J/K or arrows for next/previous week, `?` for the shortcut list, double-click to create) [27]; Things' Upcoming (next seven days listed, then later) [26].

```
┌ Settings (rail, 280) ───────┬ Week of 15 Dec · 52 days to CS1 · 7 weeks left ◂ ▸ ┐
│ Exam   Sat 6 Feb 2027 ▾     │ Mon      Tue      Wed      Thu      Fri      Sat   │
│        (CS1, forenoon) [5]  │ OS 2h    COA 3h   OS 2h    —        DM 3h    Mock  │
│ Hours a day   3 h  ──●──    │ Deadlock CPU…     Memory            Logic    Full  │
│ Days  M T W T F S ·         │ 12 PYQs  18 PYQs  …                          3 h   │
│ Priorities (14) ▸ edit      │ ✓        ○        ○                                 │
│                             ├────────────────────────────────────────────────────┤
│ Plan fits: 216 h needed ·   │ Progress  ▁▂▃ scope line (grey) vs done (ink)      │
│ 216 h available ✓           │ "On track: 11 of 13 weeks' work fits."             │
└─────────────────────────────┴────────────────────────────────────────────────────┘
```
- **Exam date**: a date picker in Indian format ("Sat 6 Feb 2027"), with quick choices from the official schedule: "CS1 · 6 Feb (forenoon)", "CS2 · 6 Feb (afternoon)", "DA1/DA2 · 14 Feb" [5] and "Other date".
- **Priorities**: collapsed by default into "Priorities: all normal · edit"; when opened, a list with one 3-state control per subject (Skip · Normal · High; "Low" adds a choice nobody needs) and the subject's marks/paper beside it so the choice is informed.
- **Week grid** (7 columns, Things/Notion feel): each day a column of plain text blocks (subject · topic · hours · PYQ count); today's column has a `--gray-3` fill; done blocks get an ink check. Drag a block to another day; J/K or ←/→ change week [27].
- **Fit check** instead of KPI tiles: Sunsama's "What remains" idea [24] — one sentence "216 h needed · 216 h available" turning `state-warning` when the plan doesn't fit, with "Reduce revision weeks" / "Add a study day" fixes.
- **Progress line**: Linear-style scope vs done over the weeks [25], one small chart.
- **Save**: autosave with "Saved" text in the header; no Save button. The header primary is "Start today's first task".
- **Phone**: the week grid becomes a day list (Things' Upcoming: today, then next 7 days [26]); settings open as a sheet.

### States
- No date: show the plan as a rolling 12 weeks (today's behaviour) with a banner line "Using a 12-week plan. CS1 is on 6 Feb 2027 — [Use this date]".
- Behind schedule: the missed blocks roll into "Carried over" at the top of today (Sunsama's "Unfinished from last week" [24]), never a red overdue pile.

---

## 11. Notebook (`/gate/notebook`) — body type B

### What is wrong now (d_gate_notebook)
- Six underline tabs with icons (Bookmarks, Notes, Highlights, Handwritten, Videos, Mistakes) + a "Collections" box + a content slab that contains an empty-state box: three levels of boxes.
- "Retest mistakes" is offered with zero mistakes.

### Premium target
Readwise Reader is the reference for a notebook of things you marked: a Notebook tab listing a document's highlights and notes with export to Markdown via an editable template, and per-tag views you can copy or download [23].

- **Layout**: left rail (240 px) = Kinds (All · Saved questions · Notes · Highlights · Handwritten · Videos · Mistakes, counts right-aligned) then "Collections" (user-made, + New collection inline row). Centre = one list, newest first, each row = kind glyph · source (question "2024 S1 Q37" or lesson "Deadlock › Banker's algorithm") · the snippet (note text / highlighted quote in the reader's serif / handwritten thumbnail) · date. Right = the open item (≥ 1280 px), with "Open in context" (jumps to the question or to the exact highlight via the existing quote+context anchor, `components/reader/anchor.ts`).
- **Collections** work across kinds (a "Revise before exam" collection can hold questions and highlights). Drag rows onto a collection, or "Add to collection" in the row menu.
- **Actions** in the header: secondary "Export" (Markdown, as Readwise [23]); the primary is contextual: "Retest these 12" when the view is Mistakes or Saved questions with ≥ 1 item; none otherwise.
- **Phone**: rail becomes a chip row of Kinds + a "Collections" select; rows full width; item opens full screen.

### States
- Empty per kind: one Blankslate sentence that teaches where the thing comes from: Saved "Tap ☆ on any question." · Highlights "Select text in a GATE lesson to highlight it." · Handwritten "Under any question, 'Write by hand' adds your working from a tablet or phone."
- Long: virtualised list; search box (ledger line) above the list filters all kinds.

---

## 12. Lessons (`/gate/lessons`, `?view=map`) — body type E

### What is wrong now (d_gate_lessons)
- Three stat tiles, one of which contains a full-width lavender button ("Propositions, connectives and truth tables" →): a primary action inside a tile.
- Subject cards each with a **coloured dot and coloured hairline per subject** (red, pink, purple…) — the rainbow-per-item pattern AGENTS.md forbids.
- Inconsistent units: "0 of 26 lessons · 7 chapters" vs "20 skills · 5 chapters".
- Card bottoms carry both a "Start: …" button and a "70 past questions" link; on a 3-column grid the Dock covers the second row.

### Premium target
- Header line: "372 lessons across 15 subjects on the GATE CS & IT syllabus · 0 finished" + primary "Start: Propositions, connectives and truth tables" (the next lesson) in the header row.
- **Subjects as a list/table**, not cards: Subject · Lessons done (0/26, tabular, with a 2 px ink hairline) · Chapters · Next lesson (link) · Past questions (count link). Chapters expand inline (the first 5 visible on expand, "All 7 chapters").
- Units: always "lessons" for written subjects (AGENTS.md: a subject with written lessons counts progress in lessons); "skills" only where no lessons exist, labelled as such.
- **Map view**: the Courses map cut to the paper (`subsetTree.ts`), opening fitted to the frame (already the rule). In the calm look, nodes are solid filled boxes with the subject name and "0/26"; edges are 1 px `--gray-7`; finished chapters fill ink; no colour per subject. Legend: none needed.
- **Phone**: list only (map behind a "Map" button, full screen).

### States
- Loading: rows of skeletons. Error: inline. Done subject: "26/26 ✓" and the row moves to a "Finished" group at the end.

---

## 13. Leaderboard (`/gate/leaderboard`) — body type E

### What is wrong now (d_gate_leaderboard)
- Box-in-box empty state with a trophy icon; copy bug "Be the first on the this week board"; the score rule is in the subtitle only.

### Premium target (beyond 04 §6)
- **Eligibility like Lichess**: Lichess lists a player only with ≥ 30 rated games, a rated game in the last week, and a rating deviation below 75 [28]. GATE version: a member appears on a board only with ≥ 20 graded answers in the period, so one lucky answer never tops the board. Say this rule in a footnote.
- **Scopes** like Strava's segment filters (today/week/month/year, following, club, age group) [30]: This week · This month · All time × Everyone · Friends · My college. Strava puts most of these behind its subscription [30]; here they are free.
- **A consistency board** like Strava's Local Legend, which rewards the most efforts in a rolling 90 days rather than speed [30]: a second tab "Most consistent (90 days)" ranked by active days, which rewards habit, not cramming.
- **Table**: Rank · Name (initial avatar, no cartoon faces) · Marks (score = GATE marks earned) · Answered · Right % · Active days. Your row pinned at the bottom when off-screen ("You · #214 · 31.67 marks"). Rank changes as a small ↑3/↓2 in muted text.
- Kaggle's progression (tiers from Novice to Grandmaster, medals per competition) [31] is a counter-example for this page: tier names are game vocabulary; keep numbers.

### States
- Empty board: flat Blankslate "No one has 20 answers this week yet. Answers from Monday count." [Practise]. Not eligible yet: your pinned row says "You need 12 more answers to appear".

---

## 14. Daily (`/gate/daily`) — body type C

### What is wrong now (d_gate_daily)
- Titled "Daily challenge" (game word); the right rail has an amber flame in a circle, "0 day streak", seven dotted empty circles, a big mono countdown "2:34:34" to the next question, and a "Keep going" list.
- The question card repeats the Practice problems (mono meta line, "DL" abbreviation underlined, three link styles in the action row).
- The tab lit is "Home" (correct per `nav.ts` `HOME_PAGES`) but the page has its own header, so it feels like a different section.

### Premium target
Wordle's results screen is the model of a daily, same-for-everyone puzzle: Played · Win % · Current streak · Max streak and a guess distribution bar chart; a puzzle counts for the streak only if solved before midnight local time [32].

- Title "Question of the day" + date ("Tue 16 Dec").
- Question in the Workbench layout (§4), same components.
- **After answering**: verdict line; "62% of 1,204 members got this right; median time 1:48"; the solution; then a quiet stats block: Answered 23 · Right 70% · This month ■■□■… (a 30-square row, 04 §5) · Longest run 9 days. No flame, no amber, no "streak" headline (04 §6).
- "Next question in 2:34:34" becomes small muted text under the stats ("Next question at midnight"), not a giant timer.
- Phone: the same, single column.

---

## 15. Subject pages reached from GATE (`/courses/<subject>`, d_gate_notes_os)

Out of the GATE section but linked from it ("Past GATE questions", Lessons). Two GATE-relevant fixes only: drop "Novice · Kernel Whisperer" (rank names are game words, 04 §6) and give the hero one link "Past GATE questions (346)" that opens Past questions filtered to that subject with the GATE section frame.

---

## 16. The CSE/DA switch

### What is wrong now
A mono "CSE | DA" segmented control beside "The Exam Hall", plus a second GATE CSE/GATE DA toggle inside Tests' builder, plus All/CSE/IT/DA on the papers list.

### Premium target
- One **paper switch** in the section row: `GATE CSE ▾` opens a small menu: "Computer Science & IT (CS)" · "Data Science & AI (DA)", each with its exam date [5]. It is a *setting* (persisted), so it is a menu, not a segmented control that looks like a filter. Pages filter by it; no page repeats it.
- IT papers (pre-2025 "IT" papers exist in the bank) are shown inside CSE with an "IT" label on the paper row.
- Members who sit both (two papers are allowed if the combination is listed [2]) can choose "Both" in the menu; Home then shows two exam lines.

---

## 17. The exam countdown

### What is wrong now
"Set exam date" link in the header; "Days left —" tile in the Planner; no date prefilled.

### Premium target
- **Prefill from the official schedule** for the chosen paper: CS1/CS2 Sat 6 Feb 2027; DA1/DA2 Sun 14 Feb 2027; results 19 March 2027 [3][5]. Label it "GATE 2027 schedule (tentative)" since the site says dates may change [3].
- **Display**: in the section row "6 Feb · 52 days" (days only; hours appear only on the last day). Things shows days-left as a small badge on the task [26]; same restraint here: text, not a ring or a big number. Colour never changes (no red at 7 days — urgency nudges are what 04 §6 warned against).
- **Tap** opens the exam card (date, session time, centre city if the member adds it, "Admit card from …" when GATE publishes it [3]).

---

## 18. Shared GATE components (build once, use on every page above)

| Component | Where | Spec |
|---|---|---|
| `QuestionMeta` | Practice, Daily, Review, console, PYQs preview | `2024 · Set 1 · Q37 · MSQ · 2 marks` + topic short name link; interface face, muted; negative-mark rule in words |
| `OptionRow` | same | filled row, plain letter in quiet circle, selected = accent 2 px inset ring + filled radio/checkbox, eliminator at row end [12] |
| `NatKeypad` | Practice (Strict), console | brochure keypad [2][1]; tabular digits; 48 px keys (touch) |
| `VerdictLine` | Practice, Daily, Review | dot + word + marks + members-right fact (04 §2) |
| `PaletteChip` | console, result strip, Home "Continue" | five statuses; "Classic" TCS-iON colours [8] / "Calm" shapes (04 §4); `aria-label="Question 12: Answered & marked for review"` (already) |
| `StatusGlyph` | tables | ✓ ink · ✕ + error dot · ○ seen · nothing |
| `LevelMeter` | Syllabus | ○ ◔ ◑ ● ink; word in tooltip; rule linked [19] |
| `CountLine` | every list | "312 of 3,792 · Operating systems ×" with removable filter tokens |
| `Blankslate` | all empties | Primer anatomy, flat, left-aligned [34] |
| `SectionFrame` | all GATE pages | §1.1, Primer PageHeader anatomy [33] |

---

## 19. Counter-examples (what not to copy)

- **Indian test-series analysis screens** advertise All India Rank, percentile, topper comparison and downloadable report cards after every mock [38]. Rank against a large population is useful only when the population is real and stated; NexoraGuru shows rank among members with the count, or nothing (§6).
- **Unacademy**: a G2 reviewer says the app layout is confusing and leads new users to the wrong features [39]; a release-health index scores its Android app 55/100 for bugs reaching users [39]. Lesson: one entry per feature, nothing hidden in menus (the owner's own rule).
- **Kaggle tiers / medals** [31] and **Strava's paid-only filters** [30]: rank names and paywalled views are the opposite of this site's calm, free direction.
- **TCS iON's own visual style**: copy its *structure and semantics* exactly [1], not its 2010s gradients; offer the colours as "Classic" only for exam-day muscle memory.

---

## 20. Checklist for the implementing agent

1. Re-capture GATE light screenshots with the theme really set; capture `/gate/cbt/cse-2024-1` in every console state.
2. One count source with scope ("in GATE CSE" / "across CSE, IT and DA") on PYQs, Practice and Syllabus.
3. Section frame (§1.1): section row with paper menu + countdown + one primary; underline tabs; no eyebrow; no slab; no box in box; Dock-safe bottom padding.
4. Body types A–F, the shared components (§18), Blankslate/loading/error/partial states (§1.3).
5. Console: palette collapse arrows, jump top/bottom, section summary above palette, keypad under stem, Classic vs Calm, Strict GATE mode, Bluebook-grade shortcut sheet, result page with Questions/Time/Topics/Changes and an honest "not an official GATE score" line.
6. Merge Analytics into Report (`?view=charts`), CBT papers into Tests.
7. Countdown and planner prefilled from the GATE 2027 schedule; Indian date format.
8. No coloured dots per subject, no flame/trophy, no Easy/Medium/Hard words, no "Daily challenge".
9. After the change: `node scripts/site/crawl.cjs` (axe, sideways scroll, 360 px) per AGENTS.md.

---

## Sources

1. CBT instructions, "Annexure – V: Computer Based Test (CBT)" (TCS-iON-style; timer top right and server-set, palette on right with collapse arrows, jump top/bottom, section bar and section summary above palette, NAT keypad below the stem, palette jump does not save, marked-for-review evaluation): https://assets.collegedunia.com/public/image/2023021360_1_36_38_800ccc9c7e83e12ffcf8b25bd0d88a5f.pdf
2. GATE 2027 Information Brochure, IIT Madras (question types, virtual keypad, virtual calculator only, scribble pads, three hours, GOAPS "View answers, marks, and GATE score", GATE score formula, qualifying marks, revised syllabi, two-paper rule): https://gate2027.iitm.ac.in/static/doc/IB/GATE2027-IB.pdf
3. GATE 2027 official site (exam weeks 6–7, 13–14, 20–21 Feb 2027; results 19 Mar 2027; "dates are liable to change"): https://gate2027.iitm.ac.in/
4. GATE 2027 mock test links (CS-1 M537, CS-2 M536, DA M530; dummy roll number; not evaluated): https://gate2027.iitm.ac.in/mock_test_links
5. GATE 2027 examination schedule (CS1/CS2 on 6 Feb 2027 forenoon/afternoon; DA1/DA2 on 14 Feb 2027): https://gate2027.iitm.ac.in/examination_schedule
6. GATE 2026 mock test links, IIT Guwahati (all on cdn4.digialm.com): https://gate2026.iitg.ac.in/mock-test-links.html
7. TCS-iON mock sign-in screen (system name, candidate name, "Mock Exam", "Sign in to Continue"): https://cdn4.digialm.com//OnlineAssessment/index.html?585@@M464
8. Palette colour conventions in Indian CBTs (Careers360 JEE Main; Odisha SCTEVT annexure): https://engineering.careers360.com/articles/jee-main-question-answer-coloured-button-meaning ; https://sctevt.odisha.gov.in/public/uploads/notifications/SCTEVT-Annexure-1.pdf
9. MADE EASY, daily drill for the GATE interface: https://www.madeeasy.in/blog/daily-drill-to-master-gate-exam-interface
10. ETS, navigating the test (Mark, Review screen with status and marked column, Go to question, Return): https://ets.org/sls/transcript/chapter-3-navigating-the-test.html ; ETS ParaPro review: https://parapro.ets.org/parapro/candidate/review.jsp
11. Manhattan Prep, GRE review screen: https://www.manhattanprep.com/gre/blog/gre-pacing-and-strategy-the-review-screen/
12. College Board Bluebook testing tools: https://bluebook.collegeboard.org/students/tools
13. Bluebook keyboard shortcuts and feature access: https://bluebook.collegeboard.org/students/accommodations-assistive-technology/accessing-bluebook-features-content
14. College Board, My Practice 101 (Score Details: every question, correct answer, your answer, Review): https://satsuite.collegeboard.org/practice/my-practice-101
15. Pearson VUE-style tutorials (Flag for Review, review screen): https://www.abmgg.org/wp-content/uploads/2024/05/Tutorial.pdf ; https://www.theiia.org/globalassets/documents/certifications/cbt-exam-tutorial/tutorial-for-cbt-exams-english.pdf
16. UWorld features (Performance: percentile rank, average time vs others; Reports by subject/system/topic): https://Medical.UWorld.com/usmle/features/ ; answer-change table: https://elitemedicalprep.com/how-i-counsel-students-based-on-their-uworld-step-1-and-step-2-qbank-performance-analysis/
17. UWorld, creating a test from the Reports section: https://medical.uworld.com/blog/product-updates/creating-a-test-from-the-reports-section/
18. Magoosh pacing (time per question tracked): https://magoosh.zendesk.com/hc/en-us/articles/115005874766-Guide-to-GMAT-Pacing
19. Khan Academy mastery levels and mastery percentage: https://support.khanacademy.org/hc/tr/articles/5548760867853 ; https://support.khanacademy.org/hc/en-us/articles/48411237993357-How-is-my-mastery-percentage-calculated
20. Anki manual, Statistics: https://docs.ankiweb.net/stats.html
21. Anki manual, Deck options (desired retention 90% default, limits): https://docs.ankiweb.net/deck-options.html
22. RemNote, basics of spaced repetition and goals/streaks: https://help.remnote.com/en/articles/6022755-basics-of-spaced-repetition ; https://help.remnote.com/en/articles/7950933-goals-and-streaks
23. Readwise Reader, exporting (Notebook tab, Markdown export, tag views): https://docs.readwise.io/reader/docs/faqs/exporting
24. Sunsama, weekly planning and review: https://help.sunsama.com/docs/weekly-planning ; weekly ritual changelog: https://roadmap.sunsama.com/changelog/weekly-planning-ritual
25. Linear, cycle graph (from the docs page as indexed; the page itself returned 404 to the fetcher): https://linear.app/docs/cycle-graph
26. Things 3 (Today, This Evening, Upcoming, deadlines): https://culturedcode.com/things/support/articles/2803579/ ; https://apps.apple.com/us/story/id1437936658
27. Notion Calendar shortcuts and getting started: https://www.notion.com/help/notion-calendar-keyboard-shortcuts ; https://www.notion.com/en-gb/help/guides/getting-started-with-notion-calendar
28. Lichess FAQ (leaderboard eligibility): https://lichess.org/faq
29. Lichess, Some Puzzling Analysis (puzzle dashboard): https://lichess.org/@/lichess/blog/some-puzzling-analysis/YAMFfhUA
30. Strava, segment leaderboard filters; Local Legends; Fitness & Freshness: https://support.strava.com/en-us/articles/15401771-segment-leaderboard-filters ; https://support.strava.com/de/articles/15401751-local-legends ; https://support.strava.com/hc/en-us/articles/216918477-Fitness-Freshness
31. Kaggle progression system: https://www.kaggle.com/progression ; https://en.wikipedia.org/wiki/Kaggle
32. NYT Games help, Wordle statistics: https://thenewyorktimeshelpcenter.helpjuice.com/360011158491-New-York-Times-Games/24611727334932-Wordle
33. GitHub Primer, PageHeader: https://primer.style/product/components/page-header/
34. GitHub Primer, Blankslate: https://primer.style/product/components/blankslate/
35. KaTeX options (`output`, `throwOnError`, `errorColor`, `trust`, `strict`): https://katex.org/docs/options
36. react-medium-image-zoom (BSD-3-Clause; `<dialog>`; accessible button names): https://github.com/rpearce/react-medium-image-zoom
37. Vidstack Player (MIT) chapters and time-slider chapters: https://vidstack.io/docs/player/core-concepts/chapters/ ; https://github.com/vidstack/player/discussions/832
38. Indian GATE test series analysis claims: https://supertutor.in/test-series/gate/ ; https://gatepathshala.com/pages/test-series.php ; https://blog.madeeasy.in/how-to-improve-gate-mock-test-score
39. Unacademy reviews and release health: https://www.g2.com/products/unacademy/reviews ; https://quashbugs.com/release-health/unacademy
40. GATE 2027 virtual calculator guide (third party; no official URL found): https://engineering.careers360.com/articles/how-use-gate-2027-virtual-calculator-online-guide-functions
41. Careers360, GATE 2027 mock links news: https://news.careers360.com/gate-2027-mock-test-links-out-iit-madras-release-paper-wise-practice-tests-admit-card-soon
42. CAT palette colour codes (TCS iON, third party): https://www.kollegeapply.com/edu/cat-2026-question-palette-colour-codes

Repository files read (not edited): `client/src/gate/cbt/CbtConsole.tsx`, `client/src/gate/cbt/cbtCore.ts`, `client/src/gate/shell/nav.ts`, `client/src/gate/shell/GateShell.tsx`, `client/src/pages/gate/*.tsx`, `client/src/pages/GateCbtPage.tsx`, `src/routes/gate.js`, `client/src/App.tsx`.

Source quality notes: Lichess, Khan Academy help, Kaggle and Chess.com pages returned 403 or empty pages to the fetcher, so their facts come from search-result text of those pages. The exact TCS-iON palette shapes for GATE 2027 could not be read (the mock is a script page behind a sign-in), so "Classic" must be matched by eye on the live mock [4] before shipping.
