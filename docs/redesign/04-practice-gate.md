# 04 — Practice and GATE: the build plan for every page and state

This is the build plan for the practice side and the whole GATE section of NexoraGuru in the
**Nexora Ink** look. A new agent follows it step by step, with no other context than the files it
names.

It covers:

- **Practice (phase 8 of `07-build-order.md`)**: Problems, problem sets, company sets, series, Solve
  (judge, Learn and custom problems), Submissions, Contests (list, join, builder, contest page,
  paper, results), Workshop and the problem author page.
- **GATE (phase 9)**: the section frame, the CSE/DA menu, the exam countdown, Home, Past questions,
  Practice, Tests and the papers list, the exam console `/gate/cbt/:paper`, the result page, Review,
  Report (with Analytics merged in), Syllabus, Planner, Notebook, Lessons, Leaderboard and the
  question of the day.
- **Phase 10**: Milestones (today's Achievements), Analytics, Profile (own and public) and the share
  card.
- The question-count fix (3,792 vs 3,987).

Written 2026-12-16. Builds on `00-decisions.md` (binding) and the research files
`research/04-practice-exam.md`, `13-gate-pages.md`, `14-practice-pages.md`,
`10-premium-features.md` and `06-icons-motion-detail.md` §5. `research/18-critic-gaps.md` did not
exist when this was written; if it appears later, read it and fold its points into the parts below
before building.

---

## How to read this file

1. Read `AGENTS.md`, then `00-decisions.md`, then `07-build-order.md` (the switch, the phases and the
   per-PR checklist). Where AGENTS.md and `00-decisions.md` disagree on looks, `00-decisions.md`
   wins (for example: AGENTS.md's materials, FeatureFx and lavender primaries are retired).
2. Read **§0 (shared rules for this file)** and **§1 (shared components)** once. Every page below
   says "S0", "M0", "A0" or "D0" when it uses the shared defaults, and lists only what it adds.
3. Then build the pages in the order of **§6 (build order and pull requests)**.
4. Everything new is built **behind the Nexora Ink switch** (`07-build-order.md` §1):
   `const Page = useInk() ? ProblemsInk : ProblemsPage`. Data hooks and API calls are shared, never
   copied. The old page stays until the flip (phase 13).

Names used for other plan files: `01` is identity and kit, `02` is the shell (sidebar, top bar,
phone tab bar, ⌘K, page header, templates, empty/loading/error kit), `03` is learning, `05` is
social, live and AI, `06` is brand, sign-in, settings and admin. Where this file uses a shell part,
it uses the name below; **if `02` names it differently, use `02`'s name and keep this behaviour.**

---

## 0. Shared rules for this file

### 0.1 Tokens used here (from `00-decisions.md` §3 and `research/08` §4)

| Group | Tokens |
|---|---|
| Colour | `--bg`, `--surface-1`, `--surface-2`, `--surface-3`, `--hair`, `--edge`, `--text`, `--text-2`, `--text-3`, `--link`, `--stop`, `--ok`, `--warn`, `--err`, `--primary`, `--on-primary`, `--selection`, `--stage` |
| Type | `--t-cap` 12/16, `--t-sm` 13→14/20, `--t-ui` 16/24, `--t-read` 17→18/28→30, `--t-h4` 18→21, `--t-h3` 20→24, `--t-h2` 23→28, `--t-h1` 28→38 |
| Faces | `--font-ui` (Inter 4, `cv05 cv11 ss03`, `tnum` on figures), `--font-read` (Newsreader), `--font-code` (JetBrains Mono: code, the editor, program output only) |
| Space | `--s1` 4 · `--s2` 8 · `--s3` 12 · `--s4` 16 · `--s5` 24 · `--s6` 32 · `--s7` 48 · `--s8` 64 |
| Radii | `--r-xs` 4 (chips, tags, inline code, palette chips) · `--r-sm` 8 (buttons, fields, cards, rows) · `--r-md` 12 (sheets, dialogs, popovers) · `--r-full` (avatars, the stop) |
| Lines | hairline 1px `--hair` between rows only · ink line 1.5px · stop 6px · focus ring 2px `--link`, offset 2px |
| Motion | `--d-press` 110 · `--d-hover` 150 · `--d-menu` 220 · `--d-page` 160 · `--d-dialog` 280 · `--d-sheet` 400 (max) · `--ease-enter`, `--ease-move`, `--ease-sheet`, `--ease-out`, `--ease-in` |
| Layout | `--sidebar` 248 · `--rail` 56 · `--topbar` 48 · `--tabbar` 56 · `--read-max` 680 |

Rules that apply on every page in this file:

- **Colour roles (D3).** The one primary button is **ink** (`--primary` / `--on-primary`, D5).
  `--link` is for links, the focus ring, the current item, the selected row and "you"/"now" in
  charts. `--stop` is **only a 6px dot** meaning "you are here", "this step" or "done". `--ok`,
  `--warn`, `--err` always come with a word and an icon.
- **Numbers.** Inter with `font-variant-numeric: tabular-nums` (class `tnum`). **Never mono** for
  numbers, timers, ids, codes or labels (D8). Source ids such as `CF 1915C` are Inter `tnum` in
  `--text-3`.
- **Difficulty (D27).** One number on one scale plus the 3-bar `DifficultyMeter` in ink. No green,
  yellow or red, and the words Easy/Medium/Hard appear only in the meter's tooltip and in the filter.
- **Game words (D26).** No XP chips, "+XP" toasts, flames, trophies, crowns, podiums, "First Blood",
  "Daily challenge" or "streak" headlines. Facts only.
- **Surfaces (D12).** Flat. Cards are `--surface-1` (light: white plus `--shadow-1`), every box has
  `border: 1px solid transparent`. No box inside a box. No glass, grain or textures (D13, D14).
- **One primary per screen.** It sits in the page header row (or the workspace strip), never inside
  a card.
- **No "Refresh" buttons.** Data revalidates on window focus, on socket events and every 60s where
  it is live (contests, leaderboards).
- **No eyebrows** in tracked capitals, no cute names ("The Ledger", "The Exam Hall", "The
  Workshop"). Sentence case everywhere (D18).
- **No logo in empty states.** The empty glyph is a Lucide or Nexora Line icon at 24px in
  `--text-3` (D23).
- **URL holds the state** (`research/10` §4.10): tabs, filters, sort, page, selected row, open
  sheet, the console tab and the result view. Back and Forward restore it. Use React Router's
  `useSearchParams` through one helper, `client/src/lib/urlState.ts` (§1.20). `nuqs` (MIT) is not
  needed.
- **Phone.** Every grid that is one column on a phone uses `grid-template-columns: minmax(0, 1fr)`.
  No sideways page scroll at 360px. Wide tables become two-line lists, or scroll **inside their own
  container** with the first column sticky.

### 0.2 S0: the default states (every list or page)

| State | Default behaviour |
|---|---|
| Loading | Nothing for the first 200ms. Then skeletons that match the final rows exactly (40px table rows, 56px list rows), kept at least 400ms so they don't flash (`<Delayed ms={200} min={400}>`, §1.19). Warm cache: no skeleton at all, show cached data and revalidate quietly. One `aria-busy="true"` on the region. Skeleton fill `--surface-2`, no shimmer. |
| Empty (first use) | `Blankslate` (§1.12): flat on the page, left-aligned in the content column, max 480px: one glyph, one sentence that says where things come from, one action. |
| No results | One line naming the filters ("No problems match Graphs · 2400+"), then "Clear filters" and "Remove last filter". The toolbar stays visible. |
| Error | Inline, where the content would be: `--err` icon + plain sentence + "Try again" + a copyable request id (from the `x-request-id` response header when present). Never a centred red triangle. |
| Offline | The top bar's "Offline · changes will sync" chip (from `02`). Cached data stays readable. Writes go to the write queue (§1.21) and show a muted "Waiting to sync" on the row. Actions that need the server (Run, Submit, start a test) are disabled with that reason in their tooltip. |
| Signed out | Public pages render read-only; personal columns hide; one line "Sign in to track your progress" with a text link (not a primary button). Private pages redirect to sign-in with `?next=`. |
| Slow network | After 3s a muted line under the skeleton: "Still loading… the server is slow right now." After 15s: "Try again". |
| Long content | Text truncates with an ellipsis and a full tooltip; stems, statements and solutions never truncate. |
| Many items | Virtualised over 200 rows (`@tanstack/react-virtual` 3.14, MIT, installed); sticky header; the count is always visible. |
| Permission denied | "You don't have access to this." + the reason + one way back. |

### 0.3 M0: the default motion

- Hover: background change only, `var(--d-hover) ease`, under `@media (hover: hover) and (pointer: fine)`. Nothing moves.
- Press: `scale(.97)`, `var(--d-press) var(--ease-out)`.
- Menus and popovers: opacity 0→1 and scale .97→1 from `var(--transform-origin)`, `var(--d-menu) var(--ease-enter)`; exit 160ms `var(--ease-in)`.
- Dialogs: backdrop fade 200ms; panel fade + scale .97→1, `var(--d-dialog) var(--ease-enter)`.
- Sheets and drawers: slide from the edge, `var(--d-sheet) var(--ease-sheet)`, follow the finger 1:1.
- Page change: React `<ViewTransition>` on the outlet (from `02`), 160ms fade with a 6px rise of the main column only. Keyboard-started navigation: no transition.
- Number changes: `<NumberFlow>` (`@number-flow/react` 0.6.2, MIT, installed) only when a value changes while visible.
- Lists: new rows appear without animation; deletes are instant with an Undo toast.
- **Reduced motion:** no transform anywhere; fades of 120ms or less; NumberFlow snaps; the view transition becomes a 120ms cross-fade.

### 0.4 A0: the default accessibility

- Landmarks: one `<main>`, the page `<h1>` gets focus (`tabIndex={-1}`) after navigation and its title is announced (from `02`).
- Every icon-only button has an `aria-label` that contains its tooltip text. Visible labels and accessible names match (`npm run voice:names`).
- Focus ring: 2px `--link`, 2px offset, on `:focus-visible`. Never removed.
- Targets: at least 24×24px on desktop, 44×44px on touch (`@media (pointer: coarse)`).
- Tables: real `<table>` with `<th scope>`; sortable headers are buttons with `aria-sort`; the row action column has a visually hidden header "Actions".
- Lists move with `j`/`k` and open with `Enter`; the keyboard cursor and mouse hover are **one** highlighted row (`--surface-2`), not two.
- Announcements: a polite live region (`role="status"`) for result counts ("124 problems match"), "Copied", "Saved" and undo toasts; an assertive one only for the exam's time warnings and for "Couldn't save".
- Contrast: every text pair is from `00-decisions.md` §3 (all pass 4.5:1); control edges use `--edge` (3:1).
- Colour is never the only signal: every state has a word, a glyph or a shape.

### 0.5 D0: the default "Done when" (every part)

- [ ] Built behind the switch; the old page still works with the switch off.
- [ ] axe: 0 violations (crawl `node scripts/site/crawl.cjs` with the switch on).
- [ ] Screenshots in dark, light and 360px, with the switch on, attached to the PR (`scripts/redesign/all.cjs`). **The light capture must really be light** (research 13 §0 found every `l_` GATE and practice capture was dark): check the `<html>` theme attribute in the capture log.
- [ ] No sideways scroll at 360px.
- [ ] Keyboard-only pass: every control reachable and usable, focus visible.
- [ ] Reduced-motion pass.
- [ ] Banned-list check passes (`node scripts/redesign/banned.mjs`): no gradients, glass, grain, glows, coloured icon tiles, rainbow per item, cards in cards, pill buttons, bounce, tracked capitals, mono eyebrows, cream, clay, flames, XP bars, confetti, badges, podiums, crowns, fake urgency, dashed outlines, two primaries, floating buttons over content.
- [ ] Every state in the part's States table has been seen once (screenshot or test).
- [ ] The tests named in the part pass; `npm test`, `npx tsc -b`, `npx oxlint src`, `npx vite build` pass.
- [ ] Every number on the page is true and names its scope.

---

## 1. Shared components (build these first, phase 8 PR 1)

All live in `client/src/components/ink/` unless noted, are exported from
`client/src/components/ink/index.ts`, and appear in the staff `/kit` gallery (from `01`) in every
state, in both modes. Kit parts come from `client/src/components/sc` (shadcn/ui on Base UI), made
with the repo's import script:

```bash
# in a scratch folder outside the repo
npx shadcn@4.23.0 init -t vite -b base -p nova
npx shadcn@4.23.0 add table tabs toggle-group dropdown-menu context-menu hover-card popover \
  dialog alert-dialog drawer sheet tooltip command kbd slider checkbox radio-group select \
  input textarea field progress skeleton scroll-area separator empty item -y -o
# then, from client/
node scripts/ui/import-shadcn.mjs <scratch>/src/components/ui table tabs toggle-group …
```

`01` restyles these in the Ink tokens. This file only says which one each part uses.

### 1.1 `DataTable` (`components/ink/DataTable.tsx`)

- **Job:** every list of records in this file (problems, sets, submissions, contests, standings,
  PYQs, tests history, leaderboard, syllabus, report rows).
- **Built from:** `@tanstack/react-table` 9.3.1 (MIT, installed) + `@tanstack/react-virtual` 3.14
  (MIT, installed) + `sc/table`. Pattern: GitHub Primer DataTable
  (https://primer.style/product/components/data-table/).
- **Spec:**
  - Row height 40px (normal) or 32px (condensed, set in Display); header 36px, `--t-sm` 500,
    `--text-2`, sticky (`top: var(--topbar)` + any sticky toolbar).
  - Text left, numbers right in `tnum`. Exactly one column sorted by default.
  - Rows separated by a 1px `--hair` rule. Hover and keyboard cursor: `--surface-2`. Selected:
    `--selection` with a 2px `--link` bar on the left edge.
  - Row action: one `⋯` button in the last column (header visually hidden "Actions"); shown on row
    hover or focus on desktop, always on touch.
  - Selection column (checkbox) only where bulk actions exist; `x` toggles, `Shift+x` and
    Shift-click select a range, `Esc` clears. A **bulk bar** (`BulkBar`, §1.18) appears at the
    bottom with the count.
  - Virtualises after 200 rows. `scroll-margin-top` on rows so the sticky header never covers the
    focused row.
  - Optional **sticky first column** for wide tables on phones (standings, palette strip).
  - `pinnedRow` prop: "your row" sticks to the bottom (or top) of the viewport while off-screen.
  - Context menu (Base UI Context Menu via `sc/context-menu`) on right-click / long-press with the
    same items as `⋯` (open in new tab, copy link, plus the page's own).
  - Phone mode (`< 640px`): `renderMobileRow(row)` turns each row into a two-line list item.
- **Accessibility:** `<table>` semantics, `aria-sort`, `aria-rowcount` when virtualised,
  `aria-selected` on selected rows, `j`/`k`/`Enter`/`x`.
- **Test:** `client/src/components/ink/__tests__/DataTable.test.tsx` (sort, select range, pinned row).

### 1.2 `FilterBar` and `FilterToken` (`components/ink/filter/`)

- **Job:** the one filter system for Problems, Submissions, PYQs, Notebook, Contests.
- **Source:** bazza/ui `data-table-filter` (shadcn registry, https://ui.bazza.dev/docs/data-table-filter;
  **confirm its LICENSE file is MIT before importing**; if it is not, build the same API on
  `sc/command` + `sc/popover`). Pattern: Vercel runtime-log filter pills
  (https://vercel.com/changelog/redesigned-search-and-filtering-for-runtime-logs) and Linear's filter
  header (https://linear.app/now/how-we-redesigned-the-linear-ui).
- **Spec:**
  - One toolbar row, 48px, on the page background, sticky under the top bar: `SearchInput` (the
    "ledger line" from AGENTS.md, restyled by `01`) · `Filter` button · applied tokens · right side
    `Display` button and the `CountLine`.
  - `Filter` opens a command list (`sc/command` in `sc/popover`, 320px wide): each facet is a row;
    choosing one opens its editor (multi-select list with counts, range slider, date quick picks).
  - Each applied filter is a `FilterToken`: a `--surface-2` chip, radius `--r-xs`, 28px high,
    `--t-sm`, text "Difficulty 1200–1600", then a 20px `×` button (`aria-label="Remove Difficulty
    1200–1600"`). Click the token to edit it.
  - Typing `difficulty:1200-1600`, `topic:graphs`, `status:wrong` in the search field turns into a
    token on space/Enter; an unknown key is underlined in `--warn` with a hint.
  - Recent filter sets (last 5) appear at the top of the Filter list when the search is empty.
  - `Display` (popover): density (Normal / Condensed), visible columns, sort, and page-specific
    switches (Problems: "Hide topics of unsolved problems").
  - "Save as set" (Problems only) turns the current tokens into a smart set (§2.2).
  - Phone: the toolbar shows search + a `Filter (3)` button that opens a bottom `Drawer` (Base UI
    Drawer, D35) with the same facets and a full-width primary "Show 124 results".
- **State in the URL:** each facet is a query key (`?difficulty=1200-1600&topic=graphs&status=wrong`).
- **Test:** `filter/__tests__/parse.test.ts` (text ⇄ tokens ⇄ URL round trip).

### 1.3 `CountLine` (`components/ink/CountLine.tsx`)

`312 of 3,792 · in GATE CSE and IT` in `--t-sm` `--text-2`, `tnum`. Always names the scope (§5.1).
Polite live region announces changes after a 500ms debounce.

### 1.4 `DifficultyMeter` (`components/ink/DifficultyMeter.tsx`)

- The number (Inter `tnum`, `--t-sm`, `--text`) then three bars, each 3×10px, 2px gap, radius 1.
  Filled bars `--text`, empty bars `--hair`. Bands: ≤1199 one bar, 1200–1899 two, ≥1900 three (on the
  Codeforces-style scale the problems already carry; for problems without a rating the number is
  hidden and only the bars show, from the source's own word).
- Tooltip: "Difficulty 1400 · medium for this site". `aria-label="Difficulty 1400, medium"`.
- Never coloured.

### 1.5 `StatusGlyph` (`components/ink/StatusGlyph.tsx`)

| Status | Glyph (16px) | Label |
|---|---|---|
| solved / right | filled circle with a check, `--text` | "Solved" |
| tried, wrong | circle with ✕ in `--text-2` plus a 6px `--err` dot at the top right | "Tried, not solved" |
| seen / attempted | half-filled circle, `--text-2` | "Seen" |
| due for review | circle with a small clock, `--text-2` | "Due for review" |
| untouched | nothing (empty cell) | — |
| today (daily row) | the word "Today" in `--t-cap` `--text-2` | — |

`role="img"` with `aria-label`.

### 1.6 `VerdictStrip` (`components/ink/VerdictStrip.tsx`)

- **Job:** the one way any judged or checked result is shown (Solve, Submissions, GATE practice,
  Daily, Review, contest paper).
- **Spec:** 36px row. Left: 16px icon (`check` / `x` / `clock` / `alert-triangle`) + verdict word in
  `--t-ui` 500, coloured `--ok` / `--err` / `--text-2` / `--warn` (icon and word only, never a
  coloured slab). Then muted facts in `tnum`: `46 ms · 3.1 MB` or `+2 marks` or `61% of members got
  this right`. Right: "Details" text button and a close `×` where it can be dismissed.
- Vocabulary (Exercism test-runner contract https://exercism.org/docs/building/tooling/test-runners/interface,
  Codeforces/Kattis wording https://support.kattis.com/support/solutions/articles/79000141262-how-judging-works):
  "Accepted", "Wrong answer on test 7", "Time limit exceeded on test 12", "Memory limit exceeded on
  test 3", "Runtime error on test 2", "Compile error", "Judging · test 12 of 40", "Judge error, not
  your fault", "Sample 1 matches" / "Sample 1 differs" (Run), "Correct · +2", "Incorrect · −0.67",
  "Partly right · MSQ gives no partial marks".
- **A Run is never called "Accepted".** Today's Solve shows "Accepted" beside "differs from Sample
  1" after a Run (`d_act_solve_run.png`): that is a bug to fix (§2.3, Console).
- During judging: a determinate 2px `--link` hairline under the strip (judged/total tests).
- Announced politely; on "Accepted" the optional sound (§1.22).

### 1.7 `KpiTile` and `SentenceSummary` (`components/ink/Kpi.tsx`)

- `SentenceSummary`: one line at `--t-ui`, `--text`, that states the takeaway, written by the page's
  sentence function (`components/analytics/sentences.ts` exists; GATE uses `gate/insights/report.ts`).
- `KpiTile`: flat `--surface-1`, radius `--r-sm`, padding `--s4`. Label `--t-sm` `--text-2`; value
  NumberFlow 28px/32 500 `tnum`; delta `--t-cap` with ↑/↓ and the period ("↑ 4 vs last 4 weeks"),
  coloured only when it is a state. At most four per page. **A tile is not rendered while its value
  is zero or unknown** (research 14 §0.6); the sentence carries the page instead.
- Pattern: Strava progress (https://support.strava.com/hc/en-us/articles/28437860016141-Progress-Summary-Chart),
  Vercel Geist (https://vercel.com/geist/introduction).

### 1.8 Chart theme (`components/ink/charts/theme.ts`)

One module, used by every chart in this file (Recharts 3.11 via `sc/chart`, MIT, installed; uPlot
1.6 MIT only if a series passes 5,000 points). Rules from `research/06` §5 and D42:

- Greys carry data: main series `--text` 1.5px; comparison (members' median, cohort) `--text-3` 1px
  **solid** (dashed lines are banned by D16, so the comparison is thinner and lighter instead);
  "you" or "now" `--link` 2px with a 3px end dot.
- Bars `--text-3` at 60% opacity; the selected or current bar `--text` (or `--link` when it means
  "you"); top radius 2; gap 30% of the bar width.
- Gridlines horizontal only, `--hair`, 3–5 lines. Axis text `--t-cap` `--text-2` `tnum`.
- No legend boxes: label line ends directly. No animation on load; 300ms `--ease-out` on data change;
  tooltips are `--surface-3` with `--shadow-float`, follow the pointer with no lag.
- `accessibilityLayer` on; every chart has a visually hidden `<table>` with the same numbers and a
  "Show as table" toggle for everyone.
- Run the dataviz palette validator on the final greys in both modes (the `dataviz` skill).

### 1.9 `ActivityCalendar` (`components/ink/ActivityCalendar.tsx`)

- 53 weeks × 7 days (profile) or 30 days (daily row), cells 11px, radius 2, gap 2px.
- One ink ramp: empty `--surface-2`, then `--text` at 25%, 45%, 70%, 100% opacity. Fixed thresholds
  (1, 3, 6, 10+ solves or answers), never scaled to the visible range (GitHub's scaling confuses
  people: https://github.com/orgs/community/discussions/23261).
- Today's cell: a 1.5px `--link` ring. Clicking a day opens that day's list (Profile → Activity).
- Legend "Less □□□□□ More", caption "212 active days in 2026" (true count from data).
- Keyboard: the grid is one tab stop; arrows move by day/week; `Enter` opens the day.
  `aria-label` per cell "16 Dec 2026: 4 solves".
- Build on `react-activity-calendar` 3.2.6 (MIT, https://github.com/grubersjoe/react-activity-calendar)
  **or** extend the existing `gate/insights/ActivityHeatmap.tsx` and
  `components/profile/ActivityHeatmap.tsx` into this one component (preferred: no new dependency;
  delete the two copies after).

### 1.10 `QuestionMeta`, `OptionRow`, `NatKeypad`, `PaletteChip`, `LevelMeter` (GATE)

Built in `client/src/gate/ink/` (spec in §3.0.4). They are listed here so practice pages that show
GATE questions (contests, notebook) use the same parts.

### 1.11 `Timeline` (`components/ink/Timeline.tsx`)

Primer Timeline (https://primer.style/product/components/timeline/): an `<ol>`, 16px glyph on a 1px
`--hair` vertical rule, condensed items, muted relative time that links to the item's permalink.
Used for attempts on a problem, a submission's re-judge history, a profile's recent activity and the
contest event log.

### 1.12 `Blankslate` (`components/ink/Blankslate.tsx`)

Primer Blankslate anatomy (https://primer.style/product/components/blankslate/): optional 24px
glyph (`--text-3`), heading `--t-h4` 500, one sentence `--text-2`, one action (primary only when it
is the page's only primary), optional secondary link. Flat, left-aligned, max 480px. Variants:
`first-use`, `no-results`, `error`, `permission`, `offline`.

### 1.13 `CodeView` and `DiffView` (`components/ink/code/`)

- `CodeView`: read-only CodeMirror 6 with the Nexora Ink code theme (§2.3.4), line numbers, a `Copy`
  button (§1.17) and "Open in editor". Used in Submissions, the statement's examples, Workshop and
  the contest paper.
- `DiffView`: `@codemirror/merge` 6.13.0 (MIT, new dependency) `unifiedMergeView` with
  `highlightChanges: true`, `gutter: true`, `collapseUnchanged: { margin: 3, minSize: 4 }`
  (https://codemirror.net/docs/ref/#merge). Toggle "Side by side" uses `MergeView`. Used for test
  output diffs and "Compare with previous attempt".
- Install (from `client/`):
  `npm install @codemirror/merge@6.13.0 @codemirror/lang-cpp @codemirror/lang-java @codemirror/lang-python @codemirror/commands @codemirror/search @codemirror/autocomplete`
  (all MIT; pin the exact versions npm resolves today in `package.json`).

### 1.14 `PageHeader` usage

From `02`. In this file every page uses: breadcrumb in the top bar (not in the page), then a title
row (`--t-h1` on index pages, `--t-h2` on GATE inner pages, 500 weight, `--font-ui`) with the one
primary action on the right and at most one secondary, an optional one-line description (`--t-ui`,
`--text-2`, ≤ 90 characters, hidden after the first visit where noted), then an optional underline
tab row (40px, text only, current tab `--text` with a 2px `--link` underline, others `--text-2`;
counts in plain `tnum` after the label). On phones the tab row scrolls sideways inside itself with a
24px fade mask on the right edge (a mask is a fade of the content, not a decorative gradient; if the
banned-list lint flags it, use a 1px `--hair` edge marker instead) and keeps the current tab in view.

### 1.15 `HoverPreview` (`components/ink/HoverPreview.tsx`)

Base UI Preview Card (`sc/hover-card`): opens after 500ms rest, closes after 150ms grace, swaps
instantly between neighbours, never on touch (Wikipedia Page Previews timing,
https://phabricator.wikimedia.org/T215420). Content is fetched through the warm `useApi` cache.
Used on problem links, GATE question ids, usernames and set names.

### 1.16 `ShortcutScope` (`client/src/lib/keys.ts`)

The page registers its keys with `useVoiceAction` (the existing action registry) so ⌘K, the `?`
sheet and the keys can never disagree (`research/10` §3.1–3.2). Respect Settings → Keyboard → "Use
single-key shortcuts" (GitHub pattern). Match `e.key`, not `e.code`. Never take ⌘L, ⌘T, ⌘W.

### 1.17 `CopyButton` (`components/ink/CopyButton.tsx`)

`navigator.clipboard.writeText`; the icon cross-fades to a check for 1.5s and a polite live region
says "Copied". No toast. Replaces the ad-hoc copy buttons on these pages.

### 1.18 `BulkBar` (`components/ink/BulkBar.tsx`)

Fixed at the bottom of the content column (above the phone tab bar), `--surface-3` with
`--shadow-float`, radius `--r-md`, 48px: "3 selected" · actions · "Clear (Esc)". It never covers a
row's own action: the list gets `padding-bottom: 72px` while it shows.

### 1.19 `Delayed` (`components/ink/Delayed.tsx`)

`<Delayed ms={200} min={400}>{skeleton}</Delayed>`: renders the child only after `ms`, and once shown
keeps it for at least `min` (Vercel guidelines, https://vercel.com/design/guidelines).

### 1.20 `useUrlState` (`client/src/lib/urlState.ts`)

`const [tab, setTab] = useUrlState('tab', 'all')`, typed parsers for numbers, ranges and lists,
`replace` for typing and `push` for tab changes. Unit test `lib/__tests__/urlState.test.ts`.

### 1.21 `mutate`, `undo` and the write queue

From `research/10` §2.1, §2.7, §3.4 (built once in phase 3 by `02`; if not yet there, build here):

- `client/src/lib/mutate.ts`: `mutate({ key, optimistic, request, undo?, label })` updates the
  `useApi` cache at once, sends the request with an `Idempotency-Key`, rolls back and shows "Couldn't
  save · Retry" on failure, offers Undo on success.
- `client/src/lib/undo.ts`: 20-entry stack; ⌘Z outside text fields; undo returns to the route where
  the action happened.
- `client/src/lib/writeQueue.ts`: IndexedDB queue (`idb-keyval`, Apache-2.0) resent on `online`,
  oldest first. Used by GATE answers, review grades, bookmarks, notes and the exam console.
- **Never optimistic:** judge verdicts, exam submission, test grading, lesson completion. They show
  a pending state.

### 1.22 Sounds (opt-in)

From `research/10` §9.1: Web Audio, synthesised, −24 dBFS or quieter, behind Settings → Sound →
"Interface sounds" (off by default). In this file: "Accepted" (a soft two-note rise, 160ms) on Solve
and in contests; "Wrong" (one low tick, 60ms) in practice only, never in a test; "5 minutes left"
(one tone, once) in the exam console. `client/src/lib/sound.ts`.

---
## 2. Practice

### 2.1 Problems (`/problems`) — template "Index"

- **Job:** find the next problem to solve, fast, from every judge in one dense, filterable table.
- **Today** (`d_problems.png`, `p_problems.png`, `pages/ProblemsPage.tsx`, `components/problems/*`):
  - Three hero cards before the list (progress ring with green/yellow/red bars, an empty "Problem of
    the day", "0 problems from 0 judges"): 200px of filler.
  - Two search fields (top bar "Search problems…" and the page's own) plus an "Ask AI" button.
  - Eight dropdown pills in a row ("All" five times); topics and tags are separate lists.
  - Empty state is a 320px card with the logo that blames the user's wait.
  - Difficulty is coloured text; "Problem sets" and "Surprise me" float as text buttons.
  - The Dock and AI button cover the bottom of the list.
- **Target layout**

```
Desktop ≥1024 (sidebar 248 on the left; content max 1280, margin 48)
┌──────────────────────────────────────────────────────────────────────────────┐
│ Problems                                                  [Pick one for me]  │ title --t-h1, ink primary
│ All problems   Sets   Daily                                                  │ underline tabs 40px
│ 38 solved · 12 tried · 1,204 to go — Arrays 9 · Graphs 2 · DP 0              │ progress line, --t-sm, links
├──────────────────────────────────────────────────────────────────────────────┤
│ ⌕ Search problems or describe one…   [Filter]  Graphs ×  1200–1600 ×   [Display] 124 of 5,210 │ sticky 48px toolbar
├──────────────────────────────────────────────────────────────────────────────┤
│ ●  CF 1915C  Odd/Even Increments      Graphs, Greedy +2   1400 ▮▮▯   8,214   61% ⋯ │ 40px rows
│ ◐  LC 42     Trapping Rain Water      Two pointers        1900 ▮▮▮  12,903   48%   │
│ Today  AC abc301_d  …                                                        │ daily pinned first
└──────────────────────────────────────────────────────────────────────────────┘

Phone 360–430 (margin 16; bottom tab bar 56)
┌──────────────────────────────┐
│ Problems        [Pick one]   │ title --t-h2; primary as a 36px ink button
│ All  Sets  Daily  →          │ tabs scroll
│ ⌕ Search…          [Filter 2]│
│ 124 of 5,210                 │
│ ● Odd/Even Increments        │ two-line rows, 56px
│   CF 1915C · 1400 ▮▮▯ · Graphs│
│ ◐ Trapping Rain Water        │
│   LC 42 · 1900 ▮▮▮ · Two ptr │
└──────────────────────────────┘
```

  - Tablet 640–1023: same as desktop with the Topics column hidden (shown in the title's second line).
- **Parts**

| Element | Kit part | Tokens |
|---|---|---|
| Title row, tabs | `PageHeader` (§1.14), `sc/tabs` | `--t-h1`, tab underline `--link` |
| Primary "Pick one for me" | `sc/button` variant `primary` | `--primary`/`--on-primary`, radius `--r-sm`, 36px |
| Progress line | plain text links | `--t-sm` `--text-2`, numbers `--text` `tnum` |
| Toolbar | `FilterBar` (§1.2), `CountLine` | sticky, `--bg` |
| Table | `DataTable` (§1.1) | 40px rows, `--hair` |
| Status column | `StatusGlyph` (§1.5) | 16px |
| Source id | text | `--t-sm` `--text-3` `tnum` (not mono) |
| Topics | `sc/badge` variant `quiet` | `--surface-2`, `--r-xs`, `--t-cap`; max 2 then `+3` |
| Difficulty | `DifficultyMeter` (§1.4) | ink |
| Solved by, Acceptance | text | right, `tnum`, `--text-2` |
| Row menu | `sc/dropdown-menu` + `sc/context-menu` | `--surface-3` |
| Hover preview on the title | `HoverPreview` (§1.15) | 320px card: statement first line, limits, your status |

- **Features**
  - Columns: status · `#` (source id) · title · topics · difficulty · solved by · acceptance · `⋯`.
    Default sort: the site's current default (keep it); one sorted column.
  - Filter facets: Difficulty (range slider 800–3500), Status (Solved / Tried / Not tried / Due),
    Platform (Codeforces, CodeChef, AtCoder, LeetCode, SPOJ, Project Euler, NexoraGuru Learn,
    custom), Topic (one list grouped "Topics" and "Techniques": today's topics + tags merged),
    Company, Source set, Language solved in.
  - "Describe a problem" is a mode of the same search: the last suggestion row is "Search by
    meaning ⌘↵" (calls today's `/api/ai/find-problems`); no separate "Ask AI" button.
  - Display: Normal/Condensed, columns, sort, "Hide topics of unsolved problems" (Codeforces has this
    because tags spoil problems: https://codeforces.com/blog/entry/65302).
  - "Save as set" from the Filter menu → creates a smart set (§2.2) and opens it.
  - Progress line numbers are links that apply a filter (`38 solved` → `status=solved`). It shows only
    after the first solve. Pattern: LeetCode study-plan progress on the list
    (https://leetcode.com/discuss/post/5736503/feature-release-notes-by-leetcode-9awg/).
  - Daily problem: a pinned first row labelled "Today" in the status column; absent when none.
  - Row menu and context menu: Open, Open in new tab, Add to set…, Asked at… (existing
    `AskedAtDialog`), Open on source site ↗, Copy link, Bookmark.
  - Multi-select (`x`) → BulkBar: Add to set, Bookmark, Copy links.
  - Keys: `/` search, `f` filter, `j`/`k`, `Enter` open, `o` open in new tab, `x` select, `r` "Pick one
    for me", `g p` from anywhere opens this page. All registered with `useVoiceAction` so ⌘K lists
    "Filter by topic…", "Pick a problem", "Hide topics of unsolved problems".
  - Prefetch on intent: 200ms hover/focus on a row prefetches the Solve chunk and `/api/problems/:id`
    (`research/10` §2.3).
  - Shared-element view transition: the row's title → the Solve strip title (`problem-${id}`).
  - State in the URL: `?tab=&q=&difficulty=&status=&platform=&topic=&company=&set=&sort=&dir=&density=`.
  - Remembered: density and visible columns per device (`localStorage` key `ink:problems:display`).
  - Offline: the last loaded page of results stays readable; the table says "Offline · showing the
    list from 10:42".
- **States** (S0 plus)

| State | What shows |
|---|---|
| Catalogue not imported (today's screenshot) | Staff: Blankslate "No problems imported yet" + "Open Admin → Sources". Members: "The problem list is being prepared" + link "Practise Learn problems" (`/courses/dsa`). Never the logo. |
| No results | "No problems match Graphs · 2400+" · "Clear filters" · the nearest broader query "Show 2000+ instead". |
| Signed out | Table works; status column and progress line hidden; "Sign in to track your progress" link in the progress line's place. |
| 10k rows | Server pagination of 100 per request, client virtualisation; "Load more" on phone (no page numbers; `components/problems/Pagination.tsx` retired under ink). |
| AI search failed | Inline under the search: "Search by meaning isn't available right now. Showing word matches." |

- **Motion:** M0. Filter popover 220ms; tokens appear instantly (no animation on add/remove).
- **Accessibility:** A0. The search has `role="combobox"` with the suggestion list; the count is
  announced politely; the "Today" row is announced as "Today's problem".
- **Data and API**
  - `GET /api/problems` (query params already used by `ProblemsPage.tsx`), `GET /api/problems/summary`
    (progress line), `GET /api/tags`, `POST /api/ai/find-problems`, `GET /api/problem-sets-for/:problemId`,
    `GET /api/problems/:id/asked`, `/api/bookmarks`.
  - **Server change:** `GET /api/problems` accepts `difficultyMin`, `difficultyMax`, `topic` (merged
    topics+tags), `company`, `status` (needs the signed-in user), `sort`, `dir`, `offset`, `limit`
    (≤100), and returns `{ items, total }`. Check which of these exist first; add only the missing
    ones. Test: `tests/problems-list.test.js` (filters combine, total counts, limit capped at 100,
    status requires sign-in).
- **Build steps**
  1. Create `client/src/pages/ink/ProblemsInk.tsx`; route `/problems` renders it when `useInk()`.
  2. Reuse the data hook from `ProblemsPage.tsx` (move its fetch into `components/problems/useProblems.ts`
     so both pages share it).
  3. Build the columns in `components/problems/ink/columns.tsx` with `DataTable`.
  4. Wire `FilterBar` facets from `/api/tags` and the platform list in `lib/sources.ts`.
  5. Add the progress line from `/api/problems/summary`.
  6. Add the daily row, row menu, context menu, bulk bar, keys, prefetch and view transition name.
  7. Phone row renderer and the Filter drawer.
  8. Server params and `tests/problems-list.test.js`.
- **Done when:** D0, plus: one search field on the page (the top bar's search does not say "Search
  problems" on this page; it is the global ⌘K field from `02`); no colour on difficulty; all four
  states seen; `tests/problems-list.test.js` passes.

---

### 2.2 Problem sets (`/problems/sets`, `/problems/sets/:id`, `/problems/sets/company/:company`)

- **Job:** follow a curated or self-made list of problems and always know the next one.
- **Today** (`d_problems_sets.png`, `d_problems_sets_tab_series.png`, `p_problems_sets_tab_series.png`,
  `pages/ProblemSetsPage.tsx`, `pages/ProblemSetPage.tsx`, `components/problems/sets/SetDialogs.tsx`):
  - Every set is a frosted card with a "Series" eyebrow repeated on every card.
  - Two back buttons (a box above the breadcrumb plus the top bar's).
  - "Add a series" is the lavender primary although the job is following a set.
  - Phone: three cards per screen; the AI button covers the second.
- **Target layout**

```
Desktop — /problems/sets (a tab of Problems; URL unchanged)
┌──────────────────────────────────────────────────────────────────────┐
│ Problems                                                             │
│ All problems   Sets   Daily                                          │
│ Following 3 · Famous lists · Companies · Shared · Yours              │ second underline row, --t-sm
│ ⌕ Search sets…                                         42 sets       │
├──────────────────────────────────────────────────────────────────────┤
│ NeetCode 150        NeetCode         150   12 / 150 ─────────  Dec 2026 │ 48px rows; 2px progress hairline
│ Blind 75            Yangshun Tay      75    0 / 75                Nov 2026│
└──────────────────────────────────────────────────────────────────────┘

Desktop — /problems/sets/:id (template "Record" + table)
┌──────────────────────────────────────────────────────────────────────┐
│ NeetCode 150                                  [Continue: Two Sum II] │ primary = next unsolved in order
│ by NeetCode · 150 problems · 12 solved · updated Dec 2026   Follow   │
│ Rules: Topic = Arrays × · Difficulty ≤ 1600 ×        Edit rules      │ smart sets only
├──────────────────────────────────────────────────────────────────────┤
│ Arrays & hashing                                    7 / 9 ───────    │ section heading row
│  1 ● Contains Duplicate        LC 217   800 ▮▯▯                      │
│  2   Valid Anagram             LC 242   800 ▮▯▯                      │
│  3   Group Anagrams ↗ on LeetCode                                    │ not hosted: links out
└──────────────────────────────────────────────────────────────────────┘

Phone
┌──────────────────────────────┐
│ NeetCode 150                 │
│ 12 of 150 solved · Follow    │
│ Arrays & hashing   7 / 9     │
│ 1 ● Contains Duplicate       │
│   LC 217 · 800 ▮▯▯           │
│ ──────────────────────────── │
│ [ Continue: Two Sum II     ] │ sticky 56px bottom bar above the tab bar
└──────────────────────────────┘
```

- **Parts:** `PageHeader` with a second tab row (`sc/tabs`, `--t-sm`); `DataTable` for the set list
  (columns name+curator, count, progress, updated) and for a set's problems (with an order column);
  progress hairline = `sc/progress` 2px, `--text` fill on `--hair`; section rows are `<th
  colspan>` headings, `--t-sm` 500, with count; Companies tab = an A–Z jump row (`sc/toggle-group`)
  over a dense alphabetical index (name + count, 4 columns desktop, 1 column phone); "Follow" =
  `sc/toggle` (secondary).
- **Features**
  - Tabs: Following (only when you follow one; first) · Famous lists · Companies · Shared · Yours.
  - Primary: "New set" only on Yours; none elsewhere. On a set page: "Continue: <next unsolved>"
    (when fully solved: no primary; the header says "Completed 12 Dec" as a fact).
  - Smart sets (LeetCode Smart List): a set may store filter rules; they show as read-only
    `FilterToken`s; owners get "Edit rules" (opens the Problems filter with the rules applied, and
    "Save to this set").
  - Owners: drag rows to reorder (keyboard: focus the handle, `Space` to lift, arrows, `Space` to drop,
    `Esc` cancel) with `@dnd-kit/react` (**confirm MIT on its LICENSE before installing**) or
    Pragmatic drag and drop (Apache-2.0); a "Move to…" menu item does the same without dragging.
    Order saves optimistically (`mutate`) with Undo.
  - Owners: rename inline (Enter saves, Esc cancels), delete with Undo (6s toast), share
    (`ShareSheet`), make public/private.
  - Company set: "Asked in the last 6 months · All time" segmented switch (when the data has dates).
  - Not-hosted problems: row links out with ↗ and "on LeetCode"; a note "None of these are hosted here
    yet" when all are external.
  - Keys: `j`/`k`, `Enter`, `c` continue, `f` follow.
  - URL: `?tab=following|famous|companies|shared|yours&q=`; set page `?section=` scrolls to a section.
- **States** (S0 plus): Following empty → the tab is absent. Yours empty → Blankslate "Make a list
  of problems to work through" + "New set". Set not found → "This set doesn't exist or is private" +
  "All sets". Fully solved → "Completed 12 Dec" line, no confetti.
- **Motion:** M0; reorder uses a 200ms `--ease-move` slide of the displaced rows (none under
  reduced motion).
- **Accessibility:** A0; drag handles have `aria-roledescription="sortable"` and announcements
  "Moved Two Sum to position 3 of 9".
- **Data and API:** `GET /api/problem-sets`, `GET /api/problem-sets/:id`,
  `GET /api/problem-sets/company/:name`, `POST/PUT/DELETE /api/problem-sets/:id`,
  `POST /api/problem-sets/:id/items`, `DELETE /api/problem-sets/:id/items/:position`,
  `PUT /api/problem-sets/:id/order`, `PUT/DELETE /api/problem-sets/:id/like` (= Follow).
  **New:** `rules` JSON column on a set (smart sets) and server-side evaluation in
  `GET /api/problem-sets/:id`; test `tests/problem-sets-smart.test.js` (rules → items, ordering kept
  for manual items, owner-only edit).
- **Build steps**
  1. `pages/ink/ProblemSetsInk.tsx`, `pages/ink/ProblemSetInk.tsx`; route switch on `useInk()`.
  2. Move fetching into `components/problems/sets/useSets.ts` shared with the old pages.
  3. Set list table, company index, set page table with sections.
  4. Smart-set rules (server first, with the test), then "Edit rules".
  5. Reorder, rename, delete with Undo, follow.
  6. Phone sticky Continue bar (`padding-bottom: calc(var(--tabbar) + 56px + env(safe-area-inset-bottom))` on the list).
- **Done when:** D0; one back button (the top bar's `BackButton`); no "Series" eyebrow; the smart-set
  test passes.

---

### 2.3 Solve (`/solve/:id`, `/solve/learn/:id`, `/solve/custom/:id`) — template "Workspace"

The most-used tool on the site. It gets the most care.

- **Job:** read a problem, write code, run it on examples and your own tests, submit, understand
  why it failed, and learn from it — without leaving the page.
- **Today** (`d_solve_learn_arr-c-sum.png`, `d_act_solve_run.png`, `d_act_solve_dryrun.png`,
  `p_solve_learn_arr-c-sum.png`, `pages/SolvePage.tsx` 1,508 lines, `components/solve/*`):
  - About 25 controls before the first line of code: the site top bar (search, 8 icons, avatar), a
    second toolbar (language, Dry run, Run, Submit, layout, fullscreen, ⋯), panel headers with drag
    grips, ⋯, expand and minimise, and the editor's own toolbar row.
  - The statement is a frosted card with example cards inside it; "● Easy 800" uses a green dot.
  - The console has three stacked tab strips in 120px (Console/Tests/Result/Dry run/How it runs;
    Result/Analysis; 13 test chips that overflow).
  - **Bug:** after Run, the result shows "Accepted" next to "differs from Sample 1"
    (`d_act_solve_run.png`). A Run must never say "Accepted".
  - The verdict is a separate tab, so a new result can be missed.
  - The AI float covers the console's file actions; on the phone the page is the desktop layout
    squeezed and Monaco is used (Monaco does not support mobile browsers:
    https://github.com/microsoft/monaco-editor).

#### 2.3.1 The frame

```
Desktop ≥1200 — sidebar hidden (peeks on left-edge hover), phone tab bar hidden
┌───────────────────────────────────────────────────────────────────────────────────────┐
│ ‹ Back  Odd/Even Increments  CF 1915C     C++20 ▾   [Run ⌘']  [Submit ⌘↵]    Ask 🎙 🔔 ⊞ ⋯ │ 48px workspace strip (= the top bar)
├──────────────────────────────┬────────────────────────────────────────────────────────┤
│ Description Editorial Subm.  │ main.cpp                                         ⋯     │ 32px pane headers
│                              │  1  #include <bits/stdc++.h>                           │
│ Odd/Even Increments          │  2  using namespace std;                               │
│ 1400 ▮▮▯ · 2 s · 256 MB      │  …                                                     │
│                              │                                                        │
│ statement in Newsreader 18/30│                                                        │
│ max 68ch                     │ Ln 12, Col 4 · C++20 · Saved                           │ 22px status bar
│                              ├────────────────────────────────────────────────────────┤
│ Examples          Copy all   │ ✕ Wrong answer on test 7 · 46 ms · 3.1 MB   Details × │ 36px verdict strip (pinned)
│ Input │ Output   ⧉ ▷ ◇       │ Tests  Output  Dry run  How it runs              ⋯     │ one tab row
│ 5     │ 15                   │ ✓ Sample 1 │ Input      Expected     Your output     │
│ 1 2 3 │                      │ ✕ Sample 2 │ 3          6            5               │
│       │                      │ ○ Test 1   │            ~~6~~ 5  (first difference)  │
│ [Hint]                       │ + Add test │                                         │
└──────────────────────────────┴────────────────────────────────────────────────────────┘
 Statement 40% | Editor 60%; editor/console split 62/38 by default. Separators 1px --hair.
```

- **The strip replaces both the site top bar and today's second toolbar** (one bar, 48px =
  `--topbar`). Left: sidebar toggle (`⌘\`), `BackButton`, title (`--t-ui` 500, truncates), source
  id (`--t-sm` `--text-3`), Learn/custom meta (see §2.3.10). Centre: language select (`sc/select`,
  quiet), **Run** (secondary, `⌘'`), **Submit** (the one primary, ink, `⌘↵`). Right: optional timer
  (off by default; Settings → Solve), **Ask** (opens the AI panel from `02`), mic, Inbox, layout menu
  (`⊞`), `⋯` (Format, Reset to template, Vim mode, Font size, Zen, Pop out the stage, Shortcuts,
  Report a problem). During a call the call pill sits right of Submit in compact form (from `02`).
- **Panes:** exactly three — Statement | Editor over Console. `react-resizable-panels` 4.27 (MIT,
  installed as ^4.24) `Group`/`Panel`/`Separator`. Persist with `onLayoutChanged` to
  `localStorage` key `ink:solve:layout:<breakpoint>` and to the server profile (`research/10` §5.5)
  through the existing `/api/settings`. Each separator: 1px `--hair`, an 8px hit area, hover and drag
  turn it into a 2px `--link` line (`col-resize`/`row-resize` cursor), `aria-label="Resize statement
  and editor"`, arrow keys resize by 5%, `Home`/`End` collapse/expand, double-click resets.
- **Pane headers:** 32px, label `--t-sm` 500, one `⋯` menu. No drag grips; the header is the drag
  target when moving panes in "Custom" layout. Double-click a header or `⌘⇧↵` **zooms** that pane to
  fill the workspace (Zed's pane zoom, https://zed.dev/blog/new-panel-system); again to restore.
- **Collapse/minimise:** the Statement collapses to a 32px vertical strip (click or `⌘1` to reopen);
  the Console collapses to its 36px verdict strip (`⌘J` toggles, VS Code muscle memory).
- **Layout presets** (existing `components/solve/workspace/state.ts` `PRESETS`: Classic, Mirrored,
  Three columns, Floating tests, Focus) live in the layout menu as a radio list with a small
  wireframe glyph each; "Zen" (statement + editor only, `research/10` §5.3) is added. The floating
  "Arena" tests window (`components/solve/Arena.tsx`) stays as the "Floating tests" preset.
- **Focus on open:** the editor (desktop). The statement scroll position and the console tab are
  restored per problem (`sessionStorage`).

#### 2.3.2 Statement pane

- Tabs (underline, 32px): Description · Editorial (locked text "Opens after you solve it or after
  3 attempts", per today's rule — check `ProblemPanel.tsx` and keep the same rule) · Submissions
  (your attempts on this problem as a `Timeline`, §1.11).
- Title `--t-h3` 500 `--font-ui`; meta one muted line: `1400 ▮▮▯ · 2 s · 256 MB · Arrays, Prefix
  sums` (topics hidden until solved when "Hide topics of unsolved problems" is on: shows "Topics
  hidden · Show").
- Body: the reader typography from `styles/reader.css` in `--font-read` `--t-read`, max 68ch; KaTeX
  as today; images break out to the pane width; `StatementMedia.tsx` kept.
- **Examples:** each is a two-column block (Input | Output) on `--surface-2`, radius `--r-sm`, code in
  `--font-code` 13/20, no inner card. Hover/focus reveals icon buttons: Copy (⧉), Run this (▷),
  Dry run this (◇), Add to tests (+). "Copy all samples" in the Examples heading (AtCoder users
  install a userscript for this: https://greasyfork.org/scripts/577855-atcoder-all-samples-at-once).
- **Hint** button (secondary, at the end of the statement and in ⌘K, key `⌘⇧H`) opens the hint
  sheet (§2.3.6).
- Translate (existing `TranslateBar.tsx`): in the pane `⋯` menu ("Read in Hindi"), not a bar.

#### 2.3.3 Editor pane

- **Desktop: Monaco** (`monaco-editor` 0.58, `@monaco-editor/react` 4.7, MIT, installed) in
  `components/solve/CodeEditor.tsx`. **Phone (`pointer: coarse` and width < 768): CodeMirror 6**
  (D31) in a new `components/solve/CodeEditorTouch.tsx` with the same props, chosen by
  `components/solve/EditorSwitch.tsx`. Both lazy-loaded; the editor area reserves its exact size
  (zero layout shift).
- Font: JetBrains Mono 14/22 (desktop), 15/24 (phone), ligatures off.
- The old editor toolbar row is removed; its items are in the pane `⋯` and in ⌘K: Format (`⇧⌥F`),
  Reset to template (with Undo), Language docs, Vim mode (existing `monaco-vim`), Font size, Wrap
  lines, Show minimap (off by default).
- Status bar 22px: `Ln 12, Col 4 · C++20 · Saved` (`--t-cap` `--text-3`), plus "Saved on this
  device" while offline. Code saves to `localStorage` on every change (debounced 500ms) as today
  (`learn/progress` `codeKey`), and to the server where the existing code does.
- Diagnostics: compile errors from `lib/diagnostics.ts` become Monaco markers (squiggle in `--err`)
  and gutter glyphs; clicking an error line in the Output log jumps here.
- Voice code edits (§2.3.7) and the collaborative `y-monaco` binding stay.

#### 2.3.4 The Nexora Ink code theme (D30)

One theme, written once as data in `client/src/theme/code/nexoraInk.ts`, exported three ways:
`monacoTheme()` (`monaco.editor.defineTheme('nexora-ink-dark' | 'nexora-ink-light', { base: 'vs-dark' | 'vs', inherit: false, rules, colors })`),
`cmTheme()` (CodeMirror `EditorView.theme` + `HighlightStyle.define` from `@codemirror/language`;
no `@uiw` package needed) and `shikiTheme()` (for lessons, owned by `03`). Rules from tonsky
(https://tonsky.me/blog/syntax-highlighting/): highlight only strings, constants and numbers,
comments, and top-level definitions; keywords, calls and variables stay plain; punctuation is
greyed; **at most four token colours**; no bold, italic only for comments.

| Role | Ink night (dark) | Paper (light) | Basis |
|---|---|---|---|
| background | `--surface-1` `#14161A` | `#FFFFFF` | the pane surface, never a black hole |
| foreground (keywords, calls, variables) | `--text` `#E8E9EC` | `--text` `#151922` | Vesper: keywords not coloured |
| punctuation, operators | `--text-3` `#95989F` | `--text-3` `#636870` | tonsky |
| strings | `#C9B48A` (a muted warm ink) | `#7A5A12` | one warm tone instead of Vesper's mint |
| numbers and constants | `#B9A3D9` | `#6B3FA0` | Alabaster constants hue, desaturated |
| comments (italic) | `#8FB4E8` | `#2855AD` (`--link`) | Alabaster's "bright comments" idea in the link hue |
| definitions (function and type names where defined) | `#FFFFFF` (one step brighter than plain text) | `#000000` (one step darker) | Alabaster marks definitions; no bold (tonsky) |
| line numbers | `--text-3` | `--text-3` | |
| current line | `--surface-2` | `#F0F1F3` | |
| selection | `--selection` `#152235` | `#DDE8FD` | D3 |
| cursor | `--text` | `--text` | |
| matching bracket | 1px `--edge` box | 1px `--edge` box | |
| error squiggle | `--err` | `--err` | |

- **Check before shipping:** every token colour must reach 4.5:1 on its background. The three hex
  values above that are not tokens (`#C9B48A`, `#B9A3D9`, `#8FB4E8` and the light ones) are starting
  points: run `client/scripts/theme/code-contrast.mjs` (new; it reads `nexoraInk.ts` and fails below
  4.5:1) and adjust lightness only, keeping the hue. Add the check to `tests/theme-contrast.test.js`.
- Credit in the PR and in `nexoraInk.ts`: Alabaster (MIT, © 2018 Nikita Prokopov,
  https://github.com/tonsky/vscode-theme-alabaster) and Vesper (MIT, © 2023 Rauno Freiberg,
  https://github.com/raunofreiberg/vesper).

#### 2.3.5 Console pane: verdict strip, tests, diff, output log, run history, dry run, how it runs

- **Verdict strip** (`VerdictStrip`, §1.6) pinned at the top of the console, in every tab, after
  any Run or Submit. Close with `×` or `Esc` (focus in console). Replaces the "Result" tab and
  `components/solve/VerdictBanner.tsx`'s banner under ink.
  - Run: "Sample 1 matches · Sample 2 differs" (per case), never "Accepted".
  - Submit: the judge's verdict with "on test N" (judging stops at the first failure, so later tests
    are unknown: https://po.kattis.com/help/judgements). While judging: "Judging · test 12 of 40" with
    the determinate hairline.
  - Accepted: "Accepted · 46 ms · 3.1 MB · fastest of your 3 accepted runs" (a fact about you; no
    "beats X%" — runtime percentiles are noise: https://dev.to/ompals/leetcodes-runtime-beats-x-is-x-reliable-3j3j).
    Then two quiet text actions: "Explain it back (counts toward mastery)" (§2.3.8) and "Translate or
    improve" (build mode, §2.3.7).
  - Compile error: "Compile error" and the Output tab opens on the compiler log.
- **One tab row** (32px): Tests · Output · Dry run · How it runs. (Analysis, today's second row, moves
  into Output's run entries as "Analyse this run"; AI tests move to the Tests list footer.)
- **Tests tab**
  - Left: a 168px **vertical case list**: Sample 1, Sample 2, Your test 1…, Generated 1…; each row 32px
    with a `StatusGlyph` after a run and the time (`12 ms`). Filter "Failed only" when > 10 cases.
    Virtualised past 50. Footer: "+ Add test" and "Generate tests" (today's `AiTestsPanel.tsx` /
    `useAutoTests.ts`, `/api/ai/testgen`). Replaces the 13-chip row in `TestcaseDeck.tsx`.
  - Right: Input · Expected · Your output in three columns at ≥ 1000px pane width, stacked below.
    Input is editable for your own tests (CodeMirror, `--font-code` 13/20); Expected is editable for
    your tests and read-only for samples.
  - **Diff** for a failed case: `DiffView` (§1.13) unified by default with the first differing
    character marked by a 1.5px `--err` underline and the line number; long equal stretches collapsed;
    "Side by side" toggle; whitespace-only differences named in words ("Your output has an extra space
    at the end of line 2"), using today's `mismatchNote` in `components/solve/codeLang.ts`.
  - Per-case actions: Run this, Dry run this, Copy input, Delete (Undo).
- **Output tab** (the GitHub Actions log pattern:
  https://blog.github.com/news-insights/product-news/a-better-logs-experience-with-github-actions/)
  - Each Run/Submit is a collapsible entry: header "Run · 14:02 · Sample 2 differs · 46 ms"; the
    latest open, earlier ones closed. This is the **run history**, kept for the session
    (`sessionStorage`, last 30 entries) — Replit keeps "a persistent history of executions"
    (https://docs.replit.com/updates/2024/01/04/changelog).
  - Inside: stdout, then stderr (labelled), in `--font-code` 13/20 with line numbers that are links
    (`#L12` copies a link to the line), ANSI colours mapped to the four code colours, search (`⌘F`
    inside the log), virtualised, capped at 1 MB with "Download full output".
  - Judge messages are prefixed and greyed; the student's own lines are plain (CodeCrafters'
    `[your_program]` idea: https://docs.codecrafters.io/challenges/debug-test-failures).
  - "Analyse this run" (today's `AnalysisPanel.tsx`, `/api/ai/analyze`) as a text action per entry.
- **Dry run tab** (`components/solve/dryrun/DryRunPanel.tsx`, `docs/ui/dry-run.md`): keep the
  engine; restyle the stage in the figure grammar (D29, owned by `03`/Nexora Motion). Transport bar
  36px under the stage: step back, play/pause, step, speed (0.5×–2×), a tick scrubber with step
  ids, `←`/`→`/`Space`, `,`/`.`. The step sentence (from `dryrun/lens.ts`) under the stage in
  `--t-ui`, and the stop dot marks the current step on the scrubber. "Stopped after 1,000 steps"
  shown plainly when the cap is hit (Python Tutor's cap pattern). "Pop out" opens the stage in a
  Document Picture-in-Picture window where supported (`'documentPictureInPicture' in window`;
  Chrome/Edge 116+), so the student can code beside it. Zoom the console pane (`⌘⇧↵`) for a big stage.
- **How it runs tab** (`components/solve/journey/JourneyPanel.tsx`): keep, as plain text in the
  reader face.
- **Judge down / busy:** the strip in `--warn`: "The judge is busy. Your code is saved. Retrying in
  10 s" with a countdown and "Cancel".

#### 2.3.6 Hints ladder sheet

- A 380px right `Sheet` (`sc/sheet`, Base UI Dialog), not modal on desktop (the editor stays usable),
  modal bottom `Drawer` on phones (85% height).
- Header: "Hints" and the ladder position "Hint 2 of 6" with six 6px dots (filled `--text` for
  revealed, `--hair` for not yet; the current one is the stop dot `--stop`).
- Each hint is a numbered paragraph revealed by a button "Show hint 3". Earlier hints stay above
  (a reference margin, not a chat).
- A short context form, prefilled and editable: "What you tried" (from the last verdict and the
  editor) and "What happened". "Ask about my code" sends it.
- The allowance as plain text: "3 hints left today" (never hearts or gems; CS50's duck uses a visible
  allowance: https://news.harvard.edu/gazette/story/2026/09/taming-the-duck-for-starters/).
- The Leak Guard on the server stays the real control (AGENTS.md "Guru"); the sheet promises only
  "hints, never the answer".
- While a hint streams: a 2px `--link` hairline at the top of the sheet (no shine border: D14).
- Inside a contest or a test: the Hint button is hidden and ⌘K has no hint action.
- **API:** `POST /api/voice/guru` (and `/api/voice/guru/plan`). **Check** `src/voice/guru.js` for the
  request shape; if it only takes a spoken sentence, add `{ mode: 'typed', problemId, context }` with a
  test in `tests/guru-typed.test.js` (same Leak Guard, same daily share). The ladder step comes from
  the server reply; the sheet never computes it.

#### 2.3.7 Voice code edits and build mode

- **Voice edits** (`voice/code/*`): no new chrome. The mic is in the strip; `Alt+M` anywhere. An edit
  made by voice is outlined (existing) and a 2s toast says what happened: "Renamed i → j · ⌘Z to
  undo". Each edit is one undo step (existing rule).
- **Build mode** (`voice/code/BuildSheet.tsx`, `src/voice/build.js`): a right `Sheet` 640px (full
  screen on phones) with the Monaco `DiffEditor` (`renderSideBySide` on, inline when narrow via
  `useInlineViewWhenSpaceIsLimited`; https://microsoft.github.io/monaco-editor/typedoc/interfaces/editor_editor_api.editor.IDiffEditorOptions.html).
  On phones the diff is `DiffView` (CodeMirror merge) since Monaco is desktop only.
  - Above the diff, a `VerdictStrip`: "Ran on 3 examples · same output" or "Example 2 differs · tried
    again 2 of 3".
  - Footer: **Accept** (primary, ink) and **Discard** (secondary). Not Keep/Undo: Cursor users found
    "Keep/Undo is very confusing; Accept/Reject are actual antonyms"
    (https://forum.cursor.com/t/did-the-recent-update-change-accept-to-keep/121699). Accept puts the
    code in the editor as **one undo step** (existing rule). Keys: `⌘↵` Accept, `Esc` Discard.
  - "Translate to Python" is allowed any time; other changes only after Accepted (existing server
    rule). The sheet says why when a change is refused: "Changes open after your code is Accepted."

#### 2.3.8 Explain-back (after Accepted)

- Offered, never forced: the Accepted strip's "Explain it back (counts toward mastery)".
- Opens in the console area, which zooms (`expand`) to the editor+console column. A centred column
  max 640px (`voice/explain/ExplainBack.tsx`, restyled):
  1. "Explain your idea": a textarea (Enter adds a line, `⌘↵` submits) or the mic.
  2. "Trace this small test": the server's random small test and a table to fill (variables × steps),
     checked exactly.
- Result: five rubric lines, each with ✓/✕ and the quote of the student's own words in
  `--font-read` italic. A pass shows "Counted toward Arrays and Prefix sums" (the problem's skills).
  "Not counted: you used a hint in the last day" when that rule applies (AGENTS.md).
- Guru stays quiet during it; the Hint button is disabled with that reason.
- **API:** `POST /api/voice/explain/start`, `/grade`, `/cancel` (existing).

#### 2.3.9 Tablet and phone layouts

```
Tablet 768–1199                         Phone < 768 (CodeMirror)
┌───────────────────────────────┐       ┌──────────────────────────────┐
│ strip (48)                    │       │ ‹  Odd/Even Incr…   C++ ▾  ⋯ │ 48px
├──────────────┬────────────────┤       │ Problem   Code   Tests       │ segmented control 40px
│ Statement    │ Editor         │       ├──────────────────────────────┤
│              │                │       │ (the chosen view, full width)│
│              │                │       │                              │
├──────────────┴────────────────┤       │ { } ( ) [ ] ; = < > " ' ⇥ ←→ │ symbol row 44px (Code tab, above keyboard)
│ ✕ Wrong answer on test 7  ▴   │ 36px  │ [ Run ]        [ Submit ]    │ bottom bar 56 + safe area
└───────────────────────────────┘ peek  └──────────────────────────────┘
```

- Tablet: two panes (Statement | Editor); the console is a bottom `Drawer` that peeks 36px (the
  verdict strip) and opens on Run/Submit to 50% height; drag to 90%.
- Phone: a segmented control Problem · Code · Tests (`sc/toggle-group`), one view at a time. The phone
  tab bar is hidden on Solve; a 56px bottom bar holds Run (secondary) and Submit (primary), with
  `padding-bottom: env(safe-area-inset-bottom)`. On the Code tab a symbol key row sits above the
  keyboard (`visualViewport` resize keeps it docked). The bar is at the bottom because the native
  selection menu covers bars at the top (Discourse moved its bar for this reason:
  https://meta.discourse.org/t/composer-button-bar-suggestions/251059).
- After Submit, the verdict appears as a bottom sheet over whichever view is open; "See tests" jumps to
  Tests.
- Inputs are 16px or more (no iOS zoom). Hints, build and explain-back are full-screen sheets.

#### 2.3.10 Learn and custom problems

The same frame. Differences are in the strip and the meta line only:

- Learn (`/solve/learn/:id`): a "Lesson" link in the strip ("from Arrays · Prefix sums", to
  `/courses/dsa/<topic>/<page>` built with `topicBase`); progress marks via `learn/progress` `mark`
  (existing); editorial follows the Learn rule; solutions in five languages under Editorial after
  solving.
- Custom (`/solve/custom/:id`): "by @author" in the meta; for the author, "Edit in Workshop" in `⋯`.
- Contest (`ContestBar.tsx`): the strip shows the contest name and the countdown (`tnum`, not mono)
  in the centre-left; Hint, Editorial and Ask are hidden; "Back to the paper" replaces Back.

#### 2.3.11 Features, keys and ⌘K (Solve)

| Key | Action |
|---|---|
| `⌘'` | Run on all samples and your tests |
| `⌘↵` | Submit (a confirm appears only inside a contest) |
| `⌘⇧↵` | Zoom the focused pane |
| `⌘J` | Toggle the console |
| `⌘1` / `⌘2` / `⌘3` | Focus statement / editor / console |
| `⌘\` | Toggle the sidebar |
| `Alt+D` | Dry run the selected test |
| `⌘⇧H` | Hints |
| `Alt+M` | Mic |
| `⇧⌥F` | Format |
| `?` | Shortcut sheet (page group first) |

⌘K, ranked for this page first: Run, Submit, Dry run, Format, Change language…, Reset code, Open
editorial, Add a test, Generate tests, Hints, Translate to…, Explain it back, Layout ›, Zen, Pop out
the stage. Synonyms in Hinglish (for example "chalao" = run), reused from the voice matcher.

Deep links: `?lang=cpp`, `?tab=tests|output|dryrun|how`, `?case=sample-2`, `?layout=classic`,
`?sheet=hints`. Never the code itself.

Remembered per device: layout sizes per breakpoint, preset, collapsed panes, font size, Vim mode,
language per problem.

- **States (Solve)**

| State | What shows |
|---|---|
| Loading problem | Statement skeleton (title + 6 lines) after 200ms; the editor appears at once with the saved code or the template. |
| Problem not found / removed | Full-frame Blankslate "This problem isn't available" + "Back to problems". |
| Statement failed (external source down) | Statement pane: "Couldn't load the statement from Codeforces. [Try again] · Open on Codeforces ↗". Editor still works. |
| Judge busy / down | Warning strip with retry countdown (above); Run falls back to "Run on examples here" only where the client can run it (JS) — otherwise disabled with the reason. |
| Compile error | Strip "Compile error"; Output open on the log; markers in the editor. |
| Offline | Strip "Offline. Your code is saved on this device." Run and Submit disabled with that reason. |
| Signed out | Statement and editor work; Run works if the server allows guests today (check `POST /api/run`), Submit says "Sign in to submit" (link with `?next=`). |
| Long statement, images | Reader column; images capped to the pane width; the pane scrolls on its own. |
| 50+ tests | Virtualised case list with "Failed only". |
| Huge output | Truncated at 1 MB with "Download full output". |
| Contest ended while open | Strip in `--warn`: "The contest has ended. Submissions now count as practice." |
| Explain-back unavailable (no free model) | The action is hidden; never a broken button. |

- **Motion:** M0. Pane zoom: 220ms `--ease-move` on the panel sizes (instant under reduced motion
  and when triggered by keyboard). The console drawer on tablet: `--d-sheet --ease-sheet`. The verdict
  strip appears without animation (it must be seen at once); the judging hairline grows with
  `transform: scaleX`. Accepted: NumberFlow on the runtime only; optional sound; no confetti
  (today's `celebrateFavicon` stays: the favicon is not decoration on the page).
- **Accessibility:** A0, plus: panes are `role="region"` with names ("Problem statement", "Code
  editor", "Console"); Monaco's own accessibility mode is on when a screen reader is detected
  (`accessibilitySupport: 'auto'`); verdicts announce politely ("Wrong answer on test 7");
  separators are focusable `role="separator"` with `aria-valuenow`; the phone symbol row keys are 44px.
- **Data and API:** `GET /api/problems/:id`, `GET /api/learn/problems/:slug`,
  `GET /api/custom-problems/:id`, `GET /api/problem-statement/:id`, `GET /api/problem-pdf/:id`,
  `POST /api/run`, `POST /api/judge`, `GET/POST /api/testcases`, `/api/testcases/bulk`,
  `POST /api/ai/testgen`, `POST /api/ai/analyze`, `POST /api/dryrun`, `POST /api/explain-run`,
  `POST /api/voice/build`, `POST /api/voice/explain/*`, `POST /api/voice/guru`, `/api/translate*`,
  `/api/languages`, `GET /api/code-replay/:submissionId`, `/api/settings` (layout sync).
  **Server changes:** (1) `/api/run` returns per-case `match: boolean` and the client never maps a Run
  to "Accepted" — test `tests/run-verdict-words.test.js`; (2) layout sync field `solveLayout` in
  `/api/settings` (validated, ≤ 2 KB) — test in `tests/settings.test.js`; (3) the typed Guru mode if
  needed (§2.3.6).
- **Build steps**
  1. Split `pages/SolvePage.tsx` before restyling: move data and actions into
     `components/solve/useSolve.ts` (problem, code, run, submit, tests, verdict) so the old and the ink
     page share them. No behaviour change; run the app and the existing tests.
  2. `pages/ink/SolveInk.tsx` with the strip (`components/solve/ink/SolveStrip.tsx`) and the three panes
     on `react-resizable-panels`; persistence and the server sync.
  3. `theme/code/nexoraInk.ts` + Monaco and CodeMirror exports + the contrast script and test.
  4. `CodeEditorTouch.tsx` (CodeMirror 6 with `@codemirror/lang-cpp`, `-java`, `-python`,
     `-javascript`, `@codemirror/commands`, `@codemirror/search`, `@codemirror/autocomplete`; install
     as in §1.13) and `EditorSwitch.tsx`.
  5. Statement pane restyle (`ProblemPanel.tsx` → `components/solve/ink/StatementPane.tsx`), examples
     block, Copy all.
  6. Console: `ConsolePane.tsx`, `VerdictStrip`, `TestsTab.tsx` (vertical list + `DiffView`),
     `OutputTab.tsx` (run history log), Dry run and How it runs restyled. Fix the Run "Accepted" bug.
  7. Hints sheet (`components/solve/ink/HintSheet.tsx`), build mode sheet restyle, explain-back restyle.
  8. Tablet drawer, phone segmented view, bottom bar, symbol row.
  9. Keys, ⌘K actions, deep links, view-transition name for the title.
  10. Learn, custom and contest variants.
- **Done when:** D0, plus:
  - [ ] about 12 controls visible before code on desktop (strip + pane headers), not 25;
  - [ ] a Run never says "Accepted" (`tests/run-verdict-words.test.js`);
  - [ ] the editor is CodeMirror on a 390px phone and Monaco on desktop (screenshot both);
  - [ ] code theme contrast passes in both modes;
  - [ ] layout survives reload and moves to a second device;
  - [ ] Monaco's diff and the CodeMirror diff both show the first difference;
  - [ ] the hint sheet, build sheet and explain-back are each captured in dark, light and phone.

---
### 2.4 Submissions (`/submissions`) and submission detail (`/submissions/:id`, new)

- **Job:** see every judged run, find a past attempt, and understand or reuse it.
- **Today** (`d_submissions.png`, `pages/SubmissionsPage.tsx`, `components/submissions/*`):
  - Four zero tiles with tracked-capital labels ("Total Runs 0", "Last Verdict —").
  - A 250px empty card with the logo; copy says "solve IDE".
  - A "Refresh" button; breadcrumb says "Library" while Problems is under "Play".
  - No URL state; the list is assembled from `/api/performance` (latest 20) plus `/api/activity/:date`
    per day (`fetchHistory.ts`), so it cannot page or filter on the server.
- **Target layout**

```
Desktop
┌──────────────────────────────────────────────────────────────────────────────┐
│ Submissions                                                                   │ no primary
│ 214 submissions · 61% accepted · most used C++20                              │ after the first submission
│ ⌕ Search by problem   [Filter]  Wrong answer ×  Last 30 days ×   [Display]    │
├──────────────────────────────────────────────────────────────────────────────┤
│ 2 h ago   Two Sum                 ✕ Wrong answer on test 7   C++20   46 ms  3.1 MB │
│ 3 h ago   Odd/Even Increments     ✓ Accepted                 Python 812 ms  14 MB  │
└──────────────────────────────────────────────────────────────────────────────┘
 Row click → right drawer 640px (desktop) with its own URL /submissions/:id

Detail (drawer or full page)
┌──────────────────────────────────────────────────┐
│ ✓ Accepted · C++20 · 46 ms · 3.1 MB · 16 Dec 14:02│ facts row
│ Two Sum ↗                       [Open in editor]  │ primary of the drawer
│ Code  Tests  Compare with previous  Notes         │ tabs
│ (read-only CodeView, Copy)                        │
│ Attempts on this problem (Timeline)               │
└──────────────────────────────────────────────────┘

Phone
┌──────────────────────────────┐
│ Submissions                  │
│ ⌕ Search…          [Filter]  │
│ ✕ Wrong answer on test 7     │ 56px two-line rows
│   Two Sum · C++ · 2 h ago    │
└──────────────────────────────┘
 Row tap → full page /submissions/:id
```

- **Parts:** `PageHeader`; `SentenceSummary`; `FilterBar` (Verdict, Language, Problem source, Date
  with quick picks "This month", "2026", custom range — LeetCode added year/month picks); `DataTable`
  (When relative with the absolute time in a tooltip, Problem with `HoverPreview`, Verdict =
  `StatusGlyph` + word + "on test N", Language, Time and Memory right `tnum`); detail = `sc/sheet`
  640px on desktop (`Drawer` full height on phones) with `sc/tabs`, `CodeView`, `DiffView`,
  `Timeline`, `sc/textarea` for notes.
- **Features**
  - Display → "Group by problem": one row per problem with its attempts nested (Primer Timeline).
  - Detail: Code (Copy, "Open in editor" loads it into Solve as one undo step), Tests (the same case
    list and diff as Solve), "Compare with previous attempt" (`DiffView` unified), Notes (private,
    autosaved with `mutate`), Replay (today's `/api/code-replay/:submissionId` keystroke replay,
    with the transport bar from the dry run).
  - Re-judged runs: a muted "Re-judged" label; the detail's timeline shows the old verdict struck
    through (AtCoder's "WR" status: https://atcoder.jp/contests/dp/glossary).
  - "Fastest of your N accepted runs" in the facts row; never a percentile.
  - Share: "Copy link". Code is visible to another member only if they have solved the problem (the
    rule used for handwritten solutions); otherwise the link shows the facts row only.
  - Export: "Download CSV" in `⋯` (formulas defused like the admin export).
  - Keys: `j`/`k`, `Enter` opens the drawer, `Esc` closes, `[`/`]` previous/next submission inside the
    drawer, `e` open in editor, `c` copy code.
  - URL: `?verdict=&lang=&source=&from=&to=&group=problem`, `/submissions/:id`.
  - Live: a run in progress shows "Judging · 12/40" in its row, updated by the existing socket event
    (check the event name in `SolvePage.tsx`), no polling.
- **States** (S0 plus): first use → Blankslate with a code-brackets glyph "Your judged runs show
  here" + "Open a problem" (no tiles); judge error → "Judge error, not your fault" + "Resubmit";
  someone else's code you may not see → "Solve this problem to see other members' code".
- **Motion:** M0; drawer `--d-sheet --ease-sheet`.
- **Accessibility:** A0; the drawer is a dialog with focus trapped and returned to the row; the code
  block has `translate="no"`.
- **Data and API:** today `/api/performance` and `/api/activity/:date`, `/api/code-replay/:id`.
  **New:** `GET /api/submissions?verdict=&lang=&source=&from=&to=&offset=&limit=` returning
  `{ items, total, summary: { count, acceptedShare, topLanguage } }`, `GET /api/submissions/:id`
  (permission rule above), `PUT /api/submissions/:id/note`, `GET /api/submissions/export.csv`.
  Tests: `tests/submissions-api.test.js` (filters, paging, another user's code hidden until solved,
  CSV formulas defused).
- **Build steps**
  1. Server endpoints and tests (read from the existing submissions table; check its name in
     `src/db.js`).
  2. `pages/ink/SubmissionsInk.tsx` + route `/submissions/:id` (renders the list with the drawer open on
     desktop, the full page on phones).
  3. `components/submissions/ink/SubmissionDetail.tsx` reusing `SubmissionDetails.tsx`'s logic and
     `replay.ts`.
  4. Group-by-problem, export, keys.
- **Done when:** D0; no zero tiles; the breadcrumb says "Practice / Submissions"; tests pass.

---

### 2.5 Contests

#### 2.5.1 Contests list (`/contests`) and Join with a code

- **Job:** see live and upcoming contests on every judge, join NexoraGuru contests, and look back at
  past ones.
- **Today** (`d_contests.png`, `p_contests.png`, `pages/ContestsPage.tsx`,
  `components/contests/ContestRow.tsx`, `CountdownTimer.tsx`): the calmest page of the group, but meta
  and countdowns are mono ("336h", "5d13h34m"); the live contest is an outlined box with an accent
  left border; every row has "Remind me" and "Open ↗" underlined links (140 links); tabs carry icons
  and mono counts.
- **Target layout**

```
Desktop
┌──────────────────────────────────────────────────────────────────────────────┐
│ Contests                                   Join with a code   [New contest]   │
│ Live 1   Upcoming 38   Past   Yours 2                                         │ underline tabs, plain counts
├──────────────────────────────────────────────────────────────────────────────┤
│ Today                                                                         │ sticky day header, --t-sm 500
│ 16 Tue │ ● Codeforces Round 990 (Div. 2)    Codeforces · 2 h · 8:05 pm   Live · ends in 1 h 14 m  [Join]│
│ Sun 22 Dec                                                                    │
│ 22 Sun │ AtCoder Beginner Contest 400       AtCoder · 1 h 40 m · 5:30 pm  Starts in 5 days   🔔   │
└──────────────────────────────────────────────────────────────────────────────┘
 Date block: day 20px tnum, weekday --t-cap. Live dot 6px --link + the word "Live".

Phone
┌──────────────────────────────┐
│ Contests        [New]        │
│ Live 1  Upcoming 38  Past …  │
│ Today                        │
│ ● Codeforces Round 990       │
│   Live · ends in 1 h 14 m    │
│   Codeforces · 2 h  [Join]   │ row action always visible on touch
└──────────────────────────────┘
```

- **Parts:** `PageHeader` (primary "New contest" for anyone who can host — check today's rule in
  `ContestsPage.tsx`; secondary "Join with a code"); `sc/tabs`; a grouped list (`DataTable` with
  group rows, or `sc/item` list) with sticky day headers; row action buttons (`sc/button` ghost 32px):
  upcoming external → bell toggle "Remind me" (`aria-pressed`), live → "Join", past → "Results";
  external links carry ↗.
- **Features**
  - Relative times in words, `tnum`, ticking each minute ("Starts in 5 days", "Starts in 3 h 12 m",
    "Live · ends in 1 h 14 m", "Ended"); the absolute time in the tooltip in the member's time zone
    ("Sun 22 Dec, 5:30 pm IST").
  - Durations in words: "2 h 30 m", never "336h".
  - Reminders: the bell schedules a Web Push reminder 30 minutes before (existing push, `src/push.js`)
    and "Add to calendar (.ics)" in the row menu.
  - Live tab absent when nothing is live.
  - "Couldn't reach CodeChef, showing the others" one-line note per failed platform.
  - Keys: `j`/`k`, `Enter`, `n` new contest, `J` join with a code.
  - URL: `?tab=live|upcoming|past|yours&platform=`.
  - Revalidate every 60s while a contest is live.
- **Join with a code** (`sc/dialog`, 420px; a bottom `Drawer` on phones): one labelled input "Contest
  code", `autocapitalize="characters"`, `autocomplete="off"`, accepts paste with or without the
  "NX-" prefix and spaces; validates on the server on submit; error inline under the field ("No
  contest with this code. Check the letters with the host."). A single input, not split boxes (long
  codes are easier to fix in one field: https://web.dev/articles/sms-otp-form). Below: "Scan a QR
  code" opens the camera (BarcodeDetector where supported, hidden otherwise). Success navigates to
  `/contests/c/:code`. The code text is Inter, not mono (D8).
- **States** (S0 plus): no live → tab absent; one platform failed → note; signed out → list works,
  reminders say "Sign in to get reminders".
- **Motion:** M0; countdown numbers do not animate (NumberFlow off for ticking clocks).
- **Accessibility:** A0; the ticking time is not a live region (announced only on focus); the bell's
  name is "Remind me about AtCoder Beginner Contest 400".
- **Data and API:** `GET /api/contests`, `GET /api/contests/mine`, `GET /api/hosted/mine`,
  `GET /api/hosted/code/:code`, `POST /api/hosted/code/:code/join`. **New:** reminders
  `POST/DELETE /api/contests/:id/reminder` (stores a row; the push job sends it) — test
  `tests/contest-reminders.test.js`.
- **Build steps:** `pages/ink/ContestsInk.tsx`; `components/contests/ink/ContestList.tsx` (grouping by
  day in the member's zone); `JoinCodeDialog.tsx`; reminders server + test.
- **Done when:** D0; no mono anywhere on the page; no outlined live box.

#### 2.5.2 Contest builder (`/contests/new`, `/contests/:id/edit`) — template "Builder"

- **Job:** make a contest from any mix of coding problems and GATE-style questions, set the rules
  and publish it with a code.
- **Today** (`d_contests_new.png`, `pages/contests/HostedBuilderPage.tsx`,
  `components/contests/hosted/*`): five **dashed** tiles, an empty-state banner card above them, a
  mono "Draft" pill, "Open the contest page" outlined at the top right before anything exists.
- **Target layout**

```
Desktop
┌───────────────┬────────────────────────────────────────────────┐
│ Questions  ●  │ Questions                                      │ outline 200px | form column max 720
│ Timing        │ 1 ⠿ Two Sum              Coding · 100 marks  ⋯ │
│ Scoring       │ 2 ⠿ GATE 2024 S1 Q37     GATE MSQ · 2 marks  ⋯ │
│ Who can join  │ [Add question ▾]                               │
│ Publish       │                                                │
├───────────────┴────────────────────────────────────────────────┤
│ Draft · saved 3 s ago                    [Preview]  [Publish]  │ sticky footer 56px
└────────────────────────────────────────────────────────────────┘

Phone: the outline becomes a select at the top ("Section: Questions ▾"); the footer stays sticky.
```

- **Parts:** outline = a `nav` list with a dot per section (`--ok` check icon when complete, `--warn`
  "needs attention" icon with a word); `DataTable`-like ordered list with drag handles; "Add question"
  = `sc/button-group` split button with a `sc/dropdown-menu` of the five sources: From the problem
  catalogue · Write a coding problem · GATE past question · Write a GATE-style question · From your
  Workshop (today's `Pickers.tsx` and `QuestionEditor.tsx` open in a `Sheet`); fields with `sc/field`.
- **Features**
  - Timing & rules: start date-time (Indian format "Sun 22 Dec 2026, 5:30 pm"), duration `h:mm`
    (Kattis's create form: https://open.kattis.com/), late join on/off, "Freeze the scoreboard for the
    last N minutes".
  - Scoring: "ICPC (solved, then penalty)" or "Points"; penalty minutes per wrong attempt (default 20,
    Kattis's default); negative marks for GATE-style questions on/off.
  - Who can join: anyone with the code / friends / my college; max participants.
  - Publish: a live preview of the contest page, the code, the QR (`qr.ts`), `ShareSheet`; "Unpublish".
  - Autosave to the server on every change (debounced 800ms) with "Saved 3 s ago"; also a local draft.
    Nothing is lost on Back.
  - Validation inline per section; Publish disabled with the reason in its tooltip ("Add at least one
    question").
  - Reorder by drag or "Move up/down" in `⋯`; marks editable inline.
  - Keys: `⌘S` save now, `⌘↵` publish (with a confirm dialog listing the start time and code).
  - URL: `?section=questions|timing|scoring|join|publish`.
- **States:** new (one sentence "Add the first question" + the split button), draft with gaps,
  published (footer shows "Published · code NX-CAUJL8 · Copy"), started (editing locked except
  "Extend by 15 min" and "End now" with typed confirm), save failed ("Couldn't save · Retry", local
  draft kept), permission denied (not the host).
- **Motion:** M0; reorder 200ms `--ease-move`.
- **Accessibility:** A0; the outline is `aria-current="step"` on the visible section; the drag list
  announces moves; the split button's menu is keyboard-reachable.
- **Data and API:** `POST /api/hosted`, `GET/PUT /api/hosted/:id`, `PUT/POST /api/hosted/:id/items`,
  `POST/PUT/DELETE /api/hosted/:id/questions[/:qid]`, `POST /api/hosted/:id/image`,
  `POST /api/hosted/:id/coding-problem`, `GET /api/hosted/:id/check` (powers the outline dots),
  `POST /api/hosted/:id/publish|unpublish`, `DELETE /api/hosted/:id`. **New fields** if missing
  (check `hosted-contests.js`): `freezeMinutes`, `penaltyMinutes`, `scoring`, `joinScope`. Test
  `tests/hosted-contests-rules.test.js`.
- **Build steps:** `pages/contests/ink/BuilderInk.tsx` with the outline layout; reuse `api.ts` and
  `QuestionEditor.tsx`; server fields + test; preview uses the contest page component in a
  `preview` mode.
- **Done when:** D0; no dashed lines; one primary (Publish) per screen; autosave proven by a reload.

#### 2.5.3 Contest page (`/contests/c/:code`) and the paper (`/contests/:id/paper`)

- **Job:** before the start, tell people what the contest is and let them register; during it, give
  them the paper.
- **Today:** `pages/contests/HostedContestPage.tsx`, `HostedPaperPage.tsx` in the old card look.
- **Target layout**

```
Contest page (Record)                         Paper during the contest (Workspace)
┌──────────────────────────────────────┐     ┌──────────────┬─────────────────────────────────┐
│ Winter Code Sprint       [Register]  │     │ Paper  1:42:10 left            [Finish paper]   │ 48px strip
│ by @vowner · Starts Sun 22 Dec,      │     ├──────────────┬─────────────────────────────────┤
│ 5:30 pm (in 3 d 4 h)                 │     │ 1 ✓ Two Sum  │ Question 2 · GATE MSQ · 2 marks │
│ Rules                                │     │ 2 ● GATE Q37 │ stem …                           │
│ Questions   6 · 2 coding, 4 GATE     │     │ 3 ○ …        │ options (OptionRow)              │
│ Length      2 h                      │     │              │                                  │
│ Scoring     ICPC, 20 min penalty     │     │ Standings ↗  │ [Save answer]                    │
│ Freeze      last 30 min              │     └──────────────┴─────────────────────────────────┘
│ Registered  41                       │
└──────────────────────────────────────┘
```

- **Parts:** contest page = `PageHeader` + a definition list (`<dl>`, 2 columns, `--t-ui`), the
  register primary, `ShareSheet`; paper = workspace strip (contest name, countdown `tnum`, "Finish
  paper" primary with a confirm dialog that lists unanswered questions), a left 240px question list with
  `StatusGlyph`s, the main column. Coding questions open Solve in the contest frame (§2.3.10);
  GATE-style questions use the GATE `QuestionMeta`/`OptionRow`/`NatKeypad` parts (§3.0.4).
- **Features:** countdown to start (minutes and seconds only in the last hour); "Add to calendar";
  auto-opens the paper at the start time for registered members (with a 3-second "Starting…" line);
  answers save optimistically through the write queue (never lost offline); the strip turns the time
  text `--warn` at 15 minutes and `--err` at 5 minutes, with the words "15 minutes left" announced
  once each; at zero the paper finishes itself and opens the results.
- **States:** not started; registration closed; started (late join allowed or not); finished; you are
  the host (banner line "You're the host · Edit · End now"); code not found; network down (answers
  queued: "Saved on this device · will sync").
- **Motion:** M0; no transitions between questions (instant swap, like the exam console).
- **Accessibility:** A0; question list `nav` with `aria-current`; time warnings assertive, once.
- **Data and API:** `GET /api/hosted/code/:code`, `POST /api/hosted/code/:code/join`,
  `POST /api/hosted/:id/start|finish`, `GET/POST /api/hosted/:id/paper`. Test: extend the hosted
  contest tests for "finish at zero" if missing.
- **Build steps:** `pages/contests/ink/ContestPageInk.tsx`, `PaperInk.tsx`; reuse `ContestBar.tsx`
  logic; GATE parts from §3.0.4.
- **Done when:** D0; answers survive turning Wi-Fi off and on.

#### 2.5.4 Results (`/contests/:id/results`) with DOMjudge-style cells

- **Job:** the standings, each person's work per problem, and an analysis after the end.
- **Today:** `pages/contests/HostedResultsPage.tsx` in cards.
- **Target layout**

```
Desktop
┌───────────────────────────────────────────────────────────────────────────────┐
│ Winter Code Sprint · Results                 Everyone ▾   Export CSV   Share   │
│ Scoreboard frozen at 1:30:00 — cells after that show ?                         │ only while frozen
├────┬──────────────┬────────┬─────────┬──────┬──────┬──────┬──────┬────────────┤
│ #  │ Name         │ Solved │ Penalty │  A   │  B   │  C   │  D   │            │
│ 1  │ ◯ Asha R.    │ 4      │ 312     │▇ 12  │▇ 38  │▇ 71+1│▇ 95  │            │ solved = ink fill + minute
│ 2  │ ◯ Dev K.     │ 3      │ 240     │▇ 15¹ │ −2   │  ?   │      │            │ ¹ first solve marker
│ …                                                                              │
│ 37 │ ◯ You        │ 2      │ 118     │ …                                     │ pinned, --selection fill
└────┴──────────────┴────────┴─────────┴──────┴──────┴──────┴──────┴────────────┘
 Tabs: Standings · Analysis (yours) · Questions
```

- **Cells (DOMjudge's five states, drawn by shape, monochrome:
  https://www.cs.umd.edu/Outreach/hsContest25/domjudge-team-manual.pdf):**

| State | Cell |
|---|---|
| Solved first | `--text` fill, `--bg` text: minute + "+n" tries, and a 6px notch cut in the top-right corner plus the text "1st" in the tooltip and the accessible name |
| Solved | `--text` fill, `--bg` text: minute and "+n" if retried |
| Tried, incorrect | empty cell, "−n" in `--err` text with an ✕ glyph |
| Pending (or frozen) | `--surface-2` fill, "?" and the number of tries |
| Untried | empty |

  Cells 56×36px, radius `--r-xs`, `tnum`. GATE-style questions show marks instead of minutes.
- **Features:** filter Everyone / Friends / Virtual participants (Codeforces users ask for this:
  https://codeforces.com/blog/entry/123587); your row pinned; tapping a name opens that person's
  per-problem breakdown (`/api/hosted/:id/analysis/:username`); Analysis tab (your time per question,
  marks lost, "Practise these"); Questions tab (each question with its key/editorial after the end);
  Export CSV (host); Share (link + `ShareSheet`); revalidate every 30s while live; frozen banner.
- **Phone:** Rank · Name · Solved · Penalty only; a row tap opens the breakdown as a bottom sheet;
  the full grid is available in landscape or by "Show all problems" (scrolls inside its own container,
  first two columns sticky).
- **States:** before start ("Standings open when the contest starts"), live, frozen, final, no
  participants, you didn't take part (no pinned row).
- **Motion:** M0; rank changes do not animate rows (rows jump; the rank number uses NumberFlow).
- **Accessibility:** A0; each cell's name: "Problem B: solved at minute 38 after 1 wrong try, first to
  solve"; the table has a caption with the scoring rule.
- **Data and API:** `GET /api/hosted/:id/standings` (**check** it returns per-problem tries, minute,
  first-solve and pending/frozen; add them if missing), `GET /api/hosted/:id/analysis[/:username]`,
  `GET /api/hosted/:id/export.csv`. Test `tests/hosted-standings-cells.test.js` (first-solve, frozen
  cells hide results after the freeze for everyone but the host).
- **Build steps:** `pages/contests/ink/ResultsInk.tsx`; `components/contests/ink/StandingsCell.tsx`;
  server fields + test.
- **Done when:** D0; the five cell states are visible in one screenshot (use a seeded contest); no
  colour except `--err` on wrong tries.

---

### 2.6 Workshop (`/workshop`) and the problem author page (`AuthorProblemPage`)

- **Job:** write your own problems (statement, samples, hidden tests, checker, solution) and use
  them in contests.
- **Today** (`d_workshop.png`, `pages/WorkshopPage.tsx`, `pages/AuthorProblemPage.tsx` 830 lines,
  `components/workshop/ProblemFormModal.tsx`): three zero tiles, icon tabs with mono counts, a big empty
  card with the logo and a second primary "Write a problem" while "New Problem" (Title Case) sits at
  the top.
- **Target layout**

```
Workshop list (Index)                                  Author page (Builder + test area)
┌────────────────────────────────────────────┐        ┌──────────────┬──────────────────────────────┐
│ Workshop                    [New problem]  │        │ Statement  ● │ Tests                        │
│ Problems 4   Contests 1                    │        │ Samples    ● │ # │ input    │ expected │ size│
│ Name        Status      Tests  Checks  Edited│      │ Tests      ● │ 1 │ 5\n1 2 … │ 15       │ 12 B│
│ Two pointers Ready       24  ✓✓✓✓✓   2 h  │        │ Checker    ▲ │ [Generate expected from my  │
│ Grid paths  Draft        3   ✓✓✕··   1 d  │        │ Solution   ● │  solution] [Validate inputs]│
└────────────────────────────────────────────┘        │ Limits     ● │                              │
                                                       │ Preview      │                              │
                                                       ├──────────────┴──────────────────────────────┤
                                                       │ Draft · saved 3 s ago   [Preview] [Publish] │
                                                       └─────────────────────────────────────────────┘
```

- **Parts:** list = `PageHeader` (primary "New problem"), `sc/tabs`, `DataTable` (name, status
  word, tests count, checks column, last edited); checks column = five 16px glyphs in a row with a
  tooltip each: statement · samples · tests · checker · solution (Polygon's pipeline:
  https://codeforces.com/blog/oven2500) — ✓ ink, ✕ `--err`, · not started; author page = outline
  (§2.5.2 pattern) + Markdown/KaTeX editor (CodeMirror with `@codemirror/lang-markdown`, MIT) beside a
  live preview using the Solve statement styles; tests table with `DataTable`.
- **Features:** autosave; "Generate expected output from my solution" (runs the author solution);
  "Validate inputs" (every test satisfies the stated constraints; Polygon's validator idea); upload
  tests (zip or files, determinate progress per file); Preview opens the real Solve frame in preview
  mode; Publish disabled with the reason; "Used in 2 contests" link list; duplicate; delete with Undo.
  Keys `⌘S`, `⌘↵` (publish confirm), `⌘P` preview.
- **States:** first use → Blankslate "Write a problem with a statement, samples and hidden tests"
  (the header primary is the only action); draft with gaps (outline dots); generating (job progress
  from `/api/authoring/:id/job`); verify failed (which test, why, inline); large upload progress.
- **Motion:** M0.
- **Accessibility:** A0; the editor and preview are labelled regions; the checks column has a text
  equivalent ("4 of 5 checks pass; checker missing").
- **Data and API:** `GET /api/custom-problems`, `POST/PUT/DELETE /api/custom-problems/:id`,
  `/api/workshop/stats`, `GET/POST /api/authoring`, `GET/PUT/DELETE /api/authoring/:id`,
  `POST /api/authoring/:id/verify|generate|image|publish|unpublish`, `GET /api/authoring/:id/preview|job`.
  **New:** `checks` summary in `GET /api/authoring` list rows (computed from the record) — test
  `tests/authoring-checks.test.js`.
- **Build steps:** `pages/ink/WorkshopInk.tsx`, `pages/ink/AuthorProblemInk.tsx` (split the 830-line
  page into `components/workshop/ink/{Outline,StatementEditor,TestsTable,CheckerEditor,LimitsForm}.tsx`
  sharing a `useAuthoring.ts` hook with the old page); retire `ProblemFormModal.tsx` under ink (the
  author page replaces it).
- **Done when:** D0; one primary per screen; no zero tiles.

---
## 3. GATE

### 3.0 The GATE frame, the paper menu, the countdown and the shared GATE parts

#### 3.0.1 The section frame (every GATE page except the exam console and full-screen sessions)

- **Job:** one calm frame that says "you're in GATE, preparing for this paper, this many days
  left", with every section one click away.
- **Today** (`d_gate*.png`, `p_gate*.png`, `gate/shell/GateShell.tsx`, `GateNav.tsx`, `nav.ts`):
  - About 280px of chrome before content: top bar (8 icons, "Search problems…" even on GATE) →
    "The Exam Hall" + mono CSE/DA toggle + "Set exam date" + lavender "Start practising" → a 10-tab
    pill bar → a tracked mono eyebrow → a 40px light title → subtitle → a lone outlined button.
  - Two primaries on most pages; tabs cut off on phones ("Rep…") with no sign of more.
  - The whole page sits in one frosted slab with drifting specks, and boxes sit inside it.
  - Breadcrumb "Grow > GATE"; game words ("Daily challenge", "Streak 0 days · best 0", flame tile).
- **Target layout**

```
Desktop ≥1024 (inside the app shell from 02: sidebar 248 | top bar 48 with breadcrumb "GATE / Past questions")
┌───────────────────────────────────────────────────────────────────────────────┐
│ GATE CSE ▾                                   CS1 · Sat 6 Feb · 52 days        │ 48px section row
│ Home  Past questions  Tests  Review  Report  Syllabus  Planner  Notebook  Lessons  Leaderboard │ 40px underline nav
├───────────────────────────────────────────────────────────────────────────────┤
│ Past questions                                              [Practise]        │ title --t-h2 500, ONE primary
│ 3,792 in GATE CSE and IT, from 51 papers, 1991–2026.                          │ one line, scope named (§5.1)
│                                                                               │
│ … body type A–F …                                                             │
└───────────────────────────────────────────────────────────────────────────────┘
 Content max 1280px, page margin 48 (64 at ≥1440). No slab, no specks, no eyebrow.

Phone 360–430
┌──────────────────────────────┐
│ GATE CSE ▾       52 days     │ 44px section row
│ Home  Past questions  Tes…›  │ 40px scrolling underline nav, fade mask, current in view
│ Past questions               │ --t-h3
│ 3,792 in CSE and IT          │
│ …                            │
│ [        Practise          ] │ sticky 48px action bar above the tab bar
│ Home Courses GATE Practice … │ phone tab bar (02)
└──────────────────────────────┘
```

- **Parts:**
  - Section row: paper menu (§3.0.2) left; countdown (§3.0.3) right as a text button. No primary in
    this row (the page owns its primary). `--t-ui` 500.
  - Underline nav: `GATE_NAV` from `gate/shell/nav.ts` (labels unchanged: Home, Past questions,
    Tests, Review, Report, Syllabus, Planner, Notebook, Lessons, Leaderboard), all in one row (owner's
    rule: never a "More" menu). Text only, no icons; current = `--text` + 2px `--link` underline;
    others `--text-2`; counts only where they help ("Review 18"). `activeNavId` and `also` keep
    lighting the parent tab for practice, the CBT, analytics and daily.
  - Page title row: `PageHeader` with `--t-h2` title, one primary, one optional secondary; one
    description line ≤ 90 characters with true numbers and their scope.
- **Features:**
  - Keys: `g g` opens GATE home from anywhere; inside GATE, `1`–`9` and `0` jump to the ten tabs when
    focus is not in a field (listed in the `?` sheet under "GATE"); `e` opens the paper menu.
  - ⌘K group "GATE ›" with every tab and "Switch to DA / CSE", "Set my exam date", "Start a full
    mock", "Start review".
  - The sidebar's GATE item expands to the ten sections when GATE is current (from `02`'s sidebar
    sub-items), so the nav is reachable from the rail too.
  - Phone: the primary moves to a sticky 48px bar above the tab bar; the page gets
    `padding-bottom: calc(var(--tabbar) + 48px + 16px + env(safe-area-inset-bottom))` so nothing is
    covered.
  - No Dock and no floating AI button (deleted by D24/D25), so no overlap.
- **States:** S0. Signed out: GATE Home, Past questions, Practice and the papers list are public
  (check today's rules in `LegacyGateRedirect.tsx` and the routes); personal tabs show a one-line
  "Sign in to save your progress" in the description slot.
- **Motion:** M0. Tab change is a route change (160ms fade, 6px rise of the body only; the section
  row and nav have `view-transition-name: gate-frame` so they stay still).
- **Accessibility:** A0. The nav is `<nav aria-label="GATE sections">` with `aria-current="page"`;
  the scroll container on phones is keyboard-scrollable and the current tab is scrolled into view on
  load.
- **Data and API:** `GET /api/gate/meta` (counts, §5.1), `GET /api/gate/me/plan` (exam date),
  `GET /api/gate/me/review?limit=0` (due count for the "Review 18" label; check it can return only a
  count; add `countOnly=1` if not, with a test in `tests/gate-review.test.js`).
- **Build steps:**
  1. `client/src/gate/ink/GateFrame.tsx` (section row + nav + `PageHeader` slot), used by every GATE
     ink page; `GateShell.tsx` stays for the old look.
  2. `PaperMenu.tsx` and `ExamCountdown.tsx` (below).
  3. Phone sticky action bar `GateActionBar.tsx` (renders the page's primary on phones only).
- **Done when:** D0; the chrome above the first content row is ≤ 136px on desktop (section row 48 +
  nav 40 + title 48) instead of about 280px; no tab is cut off without the fade and scroll; no second
  primary on any GATE page.

#### 3.0.2 The CSE/DA paper menu

- **Job:** choose which GATE paper you are preparing for; every GATE page then shows that paper.
- **Today:** a mono "CSE | DA" segmented control (looks like a filter) beside the title, a second
  CSE/DA toggle in the test builder, and All/CSE/IT/DA on the papers list (`gate/shell/examStore.ts`
  stores it per user in `localStorage`).
- **Target:** one menu in the section row: the label `GATE CSE ▾` (`--t-ui` 500). It opens a
  `sc/dropdown-menu` (280px):

```
┌──────────────────────────────────────────┐
│ ● Computer Science and IT (CS)           │  radio rows, the stop dot marks the current choice
│   CS1 Sat 6 Feb 2027, 9:30 am–12:30 pm   │  --t-sm --text-2
│   CS2 Sat 6 Feb 2027, 2:30 pm–5:30 pm    │
│ ○ Data Science and AI (DA)               │
│   Sun 14 Feb 2027 (DA1 and DA2)          │
│ ──────────────────────────────────────── │
│ ○ Both papers                            │  only for members who sit both
└──────────────────────────────────────────┘
```

- **Features:** persisted per member on the server (new `exam` field in `PUT /api/gate/me/plan`) and
  mirrored in `examStore.ts` (keeps the cross-tab `storage` sync); no page repeats the switch; IT
  papers show inside CSE with an "IT" label on their row; "Both" makes Home show two exam lines and
  lists filter to "both". The radio rows are `role="menuitemradio"`.
- **Data:** dates from §3.0.3's `examSchedule.ts`.
- **Build steps:** `gate/ink/PaperMenu.tsx`; extend `examStore.ts` with `'BOTH'`; remove the builder's
  and papers list's own switches under ink.
- **Done when:** D0; switching updates every open GATE tab within one second (storage event).

#### 3.0.3 The exam countdown (official GATE 2027 dates)

- **Job:** a quiet, true count of days to your exam.
- **Facts (from the official site, checked 2026-12-16; label them "tentative" because the site says
  dates may change: https://gate2027.iitm.ac.in/ and
  https://gate2027.iitm.ac.in/examination_schedule):**
  - CS1: Saturday 6 February 2027, forenoon 9:30 am–12:30 pm.
  - CS2: Saturday 6 February 2027, afternoon 2:30 pm–5:30 pm.
  - CS3: Sunday 7 February 2027, forenoon 9:30 am–12:30 pm (re-checked 2026-12-17; the menu lists
    it under CS too).
  - DA1 and DA2: Sunday 14 February 2027.
  - Exam weeks: 6–7, 13–14 and 20–21 February 2027. Results: 19 March 2027.
  - **Re-check these on the official site on the day you build** and update
    `client/src/gate/examSchedule.ts` if anything moved.
- **Target:**
  - In the section row: `CS1 · Sat 6 Feb · 52 days` (`--t-sm`, `tnum`). On the last day: `CS1 ·
    today, 9:30 am`. After the exam: `Results on 19 Mar`. Then "How did it go?" (optional score entry
    for the member's own record).
  - Days only; never hours and minutes before the last day; **the colour never changes** (no red at 7
    days: urgency nudges are banned).
  - No date chosen yet: the row reads `Set your exam date`; one tap opens the exam card prefilled
    with the official date for the chosen paper: "CS1 is on Sat 6 Feb 2027 (forenoon), per the GATE 2027
    schedule (tentative). [Use this date] · Choose another".
  - Tap the countdown → a `sc/popover` "exam card": paper and session, date and time, days left,
    "Weeks of plan: 7" (from the planner), "Change", and "Official GATE 2027 mock ↗"
    (https://gate2027.iitm.ac.in/mock_test_links).
- **Data:** `examDate` in `GET/PUT /api/gate/me/plan` (exists); new `examSession` (`CS1`, `CS2`, `CS3`,
  `DA1`, `DA2`, `other`).
- **Build steps:** `client/src/gate/examSchedule.ts` (the dates above, with the source URL and the
  date checked, as data), `gate/ink/ExamCountdown.tsx`; server field + `tests/gate-plan.test.js`
  (session saved, other date accepted, past date refused).
- **Done when:** D0; Indian date format everywhere ("Sat 6 Feb 2027"), never `mm/dd/yyyy`.

#### 3.0.4 Shared GATE parts (`client/src/gate/ink/`)

Build these once; every GATE page and the contest paper use them.

| Part | Spec |
|---|---|
| `QuestionMeta` | One muted line in `--font-ui` `--t-sm` `--text-2`, **not mono, not underlined**: `2024 · Set 1 · Q37 · MSQ · 2 marks · no negative marks` then the topic's short name as a link ("Deadlock"); the long syllabus name is the link's tooltip. Negative rule in words from the official rules (GATE 2027 brochure, https://gate2027.iitm.ac.in/static/doc/IB/GATE2027-IB.pdf): MCQ 1-mark "−1/3 if wrong", MCQ 2-mark "−2/3 if wrong", MSQ and NAT "no negative marks". |
| `OptionRow` | Full-width row, min 48px, `--surface-2` fill, radius `--r-sm`, padding 12/16. Letter "A" as plain text in a 28px circle (`--surface-3`, `--text-2`). Stem text in `--font-read` `--t-read`. Selected: 2px inset `--link` ring + filled radio (MCQ) or checkbox (MSQ). Option eliminator `⊘` (24px ghost) at the row end in practice only: strikes the text with a 1.5px `--text-3` line and dims it to `--text-3`, undo by clicking again (Bluebook's Option Eliminator: https://bluebook.collegeboard.org/students/tools). MSQ adds a line above the options: "Select all that apply · no partial marks". Real `<input type="radio|checkbox">` inside a `<label>`. |
| `NatKeypad` | Under the stem (as the real CBT places it). A numeric field (`inputmode="decimal"`, 16px+) and a 4×4 keypad: `7 8 9 ⌫ / 4 5 6 − / 1 2 3 . / 0 ← → Clear`; keys 48×48px, `--surface-2`, radius `--r-sm`, `tnum`. "Strict GATE mode" makes the field read-only so only the keypad types (the real exam disables the keyboard). Extends `NatPad` in `CbtConsole.tsx`. |
| `PaletteChip` | The five official statuses (`QuestionStatus` in `gate/cbt/cbtCore.ts`) in two looks (§3.5.3). 40×40px desktop, 44×44 touch, `tnum` number, `aria-label="Question 12: Answered and marked for review"`. |
| `VerdictLine` | `VerdictStrip` (§1.6) with GATE words: "Correct · +2", "Incorrect · −0.67", "Partly right · MSQ gives no partial marks", then "61% of members got this right · median 2:10". |
| `LevelMeter` | Syllabus level as a 4-step shape glyph in ink: ○ (not started) ◔ (attempted) ◑ (familiar/proficient) ● (mastered); the word and its rule in the tooltip. |
| `SessionBar` | 40px bar for one-at-a-time sessions: back, scope ("Operating systems · Not tried"), position `Q 14 of 312` with ‹ › buttons, mode switch Learn/Test, `⋯`. |
| `FigureZoom` | Figures captioned "Fig. 1 — …" (D29), click/tap to zoom in a native `<dialog>` with buttons named "Expand image"/"Minimise image"; `react-medium-image-zoom` 5.x (BSD-3-Clause, https://github.com/rpearce/react-medium-image-zoom; check the licence file before adding) or a 60-line in-house `<dialog>`. Reserve the aspect ratio from figure metadata so nothing shifts. |

---
### 3.1 GATE Home (`/gate`) — body type A, "Desk"

- **Job:** tell the student what to do today, let them answer the question of the day, and resume
  what they left.
- **Today** (`d_gate.png`, `p_gate.png`, `pages/gate/GateHomePage.tsx` 578 lines,
  `gate/insights/gate-home.css`): greeting + "Your exam desk" + "Set your exam date…" + "Today 0 of 12" +
  "Streak 0 days · best 0" before content; one frosted slab with "Today's plan", "Picks for now", a
  decorative sentence, three link rows, "Shuffle"; an action row (Start practising · Daily challenge ·
  10-question sprint) cut off by the Dock; "Set exam date" twice; the daily question is not on Home.
- **Target layout**

```
Desktop ≥1280 (column max 720 + right rail 320, gap 48)
┌ GATE CSE ▾                                    CS1 · Sat 6 Feb · 52 days ┐
│ Home  Past questions  Tests  …                                          │
├─────────────────────────────────────────────────────────────────────────┤
│ Today                                         [Continue]  │ Exam        │
│ 3 of 12 questions · 1 review due                          │ CS1 · Sat 6 Feb 2027, 9:30 am │
│ ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ (1.5px ink line, progress)       │ 52 days · 7 weeks of plan  │
│ ○ Matrices, determinants, rank — 6 past questions         │ Change      │
│ ○ Deadlock — lesson 2 of 3                                │             │
│ ● Review: 4 questions due                                 │ This week   │
│                                                           │ Active 4 of 7 days │
│ Question of the day · Digital logic · 1 mark              │ ■■□■■□□     │
│ The 2's complement of −15 in 8 bits is …   [Answer]       │ 41 answered · 68% right │
│ 62% of members got yesterday's right                      │             │
│                                                           │ Next test   │
│ Continue where you left off                               │ Sectional: OS · Sat │
│ GATE CSE 2025 Set 1 · 41 of 65 · 1 h 12 m left   Resume › │             │
└─────────────────────────────────────────────────────────────────────────┘
 1024–1279: the rail drops below the column in the same order.

Phone
┌──────────────────────────────┐
│ Today          3 of 12       │
│ ○ Matrices… — 6 questions    │
│ ○ Deadlock — lesson 2 of 3   │
│ Question of the day          │
│ The 2's complement… [Answer] │
│ Continue: CSE 2025 S1 › 41/65│
│ Exam: CS1 · 52 days          │
│ This week: active 4 of 7     │
│ [        Continue          ] │ sticky action bar
└──────────────────────────────┘
```

- **Parts:** `GateFrame`; "Today" heading `--t-h3`; the progress is the ink line (1.5px `--text`
  over a 1px `--hair` track; `role="progressbar"`); today rows are `sc/item` rows 56px with a circle
  check (`sc/checkbox` styled as a circle; the stop dot appears inside when done = "done"); the
  question of the day is the **only filled surface** in the column (`--surface-1`, radius `--r-sm`,
  padding `--s5`); rail cards are plain sections with `--t-h4` headings separated by `--hair` rules
  (no cards in the rail).
- **Features:**
  - Primary "Continue" = the next planned item (first unchecked Today row, or the resumable test).
  - Today: max 5 rows from the planner (`gate/insights/planner.ts`); with no plan the heading is
    "Suggested for today" (rows from today's "picks" logic) with a text link "Build a plan" and
    "Shuffle".
  - Checking a row is optimistic (`mutate`) with Undo.
  - Question of the day: answer in place (expands to the Workbench options, §3.3) or open
    `/gate/daily`; after answering: verdict + "62% of 1,204 members got this right" (true numbers from
    the API).
  - Continue: the last unfinished mock, test or practice session (today `cbtCore.ts` `loadSaved` keys
    in `localStorage`; plus the server mirror, §3.5.9) with time left.
  - Rail: Exam card (§3.0.3), This week ("Active 4 of 7 days", 7 squares, answered count and right %),
    Next test (from the planner).
  - Keys: `c` continue, `a` answer the daily question, `r` start review.
  - Prefetch: the Continue target and the daily question.
- **States:** first visit (no answers, no date): Today shows three suggested starts (high-weight
  subjects from the syllabus weightage) and the exam card offers the official date; exam passed: rail
  shows "Results on 19 Mar 2027"; loading: three 56px rows + one card skeleton; error per block,
  inline; signed out: Today is "Suggested for today", no Continue, the daily question still works and
  asks to sign in to save.
- **Motion:** M0; checking a row draws nothing (instant check), the ink line grows by `scaleX` 220ms
  `--ease-out`.
- **Accessibility:** A0; the Today list is a list of checkboxes with names "Mark Deadlock, lesson 2 of
  3, as done"; the daily question region is labelled.
- **Data and API:** `GET /api/gate/me/summary`, `GET /api/gate/me/plan`, `GET /api/gate/daily`,
  `POST /api/gate/attempts`, `GET /api/gate/me/review`, `GET /api/gate/me/tests`. Check that
  `/api/gate/daily` returns yesterday's "share right" and the member count; add `stats: { members,
  rightShare, medianSeconds }` if missing (test in `tests/gate-daily.test.js`).
- **Build steps:** `pages/gate/ink/GateHomeInk.tsx`; extract the picks and plan logic from
  `GateHomePage.tsx` into `gate/insights/home.ts` (shared); `TodayList.tsx`, `DailyCard.tsx`,
  `ContinueRow.tsx`, `HomeRail.tsx`.
- **Done when:** D0; no "streak", flame or "Daily challenge"; one primary; the daily question is on
  Home.

---

### 3.2 Past questions (`/gate/pyqs`) — body type B, "Library"

- **Job:** the one way into the past-question bank: search, filter, browse by subject, paper or kind,
  and start practising from any slice.
- **Today** (`d_gate_pyqs.png`, `p_gate_pyqs.png`, `pages/gate/GatePyqsPage.tsx`,
  `gate/insights/pyqs.css`): four equal shortcut cards with "0" badges (fill the phone's first screen);
  14 tall subject slabs each with an empty bar, "Not started" chip and "Not tried yet" (same fact
  twice), Practise and Test; a small By subject/paper/kind switch after the cards; a stray "All
  questions, newest first →".
- **Target layout**

```
Desktop ≥1280: rail 240 | table | preview 400
┌─────────────────┬──────────────────────────────────────────┬────────────────────────┐
│ Views           │ ⌕ Search questions or ids   [Filter]     │ 2024 · Set 1 · Q37     │
│ All       3,792 │ Operating systems ×        312 of 3,792  │ MSQ · 2 marks          │
│ Not tried 3,640 │ Q              Question        Type Marks You Right│ stem (KaTeX, figure)  │
│ Got wrong    12 │ 2024 S1 Q37    Which of the…   MSQ  2    ✕   41%   │ A …  B …  C …  D …     │
│ Saved         4 │ 2024 S1 Q12    Consider a…     MCQ  1    ✓   68%   │ [Practise from here]   │
│ Due           6 │ …                                         │ Add to a test          │
│ Browse by       │                                           │                        │
│ Subject|Paper|Kind                                          │                        │
│ ▸ Operating sys │                                           │                        │
│   Deadlock   38 │                                           │                        │
└─────────────────┴──────────────────────────────────────────┴────────────────────────┘
 1024–1279: no preview; row click opens Practice. Subject view = a table (below).

Subject view (?browse=subject, no topic chosen)
│ Subject              Questions  Tried  Right   Marks/paper (5 yrs)        │
│ General aptitude        520       14    71%        15.0          ⋯ │
│ Operating systems       312        9    41%         8.3          ⋯ │  48px rows, row menu: Practise · Test · Lessons

Phone
┌──────────────────────────────┐
│ ⌕ Search…          [Filter]  │
│ All 3,792  Got wrong 12  Saved 4  Due 6 →│ chip row, non-zero only (+All)
│ Browse: Subject ▾            │
│ Which of the following…      │ two-line rows
│ 2024 S1 Q37 · MSQ · 2 · ✕    │
└──────────────────────────────┘
```

- **Parts:** `GateFrame` (primary "Practise" = practise the current slice); left rail = `nav` with
  views (`sc/item` rows, counts right `tnum`, zero counts muted but clickable) and a
  `sc/toggle-group` Subject · Paper · Kind with a tree (`role="tree"`) of facets; centre = `FilterBar`
  + `DataTable` (Q id "2024 S1 Q37", first line of stem via `gate/texPlain.ts`, Type, Marks, your
  `StatusGlyph`, "Right %" of all members); right = preview using `QuestionMeta`, the rendered stem
  (`gate/QuestionView.tsx` in read-only mode), options and two buttons.
- **Features:** the four shortcuts become saved views (Linear "views"); search filters live and `q=`
  ids work (existing); paper browse lists year → set with "Practise · Mock" per paper; Kind browse
  lists MCQ/MSQ/NAT × 1/2 marks; "Add to a test" adds the selection to the builder (§3.4); multi-select
  → BulkBar: Practise these, Add to a test, Save, Add to collection; `HoverPreview` on ids; keys `/`,
  `j`/`k`, `Enter` practise from here, `p` preview toggle, `s` save; URL
  `?view=all|not-tried|wrong|saved|due&browse=subject|paper|kind&subject=&topic=&paper=&type=&marks=&q=&sel=`.
  Remembered: preview open/closed.
- **States:** empty view ("No wrong answers yet. Questions you get wrong collect here." +
  Practise); long (virtualised; the CountLine always shows "312 of 3,792 · in GATE CSE and IT"); loading
  (12 skeleton rows; rail counts show `··`); signed out (views other than All hidden).
- **Motion:** M0; the preview swaps instantly on row change (no slide).
- **Accessibility:** A0; the tree uses arrow keys (WAI-ARIA tree pattern); the preview is a
  `region` "Question preview" updated politely ("Previewing 2024 Set 1 Question 37").
- **Data and API:** `GET /api/gate/meta`, `GET /api/gate/questions` (filters exist: exam, year,
  paper, subject, topic, type, q…), `GET /api/gate/me/progress`, `PUT /api/gate/me/bookmarks/:id`,
  `GET /api/gate/trends?exam=` (marks per paper). **New:** `rightShare` per question in the list
  response (from attempts, cached hourly) — test `tests/gate-questions-rightshare.test.js` (needs ≥ 20
  attempts before a share is shown; otherwise `null` and the cell says "—" with tooltip "after 20
  answers").
- **Build steps:** `pages/gate/ink/GatePyqsInk.tsx`; `gate/ink/LibraryRail.tsx`, `QuestionTable.tsx`,
  `QuestionPreview.tsx`; subject table from `gate/insights/subjects.ts`; server field + test.
- **Done when:** D0; 14 subjects fit one desktop screen; no zero-count cards; the count names its
  scope.

---

### 3.3 Practice (`/gate/practice`) — body type C, "Workbench"

Covers the question, options, the numeric keypad, the solution with figures, related questions,
handwritten solutions and video explanations.

- **Job:** answer one past question at a time, check it, learn from the solution, and move on.
- **Today** (`d_gate_practice.png`, `d_act_practice*.png`, `p_act_practice*.png`,
  `pages/GatePage.tsx`, `gate/GateFocusDeck.tsx`, `gate/GateFilterStudio.tsx`, `gate/QuestionView.tsx`,
  `gate/solution/GateSolution.tsx`, `gate/practice/*`, `components/hand/HandSolutions.tsx`,
  `explain/ExplainVideos.tsx`):
  - Three navigation systems at once ("This page 1–25" list, Previous/Next with "1 of 3,987", phone
    pagination chips); "1 of 3,987" printed three times — and **3,987 is the whole bank including DA**
    while the page is CSE (§5.1).
  - Mono, underlined meta line that prints the whole syllabus topic name (six lines on a phone).
  - The action row mixes an outlined "Check", underlined links (Skip, Show solution, Source ↗) and
    icon-text items; "Next" is the lavender primary, so the eye goes to skipping.
  - Options are tall frosted slabs with letters in outlined squares.
  - On phones: Filters/Focus/Tests icon-only; the handwritten box has a **dashed** border
    (`p_act_practice_solution.png`); the AI float covers the action row.
- **Target layout**

```
Desktop ≥1280: question column max 760 | right rail 280
┌─────────────────────────────────────────────────────────────────────────────┐
│ ‹ Operating systems · Not tried     Q 14 of 312  ‹ ›     Learn | Test    ⋯ │ SessionBar 40px (replaces the frame's title row)
├────────────────────────────────────────────────┬────────────────────────────┤
│ 2024 · Set 1 · Q37 · MSQ · 2 marks · no negative marks · Deadlock │ Session  │
│                                                │ 14 / 312  ━━━━──────────   │
│ Stem in Newsreader 18/30, max 68ch             │ 9 right · 3 wrong · 2 skipped │
│ Fig. 1 — the resource allocation graph         │                            │
│                                                │ Questions                  │
│ A  option text                          ⊘     │ 12 ✓  13 ✕  14 ●  15 ○ …  │ compact jump list
│ B  option text                          ⊘     │                            │
│ C  …                                           │                            │
│ D  …                                           │                            │
│ Select all that apply · no partial marks       │                            │
│ [Check]   Skip ⌘→              0:47   ☆  ✎  ⋯  │                            │
├────────────────────────────────────────────────┴────────────────────────────┤
│ after Check: VerdictLine → Solution → Related questions → Handwritten → Videos │
└─────────────────────────────────────────────────────────────────────────────┘

Phone
┌──────────────────────────────┐
│ ‹   14 / 312            ⋯   │ sticky 44px
│ 2024 S1 Q37 · MSQ · 2 marks  │
│ Deadlock                     │
│ stem …                       │
│ A  …                     ⊘   │
│ B  …                     ⊘   │
│ [          Check           ] │ sticky 56px bottom bar (+ ⋯ tools)
└──────────────────────────────┘
 Question list = bottom Drawer ("Questions" in ⋯ or swipe up on the bar)
```

- **Parts:** `SessionBar`, `QuestionMeta`, stem via `gate/QuestionView.tsx` (restyled, KaTeX with
  `output: 'htmlAndMathml'`, `throwOnError: false`), `FigureZoom`, `OptionRow` ×4, `NatKeypad` for
  NAT, the action row (primary Check/Next; Skip = text button; a 36px icon tool row with labels in
  tooltips and visible labels at ≥1280: Save ☆, Note ✎, Calculator, Write by hand, Solve together,
  Source ↗, Report a problem), the timer as quiet `--t-sm` `tnum` text (hide in `⋯`), right rail =
  session progress + a compact jump list (`StatusGlyph`s, current = the stop dot).
- **Features:**
  - **One navigation system**: the SessionBar (‹ › and `←`/`→`) plus the rail list. The numbered
    chips and the second counter are removed.
  - Mode switch **Learn | Test** (UWorld's Tutor vs Timed: https://tech.medicine.wsu.edu/technology/medical-education/uworld/question-bank-students/):
    Learn shows the verdict and solution after each Check; Test shows nothing until "Finish" and then
    a summary (`gate/practice/SessionSummary.tsx`).
  - **Check is the one primary** until answered; after Check it becomes **Next** (primary) and Check
    is gone. "Show solution" before answering is in `⋯` (it records the question as "seen, not
    answered").
  - Strict GATE mode (in `⋯` and in Settings → GATE): NAT keyboard typing off, no eliminator, no
    solution until the end.
  - Keys: `a`–`d` choose (MSQ toggles), `1`–`4` the same, `Shift+1–4` eliminate, `Enter` Check/Next,
    `s` skip, `m` save, `n` note, `←`/`→` previous/next, `Alt+C` calculator, `?` sheet.
  - Saving, notes and attempts are optimistic through the write queue; offline answers are checked
    locally only when the key is already cached (practice keys are served with the solution after
    Check — never sent before, so offline Check says "Saved · we'll check it when you're back online").
  - Deep links: `?q=<id>&view=solution`, plus the session filter in the URL so a shared link opens the
    same slice and question.
  - Sound "Wrong" (opt-in, practice only).
  - "Back to question" pill appears when scrolled deep into the solution (sticky at the top of the
    column, 32px).
- **Verdict and solution (after Check):**
  - `VerdictLine` with marks and the members fact (UWorld's performance compare, one line).
  - Solution in the reader typography (`styles/reader.css`, `--font-read` `--t-read`, max 68ch),
    KaTeX, captioned figures (`FigureZoom`), Nexora Motion scenes (`gate/solution/`) in the figure
    grammar (D29). Code blocks use `CodeView`.
  - The solution's `⋯`: Copy link to the solution, Print (print stylesheet: question + solution, no
    chrome), Report a problem.
- **Related questions** (`gate/notes/RelatedQuestions.tsx`): a fold "Related questions (5)" with
  rows (paper · Q · first line · your status) and "Practise these 5".
- **Handwritten solutions** (`components/hand/HandSolutions.tsx`, AGENTS.md "Handwritten working"):
  - Heading "Handwritten (3)". Hidden until the member has answered (existing rule).
  - Tiles 3-up (desktop) / 2-up (phone) of page thumbnails on `--surface-2`, no border; author
    monogram + name + "helpful 12"; your own first, marked "Private" until shared.
  - One split button "Add handwritten ▾": Tablet (QR to `/pad/<token>`), Phone camera
    (`/snap/<token>`), Upload, iPad Notes (when the owner's Shortcut is set). **No dashed box**: the
    empty state is one sentence "Add your working from a tablet, a phone photo or a scan."
  - Viewer: a full-screen `<dialog>` with page navigation, zoom and "Helpful".
- **Video explanations** (`explain/ExplainVideos.tsx`, `explain/Player.tsx`, owned visually by `05`
  which sets the Video.js 10 player, D34):
  - Heading "Videos (2)"; hidden until tried (existing rule).
  - List rows: thumbnail 96×54 (radius `--r-xs`), title, author, length `tnum`, "4 chapters",
    "helpful 12"; most helpful first.
  - "Add an explanation" secondary button opens the existing Studio (camera, screen, whiteboard, iPad
    by QR, upload).
  - Player opens in place (inline, 16:9, `--stage` background) with chapters on the time slider.
  - Report and helpful actions as today.
- **States:**

| State | What shows |
|---|---|
| Loading | Stem skeleton (3 lines) + 4 option skeleton rows; figure space reserved. |
| Couldn't load this question | Inline: "Couldn't load Q37. [Try again] · Skip to Q38". |
| Filter returns 0 | Blankslate with the tokens shown and "Clear filters". |
| Very long stem (GA reading) | Stem scrolls with the page; the bottom bar stays; "Back to question" pill. |
| Solution missing | "No written solution yet for this question." + "Report a problem"; videos/handwritten still shown. |
| Figure failed | The caption with "Figure couldn't load · Retry"; the alt text visible. |
| Offline | Answers saved locally; verdict waits ("We'll check it when you're back online"). |
| Signed out | Practice works; nothing is saved; one line "Sign in to keep your answers". |
| End of the slice | "That was the last of 312 · 9 right, 3 wrong" + "Review your mistakes" (primary) + "Pick another slice". |

- **Motion:** M0; question change is instant (no slide); the solution appears without animation;
  reduced motion has nothing to change.
- **Accessibility:** A0; options are native radio/checkbox groups with a `legend` (the stem's first
  sentence, visually hidden); the verdict is announced politely; KaTeX outputs MathML for screen
  readers; the eliminator button's name is "Cross out option B" with `aria-pressed`.
- **Data and API:** `GET /api/gate/questions`, `GET /api/gate/questions/:id`,
  `GET /api/gate/questions/:id/solution`, `POST /api/gate/evaluate`, `POST /api/gate/attempts`,
  `GET /api/gate/questions/:id/stats`, `GET /api/gate/questions/:id/similar`,
  `GET /api/gate/questions/:id/related`, `PUT /api/gate/me/bookmarks/:id`, `GET/PUT /api/gate/me/notes/:id`,
  hand routes (`src/routes/hand.js`), explain routes (`/api/explain/videos?target=`).
- **Build steps:**
  1. Split `pages/GatePage.tsx` (513 lines) + `GateFocusDeck.tsx` logic into
     `gate/practice/usePracticeSession.ts` shared by old and new.
  2. `pages/gate/ink/GatePracticeInk.tsx` with `SessionBar`, the question column and the rail.
  3. `QuestionView.tsx` restyle under ink (`gate/ink/QuestionBody.tsx` wrapping it), `OptionRow`,
    `NatKeypad`, `FigureZoom`.
  4. Verdict, solution, related, handwritten, videos sections in that order.
  5. Phone bar, drawer, keys, deep links, offline queue.
- **Done when:** D0; one navigation system; no dashed box; meta line is one line on a 390px phone (the
  topic name truncates); the count says "of 312 in this slice" and never mixes scopes.

---

### 3.4 Tests (`/gate/tests`) and the papers list (`/gate/cbt`)

- **Job:** start a timed test — a full past paper in the exam console, a sectional or quick test, or
  one you build — and see your test history.
- **Today** (`d_gate_tests.png`, `d_gate_cbt.png`, `pages/gate/GateTestsPage.tsx`,
  `gate/tests/testsData.ts`, `pages/GateCbtPage.tsx`): five equal tiles (Full mock, Sectional, 30-minute
  quick, Mistakes, Weak topics); an always-open "Build your own" slab with a 14-subject chip cloud,
  Easy/Medium/Hard words, two sliders and a duplicate CSE/DA toggle; `/gate/cbt` is a separate
  "Official mock papers" page of play-icon cards with mono year headings and an All/CSE/IT/DA filter —
  and the title is wrong: these are **past papers**, not the official GATE mocks.
- **Target layout** (one page; `/gate/cbt` redirects to `/gate/tests#papers`, keeping the old address
  working)

```
Desktop
┌───────────────────────────────────────────────────────────────────────────────┐
│ Tests                                                       [Build a test]    │ primary opens the builder sheet
│ Timed tests in the exam console, with a full report after.                    │
│ Start a test                                                                  │
│ Full paper     65 questions · 3 h · GATE pattern                  Start ›     │ 56px rows, not tiles
│ Sectional      20 questions · 45 min · Operating systems ▾         Start ›     │
│ Quick          15 questions · 30 min                               Start ›     │
│                                                                               │
│ Past papers as mock tests            Official GATE 2027 mock (CS1, CS2, DA) ↗ │
│ 2026                                                                          │ sticky year rows, --t-sm 500
│ CSE · Set 1   65 questions   Best 54.67 / 100   Last 16 Dec   [Sit]           │
│ CSE · Set 2   65 questions   —                              [Resume 41/65 · 1:12:04 left] │
│ DA            65 questions   …                                                 │ only when DA or Both
│ 2025 …                                                                        │
│                                                                               │
│ Your tests                                                                    │
│ 16 Dec   Sectional · OS   14.67 / 25   59%   41 m   Report ›                  │
└───────────────────────────────────────────────────────────────────────────────┘

Builder (Sheet 560px desktop / 94dvh sheet on a phone), rebuilt 2026-12-22 (research/gate-mock-builder.md)
┌────────────────────────────────────────────┐
│ Build a mock                          ×    │
│ 1 Topics    2 Filters    3 Marks and time  │ steps as tabs (all reachable)
│ ⌕ Find a subject or topic                  │
│ ☑ Operating Systems              283   ⌄   │ a subject opens into its topics
│    ☑ Deadlock                     32       │ counts follow the other filters
│ ☐ Databases                      234   ›   │
│ ───────────────────────────────            │
│ 2: questions from · your history · types · marks per question · years · figures · level · right %
│ 3: total marks (5–100) or a number of questions · time · spread over topics · negative marking
│ 25 marks · 16 questions · 45 min · from 283 matching │ live summary line
│                         [Start mock]       │
└────────────────────────────────────────────┘
```

- **Parts:** `GateFrame`; start rows (`sc/item`, inline `sc/select` for the subject); papers table
  (`DataTable` grouped by year, sticky group rows, the IT label on IT papers); history table; builder
  in `sc/sheet` with `sc/tabs`, `sc/checkbox` list, `sc/slider` (range), `sc/toggle-group`,
  `sc/switch`.
- **Features:**
  - Mistakes and Weak topics become **sources** in the builder (From: Mistakes / Weak topics), not
    separate tests; "Test me on unseen questions" from Syllabus pre-fills "Not tried".
  - Time auto-computed at GATE pace (180 min / 65 questions ≈ 2 min 46 s per question), editable.
  - "Strict GATE mode": keypad only, no solutions until submit, Classic look by default.
  - A row's own action is primary for that row: "Resume 41/65 · 1:12:04 left" outranks "Sit".
  - Official mock link once, labelled honestly: "The official GATE 2027 mock on gate2027.iitm.ac.in
    shows the real interface; it does not grade answers." (https://gate2027.iitm.ac.in/mock_test_links).
  - Papers filtered by the paper menu (§3.0.2); IT papers under CSE.
  - Keys: `b` build, `f` full paper, `j`/`k` in tables, `Enter` sit/resume.
  - URL: `/gate/tests/build?subjects=&topics=os/deadlock&bank=&from=&types=&each=&years=&figures=
    &level=&right=&marks=` (or `&count=`) `&minutes=&spread=&negative=` (a shared link opens the builder
    filled in; the old `/gate/tests?build=1&…` leads there), `#papers`.
  - "Mock by subject": a card per subject opens the builder on it (this replaced the Sectional row).
- **States:** no history → that section is absent; resumable attempt → Resume row; error starting a
  paper → inline on that row "This paper couldn't be loaded. [Try again]"; unknown paper id in the URL
  → not-found page "No paper called cse-2024. Did you mean GATE CSE 2024 Set 1 or Set 2?" (ids are
  `cse-2024-1`, `cse-2024-2`); builder with 0 matching → "No questions match. Choose more topics or fewer
  filters." and Start disabled with that reason.
- **Motion:** M0.
- **Accessibility:** A0; the builder's counts line is a polite live region.
- **Build a mock is a page, not a sheet** (owner, 2026-12-22: the box from the side "is looking worse, i want on page
  good premium level of thing with good quality filters"). Three parts down the page (what it covers, which questions,
  marks and time), and "Your mock" beside them, always in view: size, filters on (each removable), a possible mix, Start.
- **Built 2026-12-22** (`polish/research/gate-mock-screens.md`; this replaces the rows above): "Carry on"
  (open tests and papers) · "Start a test" (three cards) · predicted mocks (three best, then twenty
  numbered tiles at a time) · a card per subject with its picture · past papers, the last eight years
  first · "Your tests", built tests and whole papers together, each row opening its report.
- **Data and API:** `GET /api/gate/meta` (papers), `GET /api/gate/paper/:paperId`,
  `POST /api/gate/tests` (create), `GET /api/gate/tests/:id`, `GET /api/gate/me/tests`. Test: extend
  `tests/gate-tests*.test.js` for the "mistakes" and "weak" sources if the server builds them (check
  `gate-me.js`).
- **Build steps:** `pages/gate/ink/GateTestsInk.tsx` (merging the CBT list), redirect `/gate/cbt` →
  `/gate/tests#papers` (`/gate/cbt/:paperId` stays the console), `GateBuildInk.tsx`
  reusing `testsData.ts` presets.
- **Done when:** D0; no tiles; no Easy/Medium/Hard words; the official mock link says it doesn't grade.

---
### 3.5 The exam console (`/gate/cbt/:paperId`, `/gate/tests/:testId`) — body type D, "Console"

The console mirrors the real GATE computer-based test (CBT), run by TCS iON, **exactly**: same
structure, same buttons, same rules. Only the drawing is calm (D43). It is the one place where
fidelity beats taste.

- **Job:** sit a past paper or a custom test exactly as on exam day, so nothing on the day is new.
- **Today** (`d_act_cbt_question.png`, `d_act_cbt_marked.png`, `d_act_cbt_calculator.png`,
  `d_act_cbt_submit.png`, `p_act_cbt_*.png`, `gate/cbt/CbtConsole.tsx` 891 lines, `gate/cbt/cbtCore.ts`,
  `gate/GateCbtExam.tsx`, `gate/GateCalculator.tsx`, `pages/GateCbtPage.tsx`, `pages/gate/GateTestPage.tsx`):
  the structure is mostly right already (instructions first; section bar; five statuses; Save & next
  / Mark for review & next / Clear response; calculator; question paper view; fullscreen; countdown
  that submits at zero; palette jump does not save; voice actions). What is wrong:
  - "Time left" label and the timer are **mono**; marks "+1 −0.33" in mono green/red.
  - The **submit summary has four columns** ("Answered, Not answered, Review, Not visited"): it is
    missing "Answered and marked for review", one of the five official states.
  - The calculator panel's display has grain; it floats over the action bar and the options.
  - Option rows are outlined boxes; the lavender "Submit" and "Save & next" are both primaries.
  - The palette has no collapse arrow; there are no jump-to-top/bottom buttons; the section summary is
    not shown above the palette.
  - Answers live only in `localStorage`; a paper attempt (`/api/gate/evaluate`) is not kept on the
    server, so "Your best" and history can't exist for past papers.
  - Phone: the desktop layout squeezed.

#### 3.5.1 Facts the console must follow (primary sources)

From the TCS-iON style CBT instructions (https://assets.collegedunia.com/public/image/2023021360_1_36_38_800ccc9c7e83e12ffcf8b25bd0d88a5f.pdf)
and the GATE 2027 brochure (https://gate2027.iitm.ac.in/static/doc/IB/GATE2027-IB.pdf):

1. The countdown is set by the server, sits **top right**, shows time remaining, and the exam **ends
   by itself at zero**.
2. The **question palette is on the right**; an arrow on the palette's left edge collapses it; an
   arrow on the question window's right edge brings it back.
3. Buttons jump to the **bottom and top of the question area** without scrolling.
4. **Sections** are on a top bar; the current one is highlighted; Save & next on a section's last
   question goes to the next section's first question; the **section summary is shown as part of the
   legend above the palette**.
5. The NAT **virtual keypad sits just below the question**; GATE disables the physical keyboard for
   answers.
6. **Clicking a palette number does not save** the current answer; only Save & next (and Mark for
   review & next) saves.
7. "Answered and marked for review" **is evaluated**; "Marked for review" without an answer is not.
8. Question types: MCQ (one of four), MSQ (one or more; **no partial marks**), NAT (keypad).
   Negative marks only for MCQ: 1/3 for 1-mark, 2/3 for 2-mark. Three hours. Only the on-screen
   virtual scientific calculator.
9. The five statuses: Not visited · Not answered · Answered · Marked for review · Answered and marked
   for review (`QuestionStatus` in `cbtCore.ts`).

#### 3.5.2 Layout

> On a phone (2026-12-22) the top bar holds leave, mic, calculator, paper, the clock and the question
> list; the list opens as a side drawer that also holds Instructions and Submit. In dark mode only,
> Classic's "Not visited" tiles are dark instead of white.

```
Desktop 1440×900, full screen, no app chrome (no sidebar, top bar, tab bar, ⌘K search, Guru)
┌─────────────────────────────────────────────────────────────────────────────────────┐
│ GATE CSE 2026 · Set 1     Calculator  Question paper  Instructions  ⛶  🎙   Time left 02:47:13 │ 48px header; timer Inter tnum 20px
├──────────────────────────────────────────────────────────────────┬──────────────────┤
│ General aptitude 1/10 │ Computer science and IT 0/55             │◂ ◯ vowner         │ 40px section bar | palette 300px
├──────────────────────────────────────────────────────────────────┤ General aptitude │
│ Question 23 · NAT · 2 marks · no negative marks          ⤓  ⤒    │ ▣ Answered     31 │ legend = section summary
│                                                                  │ ▢ Not answered  4 │ with live counts
│ stem, max 760px, Newsreader 18/30                                │ ○ Marked        3 │
│                                                                  │ ◉ Ans. + marked 1 │
│ ┌──────────────┐                                                 │ □ Not visited  26 │
│ │ 42.5         │  answer field (read-only in Strict mode)         │                  │
│ └──────────────┘                                                 │ ▣ ▣ ▢ ○ □         │ 5 × n grid, 40px chips
│ 7 8 9 ⌫   4 5 6 −   1 2 3 .   0 ← → Clear                        │ □ □ □ □ □         │ current chip has the stop dot under it
│                                                                  │ …                │
├──────────────────────────────────────────────────────────────────┼──────────────────┤
│ Mark for review & next    Clear response          Save & next ›  │      Submit      │ 56px action bar
└──────────────────────────────────────────────────────────────────┴──────────────────┘
 Palette collapsed: the question column widens to 860px max; a ▸ arrow on its right edge reopens.

Phone < 900px (practice only; the real exam is on a desktop)
┌──────────────────────────────┐
│ CSE 2026 S1      02:47:13  ⋯ │ 44px
│ GA 1/10 │ CS 0/55            │ section bar
│ The GATE exam is on a desktop│ one-line notice, dismissible
│ screen. This is for practice.│
│ Q23 · NAT · 2 marks          │
│ stem …                       │
│ [42.5        ] keypad below  │
│ [ Palette 31/65 ]  [Calc]    │
│ [        Save & next       ] │ sticky 2-row footer
│ [Mark & next]  [Clear]       │
└──────────────────────────────┘
 Palette and calculator open as bottom Drawers (no dragging).
```

#### 3.5.3 Parts and the two looks

- **Header:** paper name (`--t-ui` 500); tool buttons with labels (Calculator, Question paper,
  Instructions; icon-only Fullscreen and mic with names); timer right: label "Time left" `--t-sm`
  `--text-2` + value Inter 20px 500 `tnum` (**not mono**, D8). "Hide timer" on hover/focus of the
  timer and in `⋯` (Bluebook: https://bluebook.collegeboard.org/students/tools); hidden timers come
  back by themselves at 5 minutes. Timer text turns `--warn` at 15:00 and `--err` at 5:00, each with a
  word beside it ("15 min left") so colour is never alone.
- **Section bar:** tabs (real names, "General aptitude", "Computer science and IT"), each with
  "answered/total" in `tnum`; current tab `--text` with a 2px `--link` underline.
- **Question header:** "Question 23" + type + marks + negative rule in words (`QuestionMeta` short
  form); right: ⤓ "Go to bottom" and ⤒ "Go to top" icon buttons (24px, named).
- **Question body:** stem in `--font-read` `--t-read`, figures (`FigureZoom`), options (`OptionRow`
  without the eliminator in Classic or Strict), NAT field + `NatKeypad` under the stem.
- **Palette (300px, `--surface-1`):** candidate block (monogram + name) at the top as on the real
  screen; legend with live counts for the **current section** (the official "section summary"),
  then the 5-column grid of `PaletteChip`s for the current section; collapse arrow `◂` on its left
  edge (24×48px, named "Hide the question palette").
- **Action bar (56px):** left "Mark for review & next" and "Clear response" (secondary); right "Save
  & next" (**the one primary**, ink); under the palette "Submit" (secondary, so the screen keeps one
  primary; the real CBT's Submit is a plain button too). A "Previous" button is not in the real CBT;
  keep today's `‹` only as an optional setting "Show a Previous button" (off in Classic).
- **The two looks** (a setting in the instructions screen and in `⋯`; **Classic is the default for
  full past papers and Strict mode; Calm for custom tests**):

| Status | Calm (shape + ink) | Classic (TCS iON colours and shapes) |
|---|---|---|
| Not visited | square, transparent fill, 1px `--edge` outline, number `--text-2` | light grey square, dark number |
| Not answered | square, `--surface-2` fill, a 2px `--err` bar along the bottom, number `--text` | red, shield shape pointing down, white number |
| Answered | square, `--text` (ink) fill, number `--bg` | green, shield shape pointing up, white number |
| Marked for review | circle, 1.5px `--text` ring, no fill | purple circle, white number |
| Answered and marked | circle, ink fill, a 12px check badge in `--ok` at the bottom right with a 2px `--bg` ring | purple circle with a small green tick at the bottom right |
| Current question | the vermilion stop dot (6px) centred under the chip — "you are here" (D3) | the same stop dot (the real CBT has no current marker; ours is an addition that does not change meaning) |

  - **Classic colours:** match them by eye on the official GATE 2027 mock
    (https://gate2027.iitm.ac.in/mock_test_links: CS-1, CS-2, DA; a dummy roll number works), and
    write the measured values into `client/src/gate/cbt/classic.ts` with the date measured. Starting
    values until then: answered `#2E8B3E`, not answered `#D9442E`, marked `#6B3FA0`, not visited
    `#E6E7EA` with `#151922` number. Every Classic chip's number must reach 4.5:1 on its fill; add these
    pairs to `tests/theme-contrast.test.js`. Classic shapes reuse today's `SHAPE` map in
    `CbtConsole.tsx` (it already draws the shield shapes).
  - The legend always shows the real symbol beside its word and count, in both looks.

#### 3.5.4 The instructions screen (phase 1 of the console)

Mirrors the real two-page flow, as **one reading column** (max 760px), not three cards:

1. "General instructions": the clock, the palette legend as a table (real chips + words + whether it
   is evaluated), navigating (palette jumps don't save), answering (MCQ, MSQ, NAT with the keypad),
   sections, the calculator. Page-turn with "Next ›".
2. "Paper instructions": this paper's sections, number of questions, marks, negative marking,
   duration; the look (Calm / Classic), Strict GATE mode, "Show a Previous button", optional keyboard
   shortcuts list.
3. A declaration checkbox ("I have read the instructions") and the primary **"I am ready to begin"**
   (disabled until ticked, with the reason in its tooltip).
- A resumable attempt shows first: "Resume GATE CSE 2026 Set 1 — 1:12:04 left" (primary) and
  "Start again" (secondary, with a confirm).

#### 3.5.5 Rules, saving and keys

- **Save rules (exactly the CBT):** selecting an option makes a *draft*; Save & next saves and moves
  on; Mark for review & next saves the draft (if any) and marks; Clear response clears the saved
  answer and the draft; a palette jump or section jump with an unsaved draft **does not save** and
  shows a quiet, non-blocking toast for 4s: "Q23 not saved — Save & next keeps an answer". Save &
  next on the last question of a section goes to the next section.
- **No undo** in the console beyond Clear response (D43); no page transitions; questions swap
  instantly.
- **Keyboard** (optional, listed on the instructions screen and in the `?` sheet; the real CBT has
  none, so these are additions that never change meaning): `Ctrl/⌘+↵` Save & next, `Ctrl/⌘+M` Mark
  for review & next, `Ctrl/⌘+⌫` Clear response, `1`–`4` select an option, `Alt+C` calculator,
  `Ctrl/⌘+G` focus the palette, arrows move in the palette, `Enter` opens that question, `?` the
  list. In Strict GATE mode, typing into NAT is off and the keypad must be used.
- **⌘K inside the console** shows only exam-safe actions: Go to question N, Mark, Clear, Calculator,
  Palette, Instructions, Question paper, Hide timer. No search, no Guru, no hints, no navigation
  away (`research/10` §1 note 4).
- **Voice** (existing `examVoice` in `CbtConsole.tsx`): "B chuno", "answer 42.5", "save and next",
  "question 12", "mark for review". The mic uses the console's own `VoiceButton layer="top"`; Guru
  never answers in a test.
- **Leaving:** the browser's "Leave page?" prompt while running; Exit in `⋯` with a dialog "Your
  answers are saved. You can resume within the time left."
- **Fullscreen:** offered on the instructions screen ("Use full screen, like the exam hall");
  leaving full screen shows a one-line notice, never a block.

#### 3.5.6 Calculator

- Rebuild `gate/GateCalculator.tsx` in the Ink look with **the GATE key set and order**: value then
  function (type 30 then cos); keys sin, cos, tan, their inverses and hyperbolics as their own keys (no
  Shift), log, ln, eˣ, 10ˣ, √x, ∛x, x², x³, xʸ, 1/x, n!, mod, π, e, brackets, MC/MR/MS/M+/M−, Deg/Rad,
  ⌫, C (guide: https://www.madeeasy.in/blog/gate-virtual-calculator). Today's key set already matches;
  keep the logic, change the look.
- A floating panel 340×460px, `--surface-3`, `--shadow-float`, radius `--r-md`, no texture in the
  display (display: `--surface-2`, Inter 28px `tnum`, right-aligned). **Draggable** by its header and
  by keyboard: focus the header, `Space` to pick up, arrows move 16px, `Space` to drop (Bluebook's Move
  pattern: https://bluebook.collegeboard.org/students/accommodations-assistive-technology/accessing-bluebook-features-content).
  Its position is remembered for the attempt. It **never starts over the action bar or the options**:
  the default spot is the left of the question column, top-aligned with the stem.
- Keys 40×36px, `--surface-2`, radius `--r-xs`, `tnum`; `=` is not a primary (ink outline only).
- Keyboard typing into the calculator is allowed (the real one allows the mouse only; we add keys,
  listed in its `?` help).
- Phone: a bottom Drawer (60% height), not draggable.

#### 3.5.7 Submit dialog and auto-submit

- **Submit** opens `sc/alert-dialog` (560px): title "Submit the exam?", line "You can't change answers
  after this.", then a summary **table per section with all five states**: Section · Answered ·
  Not answered · Marked for review · Answered and marked · Not visited (numbers `tnum`, each column
  headed by the real chip). The countdown keeps running in the dialog's header. Buttons: "Keep
  working" (secondary, focused by default) and "Submit" (primary).
- **Time up:** at 00:00 the console saves the current draft **only if the real rule would** (it does
  not: drafts are not saved), locks input, shows "Time is up. Submitting your answers…" and submits.
  The 30-, 10- and 5-minute marks are announced (assertive, once each; `research/10` §8.2), and the
  optional "5 minutes left" tone plays (§1.22).
- **Preparing the report:** a single line with a 2px determinate hairline ("Preparing your report"):
  the only spinner-like state in this file.

#### 3.5.8 Offline write queue (never lose an answer)

- Every saved answer, mark, clear and the timer state go to IndexedDB through `writeQueue.ts`
  (§1.21), not only `localStorage` (`cbtCore.ts` `Saved` stays as the fast mirror).
- The server mirror (§3.5.9) receives the state every 15s and on each save while online.
- Offline: a quiet header chip "Offline · answers saved on this device"; the exam continues; the
  timer is the device clock **anchored to the server's end time** received at start (so a reload
  never gives extra time).
- Submit while offline: the submission waits in the queue with "Couldn't submit — your answers are
  saved on this device. We'll submit when you're back online. [Try now]"; it is sent automatically on
  `online` with the same `Idempotency-Key`, so it can't be counted twice.
- Test: `client/src/gate/cbt/__tests__/queue.test.ts` (answers survive a reload and an offline
  period; submit is idempotent).

#### 3.5.9 Server changes for the console

- **New:** `POST /api/gate/papers/:paperId/attempts` (start; returns `attemptId` and `endsAt`),
  `PUT /api/gate/attempts/:attemptId/state` (mirror: responses, statuses, timeSpent, current index,
  change log; ≤ 64 KB), `POST /api/gate/attempts/:attemptId/submit` (evaluates with the existing
  `/api/gate/evaluate` logic, stores the result), `GET /api/gate/me/papers` (best and last per
  paper, resumable attempts). Custom tests keep `POST /api/gate/tests/:id/submit` and gain the same
  `state` mirror.
- **Rules on the server:** the end time is fixed at start; a submit after `endsAt + 60s` grace is
  graded with the last mirrored state; a second submit with the same key returns the first result.
- Tests: `tests/gate-paper-attempts.test.js` (start, mirror, resume on a second device, late submit
  uses the mirror, idempotent submit, another user can't read an attempt).

#### 3.5.10 States (console)

| State | What shows |
|---|---|
| Loading the paper | "Preparing GATE CSE 2026 Set 1…" line with a hairline; then instructions. |
| Paper not found | Not-found page with "Did you mean…" suggestions (§3.4). |
| Resume available | Resume first (§3.5.4). |
| Running, palette open / collapsed | as drawn. |
| Calculator open | floating panel, never covering the action bar. |
| Question paper view | a full-height right `Sheet` listing every question's stem (read-only), section by section. |
| Unsaved draft on jump | the 4s toast. |
| 15 / 5 minutes left | timer word + colour; announcement; optional tone at 5. |
| Time up | auto-submit line. |
| Offline | header chip; queue. |
| Submit failed | the queued message with Try now. |
| Fullscreen left | one-line notice "You left full screen" + "Go back to full screen". |
| Phone | notice + phone layout. |
| Reduced motion | nothing moves anyway; the hairline fills without animation. |

- **Motion:** none between questions, none on palette updates, none on the timer. Dialogs open in
  `--d-dialog`; the calculator appears without scaling (opacity 120ms). Reduced motion: opacity only.
- **Accessibility:** A0, plus: the timer is `role="timer"` with `aria-live="off"` (announced only at
  the marks above); the palette is a grid (`role="grid"`) with arrow-key movement and each chip's full
  status in its name; the section bar is a tablist; the keypad keys are real buttons with names ("7",
  "Backspace", "Minus", "Decimal point"); focus starts on the stem's heading on each question change
  (announced "Question 23 of 65, NAT, 2 marks").
- **Data and API:** `GET /api/gate/paper/:paperId`, `POST /api/gate/evaluate`,
  `POST /api/gate/ai-analysis`, `GET/POST /api/gate/tests/:id[/submit]`, plus §3.5.9.
- **Build steps:**
  1. Split `CbtConsole.tsx` into `gate/cbt/ink/` parts: `ConsoleHeader.tsx`, `SectionBar.tsx`,
     `QuestionArea.tsx`, `Palette.tsx`, `ActionBar.tsx`, `SubmitDialog.tsx`, `Instructions.tsx`,
     keeping the state machine in `gate/cbt/useCbt.ts` (moved out of `CbtConsole.tsx`, shared with
     the old look).
  2. `PaletteChip` with Calm and Classic; measure Classic on the official mock; contrast pairs in the
     test.
  3. Collapse arrows, jump buttons, section summary legend, five-column submit table.
  4. Calculator restyle + drag + keyboard move.
  5. Write queue, server attempts (§3.5.9) with tests, resume across devices.
  6. Phone layout and drawers.
  7. Exam-safe ⌘K scope and the shortcuts.
- **Done when:** D0, plus:
  - [ ] the submit table has five state columns;
  - [ ] palette jump does not save (test in `gate/cbt/__tests__/rules.test.ts`: jump, then back, the
    draft is gone);
  - [ ] answers survive Wi-Fi off/on and a reload; resume on a second device;
  - [ ] Classic chips measured on the official mock, values and date recorded in `classic.ts`;
  - [ ] no mono on the screen; one primary;
  - [ ] screenshots of: instructions, question (MCQ, MSQ, NAT), palette open and collapsed, both looks,
    calculator, question paper, submit dialog, time-up, offline chip, phone.

---

### 3.6 The result page (after a test or paper) — four views

> **Built 2026-12-22 as one report** (`client/src/gate/report/`, address `/gate/tests/<id>` for a built
> test `t_…` and a whole paper `pa_…`): score, what to do next, marks by subject and topic, time on each
> question, and every question with its solution. It replaces the four views, `GateAiReport.tsx` and the
> client's use of `/api/gate/ai-analysis`. The honesty rules below still hold.

- **Job:** tell the student exactly how the attempt went, honestly, and turn mistakes into the next
  practice.
- **Today:** `gate/tests/TestResultView.tsx` and the paper evaluation view in `GateCbtExam.tsx`
  (plus `GateAiReport.tsx`).
- **Target layout**

```
Desktop (address: /gate/tests/:id?view=questions or /gate/cbt/:paperId/result/:attemptId)
┌───────────────────────────────────────────────────────────────────────────────┐
│ GATE CSE 2026 · Set 1 · your attempt on 16 Dec 2026        [Review mistakes]  │ primary: practise the wrong + unanswered
│ 54.67 / 100 · Right 38 · Wrong 9 (−4.33) · Unanswered 18 · 2 h 51 m           │ --t-h3 for the score, tnum
│ General aptitude 11.33 / 15 · Computer science and IT 43.33 / 85              │
│ GATE score: not shown — it needs every candidate's marks.ⓘ                    │ honest line
│ Rank among members who sat this paper: 12 of 214                              │ only when ≥ 30 have sat it
│ Questions   Time   Topics   Changes                                           │ underline tabs (?view=)
├───────────────────────────────────────────────────────────────────────────────┤
│ Questions: Wrong · Unanswered · Marked · Slow ⌄  filters                       │
│ Q   Section  Type  Marks  Your answer  Key   Result   Time   │                │
│ 23  CS       NAT   2      42.5         42.5  ✓ +2     3:10   Review ›        │
│ 24  CS       MCQ   2      B            C     ✕ −0.67  1:02   Review ›        │
└───────────────────────────────────────────────────────────────────────────────┘
 Time: a 65-cell strip in the palette's shapes (Calm) + a dot plot of time per question with your median line.
 Topics: topic · right/total · marks lost · "Practise these".
 Changes: wrong→right 3 · right→wrong 2 · wrong→wrong 1, each a list.
```

- **Parts:** `PageHeader` with the score block; `sc/tabs`; `DataTable` (Questions); the strip =
  `PaletteChip` row (scrolls inside its own container on phones with `scroll-snap`); the dot plot is a
  Recharts scatter in the chart theme (§1.8) with your median as a `--link` line and the members'
  median (when ≥ 30 attempts) as a `--text-3` line; Review opens the question with its solution in a
  right `Sheet` (`?q=`), with ‹ › to move through the filtered list.
- **Features:** "Review mistakes" builds a practice slice of wrong + unanswered; "Practise these" per
  topic builds a slice (UWorld builds tests from reports:
  https://medical.uworld.com/blog/product-updates/creating-a-test-from-the-reports-section/); Export
  as PDF via print (`@page` margins with running header "NexoraGuru · GATE CSE 2026 Set 1 · result";
  the live paper is never exported); Share a summary card (score line only, no answers); the AI
  diagnostic (existing `GateAiReport.tsx`, `/api/gate/ai-analysis`) is a fold "Notes on this
  attempt" under Topics, labelled "Written by a free model; check it against your answers".
- **Honesty rules:** the GATE score formula needs the qualifying marks (μ + σ of all candidates) and
  the top 0.1% mean, so it is **not computed**; an estimate may appear only as "Estimate from N
  NexoraGuru attempts — not an official GATE score", and only when N ≥ 30. Rank among members only
  with the count. No "All India Rank".
- **States:** loading (score skeleton), AI notes unavailable (fold hidden), very old attempt with no
  time data (Time view says "Time per question wasn't recorded for this attempt"), no changes recorded
  (Changes view says so).
- **Motion:** M0; the score uses NumberFlow once on first view.
- **Accessibility:** A0; the strip's cells are links "Question 24: incorrect, 1 minute 2 seconds";
  the dot plot has the table equivalent.
- **Data and API:** `GET /api/gate/tests/:id` (custom), `GET /api/gate/me/papers` and the stored
  attempt (§3.5.9), `POST /api/gate/ai-analysis`. The change log comes from the mirrored state (new
  `log` field: `[{ q, from, to, t }]` written by the console on every save).
- **Build steps:** `gate/tests/ink/ResultView.tsx` with four view components; route
  `/gate/cbt/:paperId/result/:attemptId` (new); print stylesheet `gate/tests/ink/result-print.css`.
- **Done when:** D0; all four views captured; the honest GATE-score line present; no rank shown under
  30 attempts (test in `tests/gate-paper-attempts.test.js`).

---
### 3.7 Review (`/gate/review`) — spaced repetition

- **Job:** bring back the questions you are about to forget, a few minutes a day, and say plainly
  how well you remember.
- **Today** (`d_gate_review.png`, `pages/gate/GateReviewPage.tsx`, `gate/practice/Forecast.tsx`):
  nothing due shows a big slab with the NG logo as an illustration, "All caught up", two buttons, and
  a 14-day forecast of empty bars with ambiguous one-letter days (T, F, S, S…); "Browse due" in the
  header while nothing is due.
- **Target layout**

```
Review home (Ledger)                                   Session (Workbench, full width column)
┌───────────────────────────────────────────────┐     ┌──────────────────────────────────────────┐
│ Review                       [Start review 18]│     │ ‹ Review        12 of 18           ⋯     │ 40px bar
│ 18 due · 4 learning · 6 new · about 9 min     │     │ ━━━━━━━━━━━━━━━━━━━━──────── (1.5px ink)  │
│                                               │     │ 2021 · Q14 · MCQ · 1 mark · Paging       │
│ Next 14 days                                  │     │ stem …                                   │
│ ▇ ▅ ▃ ▂ ▂ ▁ ▃ …   (bars, Mo 16 … labels)      │     │ A … B … C … D …                          │
│ Retention: you recall 86% · target 90%        │     │ [Check]                                  │
│ Today: 12 reviewed · 2 forgotten              │     │ after Check → solution, then:            │
│ Settings: max 50 a day · target 90% · Edit    │     │ [ Forgot  F ]      [ Remembered  Space ] │ two big buttons (Mochi)
└───────────────────────────────────────────────┘     └──────────────────────────────────────────┘
 Advanced grading (setting): Forgot · Partly recalled · Recalled with effort · Easily recalled
 (keys 1–4), each with its next interval under it ("10 min", "1 d", "3 d", "8 d").
```

- **Parts:** `GateFrame` (primary "Start review (18)" only when something is due); `SentenceSummary`;
  forecast = Recharts bar chart (§1.8) with two-letter weekday + date tick labels ("Mo 16"), today's bar
  in `--link`; retention line; settings as a `sc/popover` (Max reviews a day 10–200, default 50;
  Retention target 80–97%, default 90% — Anki FSRS's default, with Anki's warning shown above 95%:
  "Above 97% the daily workload grows very fast", https://docs.ankiweb.net/deck-options.html;
  Advanced grading on/off). Session uses `SessionBar`, `QuestionMeta`, `OptionRow`, `VerdictLine`,
  the solution block, and grade buttons (`sc/button` 56px tall, two or four equal widths).
- **Features:** Mochi's two grades by default (https://mochi.cards/docs/getting-started/reviewing-cards/),
  RemNote's four humane words when advanced (https://help.remnote.com/en/articles/6022755-basics-of-spaced-repetition);
  keys `Space`/`Enter` Check then Remembered, `F` Forgot, `1`–`4` advanced, `z` undo the last grade
  (goes back to that card; `research/10` §5.2); the next card is prefetched; grades save through the
  write queue (work offline) and the due count updates optimistically; "Suspend this question" and
  "Reset" in `⋯`; multi-select in a "Browse due" list (secondary, only when ≥ 1 due) with Suspend/Reset
  bulk; no timer and no points during a session; URL `?session=1&i=12`.
- **States:** nothing due → Blankslate flat on the page "Nothing is due. Next: 6 questions tomorrow."
  + "Practise new questions" (secondary), forecast still shown; first use → "Questions you get wrong
  come back here on the right day." + "Practise"; session done → "18 reviewed · 2 forgotten come back
  in 10 minutes" + "Back to review"; offline → session works from cached cards, grades queued.
- **Motion:** M0; the progress line grows with `scaleX`; card change instant.
- **Accessibility:** A0; grade buttons name their interval ("Remembered, next in 3 days"); progress is
  `role="progressbar"` "12 of 18".
- **Data and API:** `GET /api/gate/me/review?limit=`, `POST /api/gate/attempts` (grades — **check**
  how today's review page records a grade; if it uses the attempt endpoint, add a `grade` field
  `1–4` with a test in `tests/gate-review.test.js`), new `GET/PUT /api/gate/me/review/settings`
  (max a day, retention target), new `POST /api/gate/me/review/:id/suspend|reset`. Retention = share
  of review answers right over the last 30 days (computed on the server; same test file).
- **Build steps:** `pages/gate/ink/GateReviewInk.tsx`, `gate/ink/ReviewSession.tsx`,
  `gate/ink/GradeBar.tsx`, restyle `Forecast.tsx`; server settings, suspend/reset, retention.
- **Done when:** D0; the logo never appears; "Browse due" hidden at 0; undo of a grade works.

---

### 3.8 Report (`/gate/report`), with Analytics merged in (`?view=charts`)

- **Job:** say what is strong, what needs work and where the next marks are; charts for those who
  want them, on the same page.
- **Today** (`d_gate_report.png`, `d_gate_analytics.png`, `pages/gate/GateReportPage.tsx`,
  `pages/gate/GateAnalyticsPage.tsx`, `gate/insights/report.ts`, `charts.tsx`): Report is an empty slab
  with a box inside; Analytics shows four "—"/"0" tiles, a box-in-box empty state, and a chart with an
  axis but no data; Analytics lights the Report tab but is a different page with two primaries.
- **Target layout**

```
Summary (default)
┌───────────────────────────────────────────────────────────────────────────┐
│ Report                                      Summary | Charts    [Practise 10] │ primary = practise the top "next marks" topic
│ You're strongest in Databases (82% over 34 answers). The most marks are   │ lead sentence (report.ts)
│ waiting in Computer networks: 8.3 marks a paper, you're at 41%.           │
│ Strong                                                                    │
│ Databases          34 answers   82%   ──────●──|────   Practise 10        │ dot = you, tick = members' median
│ Needs work                                                                │
│ Computer networks  21 answers   41%   ──●─────|────    Practise 10        │ the only colour: --warn dot here
│ Where the next marks are                                                  │
│ Computer networks  8.3 marks a paper × 59% missing = 4.9                   │
│ Recent mistakes (12)                                       Retry all       │
└───────────────────────────────────────────────────────────────────────────┘

Charts (?view=charts)
│ 7 d · 30 d · 90 d · All                                                    │
│ Answered 412 │ Right 64% │ Median time 2:31 vs GATE pace 2:46 │ Net marks 118.33 │ KPI tiles, non-zero only
│ Accuracy over time (line, 7-day delta beside the number)                   │
│ By subject (table with a 4px ink bar) · By type (MCQ/MSQ/NAT) · By year    │
│ Activity calendar                                                          │
```

- **Parts:** `GateFrame`; `sc/toggle-group` Summary | Charts under the title; list rows (`DataTable`
  without headers, 48px) with a dot-plot strip (custom SVG, 160×16: a 1px `--hair` track, members'
  median as a 1×10px `--text-3` tick, you as a 6px dot `--text`, `--warn` only in "Needs work");
  `KpiTile`s; charts from §1.8; `ActivityCalendar` (§1.9).
- **Features:** structure copied from Lichess's puzzle dashboard (strengths, improvement areas,
  recent mistakes with "replay"): https://lichess.org/@/lichess/blog/some-puzzling-analysis/YAMFfhUA;
  thresholds stay AGENTS.md's (a subject needs 5 answers, a topic 3; use `rightShare`, the API's
  accuracy is a percentage); every "Practise 10" builds a slice; "Retry all" builds a slice of recent
  mistakes; Export as PDF (print) and CSV of the subject table; time range in the URL
  (`?view=charts&range=30d`); `/gate/analytics` **redirects** to `/gate/report?view=charts` (keep the
  old address; `also` in `nav.ts` already lights Report).
- **States:** too early → Summary rows read "needs 5 answers · you have 2" with a hairline instead of
  a number; Charts toggle disabled with the tooltip "Charts start after 20 answers"; no "—" without a
  reason; long topic table (~95 rows) grouped by subject, collapsed except "Needs work", virtualised;
  error per section inline.
- **Motion:** M0; no chart animation on load.
- **Accessibility:** A0; each dot strip has a text name ("You 41%, members' median 58%"); every chart
  has its table.
- **Data and API:** `GET /api/gate/me/summary`, `GET /api/gate/me/progress`, `GET /api/gate/trends`;
  members' median per subject/topic — **new** `GET /api/gate/medians?exam=` (cached hourly, only
  groups with ≥ 30 members) with `tests/gate-medians.test.js`; rules in `gate/insights/report.ts`
  (tests `tests/gate-report.test.js` stay green).
- **Build steps:** `pages/gate/ink/GateReportInk.tsx` with `ReportSummary.tsx` and `ReportCharts.tsx`
  (moving the chart parts of `GateAnalyticsPage.tsx` there); redirect route; medians endpoint.
- **Done when:** D0; one tab = one page; no empty chart drawn; `gate-report` and `gate-medians` tests
  pass.

---

### 3.9 Syllabus (`/gate/syllabus`)

- **Job:** the official syllabus as a table that shows where the marks are and how far you've got.
- **Today** (`d_gate_syllabus.png`, `pages/gate/GateSyllabusPage.tsx`): four outlined KPI tiles
  (Subjects 14, PYQs 3,792 with no scope, Coverage 0%, Proficient+ 0); a filter slab with a five-step
  legend of near-identical lavender squares; heavy squeezed subject titles; every weightage bar in
  the accent.
- **Target layout**

```
┌──────────────────────────────────────────────────────────────────┬──────────────────────┐
│ Syllabus                         Test me on unseen questions     │ Marks a paper        │ right column ≥1280
│ 14 subjects, 95 topics, GATE 2027 syllabus (IIT Madras) ↗.        │ (last 5 years)       │
│ You've started 3. Highest weight: General aptitude 15 marks.      │ GA        ▇▇▇▇▇ 15.0 │ grey bars; hovered row --link
│ All · Not started · Weak · Strong      ⌕ Search topics            │ Prog & DS ▇▇▇  9.9   │
│ Name                   Marks/paper  Questions Tried Right Level  │ …                    │
│ ▸ General aptitude        15.0        520      14   71%   ◑      │                      │
│ ▾ Operating systems        8.3        312       9   41%   ◔      │                      │
│     Deadlock      New in 2027  —     38        3    —     ○  Lessons ›               │
└──────────────────────────────────────────────────────────────────┴──────────────────────┘
 Key under the table: ○ not started · ◔ attempted · ◑ proficient (70%+ over 5 answers) · ● mastered.
```

- **Parts:** `GateFrame` (no primary; secondary "Test me on unseen questions" pre-fills the builder);
  `SentenceSummary`; `sc/toggle-group` filter + `SearchInput`; an outline table (`DataTable` with
  expandable rows, `role="treegrid"`); `LevelMeter`; the weightage list (bars `--text-3`, current row
  `--link`).
- **Features:** default sort marks/paper descending; "New in 2027" muted label on topics added in the
  2027 syllabus (from `content/syllabus/<exam>.json`; add a `since` field per item if missing — **check
  the official 2027 syllabus PDF before marking anything new**); the level rule in a tooltip and in the
  key; each topic links to its lessons (`subjectHref`) and to its past questions (Past questions with
  `subject`/`topic`); keys `j`/`k`, `→`/`←` expand/collapse, `Enter` opens questions; URL
  `?filter=&q=&open=os,dbms`.
- **States:** not started (table shown, every level ○, Right column "—" with the header tooltip
  "after 3 answers"); no search match ("No topic matches 'xyz'"); loading (14 skeleton rows).
- **Motion:** M0; expand is instant.
- **Accessibility:** A0; treegrid with `aria-expanded`; level glyphs have names ("Proficient").
- **Data and API:** `GET /api/gate/meta`, `GET /api/gate/me/progress`, `GET /api/gate/trends?exam=`,
  `gate/insights/planInputs.ts` counts. Counts use §5.1.
- **Build steps:** `pages/gate/ink/GateSyllabusInk.tsx`, `gate/ink/SyllabusTable.tsx`,
  `Weightage.tsx`; syllabus `since` data if needed with `npm run nexus:check` still passing.
- **Done when:** D0; no KPI tiles; the PYQ count names its scope; one colour only for the current row.

---

### 3.10 Planner (`/gate/planner`)

- **Job:** a week-by-week plan to exam day that fits the hours you really have, and adjusts when you
  fall behind.
- **Today** (`d_gate_planner.png`, `pages/gate/GatePlannerPage.tsx`, `gate/insights/planner.ts`,
  `planInputs.ts`): a native `mm/dd/yyyy` date input; 14 rows of Skip/Low/Normal/High (56 buttons);
  four KPI tiles; a truncated "Today's tasks" card inside a slab; accent bars; two primaries ("Start
  practising", "Save plan").
- **Target layout**

```
Desktop: settings rail 280 | week grid
┌ Settings ────────────────┬ Week of 15 Dec · 52 days to CS1 · 7 weeks left   ‹ ›  Saved ┐
│ Exam  Sat 6 Feb 2027 ▾   │ Mon       Tue       Wed       Thu      Fri      Sat     Sun │
│  (CS1, forenoon)         │ OS 2 h    COA 3 h   OS 2 h    —        DM 3 h   Mock    —   │
│ Hours a day  3 h ──●──   │ Deadlock  CPU…      Memory             Logic    Full 3 h    │
│ Days  M T W T F S ·      │ 12 PYQs   18 PYQs                                           │
│ Priorities: all normal ▸ │ ✓         ○         ○                                       │
│                          ├──────────────────────────────────────────────────────────────┤
│ The plan fits:           │ Progress: scope (grey) vs done (ink) over the weeks          │
│ 216 h needed · 216 h free│ On track: 11 of 13 weeks' work fits.                        │
└──────────────────────────┴──────────────────────────────────────────────────────────────┘
 Header primary: "Start today's first task". Autosave, "Saved" text — no Save button.

Phone: day list (Today, then the next 7 days, then "Later"); settings in a bottom Drawer.
```

- **Parts:** `GateFrame`; rail with a date picker (`sc/popover` + a calendar; Indian format; quick
  choices from `examSchedule.ts`: "CS1 · 6 Feb (forenoon)", "CS2 · 6 Feb (afternoon)", "DA · 14 Feb",
  "Other date"), `sc/slider` hours, `sc/toggle-group` days, priorities in a collapsible list with one
  three-state control per subject (Skip · Normal · High — "Low" dropped) and the subject's marks/paper
  beside it; week grid of plain text blocks (`--surface-1` blocks, radius `--r-sm`, today's column
  `--surface-2`), done blocks get an ink check; progress chart (Linear's cycle graph idea:
  https://linear.app/docs/cycle-graph) in the chart theme.
- **Features:** the fit check replaces KPI tiles (Sunsama's "what remains":
  https://help.sunsama.com/docs/weekly-planning) — "216 h needed · 216 h available", `--warn` with
  words when it doesn't fit, plus fixes "Reduce revision weeks" / "Add a study day"; missed blocks
  roll into "Carried over" at the top of today, never a red pile; drag a block to another day
  (keyboard: "Move to…" menu, and `Space`/arrows on a focused block); `J`/`K` or `←`/`→` change week
  (Notion Calendar keys: https://www.notion.com/help/notion-calendar-keyboard-shortcuts); autosave
  (`mutate`, debounced 800ms) with Undo for moves; export "Add to calendar (.ics)"; print the week;
  URL `?week=2026-12-14`.
- **States:** no date → a rolling 12-week plan with a line "Using a 12-week plan. CS1 is on 6 Feb 2027
  — [Use this date]"; behind schedule → "Carried over (3)"; plan doesn't fit → `--warn` line + fixes;
  exam passed → planner read-only with "Your exam was on 6 Feb"; save failed → "Couldn't save · Retry".
- **Motion:** M0; dragged block follows the pointer, drops with a 200ms `--ease-move` settle (none
  under reduced motion).
- **Accessibility:** A0; the week is a `grid` of days with blocks as buttons; drag has the menu
  alternative and announcements.
- **Data and API:** `GET/PUT /api/gate/me/plan` (exists; add `examSession`, per-block `done` and
  `movedTo` if missing, tests in `tests/gate-plan.test.js`); `.ics` built on the client.
- **Build steps:** `pages/gate/ink/GatePlannerInk.tsx`, `gate/ink/WeekGrid.tsx`, `PlanRail.tsx`,
  `FitCheck.tsx`; keep `planner.ts` as the engine.
- **Done when:** D0; no `mm/dd/yyyy`; no Save button; one primary; phone day list captured.

---

### 3.11 Notebook (`/gate/notebook`)

- **Job:** everything you marked — saved questions, notes, highlights, handwritten pages, videos and
  mistakes — in one place, grouped into your own collections, exportable.
- **Today** (`d_gate_notebook.png`, `pages/gate/GateNotebookPage.tsx` 519 lines): six icon tabs + a
  "Collections" box + a content slab holding an empty-state box (three box levels); "Retest mistakes"
  offered with zero mistakes.
- **Target layout**

```
Desktop: rail 240 | list | open item 420 (≥1280)
┌─────────────────┬──────────────────────────────────────┬──────────────────────────┐
│ All          41 │ ⌕ Search your notebook               │ Highlight · Deadlock ›   │
│ Saved        12 │ ☆ 2024 S1 Q37  Which of the…   16 Dec│ Banker's algorithm       │
│ Notes         8 │ ✎ Deadlock › Banker's  "safe state   │ "A state is safe if…"    │
│ Highlights   14 │    means…"                     15 Dec│ (Newsreader quote)       │
│ Handwritten   3 │ ▤ 2023 Q12 handwritten page    12 Dec│ Your note: …             │
│ Videos        1 │                                       │ [Open in context]        │
│ Mistakes      3 │                                       │ Add to collection ▾      │
│ Collections     │                                       │                          │
│ Revise before exam 9                                    │                          │
│ + New collection│                                       │                          │
└─────────────────┴──────────────────────────────────────┴──────────────────────────┘
 Header: secondary "Export"; primary "Retest these 12" only on Saved or Mistakes with ≥ 1 item.
Phone: kinds as a chip row + a "Collections" select; rows full width; an item opens full screen.
```

- **Parts:** `GateFrame`; rail `nav`; virtualised list (`sc/item` rows: kind glyph, source, snippet —
  quotes in `--font-read`, handwritten thumbnail 48×64 — and date); the open item pane; `SearchInput`.
- **Features:** collections across kinds (drag a row onto a collection, or "Add to collection" in the
  row menu; inline "New collection" row with Enter to save); "Open in context" jumps to the question
  or the exact highlight (quote + context anchor, `components/reader/anchor.ts`); edit notes inline
  (autosave); delete with a 6s Undo; multi-select → BulkBar (Add to collection, Export, Delete);
  Export to Markdown (Readwise-style: https://docs.readwise.io/reader/docs/faqs/exporting), per kind,
  per collection or the selection, with a small editable template stored per member; Print; keys
  `j`/`k`, `Enter`, `e` edit, `⌫` delete (Undo), `/`; URL `?kind=&collection=&q=&item=`.
- **States:** empty per kind teaches where things come from: Saved "Tap ☆ on any question.",
  Highlights "Select text in a GATE lesson to highlight it.", Handwritten "Under any question, 'Add
  handwritten' adds your working from a tablet or phone.", Mistakes "Questions you get wrong collect
  here."; long → virtualised; offline → edits queued.
- **Motion:** M0; the open item swaps instantly.
- **Accessibility:** A0; rows are links; drag has the menu alternative.
- **Data and API:** `GET/PUT /api/gate/me/notes[/:id]`, `PUT /api/gate/me/bookmarks/:id`,
  `GET/POST/DELETE /api/gate/me/collections[/:id]`, highlights (table `gate_notes_highlights`, existing
  routes in `gate-notes.js`), hand and explain "mine" routes (`/api/explain/mine`). **New:**
  collections accept items of any kind (`{ kind, ref }`; check the current shape) — test
  `tests/gate-collections.test.js`.
- **Build steps:** `pages/gate/ink/GateNotebookInk.tsx` (split the 519-line page into
  `gate/ink/notebook/{Rail,List,ItemPane,exportMarkdown}.ts(x)`), server change + test.
- **Done when:** D0; one box level; no "Retest" with zero items; Markdown export round-trips (unit test
  for `exportMarkdown.ts`).

---

### 3.12 Lessons (`/gate/lessons`, `?view=map`)

- **Job:** your paper's subjects, chapter by chapter, with progress and the next lesson; a map view of
  how they connect.
- **Today** (`d_gate_lessons.png`, `pages/gate/GateLessonsPage.tsx`, `gate-lessons.css`): three stat
  tiles, one holding a full-width lavender button; subject cards with a **coloured dot and line per
  subject** (rainbow per item); mixed units ("0 of 26 lessons · 7 chapters" vs "20 skills · 5
  chapters"); the Dock covers the second row.
- **Target:**

```
┌───────────────────────────────────────────────────────────────────────────────┐
│ Lessons                    List | Map     [Start: Propositions and truth tables]│
│ 372 lessons across 15 subjects on the GATE CS and IT syllabus · 0 finished      │ check the numbers from the API
│ Subject               Done        Chapters  Next lesson                 Past questions │
│ ▸ Discrete maths      0 / 26 ───  7         Propositions and truth…     346 ›    │
│ ▸ Digital logic       4 / 31 ───  6         Karnaugh maps               210 ›    │
│ Finished                                                                         │
└───────────────────────────────────────────────────────────────────────────────┘
```

- **Parts:** `GateFrame` (primary = the next lesson); `DataTable` with expandable rows (first five
  chapters on expand, "All 7 chapters"); progress hairline 2px `--text`; Map = the Courses map cut to
  the paper (`components/courses/subsetTree.ts`, owned visually by `03`), opening fitted to the frame,
  quiet dots and thin lines, no colour per subject.
- **Features:** units always "lessons" for written subjects; "skills" only where no lessons exist,
  labelled; finished subjects move to a "Finished" group; prefetch the next lesson; keys `j`/`k`, `→`
  expand, `Enter` open; URL `?view=list|map&open=`.
- **States:** S0; phone → list only, Map behind a "Map" button opening full screen.
- **Motion:** M0. **Accessibility:** A0 (treegrid).
- **Data and API:** `GET /api/courses/tree`, `/api/gate/me/notes-progress`, `content/courses/tracks.json`.
- **Build steps:** `pages/gate/ink/GateLessonsInk.tsx`; reuse the track logic in `GateLessonsPage.tsx`.
- **Done when:** D0; no colour per subject; no button inside a tile.

---

### 3.13 Leaderboard (`/gate/leaderboard`)

- **Job:** a fair, calm ranking by GATE marks earned, with friends and your college first, and a board
  that rewards consistency instead of cramming.
- **Today** (`d_gate_leaderboard.png`, `pages/gate/GateLeaderboardPage.tsx`): box-in-box empty state
  with a trophy icon; the copy bug "Be the first on the this week board"; the score rule only in the
  subtitle.
- **Target:**

```
┌──────────────────────────────────────────────────────────────────────────┐
│ Leaderboard            Marks | Most consistent (90 days)                  │
│ This week · This month · All time      Everyone · Friends · My college    │
│ Rank  Name              Marks    Answered  Right   Active days            │
│ 1     ◯ Asha R.         31.67    48        71%     6     ↑3               │
│ 2     ◯ Dev K.          29.00    52        64%     7                      │
│ …                                                                         │
│ 214   ◯ You             8.33     21        52%     3                      │ pinned when off-screen
│ Members appear with at least 20 graded answers in the period.            │ footnote rule
└──────────────────────────────────────────────────────────────────────────┘
```

- **Parts:** `GateFrame` (no primary); two `sc/toggle-group`s; `DataTable` with `pinnedRow`;
  monogram avatars (D22); rank change `↑3`/`↓2` muted `--t-cap`.
- **Features:** eligibility like Lichess (https://lichess.org/faq): ≥ 20 graded answers in the period;
  scopes like Strava's filters but free; "Most consistent (90 days)" ranks by active days (Strava Local
  Legends: https://support.strava.com/de/articles/15401751-local-legends); default scope Friends when
  you have ≥ 3 friends, else Everyone; `HoverPreview` on names; revalidate every 60s; URL
  `?board=marks|consistent&period=week|month|all&scope=everyone|friends|college`.
- **States:** empty board → flat Blankslate "No one has 20 answers this week yet. Answers from Monday
  count." + "Practise"; not eligible → your pinned row "You need 12 more answers to appear"; no college
  set → the My college option says "Add your college in your profile".
- **Motion:** M0; ranks don't animate rows. **Accessibility:** A0; the table caption states the rule.
- **Data and API:** `GET /api/gate/leaderboard?period=` exists. **New params:** `scope`, `board`, and
  the `minAnswers` rule enforced on the server; `you` row always returned. Test
  `tests/gate-leaderboard.test.js` (eligibility, friends scope, consistency order, copy-free).
- **Build steps:** `pages/gate/ink/GateLeaderboardInk.tsx`; server params + test.
- **Done when:** D0; no trophy; the copy bug gone; the rule is visible.

---

### 3.14 Question of the day (`/gate/daily`)

- **Job:** one question a day, the same for everyone, with the facts after.
- **Today** (`d_gate_daily.png`, `pages/gate/GateDailyPage.tsx`): titled "Daily challenge"; an amber
  flame in a circle, "0 day streak", seven dotted circles, a giant mono countdown "2:34:34", a "Keep
  going" list; the question repeats the old practice look.
- **Target:**

```
┌────────────────────────────────────────────────────────┐
│ Question of the day · Tue 16 Dec                        │ --t-h2
│ (Workbench question, §3.3 parts)                        │
│ after answering:                                        │
│ ✓ Correct · +1 · 62% of 1,204 members got this right ·  │
│   median 1:48                                           │
│ Solution …                                              │
│ Answered 23 · right 70% · longest run 9 days            │ quiet stats
│ This month ■■□■■□■■■□ …  (30 squares)                   │
│ Next question at midnight.                              │ small muted text
└────────────────────────────────────────────────────────┘
```

- **Parts:** `GateFrame` (Home tab lit, as `HOME_PAGES` does); the §3.3 parts; `ActivityCalendar` in
  30-day mode (right = ink, wrong = outline with an `--err` bar, missed = empty).
- **Features:** Wordle-style facts (https://thenewyorktimeshelpcenter.helpjuice.com/360011158491-New-York-Times-Games/24611727334932-Wordle);
  "longest run" is a fact line, never a headline, and **no flame**; Share result (text "NexoraGuru
  question of the day, 16 Dec: correct in 1:12" via `ShareSheet`, no answer revealed); past days list
  ("Earlier questions") as rows that open in practice.
- **States:** answered today (shows result + solution on revisit); missed yesterday (just an empty
  square); signed out (answer works, "Sign in to keep your record").
- **Motion:** M0. **Accessibility:** A0.
- **Data and API:** `GET /api/gate/daily` (+ `stats`, §3.1), `POST /api/gate/attempts`.
- **Build steps:** `pages/gate/ink/GateDailyInk.tsx` reusing `gate/ink` parts.
- **Done when:** D0; no "challenge", "streak" headline, flame or big countdown.

---

## 4. You: Milestones, Analytics, Profile and the share card (phase 10)

### 4.0 Gamification changes (apply everywhere first, D26)

| Today | Change to | Where in code |
|---|---|---|
| XP chip "⚡0" in the top bar; "+XP" toasts | Removed. XP is kept in the database and shown only as one quiet line on your own Profile ("1,240 points · level 6 of 11"), hideable in Settings → Profile → "Show points and level" | top bar (owned by `02`), `lib/faviconFx.ts` stays, remove XP toasts (grep `XP` in `components/`) |
| 11 Rift levels with badge art (`components/profile/RankCard.tsx`, `LevelRules.tsx`) | The ladder stays as data; shown as text "Level 6 of 11 · Kernel"; the full ladder only in a "How levels work" dialog | `RankCard.tsx` retired under ink |
| Streak flame and "0 days" | Activity calendar + "Active 5 of the last 7 days"; an optional streak number in Settings, off by default (GitHub removed streak counters: https://blog.github.com/2016-05-19-more-contributions-on-your-profile/) | Profile, GATE Home, Daily, Analytics |
| Quests | "This week": up to 3 plain goals with checkboxes and `2 / 5` counts | Home (owned by `03`), Profile overview |
| Achievements wall ("First Blood", "Daily Warrior", `+100 XP`) | Milestones list with plain names, dates and "% of members" | §4.1 |
| Leaderboards with podium/crowns | Calm tables (§3.13) | — |
| Rating | A number with "?" while provisional (Lichess: https://lichess.org/faq) — **only if the site computes a rating today**; see open question 1 | Profile, Analytics |
| Celebration (confetti, bounces) | One line ("Accepted. Level 6 → 7.") + NumberFlow on the changed number + the optional sound | Solve, Profile |

Server: `GET /api/stats` keeps returning XP and level (other clients use them); add a member setting
`showPoints` (default on) to `/api/settings`.

### 4.1 Milestones (`/milestones`; `/achievements` redirects)

- **Job:** a typeset record of things you've done, and the next few within reach.
- **Today** (`d_achievements.png`, `pages/AchievementsPage.tsx`, `components/achievements/*`): four
  zero tiles; two tab sets on one bar (All/Earned/Locked with lavender pills + 8 category tabs) that
  overflow under the AI button; every achievement a frosted card with a lock tile, a game name, mono
  `0 / 5`, a bar and `+100 XP`; "Judge accounts" achievements reuse other sites' rank colours by name.
- **Target:**

```
┌──────────────────────────────────────────────────────────────────────────┐
│ Milestones                                                                │ no primary
│ 9 of 58 · latest: Solved 50 problems, 12 Dec                               │
│ Next 5   Earned 9   All 58                       Category: All ▾           │
│ ⌇ Solve 5 problems in one day        3 / 5   3 more today      18% of members │
│ ⌇ Solve 100 problems                 61 / 100                   9% of members │
│ Elsewhere                                                                 │
│ ⌇ Reached 1900 on Codeforces         earned 3 Nov 2026          4% of members │
│ 4 hidden milestones                                                       │
└──────────────────────────────────────────────────────────────────────────┘
 Earned row click → a sheet with an engraved one-line medallion (SVG, ink only, a shape per category),
 the date and the problem that earned it.
```

- **Parts:** `PageHeader` with tabs (`?tab=next|earned|all`), category as a `sc/select` (desktop also
  a left index ≥ 1280); `DataTable`-style rows with a Nexora Line glyph per category (D21, `06` draws
  them), name, progress `3 / 5` `tnum` or earned date, "% of members" right; detail `sc/sheet`.
- **Features:** "Next" shows the 5 closest with exact remaining counts and is the default until
  something is earned; hidden milestones count only (Steam reveals details once unlocked:
  https://store.steampowered.com/news/2488); "% of members" as rarity (Steam global stats), not tiers;
  external judge milestones grouped as "Elsewhere" with plain facts and **no external rank colours**;
  medallions only for earned items, line-only SVG in `--text` (no colour, no glow); share an earned
  milestone (`ShareSheet`); URL `?tab=&category=&item=`.
- **States:** nothing earned → "Next" default with "Your first milestone is one solve away" + "Open a
  problem"; many → grouped by category with sticky headers; signed-out viewer of someone's public page
  → earned only.
- **Motion:** M0. **Accessibility:** A0; progress named "3 of 5".
- **Data and API:** `GET /api/stats` (achievements via `achievementsSql()` in `src/server.js`). **New:**
  `share` per achievement = members who earned it ÷ members active in the last 90 days, cached daily;
  plain-name field `title_plain` (rename "First Blood" → "Solve your first problem" etc. in the
  achievements seed; keep ids). Test `tests/milestones.test.js` (share computed, hidden ones not
  revealed before earning).
- **Build steps:** route `/milestones` + redirect from `/achievements`; `pages/ink/MilestonesInk.tsx`;
  `components/achievements/ink/Medallion.tsx`; server share + names + test.
- **Done when:** D0; no XP column, no lock tiles, no game names, no zero tiles.

### 4.2 Analytics (`/analytics`)

- **Job:** what your practice says about you, in a sentence, four numbers and a few charts.
- **Today** (`d_analytics.png`, `pages/AnalyticsPage.tsx`, `components/analytics/*`): eyebrow "The
  Ledger"; a banner card "Nothing judged yet"; six zero tiles (Solved, Total XP, Accuracy, Streak 0d,
  Consistency 0%, Daily pace); five chart cards each with the logo and "No data yet"; a "Next level"
  card.
- **Target:**

```
┌──────────────────────────────────────────────────────────────────────────┐
│ Analytics                                  4 weeks · Year · All time      │
│ This month: 14 solves, mostly arrays. Graph problems are where you lose   │
│ the most attempts.                                                        │
│ Solved 214 ↑14 │ Rating 1684? │ Accuracy 61% │ Active days 19 of 30         │ non-zero tiles only
│ Rating over time (contests as points; you in --link)                      │
│ By topic: topic · solved · attempts per solve · accuracy (4px ink bar)     │
│ By difficulty band: 800–1199 · 1200–1599 · …                               │
│ Weekly solves, last 12 weeks (bars)                                        │
└──────────────────────────────────────────────────────────────────────────┘
```

- **Parts:** `PageHeader` with a period `sc/toggle-group` (`?period=4w|year|all`); `SentenceSummary`
  from `components/analytics/sentences.ts`; `KpiTile`s; charts via §1.8 (`components/analytics/chartTheme.ts`
  replaced by the shared theme); two `DataTable`s; weekly bars.
- **Features:** empty page = one sentence "Analytics start after your first judged solve." + primary
  "Open a problem", no charts drawn; partial data renders what exists ("Rating appears after your first
  rated contest"); removed: Total XP, Streak, Consistency %, Daily pace and "Next level" (it moves to
  the Profile line); comparisons only by an explicit "Compare with a friend…" action (Chess.com
  pattern); Export CSV; print.
- **States:** S0 + empty + partial. **Motion:** M0 (no chart load animation). **Accessibility:** A0;
  every chart has its table.
- **Data and API:** `GET /api/performance`, `GET /api/weakness-analysis`, `GET /api/stats`.
- **Build steps:** `pages/ink/AnalyticsInk.tsx` reusing `components/analytics/*` data shaping;
  delete `ChartCard.tsx`'s logo placeholder under ink.
- **Done when:** D0; no zero tiles; no empty chart frames; no XP or streak.

### 4.3 Profile (`/profile`, `/u/:username`, `/profile/:username`)

- **Job:** who you are and what you've done, in a calm, text-led page that others can read.
- **Today** (`d_profile.png`, `p_profile.png`, `pages/ProfilePage.tsx` 636 lines,
  `components/profile/*`): a cover banner with dots and specks (`covers.tsx`, `coverArt.ts`); a cartoon
  avatar; a yellow "Owner" pill with a crown emoji; "Online" as a pill button; a bordered 4-cell
  follow table; a glowing "Rank · Level 1/11 · Bit" card; pill tabs not in the URL (`useState` at line
  47); stat tiles with coloured icon tiles; an empty heatmap and an Easy/Medium/Hard ring; the public
  view identical to your own (shows "Edit profile"); phone header 560px tall.
- **Target layout**

```
Desktop ≥1100: main column | Record panel 320
┌───────────────────────────────────────────────────────────────┬──────────────────────┐
│ ◯ 80px   Asha R.                        [Edit profile] Share  │ Record               │ no card around the header
│          @vowner · Owner                                       │ Rating  1684?        │ (owner role as plain text)
│          Builds NexoraGuru. Loves graphs.                      │ Kernel · level 6 of 11│
│          Joined Dec 2026 · Delhi · github.com/…                │ Solved  214          │
│          12 following · 40 followers                           │ Arrays 40 · Graphs 22│
│ Overview  Activity  Posts  Milestones                          │ Contests 9 · best 112│
│ Pinned (up to 6)                                               │ 1,240 points ⓘ       │ own view only, hideable
│ Activity: 53-week calendar · 212 active days in 2026           │                      │
│ Recent (Timeline)                                              │                      │
│ Milestones: 4 latest medallions · All milestones ›             │                      │
└───────────────────────────────────────────────────────────────┴──────────────────────┘

Phone
┌──────────────────────────────┐
│ ◯64  Asha R.                 │
│      @vowner · Owner         │
│ [Edit profile]  [Share]      │
│ Rating 1684? │ Solved 214    │ Record as a 2×2 fact grid
│ Contests 9   │ Level 6 of 11 │
│ Overview Activity Posts …    │ sticky scrolling tab row
│ calendar scrolls inside its  │
│ own box, latest weeks first  │
└──────────────────────────────┘
```

- **Parts:** avatar `sc/avatar` (photo or monogram on a neutral tile, D22; presence = an 8px `--ok`
  dot on the avatar, friends only, named "Online"); name `--t-h2` 600; handle and role `--text-2`; bio
  `--t-ui` with `text-wrap: balance`, 160 characters then "More"; facts row; counts as text links;
  actions (own: "Edit profile" secondary + "Share"; other: "Follow" primary, "Message", `⋯` with Block
  and Report); tabs `?tab=overview|activity|posts|milestones` (Replies and Media become chips inside
  Posts); Record panel = one flat `--surface-1` panel with a `<dl>`; Pinned = a 2- or 3-column list
  of rows (not cards) chosen by the owner; `ActivityCalendar`; `Timeline`.
- **Features:** pin up to 6 items (problems solved, sets, Workshop problems, videos; GitHub "Pinned":
  https://docs.github.com/en/account-and-profile/concepts/personal-profile) with drag reorder and a
  menu alternative; calendar day click opens that day in the Activity tab; recent activity timeline
  (Lichess-style feed); 4 latest milestones then "All milestones"; inline edit of bio for the owner
  (Enter saves) besides the Edit sheet (`EditProfileSheet.tsx` restyled as `sc/sheet`); privacy: a
  "Private profile" setting hides activity, calendar, counts and milestones but keeps avatar, name and
  bio (GitHub's model); public view hides empty sections entirely; the own view shows quiet prompts
  ("Add a bio", "Pin up to 6 items"); breadcrumb `Community / @handle` for others, `Profile` for you;
  keys `e` edit (own), `f` follow (other), `1`–`4` tabs; shared-element view transition from an avatar
  elsewhere to the header avatar (`avatar-${username}`); Notebook tab (`components/profile/Notebook.tsx`)
  moves to Settings or GATE Notebook — **check with the owner** (open question 4).
- **States:** new member (Rating "—" labelled "after your first contest"; Overview shows one "Start
  here" row: Open a problem · Follow a set; no zero calendar or ring); private ("This profile is
  private" + header only); blocked (same as private, no Follow); not found ("No member called @xyz" +
  search field); long name/bio (wrap to 2 lines, then More); loading (header skeleton + Record
  skeleton).
- **Motion:** M0; Follow toggles optimistically with the count via NumberFlow.
- **Accessibility:** A0; the Record is a `<dl>`; tabs are a tablist linked to the URL; the calendar per
  §1.9.
- **Data and API:** `GET /api/user/profile/:username`, `GET /api/profiles/me`, `GET /api/profiles/:username`,
  `GET /api/feed/:username`, `GET /api/friends/:username`, `/api/social/users/:username`,
  `/api/social/:kind/:username`, `GET /api/stats?username=`, `GET /api/level-roadmap`,
  `GET /api/levels/rules`, `GET /api/activity/:date`. **New:** `pins` (≤ 6, owner-only write) and
  `private` on the profile; tests `tests/profile-pins-privacy.test.js` (private hides fields from
  others, owner and staff still see them, pins capped at 6).
- **Build steps:** `pages/ink/ProfileInk.tsx` (split into `components/profile/ink/{Header,RecordPanel,Overview,ActivityTab,Pinned}.tsx`
  with a shared `useProfile.ts`); retire covers, `RankCard.tsx` and coloured stat tiles under ink;
  server pins/privacy + test.
- **Done when:** D0; no cover art, crown, cartoon avatar or coloured icon tile; public view has no
  "Edit profile"; tabs in the URL; phone header under 260px tall.

### 4.4 Share card (`ShareProfileDialog.tsx`, `ShareCard.tsx`, `qr.ts`)

- **Job:** share your profile as a link with a clean preview image, or as a QR.
- **Target:** "Share" opens `ShareSheet` (WhatsApp, Telegram, email, QR, the phone's share sheet; on
  phones the native sheet first via `navigator.share` when `canShare`) plus "Download card".
  - The card: 1200×630, `--bg` of the chosen mode (light by default for link previews). Left: avatar or
    monogram 160px, name `--t-h1`, handle, one fact line. Right: Rating (or level), Solved, and a
    26-week activity strip in the ink ramp. Bottom left: the NexoraGuru mark in ink with the vermilion
    stop (from `06`'s brand files). No gradients, no glow.
  - Generation: keep today's in-browser canvas card in `ShareCard.tsx` for "Download card"; for link
    previews, the server renders the same layout to PNG — Satori (**MPL-2.0**, file-level copyleft:
    fine to use unmodified; say so in the PR) + `@resvg/resvg-js` (MPL-2.0) at `GET /og/u/:username.png`,
    cached a week, with `?v=<ISO week>` on the `og:image` URL so WhatsApp's cached previews refresh. If
    the owner prefers no server rendering, `06`'s OG plan decides (open question 5).
  - QR: today's in-house `qr.ts`, ink on paper, no logo in the middle.
  - Private profiles: the card shows name and handle only.
- **States:** generating (button shows "Making the card…"), failed ("Couldn't make the card · Try
  again"), private.
- **Accessibility:** the card image has alt text "NexoraGuru profile card for @vowner: rating 1684,
  214 solved"; the dialog is focus-trapped.
- **Data and API:** new `GET /og/u/:username.png` (test `tests/og-profile.test.js`: 200 with
  `image/png`, private profile has no stats, cache headers set).
- **Build steps:** restyle `ShareCard.tsx` to the layout above; `src/routes/og.js` if the server route
  is approved; `og:image` meta on `/u/:username` (server-side HTML injection is owned by `06`).
- **Done when:** D0; the preview shows in WhatsApp's link preview (manual check, screenshot in the PR).

---

## 5. Cross-cutting fixes

### 5.1 The question-count mismatch (3,792 vs 3,987)

- **What's wrong:** Past questions says "3,792 questions from 51 GATE CSE and IT papers"; Practice
  says "3,987 past-year questions from 54 papers" while showing CSE; Syllabus says "3,792 PYQs in bank"
  with no scope; the landing FAQ answers "How much of GATE CSE is here?" with 3,987 (which includes
  DA); `AuthShell.tsx`, `HubPage.tsx` and `LandingPage.tsx` hard-code 3,987. Both numbers are true
  for **different scopes**: all papers (CSE + IT + DA) vs CSE and IT only. **Check both numbers from
  the bank before writing them anywhere.**
- **Rule:** every count names its scope, and every count comes from one source.
  - "3,987 across GATE CSE, IT and DA, from 54 papers, 1991–2026" (all).
  - "3,792 in GATE CSE and IT, from 51 papers" (CSE scope).
  - DA: its own number, from the same source.
- **Build steps:**
  1. Server: `GET /api/gate/meta` adds `scopes: { all: { questions, papers, from, to }, CSE: {…}, DA: {…} }`
     computed in the existing loop (IT counts in CSE).
  2. Script `scripts/gate/counts.mjs` writes `client/src/gate/counts.generated.ts` from the question
     bank for pages that render before the API (landing, sign-in, Hub). Add `npm run gate:counts`.
  3. Helper `client/src/gate/counts.ts` → `countLine(scope, { withPapers, withYears })` returning the
     sentence; every page above uses it (`GatePyqsPage.tsx` line ~346, `GatePage.tsx` line ~306,
     `GateSyllabusPage.tsx` line ~102, `GateHomePage.tsx` line ~210, `AuthShell.tsx` `POINTS`,
     `HubPage.tsx` line ~273, `LandingPage.tsx` lines ~30, 60, 271, 349).
  4. Fix the landing FAQ question to "How much of GATE is here?" or answer it with the CSE number
     (the landing copy is owned by `06`; tell its builder).
  5. Test `tests/gate-counts.test.js`: `scopes.all.questions === total`, `CSE + DA === all`, and
     `counts.generated.ts` matches the bank (fails while stale, like `tests/courses-tree.test.js`).
- **Done when:** a grep for `3,987`, `3987`, `3,792` and `3792` in `client/src` finds only
  `counts.generated.ts`; each page's count line names its scope.

### 5.2 Notes for the shell owner (`02`)

- Solve and the exam console need a "workspace" mode of the top bar (Solve) and a "no chrome" mode
  (console). The names used here (`PageHeader`, `Blankslate`) map to `02`'s
  `components/page/PageHeader.tsx` and `components/ui/EmptyState.tsx` if that is what `02` built: use
  those and keep this file's behaviour.
- The top bar's search must not read "Search problems…" on GATE pages (it is the global ⌘K field).

---

## 6. Build order and pull requests

Each line is one pull request (or more if it grows past about 1,500 changed lines). All behind the
switch. Title format `Nexora Ink 8.n: …` (phase 8), `9.n` (GATE), `10.n` (you pages).

| PR | Contents | Tests that must pass (new in bold) |
|---|---|---|
| 8.1 | Shared components §1 (DataTable, FilterBar, CountLine, DifficultyMeter, StatusGlyph, VerdictStrip, Kpi, chart theme, ActivityCalendar, Timeline, Blankslate, CodeView, DiffView, HoverPreview, CopyButton, BulkBar, Delayed, useUrlState) + `/kit` entries | **DataTable.test, filter parse.test, urlState.test** |
| 8.2 | Nexora Ink code theme (Monaco, CodeMirror) + contrast script | theme-contrast (extended) |
| 8.3 | Problems | **problems-list** |
| 8.4 | Problem sets, smart sets | **problem-sets-smart** |
| 8.5 | Solve split (`useSolve.ts`), no visual change | existing |
| 8.6 | Solve frame, panes, statement, editor switch, console, verdict fix | **run-verdict-words**, settings |
| 8.7 | Solve hints sheet, build mode, explain-back, phone/tablet | **guru-typed** (if needed) |
| 8.8 | Submissions list + detail | **submissions-api** |
| 8.9 | Contests list + join + reminders | **contest-reminders** |
| 8.10 | Contest builder, contest page, paper | **hosted-contests-rules** |
| 8.11 | Results with DOMjudge cells | **hosted-standings-cells** |
| 8.12 | Workshop + author page | **authoring-checks** |
| 9.1 | Count fix (§5.1) | **gate-counts** |
| 9.2 | GATE frame, paper menu, countdown, shared GATE parts | **gate-plan** |
| 9.3 | Home, Daily | **gate-daily** |
| 9.4 | Past questions | **gate-questions-rightshare** |
| 9.5 | Practice (question, solution, related, handwritten, videos) | existing gate tests, audit-render |
| 9.6 | Tests + papers list merge | gate tests |
| 9.7 | Console split (`useCbt.ts`), no visual change | **cbt rules.test** |
| 9.8 | Console ink: looks, palette, calculator, submit, phone | theme-contrast (Classic pairs) |
| 9.9 | Console write queue + server attempts + result page | **gate-paper-attempts, cbt queue.test** |
| 9.10 | Review | **gate-review** |
| 9.11 | Report + charts merge | gate-report, **gate-medians** |
| 9.12 | Syllabus, Planner | nexus:check, gate-plan |
| 9.13 | Notebook | **gate-collections**, exportMarkdown unit |
| 9.14 | Lessons, Leaderboard | courses-tree, **gate-leaderboard** |
| 10.1 | Gamification changes (§4.0) | stats tests unchanged |
| 10.2 | Milestones | **milestones** |
| 10.3 | Analytics | — |
| 10.4 | Profile | **profile-pins-privacy** |
| 10.5 | Share card | **og-profile** (if the server route is approved) |

Before each PR: `npm test`, `cd client && npx tsc -b && npx oxlint src && npx vite build`,
`node scripts/gate/audit-render.mjs --solutions` (GATE PRs), the crawl, the banned-list check and the
screenshots (`07-build-order.md` §3).

New dependencies in this file (all to be confirmed on their LICENSE file before installing):
`@codemirror/merge` 6.13.0, `@codemirror/lang-cpp`, `-java`, `-python`, `-markdown`,
`@codemirror/commands`, `@codemirror/search`, `@codemirror/autocomplete` (MIT); `idb-keyval`
(Apache-2.0); `@dnd-kit/react` (MIT, confirm) or `@atlaskit/pragmatic-drag-and-drop` (Apache-2.0);
optional `react-medium-image-zoom` (BSD-3-Clause), `react-activity-calendar` 3.2.6 (MIT), `satori` +
`@resvg/resvg-js` (MPL-2.0). Nothing paid.

---

## 7. Final "Done when" for this whole file

- [ ] Every part in §2, §3 and §4 has its own D0 checklist ticked in its PR description.
- [ ] Every page in scope captured in dark, light (really light) and 360px, with the switch on,
  including the console in all its states and Solve with Monaco (desktop) and CodeMirror (phone).
- [ ] The crawl reports 0 axe violations, 0 page errors, 0 failed API calls and no sideways scroll on
  every route in scope: `/problems`, `/problems/sets`, `/problems/sets/:id`,
  `/problems/sets/company/:company`, `/solve/:id`, `/solve/learn/:id`, `/solve/custom/:id`,
  `/submissions`, `/submissions/:id`, `/contests`, `/contests/new`, `/contests/:id/edit`,
  `/contests/c/:code`, `/contests/:id/paper`, `/contests/:id/results`, `/workshop`, the author page,
  `/milestones`, `/analytics`, `/profile`, `/u/:username`, `/gate`, `/gate/pyqs`, `/gate/practice`,
  `/gate/tests`, `/gate/tests/:id`, `/gate/cbt/:paperId`, the result page, `/gate/review`,
  `/gate/report`, `/gate/report?view=charts`, `/gate/syllabus`, `/gate/planner`, `/gate/notebook`,
  `/gate/lessons`, `/gate/leaderboard`, `/gate/daily`.
- [ ] Old addresses still work: `/achievements` → `/milestones`, `/gate/analytics` →
  `/gate/report?view=charts`, `/gate/cbt` → `/gate/tests#papers`.
- [ ] No feature removed silently (`07-build-order.md` §4): layout presets, Arena, dry run, How it
  runs, AI tests, analysis, translate, voice actions, explain-back, build mode, handwritten, videos,
  related questions, AI diagnostic, collections, highlights all reachable.
- [ ] One primary per screen everywhere; no game words; no mono outside code; no colour on difficulty.
- [ ] Every count names its scope (§5.1 grep passes).
- [ ] All new tests in §6 pass; `npm test` green.

---

## 8. Open questions for the owner

1. **Rating.** D26 asks for a Lichess-style rating with "?". The site shows "Rating climb" from
   linked judge accounts but may not compute its own rating. Should the Profile and Analytics show (a)
   the member's Codeforces rating when linked, (b) a new NexoraGuru rating from solves (needs a
   rating system and a server test), or (c) the level number only?
2. **Exam console default look.** This plan makes **Classic** (real exam colours) the default for full
   past papers and Strict mode, and **Calm** for custom tests. D43 says "Calm (default)". Which should
   win for full papers?
3. **A "Previous" button in the console.** The real CBT has none. Keep today's `‹` as an option (off in
   Classic), or remove it?
4. **The Profile "Notebook" tab** (`components/profile/Notebook.tsx`): move it into GATE → Notebook,
   into Settings, or keep it on the Profile?
5. **Server-rendered profile cards** (Satori, MPL-2.0) for link previews, or the in-browser card only?
6. **Achievement names.** Renaming "First Blood", "Daily Warrior", "Marathon" to plain names changes
   what members already earned (ids stay). OK to rename?
7. **Leaderboard eligibility** of 20 graded answers per period: is 20 right for a site this size, or
   start at 10?
8. **Hints allowance** shown as "3 hints left today": what is the daily number? (Check
   `src/voice/guru.js`'s fair share and confirm it.)

---

## Sources

Every decision above cites its reference inline. The full lists, with what each source supports, are
in `research/04-practice-exam.md`, `research/13-gate-pages.md`, `research/14-practice-pages.md`,
`research/10-premium-features.md` and `research/06-icons-motion-detail.md`. The most load-bearing:

- GATE 2027 brochure (question types, keypad, calculator, negative marks, score formula):
  https://gate2027.iitm.ac.in/static/doc/IB/GATE2027-IB.pdf
- GATE 2027 site, schedule and mock links: https://gate2027.iitm.ac.in/ ·
  https://gate2027.iitm.ac.in/examination_schedule · https://gate2027.iitm.ac.in/mock_test_links
- TCS-iON style CBT instructions (palette, collapse arrows, jump buttons, section summary, save rules):
  https://assets.collegedunia.com/public/image/2023021360_1_36_38_800ccc9c7e83e12ffcf8b25bd0d88a5f.pdf
- College Board Bluebook tools and shortcuts: https://bluebook.collegeboard.org/students/tools
- Primer DataTable, PageHeader, Blankslate, Timeline: https://primer.style/product/components/data-table/
- tonsky on syntax highlighting: https://tonsky.me/blog/syntax-highlighting/ ; Alabaster (MIT)
  https://github.com/tonsky/vscode-theme-alabaster ; Vesper (MIT) https://github.com/raunofreiberg/vesper
- react-resizable-panels (MIT): https://github.com/bvaughn/react-resizable-panels
- CodeMirror merge: https://codemirror.net/docs/ref/#merge ; Monaco mobile FAQ:
  https://github.com/microsoft/monaco-editor
- Exercism test-runner vocabulary: https://exercism.org/docs/building/tooling/test-runners/interface
- DOMjudge team manual (scoreboard cells): https://www.cs.umd.edu/Outreach/hsContest25/domjudge-team-manual.pdf
- Anki deck options (retention target): https://docs.ankiweb.net/deck-options.html ; Mochi reviewing:
  https://mochi.cards/docs/getting-started/reviewing-cards/
- Vercel Web Interface Guidelines (skeleton timing, undo, deep links): https://vercel.com/design/guidelines
- GitHub streak removal: https://blog.github.com/2016-05-19-more-contributions-on-your-profile/
