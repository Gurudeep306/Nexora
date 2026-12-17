# 14 — Practice pages, page by page (round 3 deep dive)

Scope: every page and state of the practice side of NexoraGuru: Problems, Problem sets (shared, famous series, companies, yours, one set, one company set), Solve (catalogue problems, `/solve/learn/:id`, `/solve/custom/:id`), Submissions (list and detail), Contests (list, `/contests/new`, `/contests/:id/edit`, `/contests/:id/paper`, `/contests/:id/results`, `/contests/c/:code`), Workshop (author problems, `AuthorProblemPage`), Achievements, Analytics (`/analytics`; `/gate/analytics` is noted where it shares parts), Profile (own `/profile`, public `/u/:username`, `/profile/:username`) and Share profile.

Written 2026-12-16. It builds on `04-practice-exam.md` and does not repeat it. File 04 already settled these points, and they are taken as given here:
- one TanStack table with a numeric difficulty and a 3-tick meter;
- the Linear-style filter tokens;
- the "Nexora Ink" editor theme rules from tonsky;
- the Exercism verdict vocabulary;
- the dry run as a console tab;
- the hint ladder as a side sheet;
- Milestones instead of badges, and rating with a provisional "?";
- the activity calendar instead of the streak flame;
- monochrome charts.

This file adds:
- what is wrong on each screen today;
- the exact layout at desktop and phone;
- every state of every page;
- the shared page templates;
- the newer or deeper references behind each choice.

**How the research was done:**
1. A broad pass of about 30 searches.
2. A depth pass on 8 references, read from their own sites, docs and changelogs:
   - GitHub (Actions logs, code view, profile, Primer);
   - Vercel (Geist, log filters);
   - Kattis judging;
   - CodeMirror merge;
   - Monaco;
   - LeetCode release notes (through search snippets, because the page returns 403);
   - Strava profile;
   - Replit and Zed panels.
3. A gap pass covering mobile editing, empty and loading states, contest builders, share images and licences.

The shared web-search budget ran out in the third pass. The last few items were checked by reading pages directly, not by searching. Where a page could not be read (Lichess, Chess.com and LeetCode return 403; Kattis help pages return 404), the text says so.

Licences in this file were checked on the npm registry or the repo's LICENSE file (see §12).

---

## 0. Cross-page findings from the screenshots (fix once, everywhere)

The screenshots are in `<captures>/`: `d_*` dark, `l_*` light, `p_*` phone.

1. **The "light" captures are dark.** Every `l_*.png` for these pages is identical to its `d_*` twin. Examples: `l_problems.png`, `l_profile.png`, `l_solve_learn_arr-c-sum.png`. Either the light theme is not applied when the session already stores dark, or the capture script sets the theme too late. Whichever it is, there is **no evidence that these pages work in light**. The redesign must ship with a light capture per page as a gate, as the crawl in AGENTS.md already requires.
2. **Frosted slabs everywhere.** Every block is the same grey-blue frosted card with grain. Specks show on the profile cover. A page therefore has no hierarchy: the hero stat tiles, the filter bar, the empty state and the chart cards all have the same weight.
3. **Boxes inside boxes.** Some examples:
   - Problems: the empty state is a giant card inside the page, and the filter bar is a card holding a search field that has its own underline.
   - Profile: stat tiles carry coloured icon tiles inside them.
   - GATE analytics: the empty state is a card inside a card.
4. **Repeated page header.** Every page opens with the same header: a tracked-capital eyebrow ("Coding Judge", "The Ledger", "The Workshop", "Milestones"), a 40 px title, a one-line lede, and a lone secondary button on the right ("Refresh").
   - "Refresh" buttons appear on Submissions, Contests, Achievements and Analytics. A premium app refreshes on focus. A manual Refresh button is a sign of stale data.
   - The eyebrows are cute names ("The Ledger", "The Exam Hall") that the owner's "simple, true" brief rules out.
5. **Empty states use the logo as a placeholder icon.** The NG mark appears on Problems, Submissions, Workshop and every Analytics chart. The brand mark should never mean "nothing here".
   - Primer says the empty-state graphic should be an icon of the feature, or the alert icon for errors [P3].
   - Geist says to pick the variant by need: blank slate, no results, error or permission [V3].
6. **Zero-value KPI rows.** Four to six tiles show "0", "0%", "—" or "0d" to a new user:
   - Submissions: Total runs 0, Accepted 0, Accuracy 0%, Last verdict —;
   - Achievements: 0 / 0 / 0 / 7;
   - Analytics: 0, 0, 0%, 0d, 0%, 0;
   - Profile: 0 XP, 0 solved, 0 days, —.

   A wall of zeros is the least premium first impression possible. The rule: **show no stat tile until it has a non-zero value. Show one sentence instead.**
7. **Floating chrome stacks up.** On every page these overlap the content:
   - the dock (bottom centre);
   - the AI button (bottom right);
   - a top bar with 8 icons, plus an XP chip "⚡0".

   Examples of the overlap:
   - Achievements: the "Judge accounts 0/38" counter is covered by the AI button.
   - Problems: the empty state's bottom edge is covered.
   - Solve: the AI button covers the console's file-actions row.
8. **Mixed number faces.** Countdowns ("5d13h34m"), "0 / 5" and "+100 XP" are in a mono face, while tile numbers are in a light sans. Some labels are tracked capitals, others are sentence case. Rule from file 06: tabular sans numerals everywhere; mono only for code and inside the editor.
9. **Colour soup in small places:**
   - Easy, Medium and Hard are green, yellow and red text with coloured bars (Problems overview, Solve meta "● Easy 800");
   - a crown emoji on the yellow "Owner" pill;
   - icon tiles in purple, green, amber and blue (Profile stat tiles);
   - lavender primary buttons on every page.
10. **No URL state.** Of the list pages, only Problems reads `useSearchParams`. Submissions, Contests and Achievements do not (checked with grep). Profile tabs are `useState` (`ProfilePage.tsx` line 47). So:
    - Back does not restore a tab or filter;
    - a filtered view cannot be shared.

    Fix: put every tab, filter, sort and page in the URL. `nuqs` (MIT) does exactly this for React SPAs and React Router [N1]. The repo already has a router, so use its search params if no dependency is wanted.

---

## 1. The uniform templates (every practice page uses one of six)

The owner asked for "proper structured uniform work". Every page below declares one template, and the templates share one header. They are listed here once.

### T0 — the page header (shared by T1–T6)

- **Row 1:** a breadcrumb (`Practice / Problems`), 13 px muted. No eyebrow in tracked capitals.
- **Row 2:** the title (28 px desktop / 24 px phone, 600 weight, display face), with **one primary action at the right** (accent), plus at most one ghost secondary.
- **Row 3, optional:** a single sentence in muted text, only when the page needs explaining (first visit).
  - It hides after the first visit, keyed in localStorage.
  - Linear and Vercel pages carry no lede.
- **Row 4, optional:** tabs or the view switcher, as an underline tab row. The row sits on the page, not in a card.
  - The phone version is a horizontally scrolling chip row.
  - Each tab is in the URL.
- **Refreshing:** no "Refresh" buttons. Data refreshes on window focus and on a 60 s interval where it is live (contests). A small "Updated 2 min ago" can sit at the far right of Row 4.

### T1 — Index (a list of things)

Used by: Problems, Problem sets, Submissions, Contests, Workshop, Achievements.

- **Header:** T0.
- **Toolbar:** a single line, on the page background, sticky under the top bar.
  - Search on the left (the "ledger line" field from AGENTS.md).
  - Then a Filter button that adds removable tokens, in the Vercel runtime-logs pattern: typing `difficulty:1200-1600` becomes a pill, typos are flagged as you type, and recent queries are offered [V1].
  - A Display menu (density, columns, sort) on the right.
  - The result count, announced politely ("124 problems match") as Primer's loading guidance requires [P2].
- **Body:** one table (TanStack, virtualised over 200 rows) on a single solid surface. It is not cards, except where the item has a picture or long prose. Rows separate with hairlines, which AGENTS.md allows.
- **Phone:** the table becomes a list of two-line rows (title line plus meta line), with no horizontal scroll. Filters open in a bottom sheet (`vaul`, already installed).
- **States:**

| State | What shows |
|---|---|
| Loading | Under 1 s: nothing. 1–3 s: row skeletons (8 rows, the real row height), one `aria-busy` region [P2]. |
| First use (nothing exists yet) | Geist "blank slate": a feature icon, a title, one sentence and one primary action [V3]. Never the logo. |
| No results (filters) | A one-line "No problems match `difficulty:2400+ · Graphs`", then "Clear filters" and "Remove last filter". The toolbar stays visible. |
| Error | The alert icon, a plain sentence, "Try again" and a copyable request id [V3][P3]. |
| Sparse (1–5 items) | The table at natural height. No stretched empty card underneath. |
| Many (1k–10k) | Virtualised rows and a sticky header. The count is shown in the toolbar. Pagination only on the server; the client offers "Load more" on phone. |
| Long text | Titles truncate with an ellipsis and a full tooltip. Tags show at most two plus `+3`. |

### T2 — Workspace (a tool you work in)

Used by: Solve, the contest paper, the Workshop problem editor.

A full-window frame with no Dock and no AI float. A top strip of 44 px holds:
- back;
- the title;
- the centre: language, Run and Submit;
- the right: layout menu and "…".

Panels come from `react-resizable-panels` v4 and persist (file 04 covers this). Phone and tablet layouts are described in §4.

### T3 — Record (one thing, read-mostly)

Used by: Submission detail, contest results, a problem set page, a company set page.

- A header with the facts as a definition row: `Accepted · C++20 · 46 ms · 3.1 MB · 2 hours ago`.
- Then sections in one reading column (max 960 px), each with a 15 px semibold heading and a hairline above.
- Primer **Timeline** for histories, such as attempts on a problem or a contest's event log:
  - an `ol` with badges;
  - `condensed` items;
  - muted relative timestamps that link to a permalink [P1].

### T4 — Builder (make or edit a thing)

Used by: contest create and edit, Workshop new problem, Edit profile.

- **Layout:** a left outline of steps or sections. Then a main form column (max 720 px). Then a sticky footer bar with "Save draft" (ghost) and "Publish" (primary). The status reads "Draft · saved 3 s ago".
- **Rules:**
  - The steps are a list, not a wizard: every section is reachable at once.
  - Validation is inline.
  - Nothing is lost on Back: autosave to the server, plus local draft.

### T5 — Profile

Used by: own profile and public profile. Described in §10.

### T6 — Dashboard (numbers about you)

Used by: Analytics, the Achievements summary strip, and the profile Overview tab.

- Sentence first: one line that says the takeaway, for example "You solved 14 problems this month, mostly arrays; accuracy on graphs is low."
- Then **at most 4 KPI tiles**, shown only when non-zero.
- Then one primary chart.
- Then tables.
- Charts follow file 06 §5.

---

## 2. Problems (`/problems`) — template T1

### What is wrong now (`d_problems.png`)

- **Three hero cards above the list.**
  - "Your progress": a ring plus coloured Easy/Medium/Hard bars.
  - "Problem of the day": it says "No rated problems yet."
  - A third card, "0 problems from 0 judges", is empty and pure filler.

  All three take 200 px before the list starts.
- **Two search fields on one page.** The top-bar "Search problems…" and the in-page "Search, a topic, or describe a problem" duplicate each other. "Ask AI" is a third entry point in the field.
- **Eight dropdown filters in a row,** each a pill with a chevron: All platforms, All difficulties, Any status, All topics, All tags, Quick sets, By rating, sort.
  - "All" is spelled 5 times.
  - Topics and tags are separate concepts the student cannot tell apart.
- **The empty state** is a 320 px-tall card with the logo. It blames the user's wait ("Try again in a little while") instead of saying what is happening.
- **"Problem sets" and "Surprise me"** are text buttons floating at the right of the header, with no clear hierarchy.

### Premium target

**Desktop:**
- **Header (T0):**
  - title "Problems";
  - primary action "Pick one for me" (keeps the "Surprise me" behaviour, named as an action);
  - tabs "All problems · Sets · Daily".

  Sets move into a tab, so `/problems/sets` lives under the same header. The URL stays the same.
- **Progress line, not cards.** One muted line under the tabs: `38 solved · 12 tried · 1,204 to go — Arrays 9 · Graphs 2 · DP 0`. Each number is a link that applies the filter. It shows only after the first solve.
  - LeetCode shows study-plan progress right on the problem set page [L1]. The point is the number, not a ring.
- **Daily problem as a pinned first row,** not a card. It is a table row with a quiet "Today" label in the status column. When there is none, the row is absent; no "No rated problems yet" card.
- **Toolbar:** search plus `Filter` plus `Display`. The Filter menu holds:
  - Difficulty (a range slider on the 800–3500 scale);
  - Status;
  - Platform;
  - Topic (merged with tags into one list, grouped "Topics" and "Techniques");
  - Company;
  - Source set.
- **Search modes.** "Describe a problem" (AI search) becomes a mode of the same field: a `⌘↵` "Search by meaning" row at the bottom of the suggestions. It is not a separate button.
- **Filter tokens** read "Difficulty 1200–1600 ×" and "Graphs ×". They follow the Vercel log-filter pill pattern, with validation and recent queries [V1]. bazza/ui's `data-table-filter` is a ready MIT shadcn implementation:
  - text, number (range slider when min/max are set), date, option and multiOption columns;
  - TanStack Table and nuqs integrations;
  - a server-side mode [B1].

  Import it with the shadcn CLI and restyle it to `ui-*` tokens.
- **"Hide tags of unsolved problems"** in Display. Codeforces has exactly this setting, because tags are spoilers [CF1]. A premium judge should offer it.
- **Table columns:**
  - status glyph;
  - `#` (source id in muted mono, e.g. `CF 1915C`);
  - title;
  - topics (2 + n);
  - difficulty (number + 3-tick meter);
  - solved by (right, tabular);
  - acceptance (right).
- **Row actions:** a single "…" on hover with "Add to set", "Open on source site" and "Copy link".

**Phone:**
- The progress line becomes the first list row.
- Rows are two lines: title, then `CF 1915C · 1400 · Graphs`.
- The status glyph sits at the left.
- The Filter button opens a bottom sheet with the same sections, plus "Show 124 results" as the sheet's primary button.

### States

| State | Problems specifics |
|---|---|
| First use, catalogue not imported (the current screenshot) | Staff see "No problems imported yet" with "Open Admin → Sources". Students see "The problem list is being prepared" and a link to Learn's problems, which always exist. Never the logo. |
| No results | "No problems match Graphs · 2400+", with "Clear filters" and the closest broader query ("Show 2000+ instead"). |
| Loading | Row skeletons only after 1 s [P2]. |
| Signed out | The table works. The status column is hidden, and "Sign in to track progress" sits in the progress line. |
| 10k rows | Virtualised. The count is shown. The sort is held in the URL. |

**Template:** T1.

**References:**
- LeetCode problem library, Smart List rules and ID/contest-points range filters [L1];
- Codeforces "show tags for unsolved problems" [CF1];
- Vercel log filter pills [V1];
- bazza/ui filter [B1];
- Primer loading [P2];
- Geist empty state [V3].

---

## 3. Problem sets (`/problems/sets`, `/problems/sets/:id`, `/problems/sets/company/:company`) — T1 then T3

### What is wrong now (`d_problems_sets_tab_series.png`, `p_problems_sets_tab_series.png`)

- Every set is a frosted card:
  - a "Series" eyebrow repeated on every card (9 times on one screen);
  - title, two-line blurb, "0 of 69 solved";
  - a 2 px bar.

  It is the same weight for 40 sets, so there is nothing to scan.
- **Back buttons.** There is a stray back-arrow box *above* the breadcrumb, while the top bar already has back. That is two back buttons. AGENTS.md says to use one `BackButton`.
- **Header actions.** "Add a series" is the lavender primary. Yet the page's main job is following a set, not adding one.
- **Phone:** each card is 160 px tall, so about three sets fit on a screen, and the AI float covers the second card.

### Premium target

**`/problems/sets` (a tab of Problems, T1):**
- **Tabs:** Following · Famous lists · Companies · Shared · Yours. "Following" comes first and appears only once you follow one.
- **A list, not tiles.** Each row has:
  - the set name (500), with the curator in muted text ("NeetCode");
  - the count `69`;
  - your progress `12 / 69` and a 2 px hairline;
  - "Updated Dec 2026".

  The blurb shows on hover or in the set page. Codeforces, LeetCode lists and Kattis problem-source pages are all lists [K1].
- **Companies tab:** a dense alphabetical index (A–Z jump row) of company names with counts. It is not cards.
- **Primary action:** "New set" only on the Yours tab. Elsewhere there is no primary, which is allowed.

**`/problems/sets/:id` (T3 + table):**
- **Header:** name, curator, `12 of 69 solved`, a single "Continue: Two Sum II" primary (the next unsolved problem in order), and "Follow" as a secondary.
- **Body:** sections by pattern ("Arrays & hashing 7/9"). Each section is a heading row with a count and hairline, then the same problem table with an order column.
- **"Problems we don't host":** rows link out, with a small ↗ and "on LeetCode". The current page already says "the rest link to the original"; keep that honesty.
- **Smart sets:** a set may be a saved filter (LeetCode Smart List: rules on status, topic, difficulty or company that update themselves [L1]). Show the rules as read-only tokens under the title, with "Edit rules" for owners.

**Company set:** the same as a set page. The header adds "Asked in the last 6 months / all time" as a segmented switch, when the data has dates.

**Phone:**
- Rows are two lines.
- The set page header collapses to the name plus "Continue" (sticky bottom bar on phone, 56 px, safe-area aware).

### States

- Following is empty: no tab.
- Yours is empty: blank slate "Make a list of problems to work through" with "New set".
- A set with 0 hosted problems: show the list with every row external, and a note "None of these are hosted here yet".
- Fully solved: the header says "Completed Dec 12" as a fact, with no confetti.

**References:**
- LeetCode Smart List and "My Lists" [L1][L2];
- Kattis problem-source listings (numeric difficulty with an Easy/Medium/Hard word) [K1].

---

## 4. Solve (`/solve/:id`, `/solve/learn/:id`, `/solve/custom/:id`) — template T2

### What is wrong now (`d_solve_learn_arr-c-sum.png`)

- **Too many top-level controls competing.** The site's own top bar (search, eight icons, avatar) sits *above* a second toolbar (language, Dry run, Run, Submit, layout, fullscreen, "…"). Then each panel has its own header with "…", expand and minimise. Then the editor has a third toolbar row (format, docs, braces, file, Help, settings). That is roughly 25 controls before the first line of code.
- **The statement panel is a frosted card,** with example Input/Output boxes as cards inside it: boxes in boxes. The meta line "● Easy 800" uses a green dot for difficulty.
- **The console has two tab rows:**
  - Console · Tests 13 · Result · Dry run · How it runs;
  - then "Your tests | Generate with AI";
  - then a third row of 13 test chips (Sample 1 … Test 10, then a truncated "T").

  Three stacked tab strips in 120 px.
- **Panel headers waste space.** They carry drag handles (⋮⋮) and "…" menus that most users never use.
- **The verdict is a separate tab ("Result").** A new submit result can be missed.
- The AI float covers the console's file actions.

### Premium target — desktop (≥ 1200 px)

**Frame (T2):**
- The site top bar and Dock are hidden. The page owns the window, as LeetCode, Codeforces and every IDE do.
- **Top strip (44 px):**
  - left: `BackButton`, the problem title, `CF 1915C` muted;
  - centre: a language select (quiet), Run (secondary, `⌘'`), Submit (accent primary, `⌘↵`);
  - right: timer (optional, off by default), layout menu, "…" (voice, settings, shortcuts).
- "Dry run" moves out of the top strip into the console's tabs and into each example's actions, where it already exists.

**Panels:** three, and only three: Statement | Editor over Console.
- One header style for all: 32 px, title in 13 px 500, one "…" menu.
- There are no drag-handle glyphs: the whole header is the drag target (Zed docks: panels are toggled, zoomed or moved, with no visible grips [Z1]).
- **Zoom** (Zed's "zoom" on any pane [Z1]): double-click a panel header or `⌘⇧Enter` to maximise that panel. This replaces both "expand" and "fullscreen" icons.
- **Layout presets** stay (the repo has Classic, Mirrored, Three columns, Floating tests, Focus in `workspace/state.ts`). They live inside the layout menu, not as visible icons.

**Statement panel:**
- The reader typography from `styles/reader.css`, max 68 ch.
- Meta as one muted line: `1400 · 2 s · 256 MB · Arrays, Prefix sums (hidden until solved)`. The difficulty number has no colour.
- Tabs Description · Editorial · Submissions as an underline row.
- **Examples:** each example is a two-column block (Input | Output) on a quiet filled surface, with no card border. "Copy" and "Run this" are icon buttons revealed on hover. Codeforces added a sample copy button and users asked for it right of the input [CF2].
- One "Copy all samples" in the Examples heading. On AtCoder, users install a userscript to get exactly that [AT1].

**Editor panel:**
- Monaco with the "Nexora Ink" theme (file 04).
- The editor's own toolbar collapses into the panel header's "…": Format, Reset to template, Vim mode, Font size, Docs.
- The status bar (22 px) shows `Ln 12, Col 4 · C++20 · Saved`, muted.

**Theme values with licences (new detail beyond file 04).** File 04 had Alabaster light only.
- **Alabaster Dark** (MIT, © 2018 Nikita Prokopov; read from `Alabaster Dark.sublime-color-scheme`) [T1]:

| Role | Value |
|---|---|
| bg | `#0E1415` |
| fg | `#CECECE` |
| comments | `#DFDF8E` |
| strings | `#95CB82` |
| constants | `#CC8BC9` |
| definitions | `#71ADE7` |
| punctuation | `#708B8D` |
| active/caret | `#CD974B` |
| selection | `#293334` |
| line highlight | `#ffffff10` |
| inner brackets | fg at 40% alpha |

- **Vesper** (MIT, © 2023 Rauno Freiberg; read from `themes/Vesper-dark-color-theme.json`) [T2]:

| Role | Value |
|---|---|
| bg | `#101010` |
| fg | `#FFF` |
| comments | `#8b8b8b94` |
| keywords/storage | `#A0A0A0` |
| strings/symbols | `#99FFE4` |
| tags | `#FFC799` |
| line numbers | `#505050` |
| selection | `#FFFFFF25` |

- **Recommendation:** base "Nexora Ink Dark" on Vesper's structure (greyscale with keywords dimmer than identifiers, which is tonsky's rule). Replace Vesper's mint strings with a single warm muted tone from the site palette, and put comments at Alabaster's "bright comment" idea in the accent at low chroma.
  - Both licences allow copying values with the notice; credit both in the PR.
  - The bg is the page surface step, not `#101010`, so the editor never looks like a hole.

**Console panel (the main rework):**
- **One tab row:** Tests · Output · Dry run · How it runs. "Result" is removed as a tab.
  - **The verdict lives in a pinned strip at the top of the console** (36 px) that appears after any run or submit, in every tab:
    - a status dot and verdict word (`Wrong answer on test 7`), using Codeforces/Kattis wording: "on test N" because judging stops at the first failing test, so later tests are unknown [KT1][KT2];
    - `46 ms · 3.1 MB`;
    - "Details";
    - a close button.
  - During judging the strip shows `Judging · test 12 of 40` with a determinate hairline, because the count is known (Primer: 3–10 s → determinate [P2]).
- **Tests tab:**
  - **left:** a 160 px vertical list of cases (Sample 1, Sample 2, Your test 1 …), each with a pass/fail glyph after a run. This replaces the horizontal 13-chip row that overflows. Vertical lists scale to 50 cases; a chip row does not.
  - **right:** Input | Expected | Your output, in three columns ≥ 1000 px, stacked below.
  - **Diff for a failed case.** The default is a **unified diff**, with differences character-highlighted and long equal stretches collapsed. CodeMirror's `unifiedMergeView` gives `highlightChanges`, `gutter` and `collapseUnchanged {margin: 3, minSize: 4}` [CM1]. `@codemirror/merge` 6.13.0 is MIT; it is new to the repo and adds about 30 KB.
  - "Side by side" is a toggle. Monaco's `DiffEditor` (already used in `BuildSheet.tsx`) has `renderSideBySide` and falls back to inline when narrow via `useInlineViewWhenSpaceIsLimited` / `renderSideBySideInlineBreakpoint` [M1].
  - Use CodeMirror for test I/O (light, read-only, works on phones) and Monaco only for the code diff in build mode.
  - "+ Add test" and "Generate tests with AI" sit at the bottom of the case list, not as a segmented control above it.
- **Output tab:** stdout and stderr of the last run, as a log. It follows the GitHub Actions log viewer:
  - one virtualised scroll;
  - ANSI colour support;
  - line numbers that are links;
  - search;
  - auto-expand of the failing section;
  - full-screen [GH1];
  - selection that keeps working while scrolling, with very large output truncated and a "Download full output" link [GH2].
  - Prefix the student's own lines the way CodeCrafters does (`[your_program]`) when the judge's own messages are mixed in [CC1].
  - Each run is a collapsible entry with time and verdict, kept for the session. Replit's redesigned Console keeps "a persistent history of executions and related metadata" [R1].
- **Dry run tab:** as in file 04, plus a step scrubber (slider + ←/→). Python Tutor's long-proven pattern is slider + back/forward over a recorded run, capped by step count (about 1,000 steps for Python, Java and JS, and 300 for C/C++) [PT1]. Show "Stopped after 1,000 steps" plainly when the cap is hit.
- **How it runs tab:** keep, as plain text.

**AI hints ("Guru" ladder):**
- A "Hint" button in the Statement header opens a 360 px right sheet (file 04).
- **New detail from the CS50 duck and CodeHelp:**
  - the tutor should ask more than it answers ("asking more questions than it answers") [CS1];
  - rate-limit by a visible allowance: CS50's "heart system" allows a few questions per unit of time and is "a knob we're still turning" [CS1];
  - a structured request form (what you tried, what happened) teaches students to ask well [CH1].
- **So the sheet shows:**
  - the hint step "Hint 2 of 6";
  - a short context form prefilled from the editor and the last verdict;
  - the allowance as plain text ("3 hints left today"), never hearts or gems.

  Guardrails slip: the Duck still emitted code "up to a quarter of the time" before tuning [CS1]. Keep the server-side Leak Guard (AGENTS.md) as the real control, and keep the UI promise modest.

**Voice code edits:**
- No new chrome. The mic is in the strip's "…" and Alt+M.
- An edit made by voice shows the existing outline, plus a 2 s toast "Renamed i → j (⌘Z to undo)".

**Build mode (translate / change after Accepted):**
- A right sheet with the Monaco `DiffEditor`. It is inline under 900 px via `useInlineViewWhenSpaceIsLimited` [M1].
- Buttons at the sheet footer: "Use this code" (primary) and "Discard".
- **Naming:** use **Accept / Discard**, not Keep / Undo. Cursor users report "Keep/Undo is very confusing"; "Accept/Reject are actual antonyms" [CU1].
- Show "Ran on 3 examples · same output" as the verdict line above the diff.

**Explain-back (after Accepted):**
- It replaces the console content with a centred column:
  - step 1 "Explain your idea" (text or mic);
  - step 2 "Trace this small test" (a table to fill in).
- The rubric result shows five lines, each quoting the student's words.
- It is offered, never forced: "Explain it back (counts toward mastery)" in the Accepted strip.

**Learn and custom problems:** the same frame.
- Learn adds a "Lesson" link in the strip ("from Arrays · Prefix sums").
- Custom adds "by @author" and, for the author, "Edit in Workshop".
- The difference is in the meta line, not a different layout.

### Premium target — tablet (768–1199 px)

- Two panels: Statement | Editor.
- The console becomes a bottom sheet that slides up on Run/Submit, with a 36 px peek showing the verdict strip.

### Premium target — phone (< 768 px)

- **Monaco is not supported on mobile.** Its FAQ: "Is the editor supported in mobile browsers…? No." [M2]. CodeMirror 6 uses the platform's native editable control and selection on phones [CM2].
- **Rule:** use **CodeMirror 6 for the phone editor**, with the same Nexora Ink theme via `@uiw/codemirror-themes`. Arcane made exactly this split: CodeMirror for touch, Monaco for desktop [CM3].
- **Layout:** a segmented control at the top: Problem · Code · Tests.
  - A bottom action bar (56 px + safe area) holds Run and Submit. On the Code tab, a symbol key row sits above the keyboard: `{ } ( ) [ ] ; = < > " ' Tab ⇥ ←→`.
  - Discourse found the native selection menu covers a button bar placed at the top, and moved its bar to the bottom on mobile [CM4].
- After Submit, the verdict strip appears as a sheet over whichever tab is open.

### States (Solve)

| State | What shows |
|---|---|
| Loading problem | The statement skeleton (title bar + 6 text lines). The editor appears immediately with the template. |
| Problem not found / removed | A full-frame error: "This problem isn't available", with "Back to Problems". |
| Judge down | Verdict strip in warning: "The judge is busy, your code is saved. We'll retry in 10 s", with a countdown and "Run locally with examples" (if available). |
| Compile error | Strip: "Compile error". The Output tab opens with the compiler log and line links that jump into the editor. |
| Long statement / images | Reader column with figures breaking out; "On this page" not needed. |
| 50+ tests | Vertical case list virtualised; filter "Failed only". |
| Huge output | Truncated after 1 MB with "Download full output" (GitHub Actions approach [GH2]). |
| Offline | Strip: "Offline. Your code is saved on this device." Run/Submit disabled with that reason. |

**References:**
- Zed panels [Z1];
- GitHub Actions logs [GH1][GH2];
- CodeCrafters logs [CC1];
- Replit console [R1];
- Kattis judging [KT1][KT2];
- CodeMirror merge [CM1];
- Monaco diff [M1] and mobile [M2];
- Python Tutor [PT1];
- CS50 duck [CS1];
- CodeHelp [CH1];
- Cursor Keep/Undo feedback [CU1];
- Alabaster/Vesper [T1][T2];
- Codeforces copy [CF2];
- AtCoder userscript [AT1].

---

## 5. Submissions (`/submissions`) and submission detail — T1 then T3

### What is wrong now (`d_submissions.png`)

- **Four zero tiles:** "Total Runs 0 · archived submissions", "Accepted 0", "Accuracy 0%", "Last Verdict —". They use tracked-capital labels.
- **The empty state** is a 250 px card with the logo, and its copy says "solve IDE".
- **"Refresh" button.**
- **Breadcrumb mismatch.** The page is filed under "Library" while Problems is under "Play".

### Premium target

**List (T1):**
- **Header:** "Submissions", with no primary action.
- **Summary line** after the first submission (not tiles): `214 submissions · 61% accepted · most used C++20`.
- **Toolbar:** search by problem, plus Filter (Verdict, Language, Problem source, Date). The date filter quick-picks a year or month, as LeetCode added [L1].
- **Table columns:**
  - When (relative, absolute on hover);
  - Problem;
  - Verdict (dot + word + "on test 7");
  - Language;
  - Time;
  - Memory.

  Numbers are right-aligned.
- **Group by problem** (toggle in Display): one row per problem, with attempts nested underneath. This is the Primer Timeline of attempts [P1].
- **Phone:** rows are two lines: `Wrong answer on test 7` / `Two Sum · C++ · 2 h ago`.

**Detail (T3; a right drawer on desktop, a full page on phone, with its own URL `/submissions/:id`):**
- **Header facts row:** `Accepted · C++20 · 46 ms · 3.1 MB · Dec 16, 14:02`.
- **Runtime and memory "beats" (gap research):**
  - LeetCode's "beats X%" is widely distrusted: identical code scored 31.89% and 98.97% on two tries [LC3].
  - Runtime distributions show several peaks for one complexity class [LC4].
  - NexoraGuru's own judge would have the same noise. **Do not show a percentile.** Show raw time and memory, plus "Fastest of your 6 accepted runs" (a fact about the student).
  - If a comparison is ever added, show a distribution strip with the student's dot, not a single "beats" number.
- **Complexity:** LeetCode now "analyses time and space complexity for all submissions" [L1]. If NexoraGuru adds it, label it "Estimated by AI" and never present it as a verdict.
- **Sections:**
  - Code (read-only CodeMirror, Nexora Ink, a "Copy" button and "Open in editor");
  - Tests (the same case list and diff as Solve);
  - "Compare with previous attempt" (unified diff, `@codemirror/merge` [CM1]);
  - Notes (private text).
- **Share:** "Copy link". Shared code is visible only if the problem is solved by the viewer, the same rule as handwritten solutions.

### States

- **Empty (first use):** a code-brackets icon, "Your judged runs will show here", and "Open a problem". There are no tiles.
- **Judging in progress:** the row shows `Judging · 12/40` live.
- **Re-judged:** a muted "Re-judged" label. AtCoder has a distinct "WR / waiting for re-judging" status [AT2], so show the old verdict struck through in the detail's timeline.
- **Internal error:** "Judge error, not your fault", with a "Resubmit" action.

**References:**
- LeetCode release notes (date filter, complexity) [L1];
- "beats" reliability reports [LC3][LC4];
- AtCoder status glossary [AT2];
- Primer Timeline [P1];
- CodeMirror merge [CM1].

---

## 6. Contests (`/contests`) — T1; contest pages T2/T3/T4

### What is wrong now (`d_contests.png`, `d_contests_new.png`)

The list is the best page of this group: it is a calm list with a date column. What remains wrong:
- **Mixed faces.** The title is in sans, while meta (`Codeforces 336h 11:00 am`) and the countdown (`5d13h34m`) are mono. "336h" is unreadable; it should say "2 weeks".
- **The live contest** is marked by a left accent border on a bordered box. The rest are bare rows: an outline box in a solid-box system.
- **Actions** are underlined text links "Remind me" and "Open ↗" in every row. That is 2 × 70 links of visual noise.
- **Tabs** carry icons (grid, broadcast, calendar, history) plus mono counts.
- **Builder (`/contests/new`):**
  - five **dashed-border** tiles ("A coding problem", "Write a coding problem" …), with dashed lines and an empty-state banner card above them;
  - the "Draft" mono pill;
  - "Open the contest page" as an outlined button at the top right before anything exists.

### Premium target — list

- **Header:** "Contests". Primary "New contest" (for everyone who can host). The secondary is "Join with a code".
- **Tabs:** Live · Upcoming · Past · Yours (counts in the interface face). No icons in tabs.
- **Rows:**
  - a date block (day number 20 px, month and weekday 12 px);
  - title;
  - meta in the same sans face: `Codeforces · 2 h 30 m · 2:35 pm`;
  - the right column shows the status as words: "Starts in 5 days", "Live · ends in 2 h 14 m", "Ended".

  The relative time ticks every minute and is tabular.
- **Live row:** an accent dot and "Live" label. It is a solid row, with no outline box.
- **Row actions:** one primary per row type, shown on hover/focus on desktop and always shown on phone:
  - upcoming external: a bell icon toggle ("Remind me");
  - live: "Join";
  - past: "Results".

  The ↗ icon marks external links.
- **Group by date** with sticky day headers ("Today", "Tomorrow", "Sun 22 Dec") instead of repeating the date in every row.
- **Join with a code:** a dialog with one field. Codes like `NX-CAUJL8` are longer and non-secret, so use a **single labelled input**, not 6 boxes: a single input is easier to correct for long codes [J1]. Add `autocapitalize="characters"`, accept paste with or without the "NX-" prefix, and validate on the server. Also accept a QR scan (the existing QR code).

### Premium target — builder (`/contests/new`, `/contests/:id/edit`) — T4

- **Left outline** (sections, all reachable): Questions · Timing & rules · Scoring · Who can join · Publish.
- **Questions section:**
  - the list of added questions (drag to reorder, marks per item, type label);
  - below, a single "Add question" split button whose menu lists the five sources:
    1. From the problem catalogue;
    2. Write a coding problem;
    3. GATE past question;
    4. Write a GATE-style question;
    5. From your Workshop.

  No dashed tiles. The empty section is one sentence plus that button.
- **Timing & rules:**
  - start time and duration (`h:mm`, as Kattis's create-contest form does [K2]);
  - "Freeze scoreboard for the last N minutes";
  - late join on/off.
- **Scoring:**
  - "ICPC (solved, then penalty)" vs "Points";
  - penalty minutes per wrong attempt (Kattis default 20 [K2]).
- **Publish:** a preview of the contest page, the code, the QR and the share link (ShareSheet).
- **Footer bar:** "Saved" status, "Preview" (secondary) and "Publish" (primary).

### Contest page (`/contests/c/:code`, before start) — T3

- **Header:** name, host, "Starts Sun 22 Dec, 2:35 pm (in 3 d 4 h)", "Register" (primary), then rules as a definition list and the question count.
- **During:** the page becomes T2. `/contests/:id/paper` is the paper: a left question list with status glyphs, the question in the main column, and a strip with the countdown and "Submit paper". Coding questions open Solve in the contest frame; GATE-style ones use the exam console.

### Results (`/contests/:id/results`) — T3 + table

- **Standings table:** Rank · Name · Solved · Penalty, then one column per problem.
- **Cell states** follow the DOMjudge legend of five states [D1]:
  - solved first;
  - solved;
  - tried, incorrect;
  - pending;
  - untried.

  Draw them monochrome by shape: solved = ink fill with the time; first solve = ink fill plus a small accent corner; incorrect = `−2` in error text on an empty cell; pending = `?`; untried = empty.
- **Frozen period:** cells show "?" and a banner "Scoreboard frozen at 4:00:00". Kattis shows late submissions as pending in a frozen board [D2].
- **Filter:** Everyone / Friends / Virtual participants as a toggle. Codeforces users ask for virtual participants to be separable from live ones [CF3].
- **Your row:** pinned at the top (sticky) and highlighted with a filled `--gray` background.

**Phone:** the standings become Rank · Name · Solved · Penalty. Tapping a row opens that person's per-problem breakdown.

### States

- No live contests: the Live tab is absent, not "0".
- Upcoming fetch failed for one platform: the list still shows the others, with a one-line note "Couldn't reach CodeChef, showing Codeforces and NexoraGuru only".
- Builder publish errors are inline per section (for example, "Add at least one question").

**References:**
- Kattis create-contest form (duration h:mm, penalty 20 min) [K2];
- DOMjudge cell legend [D1];
- frozen board [D2];
- Codeforces virtual standings [CF3];
- code-entry UX [J1].

---

## 7. Workshop (`/workshop`, `AuthorProblemPage`) — T1 then T4

### What is wrong now (`d_workshop.png`)

- **Three zero tiles:** "Custom problems 0", "My contests 1", "Written for contests 0".
- **Tabs with icons** (hammer, trophy) and mono counts.
- **A big empty card,** with the logo, and a *second* primary "Write a problem" inside it while "New Problem" (Title Case) sits at the top. That is two primaries on one screen.

### Premium target

**List (T1):**
- **Header:** "Workshop", primary "New problem".
- **Tabs:** Problems · Contests (counts in plain face).
- **Problem rows:**
  - title;
  - status (Draft / Ready / Used in 2 contests);
  - tests count;
  - last edited;
  - a "checks" column: `✓ statement ✓ samples ✓ 24 tests ✗ checker`.

  This mirrors the Polygon pipeline (statement → validator → checker → generators → solutions) that problem setters use [PG1]. Show it as readiness facts, not a progress ring.
- **Empty:** a page icon, "Write a problem with a statement, samples and hidden tests", and the header's primary only (no second button).

**Problem editor (T4 with a T2 test area):**
- **Outline:** Statement · Samples · Tests · Checker · Solution · Limits · Preview.
- **Statement:** a Markdown + KaTeX editor with a live preview split, the same reader styles as Solve.
- **Tests:**
  - a table of cases (input preview, expected preview, size, "sample" toggle);
  - "Generate expected output from my solution" (runs the author solution);
  - an "Validate inputs" action. Polygon's validator idea: every test must satisfy the constraints [PG1].
- **Preview:** opens the real Solve frame in a "preview" mode, so the author sees exactly what students see.
- **Footer:** "Saved", "Preview" and "Publish".

### States

- Draft missing parts: each outline item has a dot (done / needs attention), and Publish is disabled with the reason in a tooltip.
- Test upload very large: a determinate progress bar per file [P2].

**References:**
- Codeforces Polygon workflow via community docs [PG1];
- Primer loading [P2].

---

## 8. Achievements (`/achievements`) — T1 (+ T6 strip)

### What is wrong now (`d_achievements.png`)

- **Four zero tiles:** Unlocked 0 of 58, Trophy XP 0, In progress 0, Categories 7.
- **Two tab sets on one bar:** All/Earned/Locked (with lavender count pills) *and* 8 category tabs. They overflow on the right and are covered by the AI float.
- **Every achievement is a frosted card** with a lock tile, a game name ("First Blood", "Daily Warrior", "Marathon"), a mono `0 / 5`, a bar and `+100 XP`.
- **"Judge accounts" achievements** ("Codeforces Candidate Master", "AtCoder Cyan", "CodeChef 4★") reward ratings earned elsewhere. They duplicate the external sites' rank colours by name.
- **Section headers** carry mono `0 / 2` pills at the right.

### Premium target ("Milestones", as file 04 proposed; here is the page)

- **Header:** "Milestones". There is no primary. The one-line summary (after the first one) reads: `9 of 58 · latest: Solved 50 problems, Dec 12`.
- **Tabs:** Earned · Next · All. "Next" shows only the 5 closest to completion, with exact remaining counts ("3 more problems in one day"). This is the useful view.
- **Category** is a filter token or a left index on desktop, not a second tab row.
- **List rows:**
  - a small monochrome line glyph per category (Nexora Line set, file 06);
  - name (plain, descriptive: "Solve 5 problems in a day", not "Marathon");
  - date earned or `3 / 5`;
  - "% of members". Steam shows the share of players who unlocked each achievement [S1]. Rarity as a fact is more adult than tiers, and Exercism's tier names drift from real rarity: "Rare" badges rarer than "Ultimate" ones [E1].
- **Hidden milestones:** show the count only ("4 hidden milestones"). Steam reveals the details "once unlocked" [S2].
- **Earned detail:** a medallion card for the earned item only (not for locked ones):
  - an engraved, single-line SVG shape per category (file 04, Apple awards);
  - the date;
  - the problem that earned it, linked.

  Strava's profile shows the four most recent finisher badges, with the rest behind "View more" [SV1]. Do the same on the profile.
- **XP column:** gone (file 04: points live only on the profile).
- **Judge-account milestones:** keep them as a separate "Elsewhere" group whose rows read "Reached 1900 on Codeforces". This is a fact with a date and no colours. The external rank colours are never reproduced.

**Phone:** a single list. The filter sits in a bottom sheet.

### States

- **Nothing earned:** the "Next" tab is the default, with "Your first milestone is one solve away", "Open a problem", and no zero tiles.
- **Many (58+):** grouped by category with sticky group headers.

**References:**
- Steam global achievement percentages and hidden achievements [S1][S2];
- Exercism tier drift [E1];
- Strava trophy case [SV1].

---

## 9. Analytics (`/analytics`) — T6

### What is wrong now (`d_analytics.png`)

- **The eyebrow "The Ledger".** A banner card says "Nothing judged yet…", then **six** zero tiles (Solved, Total XP, Accuracy, Streak 0d, Consistency 0%, Daily pace).
- **Five chart cards**, each a large frosted card with a logo and "No data yet": Rating climb, Weekly momentum, Difficulty distribution, Solve speed, and a "Next level · Level 2 · Byte" card with mono "after a few solves".
- **`/gate/analytics` repeats the pattern** with its own empty card-in-card and two primaries ("Practise PYQs" lavender and "10-question test").

### Premium target

- **The empty page is one sentence:** "Analytics start after your first judged solve." Then one primary, "Open a problem". Do not render empty charts. Geist distinguishes the blank-slate and informational variants and says to keep a single primary CTA [V3].
- **With data:**
  1. A **sentence summary** (written from `components/analytics/sentences.ts`, which already exists): "This month: 14 solves, mostly arrays. Graph problems are where you lose most attempts."
  2. **KPI row (max 4):** Solved · Rating (with "?" when provisional) · Accuracy · Active days (last 30). Each has a delta vs the previous period. Strava's profile shows four-week averages, the year and all-time [SV1]; use the same three periods as a segmented control: 4 weeks · Year · All time.
  3. **Primary chart:** rating over time. Points are the contests. The "you" line is in the accent; everything else is grey.
  4. **Two tables:**
     - by topic (topic · solved · attempts per solve · accuracy as a 4 px bar);
     - by difficulty band (800–1100, 1200–1500 …).
  5. **Weekly activity:** a 12-week bar chart of solves. Strava offers 12-week charts and week/month grouping [SV1][SV2].
- **Gone:** "Next level" (it moves to the profile as one line), "Consistency %" and "Daily pace XP/day" (they measure the app, not learning; file 04's streak evidence applies).
- **Comparisons:** never against other students by default. Chess.com's "Compare" button lets you compare with a chosen friend [CH2]. If added, it is an explicit action, not the default.

**Phone:** one column. KPI tiles are 2 × 2. Charts are full width at 200 px tall. Tables become two-line rows.

### States

- **Partial data** (some solves, no contests): the rating chart becomes "Rating appears after your first rated contest", one line. Other sections render.
- **Loading:** skeleton for the KPI row and chart frame only [P2].

**References:**
- Strava profile and progress charts [SV1][SV2];
- Chess.com stats overview [CH2];
- Geist empty state [V3];
- Primer loading [P2].

---

## 10. Profile (`/profile`, `/u/:username`, `/profile/:username`) and Share — T5

### What is wrong now (`d_profile.png`, `d_u_vowner.png`, `p_u_vowner.png`)

- **A cover banner** with a dotted pattern and drifting specks.
- **A cartoon avatar** in a rounded square.
- **A yellow "Owner" pill** with a crown emoji.
- **"Online" status** is shown as a button-shaped pill beside the "Share" and "Edit profile" buttons.
- **The follow-count row** is a 4-cell bordered table (0 Following / 0 Followers / 0 Posts / 0 Friends).
- **A "Rank · Level 1/11 · Bit" card** with a dial icon, two progress bars, an 11-segment ladder, "Next rank: Byte" and "How levels & XP work". It sits as a second hero beside the header and carries a glowing outline.
- **Profile tabs in a pill box:** Overview, Posts 0, Replies, Media, Achievements. They are not in the URL.
- **Stat tiles** with coloured icon tiles: purple sparkle XP, green check, amber flame, blue trophy.
- **Activity calendar:** a heatmap of empty squares with Mon/Wed/Fri labels. Beside it, a "Solved by difficulty" ring.
- **The public view `/u/vowner` is identical** to the own view, including "Edit profile". The breadcrumb reads "NexoraGuru" instead of "Profile".
- **Phone:** the header card is 560 px tall before any content. The rank card starts below it and is covered by the AI float.

### Premium target — structure (own and public share one layout)

**Header (no card, on the page background):**
- **Avatar:**
  - the photo, or a monogram (file 06 §1.6), 80 px desktop / 64 px phone, circle;
  - no cartoon default.
- **Name block:**
  - the name (24 px, 600);
  - `@handle` (muted);
  - staff role as plain text after the handle: `@vowner · Owner`. No crown, no colour.
- **Bio line,** then a facts row: `Joined Dec 2026 · Delhi · IIT Kanpur · github.com/…`.

  Read.cv is the reference for this look: monochrome, text-led, "high typographic clarity", with the platform setting the typography so every profile looks composed [RC1][RC2].
- **Counts as text links:** `12 following · 40 followers`. Posts and Friends move to their tabs; GitHub shows follower counts as text beside the name [GHP1].
- **Actions:**
  - own: "Edit profile" (secondary) and "Share";
  - other: "Follow" (primary), "Message" and "…" (block, report).
  - Online presence is a 8 px dot on the avatar, only for friends. It is not a pill.

**Right column (desktop ≥ 1100 px), a single solid panel "Record":**
- **Rating:** `1684?` big and tabular, with "Kernel" small under it. "?" means provisional (file 04).
- **Solved:** `214`. Split as `Arrays 40 · Graphs 22 · DP 18 · …` as a top-5 list, not an Easy/Medium/Hard ring.
- **Contests:** `9 · best rank 112`.
- **Level:** "Level 6 of 11 · 320 points to Kernel" as one line. The 11-segment ladder moves into a "How levels work" dialog.

  This replaces the rank hero card. On phone, the Record panel sits under the header as a 2 × 2 fact grid.

**Tabs (in the URL, `?tab=`):** Overview · Activity · Posts · Milestones.
- "Replies" and "Media" become filters inside Posts.
- **Overview:**
  - **Pinned** (up to 6, chosen by the owner): pinned problems solved, sets made, Workshop problems, video explanations. GitHub's "Pinned items" is the precedent [GHP1].
  - **Activity calendar:** a 53-week heatmap. `react-activity-calendar` 3.2.6 (MIT, React 19 peer) has min/max levels (default 0–4), themes and tooltips [AC1]. Kibo UI's contribution graph is a composable shadcn alternative (render-prop tooltips, data-attribute theming, licence to confirm on its repo; not verified here) [KB1].
    - One hue: the accent ramp in dark, the ink ramp in light (file 06 §5).
    - A caption: "212 active days in 2026".
    - The empty calendar is hidden for new users and replaced by "Activity shows after your first solve".
  - **Recent:** a timeline of the last 10 events (solved X, earned milestone Y, posted Z), using Primer Timeline: `ol`, condensed items, muted relative time with permalink [P1]. Lichess added an activity feed to profiles [LI1]; this is the same idea.
  - **Milestones:** the 4 most recent medallions, then "All milestones →". Strava's profile shows the four most recent badges [SV1].
- **Activity:** submissions by day (the calendar is clickable: a day opens its list).
- **Posts:** the existing feed, with Replies and Media as chips.
- **Milestones:** the full list (§8 rows).

**Own vs public differences:**
- Public hides empty sections entirely: no "Add a bio" prompt, no zero calendar.
- The own view shows quiet prompts ("Add a bio", "Pin up to 6 items") only on the owner's view.
- **Privacy:** a "Private profile" setting. GitHub's model: private hides activity, the contribution graph, follower counts and achievements, while the avatar, bio and README stay visible [GHP1]. The breadcrumb of a public profile is `Community / @handle`.

**Phone:**
- Header: avatar left at 64 px, name and handle right, actions in one row below.
- Record as a 2 × 2 grid.
- Tabs as a scrolling chip row (sticky).
- Calendar scrolls horizontally *inside its own container* (the page never scrolls sideways), with the latest weeks visible first.

### Share profile

**Now:** `ShareProfileDialog.tsx`, `ShareCard.tsx` and `qr.ts` exist. The screenshots show the "Share" button only.

**Target:** the existing `ShareSheet` (WhatsApp, Telegram, email, QR, system share) plus a **profile card image**.
- **The card:** 1200 × 630, page colour.
  - Left: the monogram or avatar, name, handle and the one-line fact row.
  - Right: rating, solved and a 26-week activity strip.
  - The NexoraGuru mark at the bottom left, in ink only.
- **How to generate it:**
  - GitHub generates social images from an HTML card snapshotted to PNG [GHO1] (Puppeteer; heavy for the free Azure VM).
  - Satori renders JSX to SVG with flexbox and grid (no subgrid), needs the font files, and outputs SVG; PNG through Sharp [SA1]. Satori is **MPL-2.0**, file-level copyleft. Using it unmodified as a dependency is fine; changes to Satori's own files must stay MPL. Say so in the PR.
  - Or keep the current in-browser canvas card if it already works.
- **Stale previews:** link previews are cached hard by WhatsApp and similar apps, so a profile card can show stale stats [GHO2]. Put a version (`?v=<week>`) on the `og:image` URL.
- **QR:** keep the existing `qr.ts`. It is in-house and needs no new dependency. Ink on paper only; no logo in the centre unless error-correction level H.

### States (Profile)

- **New user:** the header and Record show "—" only for Rating, labelled "after your first contest". Overview shows a single "Start here" row (Open a problem / Follow a set). There is no zero heatmap or zero ring.
- **Blocked or private:** the header only, plus "This profile is private".
- **Not found:** "No member called @xyz", with a search field.
- **Long name/bio:** wrap to two lines with `text-wrap: balance`, and truncate the bio at 160 characters with "More".

**References:**
- GitHub profile docs [GHP1];
- Read.cv [RC1][RC2];
- Strava profile [SV1];
- Lichess activity feed [LI1];
- react-activity-calendar [AC1];
- Kibo contribution graph [KB1];
- Primer Timeline [P1];
- Satori [SA1];
- GitHub OG framework [GHO1];
- OG caching [GHO2].

---

## 11. Uniform checklist per page (the review gate)

| Page | Template | Primary action | URL state | Light capture | Phone capture | Empty state | Error state | No zero tiles |
|---|---|---|---|---|---|---|---|---|
| Problems | T1 | Pick one for me | tab, filters, sort | required | required | catalogue-not-ready + no-results | yes | yes |
| Problem sets / set / company | T1 → T3 | Continue (set) / New set (Yours) | tab, set id | required | required | per tab | yes | yes |
| Solve (all three kinds) | T2 | Submit | layout, console tab | required | required (CodeMirror) | n/a | judge busy, offline, not found | n/a |
| Submissions / detail | T1 → T3 | none / Open in editor | filters, id | required | required | first use | yes | yes |
| Contests list | T1 | New contest | tab | required | required | per tab | per-platform note | yes |
| Contest builder | T4 | Publish | section | required | required | one sentence | inline | n/a |
| Contest page / paper / results | T3 / T2 / T3 | Register / Submit paper / — | tab, filter | required | required | pre-start | yes | n/a |
| Workshop / editor | T1 → T4 | New problem / Publish | tab, section | required | required | first use | inline | yes |
| Milestones | T1 + T6 | none | tab, category | required | required | "Next" default | yes | yes |
| Analytics | T6 | Open a problem (empty only) | period | required | required | one sentence | yes | yes |
| Profile own / public | T5 | Edit profile / Follow | tab | required | required | new user | private, not found | yes |

**Shared rules on every row:**
- one `BackButton`, in the top bar only;
- no logo in empty states;
- no "Refresh" buttons;
- no eyebrows;
- the AI float and Dock hidden on T2;
- the content bottom padding is at least the Dock height plus 16 px on other templates, so nothing is covered.

---

## 12. Libraries and licences for these pages

| Need | Package (version checked on npm 2026-12-16) | Licence | Status |
|---|---|---|---|
| Panels | react-resizable-panels 4.27.4 | MIT | installed (^4.24) |
| Tables | @tanstack/react-table 9.3.1 | MIT | installed |
| Filter tokens | bazza/ui `data-table-filter` (shadcn registry) | MIT per ecosyste.ms listing; confirm LICENSE before import [B1] | new |
| URL state | nuqs 2.10.3 | MIT [N1] | new (optional; router search params also work) |
| Test I/O and phone editor | @uiw/react-codemirror 4.25.14, @codemirror/merge 6.13.0 | MIT | merge is new |
| Desktop editor and build diff | monaco-editor 0.58, @monaco-editor/react 4.7 | MIT | installed |
| Activity calendar | react-activity-calendar 3.2.6 | MIT (peer React 18/19) [AC1] | new |
| Sheets, toasts, palette | vaul 1.1.2, sonner 2.0.8, cmdk 1.1.1 | MIT | installed |
| Share image | satori 0.66.1 | **MPL-2.0** (file-level copyleft) [SA1] | optional |
| Editor theme values | Alabaster Dark (Sublime scheme), Vesper | MIT, MIT [T1][T2] | values only |
| Design-only references, no code copied | Lichess (AGPL), Monkeytype (GPL) | copyleft | reference only |

---

## Sources

- [P1] Primer Timeline: https://primer.style/product/components/timeline/
- [P2] Primer loading pattern: https://primer.style/product/ui-patterns/loading/
- [P3] Primer empty states: https://primer.style/product/ui-patterns/empty-states/ ; Blankslate: https://primer.style/product/components/blankslate/
- [V1] Vercel, redesigned search and filtering for runtime logs: https://vercel.com/changelog/redesigned-search-and-filtering-for-runtime-logs ; deployment logs filtering: https://vercel.com/changelog/deployment-logs-filtering-now-available
- [V3] Vercel Geist Empty State: https://vercel.com/geist/empty-state
- [B1] bazza/ui data table filter: https://ui.bazza.dev/docs/data-table-filter ; changelog: https://ui.bazza.dev/changelog ; licence listing: https://awesome.ecosyste.ms/projects/github.com%2Fbazzalabs%2Fui
- [N1] nuqs: https://nuqs.dev/
- [L1] LeetCode Feature Release Notes (403 to fetcher; read via search snippets): https://leetcode.com/discuss/post/5736503/feature-release-notes-by-leetcode-9awg/
- [L2] LeetCode My List help: https://support.leetcode.com/hc/en-us/articles/360011883774-How-to-use-My-List-feature-to-organize-LeetCode-questions-and-manage-my-practice-progress
- [LC3] Blind, runtime variance reports: https://www.teamblind.com/post/stupid-leetcode-runtime-variance-gcmx4rlo ; https://dev.to/ompals/leetcodes-runtime-beats-x-is-x-reliable-3j3j
- [LC4] LeetCode feedback, multiple peaks in runtime distribution: https://leetcode.com/discuss/feedback/1924033/pain-point-and-solutions-multiple-peaks-in-runtime-distribution-from-the-same-solution
- [CF1] Codeforces, show tags for unsolved problems: https://codeforces.com/blog/entry/65302 ; https://codeforces.com/blog/entry/80966
- [CF2] Codeforces sample copy button: https://mirror.codeforces.com/blog/entry/57821
- [CF3] Codeforces, separating virtual participants in standings: https://codeforces.com/blog/entry/123587 ; https://codeforces.com/blog/entry/68686
- [AT1] AtCoder "All Samples At Once" userscript: https://greasyfork.org/scripts/577855-atcoder-all-samples-at-once
- [AT2] AtCoder glossary (AC, WA, TLE, MLE, RE, CE, WJ, WR): https://atcoder.jp/contests/dp/glossary ; https://atcoder.jp/contests/practice
- [K1] Kattis problem-source listing (numeric difficulty with label): https://open.kattis.com/problem-sources/NUS%20Competitive%20Programming
- [K2] Kattis create-contest form (duration, standings, 20-min penalty), via search snippet: https://open.kattis.com/contests/vawphw/languages/cpp
- [KT1] Kattis, how judging works: https://support.kattis.com/support/solutions/articles/79000141262-how-judging-works
- [KT2] Kattis, judgements: https://po.kattis.com/help/judgements ; https://support.kattis.com/support/solutions/articles/79000141261-list-of-possible-judgements
- [D1] DOMjudge scoreboard legend examples: https://tcs.rwth-aachen.de/judge/public/change-contest/71 ; https://acmhk.comp.polyu.edu.hk/contest/2022/Scoreboard-ACMHK2022.pdf ; DOMjudge team manual: https://www.cs.umd.edu/Outreach/hsContest25/domjudge-team-manual.pdf ; first-to-solve with pending: https://github.com/DOMjudge/domjudge/pull/2812
- [D2] Kattis frozen standings example: https://open.kattis.com/contests/rmc21practice/standings
- [GH1] GitHub, A better logs experience with GitHub Actions: https://blog.github.com/news-insights/product-news/a-better-logs-experience-with-github-actions/
- [GH2] GitHub, How GitHub Actions renders large-scale logs: https://blog.github.com/engineering/architecture-optimization/how-github-actions-renders-large-scale-logs/
- [GH3] GitHub, Crafting a better, faster code view (textarea + virtualised overlay, native find): https://blog.github.com/engineering/architecture-optimization/crafting-a-better-faster-code-view/
- [GHP1] GitHub personal profile docs: https://docs.github.com/en/account-and-profile/concepts/personal-profile
- [GHO1] GitHub, A framework for building Open Graph images: https://github.blog/open-source/git/framework-building-open-graph-images/ ; summary: https://www.simonwillison.net/2021/Jun/22/open-graph-images
- [GHO2] OG image caching critique: https://itnext.io/why-githubs-default-social-cards-are-a-ux-anti-pattern-860ebfc0820f
- [CC1] CodeCrafters, debug test failures: https://docs.codecrafters.io/challenges/debug-test-failures ; test runner interface: https://docs.codecrafters.io/contributors/adding-language-support/test-runner-image-interface
- [R1] Replit Jan 2024 changelog (console redesign, persistent history): https://docs.replit.com/updates/2024/01/04/changelog ; panes: https://blog.repl.it/splits ; tabs: https://blog.repl.it/tabs
- [Z1] Zed, new panel system (docks, zoom): https://zed.dev/blog/new-panel-system ; minimal UI stance: https://github.com/zed-industries/zed/discussions/8499
- [M1] Monaco IDiffEditorOptions: https://microsoft.github.io/monaco-editor/typedoc/interfaces/editor_editor_api.editor.IDiffEditorOptions.html ; changelog (inline when narrow, 0.42): https://cdn.jsdelivr.net/npm/monaco-editor@0.56.0/CHANGELOG.md
- [M2] Monaco editor repo FAQ (mobile: "No"): https://github.com/microsoft/monaco-editor
- [CM1] CodeMirror reference, @codemirror/merge: https://codemirror.net/docs/ref/#merge ; repo: https://github.com/codemirror/merge
- [CM2] CodeMirror 6 touch support: https://webcf.waybackmachine.org/web/20211102230227/https://codemirror.net/6 ; https://forum.babylonjs.com/t/playground-code-editor-support-for-touch-devices/52171
- [CM3] Arcane PR, CodeMirror on touch, Monaco on desktop: https://gh.r-mj.com/getarcaneapp/arcane/pull/1366
- [CM4] Discourse, editor button bar moved to the bottom on mobile: https://meta.discourse.org/t/composer-button-bar-suggestions/251059
- [T1] Alabaster (MIT): https://github.com/tonsky/vscode-theme-alabaster ; Alabaster Dark scheme: https://cdn.jsdelivr.net/gh/tonsky/sublime-scheme-alabaster@master/Alabaster%20Dark.sublime-color-scheme
- [T2] Vesper (MIT): https://github.com/raunofreiberg/vesper ; theme file: https://cdn.jsdelivr.net/gh/raunofreiberg/vesper@main/themes/Vesper-dark-color-theme.json
- [PT1] Python Tutor (SIGCSE 2013): https://pg.ucsd.edu/publications/Online-Python-Tutor-web-based-program-visualization_SIGCSE-2013.pdf ; UCSD story: https://today.ucsd.edu/story/a-uc-san-diego-tool-teaching-code-to-25-million-is-even-more-critical-in-age-of-ai
- [CS1] Harvard Gazette, Taming the duck: https://news.harvard.edu/gazette/story/2026/09/taming-the-duck-for-starters/ ; Teaching CS50 with AI: https://cs.harvard.edu/malan/publications/V1fp0567-liu.pdf
- [CH1] CodeHelp (Liffiton et al.): https://arxiv.org/abs/2308.06921 ; optional guardrails study: https://arxiv.org/html/2504.11146v1
- [CU1] Cursor forum, Keep/Undo vs Accept/Reject: https://forum.cursor.com/t/did-the-recent-update-change-accept-to-keep/121699 ; https://forum.cursor.com/t/bring-back-per-change-apply-inline-diff-review-you-re-throwing-away-your-best-ux-advantage/160856
- [PG1] Polygon workflow (community): https://codeforces.com/blog/oven2500 ; https://hamzahassanain.github.io/polyman/ ; https://github.com/7oSkaaa/Codeforces-Polygon-Template
- [J1] Code entry UX: https://ux4g.gov.in/components/otp-input ; https://www.twilio.com/en-us/blog/developers/best-practices/otp-input-forms-html ; https://web.dev/articles/sms-otp-form
- [S1] Steam global achievement stats announcement: https://store.steampowered.com/news/2488 ; example: https://steamcommunity.com/stats/1125710/achievements
- [S2] Steam hidden achievements on a profile: https://steamcommunity.com/id/brandon402/stats/900270/achievements
- [E1] Exercism forum, rare vs ultimate badges: https://forum.exercism.org/t/why-are-rare-badges-rarer-than-ultimate-ones/4899
- [SV1] Strava, your profile page: https://support.strava.com/hc/en-us/articles/216917697-Your-Strava-Profile-Page ; trophy case: https://support.strava.com/hc/en-us/articles/216918557-The-Strava-Trophy-Case
- [SV2] Strava progress summary chart: https://support.strava.com/hc/en-us/articles/28437860016141-Progress-Summary-Chart ; 2025 additions: https://www.techradar.com/nz/health-fitness/strava-has-quietly-added-four-2025-upgrades-you-might-have-missed
- [CH2] Chess.com, New and improved stats (overview, compare; 403 to fetcher, via snippet): https://www.chess.com/news/view/new-and-improved-stats
- [LI1] Lichess summer update (profile activity feed): https://play.sah.md/blog/WaRZTikAAD0Q2mzv/lichess-summer-update-part-2 ; changelog: https://www.lichess.org/changelog
- [RC1] Read.cv as a minimal living resume: https://www.hackdesign.org/toolkit/read-cv/
- [RC2] Read.cv style reference: https://styles.refero.design/style/05a7d5bf-1696-49e6-b52c-b7012aa81ae8
- [AC1] react-activity-calendar (MIT): https://github.com/grubersjoe/react-activity-calendar
- [KB1] Kibo UI contribution graph: https://www.kibo-ui.com/components/contribution-graph
- [SA1] Satori (MPL-2.0): https://github.com/vercel/satori
- Kaggle tiers (for the level ladder idea; no profile redesign found): https://en.wikipedia.org/wiki/Kaggle
- Advent of Code (global leaderboard removed 2025; private boards stay): https://adventofcode.com/about ; https://tipa16384.github.io/wkblog/2025/10/big-changes-for-advent-of-code-2025/
- VS Code testing UI (status in gutter and tree; error overlay in editor): https://code.visualstudio.com/docs/debugtest/testing
- Exercism online editor: https://exercism.org/docs/using/solving-exercises/using-the-online-editor
- CodeSandbox new editor with test runner: https://codesandbox.io/blog/a-new-and-improved-editor-powered-by-vs-code-web ; https://codesandbox.io/changelog/2024-07-31-vs-code-web-test-runner-improvements

**Could not read:**
- Lichess pages (403), Chess.com news (403), LeetCode discuss (403): their claims come from search snippets.
- Kattis `/help/*` (404).
- Kaggle `/progression` (empty render).
- Exercism insiders docs (404).
- GitHub repos through `gh api`: not enabled for this session. Licences were checked on npm and via jsDelivr instead.
- The Kibo UI licence was not confirmed.
