# 03 — Learn: home, courses, subjects, the reader, every figure, languages, AI courses and Engineering

Plan file 03 of the Nexora Ink redesign. It tells the build agent exactly how to rebuild every
learning surface of NexoraGuru, page by page and state by state.

- **Binding:** `docs/redesign/00-decisions.md` ("Nexora Ink"). Where this file and 00 differ, 00 wins.
- **Research it is built on:** `research/03-learning.md`, `research/12-animation-diagrams.md` (the
  figure grammar, binding by D29), `research/15-learn-pages.md`, `research/02-shell-home.md` §2–3,
  `research/10-premium-features.md`. `research/18-critic-gaps.md` did not exist when this was written;
  if it appears later, read it and fix any conflict it names before building.
- **Shell and kit:** the app frame (sidebar 248/56/hidden, top bar 48px, phone tab bar, ⌘K, the
  `<Icon>` wrapper, `PageHeader`, the regenerated `components/sc` kit, `lib/mutate.ts`, `lib/undo.ts`,
  `<Delayed>`, the `<ViewTransition>` outlet, the Nexora Ink Shiki theme) comes from the foundation and
  shell plan files (`docs/redesign/01-*.md`, `02-*.md`). This file **uses** them. If one is not built
  yet when you reach a step here, build the piece exactly as described in §A of this file and put it
  where the foundation plan says it lives, so nothing is built twice.

---

## How to use this file

1. Read §0 (rules for this area) and §A (shared learning parts) first. Build §A before any page.
2. Then build in the order of §Z (the build order). One pull request per numbered PR in §Z.
3. Every part below has the same shape: **Job · Today · Target layout · Parts · Features · States ·
   Motion · Accessibility · Data and API · Build steps · Done when.**
4. Before each pull request: `npm test`, `cd client && npx tsc -b`, `cd client && npx oxlint src`,
   `cd client && npx vite build`, and the site crawl (`node scripts/site/crawl.cjs` against a local
   server signed in as the owner). For figure work also run `node --test tests/nexora-motion*.test.js`.
5. Never commit to `main`. Branch, open a pull request, wait for green CI, squash-merge. Say in the
   pull-request body which published component each piece came from (AGENTS.md "Research first").

### Ask the owner before you start (open questions)

Collected in §Y at the end. None of them blocks §A or the reader; ask them in your first message.

---

## 0. Rules for every learning surface

These come from 00 and the research. They apply to every part below and are not repeated.

### 0.1 Tokens used in this file

All names are from 00 §3 and `research/08` §4. Never write a raw colour, size or duration.

| Group | Tokens |
|---|---|
| Colour | `--bg`, `--surface-1`, `--surface-2`, `--surface-3`, `--hair`, `--edge`, `--text`, `--text-2`, `--text-3`, `--link`, `--stop`, `--ok`, `--warn`, `--err`, `--primary`, `--on-primary`, `--selection`, `--stage` |
| Type | `--t-cap` 12/16, `--t-sm` 13→14/20, `--t-ui` 16/24, `--t-read` 17→18/28→30, `--t-h4` 18→21, `--t-h3` 20→24, `--t-h2` 23→28, `--t-h1` 28→38, `--t-display` (never in this area) |
| Faces | `--font-ui` (Inter 4, `cv05 cv11 ss03`, `tnum` on figures), `--font-read` (Newsreader, opsz), `--font-code` (JetBrains Mono) |
| Space | `--s1` 4 · `--s2` 8 · `--s3` 12 · `--s4` 16 · `--s5` 24 · `--s6` 32 · `--s7` 48 · `--s8` 64 · `--s9` 96 |
| Radius | `--r-xs` 4 (chips, tags, inline code) · `--r-sm` 8 (buttons, fields, cards, tiles, code blocks) · `--r-md` 12 (sheets, dialogs, popovers) · `--r-full` (avatars, the stop) |
| Lines | `--hair` 1px rows only · ink line 1.5px in `--text` · the stop 6px (8px at display size) · focus 2px `--link`, offset 2px |
| Motion | `--d-press` 110 · `--d-hover` 150 · `--d-page` 160 · `--d-menu` 220 · `--d-dialog` 280 · `--d-max` 400 · `--d-sheet` 400 · `--ease-enter` · `--ease-move` · `--ease-sheet` · `--ease-out` · `--ease-in` |
| Frame | `--sidebar` 248 · `--rail` 56 · `--topbar` 48 · `--tabbar` 56 · `--read-max` 680 · `--content-max` 1280 |
| Shadows | light: `--shadow-1` on cards, `--shadow-float` on floating parts; dark: none, elevation is the next surface step, plus `inset 0 1px 0 rgb(255 255 255/.04)` on surface-3 only |

Every box also carries `border: 1px solid transparent` (D12) so Windows High Contrast draws it.

### 0.2 The line and the stop in learning (how D1 and D20 apply here)

| Where | The ink line (1.5px, `--text`) | The stop (6px `--stop` dot) |
|---|---|---|
| Reading progress | 2px line across the top of the reader (2px is the one exception: it must read at a glance), filled to the share read | sits at the leading end of the line: "you are here" |
| Lesson lists (rail, subject contents) | 1.5px vertical line left of the current lesson | beside the current lesson's number |
| Figure scrubber | the played part of the track | above the current step's tick: "this step" |
| End block | drawn across the block **once**, at the moment the lesson is earned (D20, the only pen moment in this area) | placed at the end of the line: "done" |
| Course index | the per-subject progress rule | none (the stop is never decoration) |

The stop appears **only** for those meanings. It is never a bullet, a badge or a status dot.

### 0.3 The seven page templates

From `research/15` §1. Every page in this file names its template.

| Template | Used by | Desktop ≥1024 | Phone 360–430 |
|---|---|---|---|
| **T1 Index** | Courses index, Explore, Tutorials, Guided paths, AI courses home, Languages home, Engineering home, GATE → Lessons | `PageHeader`, optional Continue line, filter row, groups of `IndexRow`s; max width 1120px; two columns of rows at ≥1280px | one column of rows; filters fold into one "Filter" sheet |
| **T2 Book** | subject page, one AI course, one path, skill page | header + `ReadingLine` + one primary; underline tabs; tab content; no chart above tabs | same order; tabs scroll sideways with an edge fade; Continue becomes a sticky bottom bar |
| **T3 Reader** | DSA lessons, notes lessons, languages lessons, AI lessons, tutorials | three columns: lesson rail (folds), 680px column, "On this page" (folds) | one column; slim sticky strip; rail and TOC are bottom sheets |
| **T4 Stage** | Engineering lesson player | T3 plus a sticky stage beside the text at ≥1280px | stage inline, with "Pin stage" |
| **T5 Workbench** | Courses Map, Design Studio, Motion lab, Engineering gallery | full-bleed canvas, left inspector, top strip, right sheet | read-only view with one "Best on a larger screen" line |
| **T6 Flow** | Welcome, placement check intro | one 560px column, "1 of 3", one primary per step, Skip top right | same, primary pinned to the bottom |
| **T7 Ledger** | Engineering studio, health, staff tables | header, underline tabs, a plain data table on the page surface | stacked rows |

### 0.4 Shared states (every template draws all of these)

| State | Rule |
|---|---|
| Loading < 150 ms | nothing |
| Loading 150 ms – 10 s | `<Delayed ms={200} min={400}>` then a skeleton that mirrors the real layout exactly (Vercel guidelines — https://vercel.com/design/guidelines). Warm cache: no skeleton at all |
| Loading > 10 s | a progress line with an estimate (judge runs, uploads) |
| Empty (first use) | one 20px quiet glyph, one sentence, one action (Primer Blankslate — https://primer.style/product/ui-patterns/empty-states/) |
| No results | the query in quotes, one suggestion, a "Clear" link |
| Error | the specific message inline, plus **Retry**; never a toast (D36) |
| Offline | cached copy plus a muted line "Saved copy · 2 h ago"; writes queue and say "Will sync" |
| Signed out | read-only; one quiet line "Sign in to keep your progress" with a link to `/auth` |
| Slow network | after 3 s on a write, the button keeps its label and adds a spinner; after 10 s "Still saving…" |
| Permission denied (staff pages) | "This page is for staff." plus a link Home |
| Draft (staff) | the word "Draft" as text in the crumb, never a coloured chip |
| Done | a check glyph and muted text; never confetti |

### 0.5 Global keys in learning (registered in the voice Action Graph, so ⌘K, `?` and voice agree)

| Scope | Keys |
|---|---|
| Lists (index rows, subject contents, Explore) | `j`/`k` move, `Enter` open, `o` open in new tab, `s` save, `/` focus search |
| Reader | `j`/`k` next or previous section, `[` / `]` fold panels, `\` both, `f` focus, `h` highlight, `n` note, `r` listen, `t` cycle the time-left strip, `,` / `.` previous or next page, `?` shortcuts |
| Figure with focus | `←`/`→` step, `Space` play/pause, `Home`/`End`, `PageUp`/`PageDown` 5 steps, `,`/`.` frame by frame, `0`–`9` tenths, `p` pop out, `F` full screen, `Esc` leave |
| Engineering stage | figure keys plus `1`–`4` switch view (Browser, Wire, Server, Code) |

Single-key shortcuts obey Settings → Keyboard → "Use single-key shortcuts" (GitHub's pattern —
https://docs.github.com/en/get-started/accessibility/keyboard-shortcuts). Match `e.key`, not `e.code`.

### 0.6 What is removed from every learning page

The Dock, the floating AI button, `FeatureFx`, `Sprinkles`, `Specks`, meteors, `BlurFade` on content,
border beams, shine borders, box materials, rank dials (`RankGlyph`, `SubjectRankGlyph`), padlocks
(`Lock` icon in `CourseLesson.tsx`), coloured stream hues (`--cl-tone`, `s.color`, `subject.color`
on `NotesRoot`), lavender buttons, tracked capitals, mono eyebrows, the second boxed back button,
and every icon on a labelled button (D21).

---

## A. Shared learning parts (build these first)

Each lives in `client/src/components/learn-kit/` (new folder) unless noted. Each exports one
component and one CSS file using only §0.1 tokens. They are used by every page below.

### A1. `IndexRow` (`components/learn-kit/IndexRow.tsx`)

- **Job**: one row in any contents list: number, title, one line, facts, state.
- **Today**: lists are slabs (`cl-subject ui-solid`), cards with icon tiles (`xp-card`), or ad-hoc rows.
- **Target layout**:
  ```
  desktop (row 56–72px tall, grid 48px | 1fr | auto | 24px)
  1.4   Process states, the PCB and context switching      22 min · 5 checks    ◐
        One process, five states, and what the kernel saves.
  ─────────────────────────────────────────────────────────── (hairline between rows)
  phone (row ≥ 64px, grid 32px | 1fr | 20px)
  1.4  Process states, the PCB and context…?  → never truncate: wrap to 2 lines
       22 min · 5 checks                                   ◐
  ```
  Number: `--t-sm` Inter `tnum`, `--text-3`. Title: `--t-ui` 500 `--text` (Newsreader 500 at `--t-h4`
  when `variant="book"` on subject pages). Line: `--t-sm` `--text-2`, max 2 lines. Facts: `--t-sm`
  `tnum` `--text-3`, right-aligned. Padding `--s3` vertical, `--s4` horizontal on phone 0.
- **Parts**: `Item` from `components/sc/item.tsx` as the base; `StateGlyph` (A2); `HoverCard` from
  `components/sc/hover-card.tsx` for the optional preview; `ContextMenu` from `components/sc/context-menu.tsx`.
- **Features**: whole row is one link (title is the accessible name); `onPointerEnter` + 200 ms →
  `prefetchRoute` + first API call (research/10 §2.3); context menu: Open, Open in new tab, Copy link,
  Save; long-press on touch opens the same menu; optional `preview` prop shows a 500 ms hover card
  (Wikipedia Page Previews timing — https://phabricator.wikimedia.org/T215420); `muted` prop for
  "not written yet" (no link, `--text-3`).
- **States**: skeleton row = number block 16×12, title bar 60% width, line bar 40%; muted; done (check
  glyph + `--text-2` title); current (ink line + stop, §0.2).
- **Motion**: hover background `--surface-2` in `--d-hover` `--ease-out`; no movement. Reduced motion: same.
- **Accessibility**: `<li>` in an `<ol>`; link name = title; facts in `aria-describedby`; state glyph
  has `aria-label` ("finished", "4 of 9 read"); row ≥ 44px on touch.
- **Data and API**: none (props only).
- **Build steps**:
  1. Create `IndexRow.tsx` and `index-row.css`.
  2. Props: `n?: string; title: string; to?: string; line?: string; facts?: ReactNode; state?: 'none'|'part'|'done'|'current'; muted?: boolean; preview?: () => ReactNode; variant?: 'ui'|'book'`.
  3. Add a `j`/`k` roving focus helper `useRowKeys(listRef)` in `components/learn-kit/useRowKeys.ts`.
- **Done when**: axe 0; light/dark/360 screenshots in the PR; no sideways scroll; wraps instead of
  truncating at 360px with a 60-character title.

### A2. `StateGlyph` (`components/learn-kit/StateGlyph.tsx`)

- **Job**: the one way to show lesson/skill state.
- **Today**: hollow circles, circled numbers, filled pills, `CheckCircle2`, coloured dots.
- **Target layout**: 16px SVG, 1.5px stroke in `--text-3`: empty ring ○ = not started; half-filled ◐
  in `--text-2` = part read; check ✓ in `--text-2` = done; ring + 6px `--stop` dot inside = current.
- **Parts**: inline SVG (no icon pack: these are Nexora Line glyphs).
- **Features**: `title` tooltip with the fact ("4 of 9 pages read").
- **States**: the four above.
- **Motion**: none.
- **Accessibility**: `role="img"` + `aria-label`.
- **Data and API**: none.
- **Build steps**: 1. Create the component. 2. Replace `cl-dot`, `nr-mini-dot`, `notes-tree-n` circles and `CheckCircle2` uses in `learn/ui/TopicPage.tsx`.
- **Done when**: no other state glyph remains in `client/src/learn`, `client/src/gate/notes`, `components/courses`, `components/nexus` (grep `CheckCircle2|cl-dot|nr-mini-dot`).

### A3. `ReadingLine` (`components/learn-kit/ReadingLine.tsx`)

- **Job**: one line that says where you are in a course, plus the one primary.
- **Today**: subject page shows a 380px bar with "0 of 36 lessons done · 0% · 0 of 36 skills mastered" (three numbers, one fact) above a lavender button.
- **Target layout**:
  ```
  desktop:  12 of 36 lessons · next: Process states · 22 min         [ Continue ]   ⋯
  phone:    12 of 36 lessons · next: Process states
            [            Continue            ]   (full width; sticky bottom bar once scrolled off)
  ```
  Text `--t-sm` `tnum` `--text-2`; "next:" title in `--text`. Under it a 1.5px ink rule
  filled to the share done, max 320px, track in `--hair`.
- **Parts**: `Button` (`components/sc/button.tsx`, variant `primary`, ink fill per D5); `DropdownMenu` for ⋯.
- **Features**: Continue opens the **exact place** (anchor + fraction, §E14); ⋯ holds secondary links
  (Search questions, Past GATE questions, Share, Show map); the sticky bar uses
  `IntersectionObserver` on the inline button.
- **States**: not started ("36 lessons · about 18 h" and the button says **Start**); finished ("All 36
  lessons done · Review mistakes →", no primary); signed out (line hidden, **Start** stays); loading
  (one 14px bar 50% width).
- **Motion**: sticky bar slides up 8px + fades in `--d-menu` `--ease-enter`; out `--ease-in` 160 ms.
  Reduced: fade only, 120 ms.
- **Accessibility**: the rule is `aria-hidden`; text carries the fact; sticky bar is a `<div role="region" aria-label="Continue">`; it never covers focus (`scroll-padding-bottom: calc(var(--tabbar) + 72px)`).
- **Data and API**: props from the page.
- **Build steps**: 1. Create the component. 2. Use it on Home (§B1), subject pages (§D), AI course pages (§J), Engineering home (§K1).
- **Done when**: on a 360px phone the sticky bar sits above the tab bar and never covers text with focus.

### A4. `ChapterFold` (`components/learn-kit/ChapterFold.tsx`)

- **Job**: a chapter heading that folds its lessons, used in subject Lessons tab and the reader rail.
- **Today**: `SubjectBook.tsx` prints every chapter open inside a slab; the reader rail lists ~40 rows.
- **Target layout**: heading row 40px: chapter number `tnum` `--text-3`, title `--t-ui` 500, right side "4 / 9" `tnum`; chevron 16px Lucide `chevron-right` rotating 90°. Lessons are `IndexRow`s indented `--s6`.
- **Parts**: `Collapsible` (`components/sc/collapsible.tsx`, Base UI).
- **Features**: the chapter in progress opens by default; completed chapters start folded (Open edX
  FC-0046 — https://openedx.atlassian.net/wiki/spaces/OEPM/pages/3781754910); open state remembered per
  subject in `localStorage` key `nx.fold.<subject>`; "Expand all / Collapse all" in the tab's ⋯.
- **States**: loading (3 heading skeletons); chapter with no written lessons ("Being written", muted, still opens to show planned titles muted).
- **Motion**: height via Base UI `--collapsible-panel-height` transition `--d-menu` `--ease-move`; chevron rotate same. Reduced: no height animation.
- **Accessibility**: trigger is a `<button aria-expanded aria-controls>`; heading level h3 inside the tab.
- **Data and API**: props.
- **Build steps**: 1. Create component. 2. Use in `components/nexus/SubjectBook.tsx` and the reader rail (§E2).
- **Done when**: keyboard Enter/Space toggles; screen reader reads "Chapter 2, Processes, 4 of 9, collapsed".

### A5. `ToolRow` (`components/learn-kit/ToolRow.tsx`)

- **Job**: the reader's tools as text buttons, at most four visible, the rest under ⋯.
- **Today**: `nr-meta-actions` is six unlabelled icons plus a finish pill (`NotesLessonPage.tsx` lines ~400–430; `ReaderTools.tsx`).
- **Target layout**: `Listen · Highlight · Save · ⋯` as ghost text buttons, height 32px, `--t-sm` 500
  `--text-2`, gap `--s1`, hover `--surface-2`, radius `--r-sm`. No icons (D21). On phone the whole row
  folds into the strip's ⋯.
- **Parts**: `Button` ghost; `DropdownMenu` (Base UI Menu) for ⋯ with rows: Reading language ›, Translate
  (on-device) ›, Focus `f`, Reading width ›, Print, Explain this lesson (video), Copy link, Report a problem,
  Keyboard shortcuts `?`. Each row shows its key in a `Kbd` (`components/sc/kbd.tsx`).
- **Features**: `Save` toggles the bookmark optimistically via `mutate()` with Undo; `Highlight` arms
  highlight mode (also `h`); `Listen` opens the read-aloud bar (§E12).
- **States**: signed out (Highlight and Save say "Sign in to …" in a tooltip and link to sign-in);
  Translate hidden when unsupported (§E13).
- **Motion**: menu opens with no animation (Raycast/Kowalski rule, research/10 §3.1).
- **Accessibility**: `role="toolbar"` with roving tab index; `aria-pressed` on Save and Highlight.
- **Data and API**: bookmark: `PUT /api/gate/me/notes-progress/:subject/:lesson` (`bookmarked`) for notes; `POST /api/learn/progress` for DSA pages.
- **Build steps**: 1. Create component. 2. Delete `components/reader/ReaderTools.tsx` after moving width and focus into the menu. 3. Fold `LanguageMenu.tsx` into the menu's "Reading language" submenu.
- **Done when**: no icon-only control remains in the reader header; every tool reachable from ⌘K.

### A6. `PageStepper` (`components/learn-kit/PageStepper.tsx`)

- **Job**: move between the pages of one lesson (DSA lessons have up to 24).
- **Today**: chapter dots "o-o-o-O-o" with no labels (`ChapterTrail dotsOnly`); "Page 1 of 24" slab on phone.
- **Target layout**: `‹  3 / 24  ›` — two 32px icon buttons (Lucide chevrons, labelled) and a text
  button "3 / 24" in `tnum` that opens a popover list of the pages (`IndexRow`, max-height 60vh).
- **Parts**: `Button` ghost icon; `Popover` (`components/sc/popover.tsx`).
- **Features**: `,` / `.` keys; prefetch next and previous page on mount; the URL is the page (`/courses/dsa/arrays/what-an-array-is`).
- **States**: first page (‹ disabled with `aria-disabled` and tooltip "First page"); last page (› becomes "Finish ›" scrolling to the end block).
- **Motion**: none; the page change uses the `<ViewTransition>` main-column fade (D19).
- **Accessibility**: `nav aria-label="Pages in this lesson"`; popover list `role="listbox"`.
- **Data and API**: from `useTopic`.
- **Build steps**: 1. Create component. 2. Replace `ChapterTrail` in the reader header; keep `ChapterTrail.tsx` only if another page uses it (grep), else delete.
- **Done when**: works with keyboard only; popover closes on Esc and returns focus.

### A7. `EndBlock` (`components/learn-kit/EndBlock.tsx`)

- **Job**: the end of every lesson: recap, checks, the earned finish, next.
- **Today**: `nr-done` repeats the status pill; `EndOfLesson.tsx` shows dots and next/prev; the finish pill also sits at the top.
- **Target layout**:
  ```
  ─────────────────────────────────────────────── (hairline)
  Check yourself                               2 of 5 answered
  [ check question 3 … ]                         (A8)
  ───────────────────────────────────────────────
  To finish: answer 3 more checks.               (--t-sm --text-2, live region)
  [ Finish lesson ]                              (primary, disabled with reason until earned)
  Next  Kernel modes and system calls · 14 min  →   (IndexRow-like link, --t-ui)
  Previous  Process creation                          (quiet link)
  ```
  Width 680px (the column). Spacing `--s7` above, `--s5` between groups.
- **Parts**: `Button` primary; A8 `CheckQuestion`; `IndexRow` for next.
- **Features**: "done only when earned" (AGENTS.md): the button stays disabled with the reason in text
  until the server's rule is met (read to the end + `CHECKS_TO_FINISH` checks); on press it sends
  `completed: true`; **not optimistic** (the server decides, research/10 §2.1); on 409 it shows the
  server's reason inline. After earned: "Finished on 14 Dec · Read again · Mark as not done" (unmark
  stays, AGENTS.md). "Practise this: 6 problems →" link when the lesson has problems.
- **States**: not read yet ("Read to the end and answer 5 checks to finish"); read, checks left; earned
  but not pressed — the server marks done itself on the earning step, so this state shows **Finished**
  at once; done; no checks in lesson ("Read to the end to finish"); signed out ("Sign in to keep your
  progress", button hidden); offline (answers queue; "Will sync when you're back online").
- **Motion**: **the earned moment** (D20): when the server confirms done, a 1.5px ink line draws
  left→right across the block's top hairline in 700 ms `--ease-move` (SVG `stroke-dashoffset`), then
  the 6px stop appears at its end with a 120 ms fade. Once per lesson, never on revisit. Reduced
  motion: line and stop appear with a 120 ms fade.
- **Accessibility**: `section aria-labelledby="end-title"`; the reason is `aria-live="polite"`; the
  disabled button uses `aria-disabled="true"` (stays focusable) with `aria-describedby` → reason.
- **Data and API**: notes: `PUT /api/gate/me/notes-progress/:subject/:lesson` (existing, 409 on early
  complete); DSA: `POST /api/learn/progress` (`item`, `status`); engineering: `POST /api/engineering/lessons/:id/complete`.
- **Build steps**: 1. Create component. 2. Replace `nr-done`, `completeBtn` (in `NotesLessonPage.tsx`) and `components/reader/EndOfLesson.tsx`. 3. Remove the top finish pill and `nr-finish` CSS from `styles/reader.css`. 4. Keep the existing server rule untouched.
- **Done when**: `tests/password-reset.test.js` unaffected; existing notes-progress tests still pass; a
  manual run shows the pen line only once per lesson.

### A8. `CheckQuestion` (`components/learn-kit/CheckQuestion.tsx`)

- **Job**: one check question inside a lesson (choice, numeric, or short code output).
- **Today**: `learn/ui/QuestionCard.tsx` (DSA) and the notes `practice` renderer in `gate/notes/render/` draw their own cards with coloured right/wrong fills.
- **Target layout**: a flat block on `--surface-1` (radius `--r-sm`, padding `--s5`): "Check 3 of 5"
  `--t-cap` `--text-3`; stem in `--font-read` `--t-read`; options as full-width rows 48px with a 16px
  radio ring and the letter A–D in `tnum`; **Check** button (secondary, ghost outline using `--edge`);
  after answering: the chosen row gets a 1.5px left ink line and a word ("Right." in `--ok` with a
  check glyph, or "Not quite." in `--err` with an × glyph), then the explanation in `--font-read`
  under a hairline. "Hint" opens a `Collapsible`.
- **Parts**: `RadioGroup` (`components/sc/radio-group.tsx`), `Button`, `Collapsible`.
- **Features**: keys `a`–`d` choose, `Enter` checks; answers count toward finish **right or wrong**
  (AGENTS.md); answers queue offline; numeric questions accept "42.5" with tolerance from the data;
  voice ("B chuno") through the existing action registry.
- **States**: unanswered; answered right; answered wrong (retry allowed, counted once); loading
  (skeleton of stem + 4 rows); error ("Couldn't save your answer · Retry").
- **Motion**: the result word fades in 150 ms; no colour flash, no shake.
- **Accessibility**: `fieldset` + `legend` = stem; result `aria-live="polite"`; colour never alone.
- **Data and API**: the existing answer endpoints used by `QuestionCard.tsx` and the notes practice
  renderer (check each before changing; do not change the server rule).
- **Build steps**: 1. Create component with the shared look. 2. Make `QuestionCard.tsx` and the notes practice block render through it (keep their data logic). 3. Remove green/red fills from `learn/learn.css` and `gate/notes/notes.css`.
- **Done when**: both DSA and notes lessons show identical check blocks in light and dark.

### A9. `Figure` shell (`client/src/motion/Figure.tsx`)

The frame for every Nexora Motion figure, dry-run panel and code runner. Fully specified in §G2.

### A10. `CodeBlock` (`components/learn-kit/CodeBlock.tsx`)

- **Job**: every read-only code sample in lessons, editorials, notes and the languages course.
- **Today**: an in-house tokenizer (`learn/engine/code.ts`), `CodeTabs.tsx` pill tabs, varied frames.
- **Target layout**: flat surface `--surface-2` (dark) / `--surface-2` (light), radius `--r-sm`, no
  outline. Header row 32px: file name or language in `--t-cap` `--text-3` left; **Copy** text button
  right (shown on hover/focus on desktop, always on touch). Body: JetBrains Mono 14.5px/1.6 (13.5px
  on phone), ligatures off, padding `--s4`. Horizontal scroll inside the block only.
- **Parts**: Shiki 4.6.1 (MIT — https://github.com/shikijs/shiki) with the **Nexora Ink** theme pair from
  the foundation plan (D30), `defaultColor: false`, switched on `[data-theme]`
  (https://shiki.style/guide/dual-themes); `@shikijs/transformers` 4.6.1 (MIT) for
  `[!code highlight]`, `[!code focus]`, `[!code ++]`/`[!code --]`, `[!code word:x]`
  (https://shiki.style/packages/transformers); `CopyButton` from the foundation kit.
- **Features**: line highlight = 8% `--text` band + 2px `--link` gutter bar (same as the figure code
  panel); diff = `+`/`−` gutter glyphs + 6% tint (`--ok` add, `--err` remove); focus = other lines at
  40% opacity (no blur); "Open in Solve" in the context menu for runnable samples; `translate="no"`.
- **States**: loading (monospace skeleton lines with exact height, zero layout shift: Shiki runs in a
  worker and the plain text renders first, then tokens swap in); highlighter failed (plain text, no message).
- **Motion**: none.
- **Accessibility**: `<pre tabindex="0" aria-label="Code: C++">` so keyboard users can scroll it; Copy announces "Copied" politely.
- **Data and API**: none.
- **Build steps**:
  1. `npm install --prefix client shiki@4.6.1 @shikijs/transformers@4.6.1` (both MIT; confirm the LICENSE in the repo before installing).
  2. Create `client/src/lib/shiki.ts`: a lazy singleton `getHighlighter()` with only the 7 course languages + bash, json, sql, html, css; load in a worker (`client/src/lib/shiki.worker.ts`).
  3. Create `CodeBlock.tsx`; replace uses of `learn/engine/code.ts` rendering in `learn/ui/Blocks.tsx`, `learn/ui/CodeTabs.tsx`, `gate/notes/render/*` code nodes.
  4. Keep `code.ts` only for line-to-step mapping (`@step` tags) used by the figure code panel.
- **Done when**: the first-route JS budget (≤170 KB brotli) is unchanged because Shiki loads only on pages with code; no CLS when tokens arrive.

### A11. `SyncedLangTabs` (`components/learn-kit/SyncedLangTabs.tsx`)

- **Job**: choose the programming language once; every code block, lab and figure follows.
- **Today**: `CodeTabs.tsx` stores `nexora:learn-lang`; `PlLangPicker.tsx` has its own menu; no sync across blocks on one page.
- **Target layout**: one row of text tabs `C · C++ · Java · Python · JS · Go · Rust` at the top of a code
  block, height 32px, `--t-sm`; active = `--text` with a 2px `--text` underline; others `--text-3`. No pills, no logos.
- **Parts**: `Tabs` (`components/sc/tabs.tsx`, Base UI) with `variant="underline"`.
- **Features**: a `syncKey` store (`lib/langStore.ts`, `useSyncExternalStore`) under `localStorage` key
  `nx.lang` (migrate `nexora:learn-lang` once), synced to `POST /api/settings` key `code_lang` so it
  follows the person across devices; Starlight's synced tabs behaviour (https://starlight.astro.build/components/tabs/):
  changing one changes all on the page **without moving the scroll position** (measure the clicked
  tab's offset before and after, then `scrollBy` the difference).
- **States**: language missing for this sample ("Not in Go" muted tab, disabled with tooltip).
- **Motion**: underline slides `--d-hover` `--ease-move`; reduced: jumps.
- **Accessibility**: Base UI tabs semantics; arrow keys move; `Home`/`End`.
- **Data and API**: `GET/POST /api/settings` (existing).
- **Build steps**: 1. Create `lib/langStore.ts`. 2. Create component. 3. Replace tabs in `CodeTabs.tsx`, `LabBlock.tsx`, `PlLangPicker.tsx` (`PlLangMenu`), and the DSA figure code panel.
- **Done when**: switching Python in one block switches all blocks and the page does not jump.

### A12. `Notebook` sheet (`components/learn-kit/Notebook.tsx`)

Specified in §E11 (highlights and notes).

### A13. `LocalMap` (`components/courses/LocalMap.tsx`)

Specified in §C2 (the Map tab); reused by "Show map" on subject pages.

### A14. `CoachPopover` (`components/learn-kit/CoachPopover.tsx`)

- **Job**: a short, step-by-step hint attached to one part of the screen (Design Studio guide, first-run hints).
- **Today**: the Design Studio guide is a slab with Back/Next/Close above the canvas.
- **Target layout**: `Popover` 320px wide, radius `--r-md`, `--surface-3`, padding `--s4`; "1 of 6"
  `--t-cap` `--text-3`; one sentence `--t-sm`; buttons "Back" (ghost) and "Next" (secondary); ✕ close.
- **Parts**: `Popover` (Base UI) anchored to a target element by `data-coach="<id>"`.
- **Features**: steps defined as data; remembered as done per person (`localStorage nx.coach.<id>`); "Show the guide again" in the page's ⋯.
- **States**: target missing (skip that step).
- **Motion**: opens 220 ms fade + 4px rise; between steps moves with no tween. Reduced: fade.
- **Accessibility**: `role="dialog" aria-modal="false"`; focus moves into it; Esc closes.
- **Data and API**: none.
- **Build steps**: create; use in §K5 and the reader's first-open hint (§E1).
- **Done when**: keyboard-only users can step through and close it.

### A15. `HoverPreview` (`components/learn-kit/HoverPreview.tsx`)

- **Job**: a small preview of a lesson, concept or prerequisite when the pointer rests on its link.
- **Target layout**: `HoverCard` 320px, `--surface-3`, radius `--r-md`: title `--t-ui` 500, one line, "22 min · 5 checks", state glyph.
- **Features**: 500 ms open, 150 ms close grace, instant swap between neighbours (research/10 §4.1); never on touch; data loads through the same prefetch as A1.
- **States**: loading (two text skeleton lines inside the card); error (card not shown).
- **Accessibility**: the link works without it; content is also reachable by focus (`openOnFocus`).
- **Build steps**: create on `components/sc/hover-card.tsx`; use for "Needs:" links (§J), prerequisite links (§E3), Explore rows.
- **Done when**: no preview opens on touch devices (`(hover: hover)` check).

### A16. `TimeLeft` strip (`components/learn-kit/TimeLeft.tsx`)

Specified in §E15.

---

## B. Entry pages

### B1. Home (`/hub`, `pages/HubPage.tsx`)

- **Job**: take the member straight back to what they were doing, then show what is due, as facts.
- **Today** (`d_hub.png`, `p_hub.png`, `HubPage.tsx`):
  - "Good evening, vowner" uses the handle; four chips (streak, "Lv 1 · Bit", "0/3 today", Sync).
  - A drifting-speck hero slab (`hb-hero has-sprinkles`, `Sprinkles`, `FeatureFx`) holds a second slab "Animation of the moment" (`LiveFigure`, `Spotlight`).
  - "Daily quests", seven day tiles, "Rank progression" XP card, "Quick launch" tiles that repeat the Dock.
  - Four tabs of extra panels ("for-you", "library", "activity", "workspaces"); "Something to explore… Shuffle" gives random picks.
  - Three levels of slab; on phone the chips wrap to two rows before any content.
- **Target layout** (one calm column, max width 1120px; from `research/02` §2.3 and `research/15` §2):
  ```
  DESKTOP ≥1024 (inside the shell; main column 1120 max, page margin 48/64)
  Good evening, Aarav                                    Tue 16 Dec · GATE in 47 days
  (h1 --t-h1 Inter 600)                                  (--t-sm --text-3, right)
                                                                     ↕ --s7
  ┌ Continue  (the page's one solid surface: --surface-1, r 8, pad 24) ──────────────┐
  │ Operating Systems › Process states                         Section 3 of 18       │
  │ "What the kernel saves when it switches processes."  (--font-read --t-read)      │
  │ ━━━━━━━━━━━━●───────────────────────────  22 min left        [ Continue ]        │
  │ Also in progress: DSA › Binary search (4 of 9) · GATE 2019 mock (paused, 41 min) │
  └──────────────────────────────────────────────────────────────────────────────────┘
                                                                     ↕ --s7
  Today                                                   (h2 --t-h3 600)
  ○  Review queue · 14 cards due                              about 9 min   ›
  ○  Question of the day · Computer networks · 2 marks        about 4 min   ›
  ○  Next in your plan · Deadlock avoidance                   18 min        ›
  ───────────────────────────────────── (hairlines between rows, no cards)
                                                                     ↕ --s7
  Your week                                   (7 columns | 5 columns)
  [ 12-week activity grid, ink scale ]        Lessons      12
  Active 5 of the last 7 days                 Questions    48 · 71% right
                                              Time         6 h 10 m
                                              This week    5 of 7 study days
                                                                     ↕ --s7
  Pick up                                     (3–4 recent rows: lessons, subjects, problems)
  From people                                 (only when something exists; max 3 rows)

  PHONE 360–430 (16px gutters)
  Good evening, Aarav
  Tue 16 Dec · GATE in 47 days
  ┌ Continue ─────────────────┐
  │ OS › Process states        │
  │ ━━━━●──────  22 min left   │
  │ [       Continue        ]  │
  └────────────────────────────┘
  Today  (rows)
  Your week (grid shows last 8 weeks; stat lines under it)
  Pick up
  [tab bar]
  ```
  When Continue scrolls off on phone, a sticky "Continue · Process states" bar sits above the tab bar.
- **Parts**:
  - `PageHeader` (foundation kit) with greeting h1 and the date line (no chips).
  - Continue: one `Card` (`components/sc/card.tsx`) — the only solid surface; `ReadingLine` (A3) inside; `Button` primary.
  - Today, Pick up, From people: `IndexRow` (A1) lists.
  - Week grid: `react-activity-calendar` v3 (MIT — https://github.com/grubersjoe/react-activity-calendar), 4 levels of `--text` at 12/28/52/80% on `--surface-2`; stat lines in Inter `tnum`; changing numbers with NumberFlow (`@number-flow/react`, MIT, D42).
  - Monogram, never the cartoon avatar (D22), if a picture shows at all (it does not on Home).
- **Features**:
  - **Continue holds the exact place**: lesson + section + time left, from the reading-position sync (§E14); "on your phone, 2 h ago" when the last place came from another device.
  - "Also in progress" (max 2) from `alsoInProgress()` in `components/today/today-data.ts`.
  - **Today** is ordered by the member's plan, never shuffled (Khan unit missions — https://support.khanacademy.org/hc/articles/46056261189773): plan item, then review due, then the daily GATE question. Rows done today show ✓ and muted text and move to the bottom.
  - Week: "Active 5 of the last 7 days" (D26), no flames, no "at risk". One missed day never resets anything.
  - Keys: `c` Continue, `j`/`k` through Today rows, `g h` comes here.
  - ⌘K actions: "Continue reading", "Open review queue", "Today's question".
  - Prefetch Continue's lesson chunk + data on idle (it is the most likely click).
  - Offline: Continue and Pick up render from the persisted cache (`idb-keyval`, research/10 §2.2); Today rows that need the network say "Needs a connection".
  - Remembered: nothing to configure; the page has no tabs.
- **States**:
  | State | What shows |
  |---|---|
  | New member | Continue: "Start: How NexoraGuru lessons work · 3 min" (the first lesson of the path chosen in Welcome, §B2); Today: 3 starter rows; Week: "Your activity will appear here." |
  | Nothing due | Today: one muted line "Nothing due today. Next review tomorrow at 9:10." |
  | Loading | skeleton of the header line, the Continue card (exact height 168px desktop, 196px phone) and 3 rows |
  | Error (stats) | inline under the header: "Couldn't load your week · Retry"; Continue still renders from progress |
  | Offline | as Features; header line adds "Offline · changes will sync" |
  | Signed out | `/hub` redirects to the landing (unchanged rule) |
  | Many in progress | only Continue + 2 "also" items; a "All in progress →" link to Courses filtered `?status=going` |
  | Exam in 0–7 days | the date line reads "GATE in 3 days" in `--text` (still no colour) |
- **Motion**: page enters with the D19 main-column fade (160 ms, 6px rise); nothing else moves. Reduced: 120 ms fade.
- **Accessibility**: one h1; sections are `<section aria-labelledby>`; the week grid has a table equivalent (`<table class="sr-only">` days × count) and its tooltips are reachable by focus; Continue button name "Continue Process states".
- **Data and API**: existing `GET /api/stats`, `GET /api/gate/me/review` (count), `GET /api/gate/daily`, `GET /api/gate/me/plan`, `GET /api/settings`; progress from `useProgress()` and `useNotesProgress('*')`; **new** reading position (§E14). Drop from Home: `GET /api/contests`, `GET /api/accounts`, `GET /api/today/picks` (Discover moves to Explore's "Something new" line or is removed — ask the owner, §Y).
- **Build steps**:
  1. Branch `redesign/learn-home`.
  2. Rewrite `pages/HubPage.tsx` to the layout above (~250 lines). Keep data helpers from `components/today/today-data.ts` (`findContinue`, `alsoInProgress`, `nextSteps`, `lastDays`, `thisWeek`, `greeting`).
  3. Greeting uses `display_name` first word; falls back to "Welcome back" (never the handle).
  4. Delete imports and uses of `Sprinkles`, `FeatureFx`, `BlurFade`, `LiveFigure`, `Spotlight`, `ForYou`, `Discover`, `YourPath`, `Bookshelf`, `CountUp`, `LEVELS`, `RankGlyph`, `Sparkline`; delete those files under `components/today/` if nothing else imports them (grep first).
  5. Replace `components/hub/hub-dashboard.css` (847 lines) with `pages/home/home.css` (< 200 lines, tokens only).
  6. `npm install --prefix client react-activity-calendar@3` (MIT; pin the exact current 3.x version in `package.json` after checking the licence file).
  7. Add `client/src/pages/home/WeekGrid.tsx` wrapping the calendar with ink levels and the sr-only table.
  8. Register the ⌘K actions with `useVoiceAction`.
- **Done when**: axe 0; light, dark and 360px screenshots; no sideways scroll; no chip, quest, XP or flame on the page (grep `hb-` classes gone); the site crawl passes; a new-member account shows the starter state.

### B2. Welcome / onboarding (`/welcome`, `pages/WelcomePage.tsx`, T6 Flow)

- **Job**: in under a minute, learn why the member came, set their name and picture, and send them to the first lesson.
- **Today** (`d_welcome.png`, `p_welcome.png`): 32 cartoon avatars fill the first screen (`AvatarChooser`); roman numerals; a frosted preview card; pronouns and bio before any reason to care; Newsreader loaded for a large title; motion with `AnimatePresence`.
- **Target layout**:
  ```
  DESKTOP (one 560px column, centred, top margin --s9)
                                                         Skip
  1 of 3                                       (--t-cap --text-3)
  What are you here for?                       (h1 --t-h1)
  We'll order your home around it. You can change it later in Settings.
  ○ GATE CSE                           year [2027 ▾]
  ○ GATE DA                            year [2027 ▾]
  ○ Placements and DSA
  ○ Learning computer science
  ○ Teaching
  ─────────────────────────
                                   [ Continue ]

  2 of 3  Your name and picture
  Display name  [ Aarav Sharma            ]
  (AS) monogram   [ Upload a photo ]  · Keep the initials
                                   [ Continue ]

  3 of 3  Start here
  ┌ Operating Systems › How processes work · 12 min ┐  (one Card)
  └──────────────────────────────────────────────────┘
  [ Start the lesson ]        Go to Home

  PHONE: same, one step per screen; primary pinned to the bottom (56px button, 16px margin, above safe-area); Skip top right.
  ```
- **Parts**: `RadioGroup` rows (Base UI) 56px each with title `--t-ui` 500 and a one-line hint `--t-sm`; `NativeSelect` for the year; `Field` + `Input` for name; avatar `Avatar` monogram (D22); file input styled as a `Button` ("Upload a photo") with a hidden native input; `Card` for Start here; `Button` primary.
- **Features**:
  - Personalise content, not looks (NN/g — https://www.nngroup.com/articles/mobile-app-onboarding/): no theme picker, no pronouns, no bio (they move to Edit profile).
  - Choice sets the plan and Home order: `gate-cse` → GATE CSE plan with year; `gate-da`; `dsa`; `cs`; `teach` (teacher shows Live first in Pick up).
  - Each step saves on Continue (optimistic, `mutate()`), so leaving halfway keeps what was chosen.
  - `Enter` = Continue; `Esc` = Skip (with no confirm).
  - Deep link: `?step=2` opens a step (back button walks steps; each step is a history entry).
  - Upload: client resizes to 512px WebP before upload; max 2 MB after resize.
- **States**: name empty (Continue allowed; monogram from handle); name invalid/too long (inline under field: "Use 1–40 characters."); upload over 2 MB ("This photo is too large. Pick one under 2 MB."); upload failed (inline + Retry); offline (choices saved locally, synced later; "Saved on this device"); already onboarded (visiting `/welcome` shows the same flow prefilled, used as "Change what you're here for"); signed out (`RequireAuth` redirect, unchanged).
- **Motion**: step change = the D19 main-column fade (160 ms, 6px rise); no `AnimatePresence` slides. Reduced: 120 ms fade.
- **Accessibility**: each step's h1 receives focus on change and the title is announced; "1 of 3" is in the h1's `aria-describedby`; radio rows are one tab stop with arrows; Skip is a real link.
- **Data and API**: `PUT /api/profiles/me` (name, picture), `POST /api/settings` with `{ focus, gate_year }` (extend `focus` values: `gate-cse`, `gate-da`, `dsa`, `cs`, `teach`; the server stores a string — check `src/routes` settings validation and add the values with a test in `tests/settings-focus.test.js`). Avatar upload: the endpoint Edit profile uses today (check `components/account/AvatarChooser.tsx`).
- **Build steps**:
  1. Rewrite `pages/WelcomePage.tsx` as three step components in `pages/welcome/` (`StepGoal.tsx`, `StepName.tsx`, `StepStart.tsx`).
  2. Remove `AvatarChooser` from this page; keep it only where old accounts manage an existing cartoon avatar (Edit profile, until the foundation plan retires it).
  3. Replace `components/auth/welcome.css` with `pages/welcome/welcome.css` (tokens only).
  4. Map focus → first lesson using `startHere()` in `components/today/today-data.ts` (extend it per focus).
- **Done when**: axe 0; light/dark/360 screenshots of all 3 steps; no cartoon avatar visible to a new account; keyboard-only completion works; `tests/settings-focus.test.js` passes.

### B3. Explore (`/explore`, `pages/explore/ExplorePage.tsx`, T1 Index)

- **Job**: find any feature in one place, with one plain line and a link straight there.
- **Today** (`d_explore.png`, `p_explore.png`): 44 equal cards (`xp-card`) in a 4-column grid, each with an icon tile and a mono path line; category chips overflow on phone; nothing ranks one feature above another.
- **Target layout** (Stripe docs index — https://docs.stripe.com/payments.md):
  ```
  DESKTOP (max 1120; at ≥1280 rows in two columns)
  Explore                                                   (h1)
  Everything NexoraGuru does, in one place.                 (one line)
  [ Find a feature: voice, dry run, lecture, notes…        ⌘/ ]  (ledger-line search, 480px)
  Learn · Practise · GATE · Together · Voice and AI · Your account     (sticky in-page index, text links, --t-sm)

  Most used
  ▫ Courses              Every subject as a book of lessons.             Courses
  ▫ GATE past questions  3,987 questions from 54 papers, 1991–2026.      GATE › Past questions
  … (6 rows)
  Learn
  ▫ DSA course           Animated chapters with proofs and problems…     Courses › DSA
  …
  PHONE: search → Most used → groups as an accordion; the index becomes one "Jump to" select.
  ```
  Row: 16px quiet glyph (`<Icon>`, `--text-3`, no tile) · name as the link (`--t-ui` 500) · one sentence `--t-sm --text-2` · where it lives on the right `--t-sm --text-3` in Inter (never mono), as "Courses › Ranks".
- **Parts**: `PageHeader`; the site search field (`SearchInput`, ledger-line style, `styles/search.css`); `IndexRow` with a `glyph` slot; `Accordion` (`components/sc/accordion.tsx`) on phone; `NativeSelect` for Jump to.
- **Features**:
  - Search filters as you type, matching `name`, `what`, `where`, `tags` and new **synonyms** in `features.ts` (voice → mic, Guru; notes → lessons) — extend `Feature` with `syn?: string` and match Hinglish words already in the voice corpus.
  - Highlight the matched words in results with `<mark>` styled `--selection`.
  - "New" text label for 30 days: add `added?: 'YYYY-MM-DD'` to `Feature`; shown as the word "New" in `--text-3`.
  - Keys `/` focus search, `j`/`k`, `Enter`; ⌘K already lists features (make sure `features.ts` feeds the palette).
  - Deep link: `?q=` keeps the search; `#group` scrolls to a group.
  - Rows that open the mic (`action: 'voice'`) or the AI panel keep working as buttons.
  - Context menu on rows: Open, Copy link.
- **States**: no match ("No feature called 'xyz'. Try 'voice' or 'notes'." + Clear); loading (none: the list is static); signed out (rows that need an account show "Sign in" as their facts and link to `/auth?next=…`).
- **Motion**: none beyond the page fade; index link jump uses `scroll-behavior: smooth` (auto under reduced motion).
- **Accessibility**: search is `role="searchbox"` with result count announced ("12 features"); index is `nav aria-label="Groups"`; groups are h2.
- **Data and API**: static `pages/explore/features.ts`. Keep every number true (AGENTS.md: 3,987 questions, 54 papers, 1991–2026, 69 subject maps, 30+ judge languages — check before changing).
- **Build steps**:
  1. Add a `MOST_USED: string[]` list of ids to `features.ts` (Courses, GATE past questions, Problems, Live rooms, Messages, Review) — confirm the six with the owner (§Y).
  2. Rewrite `ExplorePage.tsx` with `IndexRow`; delete `Card` and `xp-card` CSS; replace `explore.css` (227 lines) with < 120 lines.
  3. Add `syn` and `added` fields; update entries.
- **Done when**: axe 0; light/dark/360; no icon tiles; phone shows Most used first; `/explore?q=dry` shows Dry run.

---

## C. Courses (`/courses`, `pages/CoursesPage.tsx`)

The page header and its tabs are shared by every view:

```
Courses                                                       [ Find a lesson…  ⌘/ ]
{subjects} subjects · {chapters} chapters · {lessons} lessons, in teaching order.   ← computed from the tree, never typed
Index   Map   Ranks   Tutorials   Guided paths                   ← underline tabs; URL ?view=
```

- Underline tabs (`components/sc/tabs.tsx`, `variant="underline"`), left-aligned, never full width (`research/02` §3). The URL `?view=` holds the tab; a tab change **replaces** the history entry.
- **Default is Index on every screen size** (D28). `?view=list` (old links) maps to `index`. `?view=map` opens the Map. `?track=gate-…` keeps redirecting to `/gate/lessons` (existing code).
- The "Find a lesson" field is the existing `LessonFinder` restyled to the ledger line.
- Delete `variant="pill"` tabs, `PageHeader icon="map"` (no icon on headings, D21), and the max-width 1400 wrapper (use 1120 for Index, full bleed for Map).

### C1. Index tab (`?view=index`, default; T1)

- **Job**: the contents page of the whole library: every subject, grouped by stream, with progress and the next lesson.
- **Today** (`d_courses_view_list.png`, `p_courses_view_list.png`, `CourseList` in `CoursesPage.tsx`): each subject is a slab with an underlined title and 5–7 coloured bullet chapters (rainbow per stream via `--cl-tone`); no progress; phone shows two subjects per screen.
- **Target layout**:
  ```
  DESKTOP (max 1120; two columns of rows at ≥1280, gap --s6)
  Continue                                       (h2 --t-h3; at most 3 rows; hidden when empty)
   OS › Process states · section 3 · 22 min left                                   →
   DSA › Binary search · page 4 of 9                                               →
  Paths                                          (h2; text rows, not posters)
   GATE CSE        15 subjects · about 310 h                        12% →
   GATE DA         …
   Placement DSA   …
  ──────────────────────────────────────────────────
  Foundations                                   (h2, stream name; one muted line from _streams.json)
  01  Discrete Mathematics                     7 chapters · 26 lessons · 392 GATE Qs    3 / 26
      Logic, sets, relations, counting and graphs.               Next: First-order logic
      ━━━━━━──────────────────── (1.5px ink rule, 3/26)
  02  Linear Algebra …
  Systems
  …
  PHONE: one column; row ≈ 64px: "01 Discrete Mathematics" + facts line "3 / 26 · Next: First-order logic"; the description is hidden on phone.
  ```
  Subject title: Newsreader 500 `--t-h4` (D7 allows lesson/course titles in the book face). Number `tnum` `--text-3`. A chevron button at the row's end expands chapters inline (`ChapterFold` list of chapter rows with "4 / 9"), Joy of React's "Show all lessons" idea (https://courses.joshwcomeau.com/joy-of-react).
- **Parts**: `IndexRow` (`variant="book"`), `ChapterFold`, `HoverPreview` on subject titles (chapters list + "Open"), `SegmentedControl` filter row: `All · In progress · Not started · Finished` (Base UI `ToggleGroup`, `components/sc/toggle-group.tsx`).
- **Premium polish (lane P-A, 2026-12-18; research `polish/research/courses-index.md`)**: subjects are now solid cards in 1/2/3 columns (640/1180px): number, a small progress ring (`learn-kit/ProgressRing`), the title in the book face as one stretched link, the chapters line, size and "Next: …"; "Chapters" folds the chapter list inside the card. Continue (at most 3) and Paths are cards too, Paths with a thin bar. The old look (`ClassicCourses`, `TutorialsPanel`, `PathsPanel`, `PathJourney`, `RanksPanel`, `WebLeaderboard`, `TitleTrack`, the `.cl-*` rules, and the classic AI-courses and languages pages) is deleted.
- **Features**:
  - Filter in URL (`?status=going`), remembered per device (`nx.courses.status`).
  - Paths rows link to the path page (C5); GATE rows link to `/gate/lessons?exam=CSE|DA`.
  - Keys `j`/`k`, `Enter`, `→`/`←` expand/collapse a row's chapters.
  - Context menu: Open, Open in new tab, Copy link, Show on the map.
  - One progress number, the same everywhere (Brilliant critique — https://benwheatley.github.io/blog/2024/03/11-12.00.16.html): lessons finished / lessons; for subjects with no written lessons, skills mastered / skills, labelled "skills".
  - Nexora Engineering appears as a subject with "Coming soon" facts until Release 1.
- **States**: loading (6 row skeletons under 2 group labels); error ("Couldn't load the courses · Retry", existing message); offline (cached tree via `useApi` cacheKey `courses:tree`; "Saved copy" line); signed out (no Continue, no progress, rows show "26 lessons" only); filter with no results ("No subjects in progress yet. Start one from the list." + "Show all"); long names wrap.
- **Motion**: chapter expand per `ChapterFold`; nothing else.
- **Accessibility**: each stream is `<section aria-labelledby>` with an `<ol>` of rows; the progress rule is `aria-hidden`, the "3 / 26" text carries it with `aria-label="3 of 26 lessons finished"`.
- **Data and API**: `GET /api/courses/tree` (existing), `useCourseProgress()` in `components/courses/tree.ts`, reading positions for Continue (§E14). Paths: `content/courses/tracks.json` (already in the tree as `tracks`) and `GET /api/forge/paths` for guided paths. Total hours = sum of `minutes` in the tree (only show when every lesson has minutes, else "check before writing" → hide hours).
- **Build steps**:
  1. Create `components/courses/CourseIndex.tsx` (replaces `CourseList` in `CoursesPage.tsx`).
  2. Remove `s.color`/`--cl-tone` and `cl-dot`, `cl-subject`, `cl-grid` rules from `components/courses/courses.css`.
  3. Stream order and lines from `tree.streams` (already includes `line`).
  4. Add `?status=` filter and `?view=index` (alias `list`).
- **Done when**: axe 0; light/dark/360; no colour other than ink and `--link` on the page; `tests/courses-tree.test.js` still passes.

### C2. Map tab (`?view=map`; T5 Workbench) and `LocalMap`

- **Job**: show how subjects depend on each other, starting from where the learner is.
- **Today** (`d_courses.png`, `CourseMap.tsx` 514 lines): the default view; 66 boxes with three lines of 8px text in a frosted slab; lavender cluster panels; crossing curves; MiniMap under the Dock; five unlabelled icon buttons (two identical).
- **Target layout** (Quartz graph view, local depth 1 and global on request — https://quartz.jzhao.xyz/features/graph-view; IBM bullet nodes — https://www.ibm.com/design/language/infographics/technical-diagrams/design/):
  ```
  DESKTOP (full bleed under the tabs; height calc(100dvh - topbar - header - 24px), min 520)
  ┌ top strip (40px, on --bg, hairline under) ──────────────────────────────────────────┐
  │ Showing: Operating Systems and its neighbours   [ Show all subjects ]   Zoom in  Zoom out  Fit  Reset  Full screen │
  └─────────────────────────────────────────────────────────────────────────────────────┘
        ○ Computer Organization ───────┐
                                        ●  Operating Systems   ← focused: 10px ink ring + label 600
        ○ Data Structures ─────────────┘        └──────── ○ Distributed Systems
  (bullet nodes: 8px rings, labels beside in Inter 12/16; edges 1px at 12% --text; focused node's prerequisites and dependents 1.5px --text; finished subjects full ink, untouched 40%)
  Right sheet (360px, opens on node click): subject name, line, "3 / 26 lessons", Next lesson, Open subject [primary], prerequisites list with reasons from prereqs.json.

  PHONE: no canvas by default: "The map is easier on a larger screen. Showing the list." + the Index (C1) filtered to the local neighbourhood, with a "Show map anyway" link (read-only canvas, pinch and pan).
  ```
- **Parts**: React Flow 13 (`@xyflow/react`, MIT — installed) with `base.css` only (already imported), `--xy-*` variables set to tokens (https://reactflow.dev/learn/customization/theming); custom `BulletNode` and `QuietEdge`; `Sheet` (`components/sc/sheet.tsx`) for details; text toolbar `Button` ghost with tooltips; no `MiniMap`, no `Controls`.
- **Features**:
  - Opens **local**: the subject of the member's Continue (or the first subject of their Welcome focus) plus one hop of prerequisites and dependents (`lineage()` already exists in `CourseMap.tsx`; cut it to depth 1).
  - "Show all subjects" = global view with clusters as **typographic headings** (Newsreader 15px, `--text-2`), no panels (research/12 §4 course map).
  - Focus on hover/keyboard dims everything but that node's links (Python Tutor's grey rule).
  - Node search: "/" opens a combobox of subjects; choosing pans 600 ms `--ease-move` and focuses.
  - URL holds the state: `?view=map&focus=os&scope=local|all&x=&y=&z=`.
  - Drag nodes is **removed** (positions are laid out at build time; dragging taught nothing). Ask the owner (§Y); if they want it kept, keep the bounded-plane rule.
  - Keyboard: Tab enters the map; arrows move focus to the nearest node in that direction; Enter opens the sheet; `+`/`-` zoom; `0` fit; Esc closes the sheet.
  - Full screen via the Fullscreen API on the canvas element (keep `useFullScreen`).
- **States**: loading (the canvas area shows "Laying out the map…" text after 200 ms, no spinner wheel); error (inline + Retry); first visit (fit to local view); reduced motion (no animated fit or pan: jumps); signed out (no progress shading; all nodes at full ink); no Continue yet (local view centred on the Welcome focus subject, else global).
- **Motion**: pan/zoom to a node 600 ms `--ease-move`; dim/undim 150 ms. Reduced: instant.
- **Accessibility**: the canvas has `role="application"` only while focused, with `aria-roledescription="map of subjects"`; every node is a focusable `button` named "Operating Systems, 3 of 26 lessons, needs Computer Organization"; a visually hidden "Show as list" link is the first focusable item and goes to `?view=index`.
- **Data and API**: `GET /api/courses/tree` (positions `at`, `links`, `clusters`). Positions for the bullet map: add a second layout to `scripts/courses/build-tree.mjs` (`bullet: [x,y]` per subject, dagre `ranksep 96, nodesep 48`, octilinear snapping optional); bump `version`; regenerate `content/courses/_tree.json` (`npm run courses:tree`); `tests/courses-tree.test.js` fails while stale — update it to check `bullet` exists for every subject.
- **Build steps**:
  1. Create `components/courses/LocalMap.tsx` (new canvas; `CourseMap.tsx` is replaced, then deleted along with `MiniWeb.tsx` if nothing else uses them — `SubjectWeb.tsx` is removed in §D).
  2. Create `components/courses/map.css` with only `--xy-*` overrides and node/edge styles; delete map rules from `courses.css`.
  3. Extend `build-tree.mjs` and the test as above.
  4. The same component powers "Show map" on subject pages (a `Sheet` 720px wide, local scope, read-only) and GATE → Lessons → Map (subset via `subsetTree.ts`).
- **Done when**: axe 0 with the canvas focused and unfocused; light/dark/360 (360 shows the list fallback); `tests/courses-tree.test.js` passes; no box, cluster panel, minimap or icon-only control remains.

### C3. Ranks tab (`?view=ranks`; T1 table)

- **Job**: show standing among other learners as plain facts.
- **Today** (`d_courses_view_ranks.png`, `RanksPanel.tsx`, `TitleTrack.tsx`, `WebLeaderboard.tsx`): a one-row leaderboard slab, a giant "Bit" dial, an 11-row ladder with padlocks and mono "800 XP · 100 solves".
- **Target layout**:
  ```
  Leaderboard                         Overall · This week · Friends   (segmented)
  #    Name                 Lessons   Questions   Rating
  1    (MR) Meera R.          142        1,204      1,812
  …
  17   (AS) You               12           48         ?    ← your row: 1.5px ink line at left + stop; "?" while provisional (D26)
  Your level and XP live on your profile.  Open profile →      (only if "Show XP and levels" is on)
  PHONE: columns collapse to Name · Rating with a second line "142 lessons · 1,204 questions".
  ```
- **Parts**: `Table` (`components/sc/table.tsx`) with sticky header; `ToggleGroup` segmented; `Avatar` monogram.
- **Features**: segment in URL (`&board=week`); the member's row is always shown (pinned at the bottom when outside the visible top 50); hover card on names (A15 style, rank and "Add friend"); keys `j`/`k`.
- **States**: one person ("Only you so far. Invite a friend →" opens `ShareSheet`); loading (8 row skeletons); error + Retry; signed out ("Sign in to see where you stand").
- **Motion**: none.
- **Accessibility**: real `<table>` with `<caption class="sr-only">Leaderboard, overall</caption>`; your row has `aria-current="true"`.
- **Data and API**: `GET /api/nexus/leaderboard` (existing; check which columns it returns — show only real fields; if "Rating" is not there yet, omit the column until the practice plan adds rating, and say so in the PR).
- **Build steps**: 1. Rewrite `RanksPanel.tsx` as the table. 2. Stop importing `TitleTrack` here (it moves to Profile → Progress per the profile plan; delete `title-track.css` when unused). 3. Remove padlocks and dials.
- **Done when**: no XP number, dial, padlock or crown on the tab; axe 0; 360px has no sideways scroll.

### C4. Tutorials tab (`?view=tutorials`; T1 → T3)

- **Job**: list short standalone tutorials and open them in the one reader.
- **Today** (`components/learn/TutorialsPanel.tsx`, `TutorialReader.tsx`, `TutorialContent.tsx`; not captured): Badge, Card, StatCard and Select; tutorials open in their own second reader.
- **Target layout**: T1 groups by category (h2 per category) of `IndexRow`s: title, one line, "12 min", state. Filter row: category `NativeSelect` + `ToggleGroup` (All · Not started · Finished). Opening goes to `/courses/tutorials/:id` rendered by the T3 reader (§E) with the lesson rail listing the category's tutorials.
- **Parts**: `IndexRow`, `ToggleGroup`, `NativeSelect`.
- **Features**: filter in URL; finish uses the same `EndBlock`; tutorials with problems link "Practise this".
- **States**: empty category; loading; error + Retry; signed out (no state glyphs).
- **Motion**: none.
- **Accessibility**: as A1.
- **Data and API**: `GET /api/tutorials`, `GET /api/tutorials/:id`, `POST /api/tutorials/:id/complete`, `GET /api/tutorial-problems/:topic` (existing). Add the route `/courses/tutorials/:id` in `App.tsx` (+ `Moved` from any old address).
- **Build steps**: 1. Rewrite `TutorialsPanel.tsx`. 2. Make `TutorialContent.tsx` render inside the reader frame (§E1) instead of `TutorialReader.tsx`; delete `TutorialReader.tsx`. 3. Remove StatCards.
- **Done when**: one reader for everything (grep: no `TutorialReader`); axe 0.

### C5. Guided paths tab (`?view=paths`; T1 → T2 path page)

- **Job**: ordered routes through courses toward a goal, with total time.
- **Today** (`components/learn/PathsPanel.tsx`, `PathJourney.tsx`): cards and a journey graphic.
- **Target layout**: index of paths as `IndexRow`s ("Placement DSA · 9 steps · about 60 h · 2 of 9 done"). A path page `/courses/paths/:id` (T2 Book): header + `ReadingLine`; "Already know this? Take the 10-minute check →" line (Brilliant skill checks — https://brilliant.org/llms.txt); numbered steps drawn with `components/sc/steps.tsx` (Fumadocs Steps look, MIT): step number in `tnum` on a 1px vertical `--hair` line, title, line, facts, state glyph; the current step marked with the ink line and the stop (§0.2).
- **Parts**: `IndexRow`, `Steps`, `ReadingLine`.
- **Features**: steps are lessons or subjects and link there; "Add to my plan" (secondary action in ⋯) writes to the GATE planner when relevant; share link.
- **States**: path with unwritten steps (muted "Being written"); finished path ("All 9 steps done"); loading; error.
- **Motion**: none.
- **Accessibility**: steps are an `<ol>`; current step `aria-current="step"`.
- **Data and API**: `GET /api/forge/paths`, `GET /api/forge/path/:id`, `POST /api/forge/topic/:id/status` (existing). Add route `/courses/paths/:id`.
- **Build steps**: 1. Rewrite `PathsPanel.tsx`; 2. Replace `PathJourney.tsx` with `pages/courses/PathPage.tsx`; 3. Placement check only for paths that have one (do not invent).
- **Done when**: axe 0; light/dark/360.

### C6. GATE → Lessons (`/gate/lessons`, `pages/gate/GateLessonsPage.tsx`)

- **Job**: the GATE paper's subjects as a contents list with progress and past-question counts.
- **Today** (`d_gate_lessons.png`): three stat slabs (lessons finished, subjects, a lavender "Start here" button), then subject slabs with coloured dots and coloured progress bars, chapter lists inside, underlined links, a "Start" button per slab.
- **Target layout**: inside the GATE frame (the GATE plan owns the frame and its section bar). Below it, the C1 Index cut to the paper:
  ```
  Lessons                                               (h1)
  Every subject on the GATE CS & IT syllabus.            (line)
  {done} of {total} lessons · next: Propositions and truth tables      [ Continue ]
  Subjects   Map                                          (underline tabs; ?view=map)
  01  Discrete Mathematics   7 chapters · 26 lessons        392 past Qs    3 / 26
  …
  ```
  The right-aligned past-question count is a link to `/gate/pyqs?subject=…` (research/03 §3.2).
- **Parts**: `ReadingLine`, `IndexRow`, `ChapterFold`, `LocalMap` (subset, global scope, no clusters, fitted).
- **Features**: CSE/DA switch stays in the GATE frame; `?view=map` as today; ⋯ per row: "Practise past questions", "Open subject".
- **States**: as C1; DA paper with fewer written subjects shows unwritten rows muted.
- **Motion**: none.
- **Accessibility**: as C1.
- **Data and API**: as today (`useCourseTree`, `subsetTree.ts`, tracks).
- **Build steps**: 1. Replace the stat slabs and subject slabs in `GateLessonsPage.tsx` with `ReadingLine` + `CourseIndex` (prop `only` = paper subjects, prop `pyqColumn`). 2. Map view uses `LocalMap scope="all"` with the subset tree.
- **Done when**: no coloured dot or bar; GATE frame tabs unchanged; axe 0.

---

## D. Subject page (`/courses/:subject`, `pages/SubjectPage.tsx`; T2 Book)

### D0. The page frame (header, reading line, tabs)

- **Job**: a subject as a book: what it is, where you are, the contents, and its question bank.
- **Today** (`d_courses_os.png`, `d_courses_dsa.png`, `p_courses_os.png`, `SubjectPage.tsx` 602 lines):
  - Two breadcrumbs (top bar "Grow › Courses" and in-page "Courses › Core Computer Science › Operating Systems").
  - Kicker + serif title + lead; a lavender "Continue · …" clay button; underlined text links.
  - A rank seal (`RankGlyph`/`SubjectRankGlyph`) with "Novice · Kernel Whisperer"; `HistorySpark`.
  - Progress bar above the button with three numbers for one fact.
  - `SubjectWeb` chapter web (~450px) **above** the tabs; on phone it stacks two-wide and pushes tabs three screens down.
  - Deep links `?view=questions` land with the tab off screen; a "bloom" zoom animation (`scale: 1.6`) when opening a node.
  - DSA blurb is jargon ("The competitive-programming rift…").
- **Target layout**:
  ```
  DESKTOP (max 1120)
  Courses › Core Computer Science                                   (crumb --t-sm; the top bar shows the same crumb, so the in-page crumb is removed and the top-bar breadcrumb carries it)
  Operating Systems                                                  (h1 --t-h1, Newsreader 500)
  Processes, scheduling, memory and files, GATE syllabus included.   (one line ≤ 90 ch; "More" opens the full description in a Sheet)
  12 of 36 lessons · next: Process states · 22 min          [ Continue ]   ⋯
  ━━━━━━━━━━━━──────────────────────── (ReadingLine rule)
  Lessons   Questions   Skills   Plan   Leaderboard               (underline tabs, sticky under the top bar once scrolled)
  ── tab content ──

  PHONE
  ‹ Courses
  Operating Systems
  one line
  12 of 36 lessons · next: Process states
  [            Continue            ]   (sticky bottom bar once scrolled off)
  Lessons  Map  Questions  Skills  Plan  Leaderb…  ⟩ (scrolls sideways, edge fade 24px)
  ```
  ⋯ menu: Search questions, Past GATE questions, Practice problems (DSA), Show map (opens the Map tab), Today's plan, Share, Copy link.
  **Map tab** (owner's ask, 2026-12-18): the subject's chapter web (`SubjectWeb`, real prerequisite links, progress per chapter, each chapter opens at its next lesson) in the Ink look, as its own tab after Lessons, offered when the subject has two or more chapters. It never sits above the tabs; on a phone it is drawn as rows top to bottom.
- **Parts**: top-bar breadcrumb (shell); `PageHeader` with `title`, `line`, `ReadingLine` slot; `Tabs` underline; `DropdownMenu`; `Sheet` (description, map).
- **Features**:
  - **Deep links show their tab**: on load with `?view=`, scroll so the tab bar sits under the top bar and move focus to the tab panel (`research/15` §6). Tab change replaces the URL (no history step).
  - Compressing sticky header: once the h1 scrolls away, the tab bar row shows the subject name at left in `--t-sm` 500 (CSS scroll-driven animation, `animation-timeline: scroll()`, research/10 §4.5; reduced motion: switch at a threshold).
  - Subject ⌘K (`NexusPalette`) is merged into the global ⌘K: actions "Go to lesson…", "Go to skill…", "Goal path…". Delete `NexusPalette.tsx` after moving its commands into `useVoiceAction` registrations.
  - Continue opens the exact place (§E14).
  - Remembered: last tab per subject (`nx.subject.tab.<id>`) used only when the URL has no `?view=`.
  - Rewrite the DSA description in plain words (ask the owner for the final line, §Y).
- **States**:
  | State | What shows |
  |---|---|
  | Not started | "36 lessons · about 18 h" (hours only when every lesson has minutes) and **Start** |
  | Finished | "All 36 lessons done · Review mistakes →" and no primary |
  | No written lessons yet | Lessons tab hidden; Skills is first; ReadingLine uses skills: "4 of 20 skills" |
  | Signed out | ReadingLine shows counts only; **Start** stays |
  | Unknown subject | the existing redirect / 404 page |
  | Loading | header skeleton (h1 bar 40% width, line 70%, ReadingLine) + 6 rows; tree from `treeNow()` cache paints first when warm |
  | Error | inline "Couldn't load this subject · Retry" |
- **Motion**: no bloom/zoom. Opening a skill or lesson is a normal route change with the D19 fade. Remove `AnimatePresence` + `scale` transitions in `SubjectPage.tsx`.
- **Accessibility**: one h1; tabs are Base UI `Tabs` with panels; focus moves to the panel on deep link; Continue name includes the lesson title.
- **Data and API**: existing `GET /api/nexus/tree/:subject`, `/api/nexus/progress/:subject`, `/api/nexus/insights/:subject`, `/api/gate/notes/:subject`, `/api/gate/me/plan`, `/api/nexus/leaderboard`.
- **Build steps**:
  1. Branch `redesign/learn-subject`.
  2. Split `SubjectPage.tsx` into `pages/subject/SubjectPage.tsx` (frame), `LessonsTab.tsx`, `QuestionsTab.tsx`, `SkillsTab.tsx`, `PlanTab.tsx`, `BoardTab.tsx`, `SkillPage.tsx` (§F). Keep the data hooks.
  3. Delete the in-page `<nav aria-label="Where you are">` crumbs, the rank seal block, `HistorySpark` here, and `<SubjectWeb>` above the tabs (it moves to the Map tab); delete `ChapterTrail.tsx` and `MiniWeb.tsx` when nothing imports them.
  4. Rename tab ids: `contents` → `skills` (`?view=contents` stays as an alias), `board` → `leaderboard` (alias `board`, `ranks`).
- **Done when**: `/courses/os?view=questions` opens with the Questions tab in view and focused; no web above the tabs; no dial; axe 0; light/dark/360.

### D1. Lessons tab (`?view=lessons`, default when the subject has lessons)

- **Job**: the numbered contents of the subject's lessons.
- **Today**: `components/nexus/SubjectBook.tsx` (`DsaBook`, `NotesBook`): a left "Units" list plus a right column starting with a "Start reading Arrays" slab, then chapter headings with rows inside a slab.
- **Target layout**:
  ```
  DESKTOP (one column, 840px max, inside the 1120 page)
  Chapter 1  The process                                     4 / 9   ⌄   (ChapterFold, open)
     1.1  What a process is                          12 min · 5 checks    ✓
     1.2  Process states, the PCB and context switching   22 min · 5 checks  ◐ 4 of 9 read
     1.3  …                                                                ○
  Chapter 2  Threads                                          0 / 6   ›   (folded)
  …
  PHONE: same rows, facts under the title.
  ```
  The current lesson row has the ink line and the stop (§0.2). Rows show "5 checks" so "done only when earned" is visible before starting.
- **Parts**: `ChapterFold`, `IndexRow`, `StateGlyph`, `HoverPreview` (first paragraph of the lesson).
- **Features**: completed chapters auto-fold; "Expand all" in ⋯; DSA lessons show "24 pages" in facts; prefetch on hover; context menu (Open, New tab, Copy link, Mark as not done — only for finished lessons); keys `j`/`k`, `→`/`←`.
- **States**: chapter not written ("Being written" muted rows, planned titles, no links — never a lock); loading; offline (cached).
- **Motion**: per `ChapterFold`.
- **Accessibility**: chapters are `<section>` with h3; rows in `<ol>`.
- **Data and API**: `useNotesSubjects`, `useNotesProgress`, DSA syllabus `learn/content/dsa/syllabus`.
- **Build steps**: rewrite `SubjectBook.tsx` on `ChapterFold` + `IndexRow`; delete the "Start reading" slab (the ReadingLine does that job) and `subject-contents.css` rules it used.
- **Done when**: no slab inside the tab; DSA and notes subjects look identical.
- **Premium polish (lane P-A, 2026-12-18; research `polish/research/subject-pages.md`)**: the Lessons tab now opens on the progress card (`pages/subject/SubjectHero.tsx`: a ring with the percentage, lessons and chapters done, hours left, the next lesson and the one primary, Continue or Start) and the book template's rail (In GATE: marks a paper over the last five papers from `GET /api/gate/trends`, the last ten years as a line, your accuracy and a link to the past questions; Skills: mastered of total). The rail sits beside the chapters from 1360px and under the progress card below that. Chapters are solid cards with their lessons and time and a thin bar (`ChapterFold` `facts`, `meter`). The reading line stays on the other tabs. The old page (`ClassicSubject`, `SubjectBook.tsx`, `SubjectContents.tsx`, `SubjectExtras.tsx`, `NexusPalette.tsx`, `CourseLesson.tsx`, `nexus/extras.tsx`, `subject-contents.css`) is deleted.

### D2. Questions tab (`?view=questions`)

- **Job**: every worked example, practice question and linked past question of the subject, searchable.
- **Today**: `gate/notes/QuestionBank.tsx` with `bank.css`.
- **Target layout**: search field (ledger line, `&q=` in URL, ids too) + segmented `All · Worked examples · Practice · Past GATE`; T1 rows: id in `tnum` `--text-3`, stem first line (`--font-read` `--t-ui`, two lines max), facts "Practice · Lesson 2.3 · 2 marks", solved glyph. Opening a row expands it inline (stem, options, "Show working" fold, "Related questions" fold) — keep the current behaviour, restyled.
- **Parts**: `SearchInput`, `ToggleGroup`, `IndexRow`, `CheckQuestion` (for answering inline), `Collapsible`.
- **Features**: filters in URL; `RelatedQuestions` fold unchanged in logic; KaTeX inline sizing (§E8); "Practise these 20" opens GATE practice with the filter.
- **States**: no match ("No question matches 'tlb'. Try a topic name or a question id."); loading (8 rows); error.
- **Motion**: row expand per Collapsible.
- **Accessibility**: results count announced; expanded row is a region named by its id.
- **Data and API**: `GET /api/gate/notes/:subject/bank`, `/bank/related` (existing).
- **Build steps**: restyle `QuestionBank.tsx` + `bank.css` on kit parts; remove coloured kind chips (kind is text).
- **Done when**: axe 0; KaTeX renders at the sizes in §E8.

### D3. Skills tab (`?view=skills`; alias `contents`)

- **Job**: the subject's skills with honest levels.
- **Today**: `components/nexus/SubjectContents.tsx` with zones, rings and scope pills ("GATE syllabus / Complete course") plus a mono count line.
- **Target layout**: a table: Skill · Level · What moves it · Next. Level as **text** in Khan's four steps — Attempted, Familiar, Proficient, Mastered (https://support.khanacademy.org/hc/en-us/articles/115002552631) — with a 4-segment ink meter (12px wide segments, 2px gap, filled `--text`, empty `--hair`). Scope as a segmented control `GATE syllabus · Complete course` with one muted line "18 of 24 skills are on the GATE syllabus".
- **Parts**: `Table`, `ToggleGroup`, a `LevelMeter` (new, `components/learn-kit/LevelMeter.tsx`).
- **Features**: row opens the skill page (§F); sort by level or order; `?scope=gate|all` in URL.
- **States**: no skills (subject without a map: tab hidden); loading; error.
- **Motion**: none.
- **Accessibility**: meter `aria-hidden`, level word in the cell.
- **Data and API**: `GET /api/nexus/tree/:subject`, `/progress/:subject`.
- **Build steps**: rewrite `SubjectContents.tsx` as the table; remove rings and zone colours (`subject-contents.css`).
- **Done when**: no ring, dial or zone hue; axe 0.

### D4. Plan tab (`?view=plan`)

- **Job**: an ordered study plan with dates toward the exam.
- **Today**: `StudyPlanView` in `components/nexus/SubjectExtras.tsx`.
- **Target layout**: an ordered list grouped by day ("Tue 16 Dec · 60 min"), rows = skill or lesson + minutes + state; a line "Planned for GATE on 7 Feb · 47 days" with "Change date" (opens the GATE planner's date field in a dialog).
- **Parts**: `IndexRow`, `Dialog` (date), `Steps` look for day headings.
- **Features**: "Export to calendar (.ics)" in ⋯ (research/10 §4.11; client-side generation, no server); drag to reorder **not** added here (the GATE planner owns reordering).
- **States**: no exam date ("Set your exam date to plan by day" + one action); nothing left ("Everything planned is done").
- **Motion**: none.
- **Accessibility**: days are h3; list items have the date in their name.
- **Data and API**: `GET /api/gate/me/plan`, `studyPlan()` in `components/nexus/insights.ts`.
- **Build steps**: restyle `StudyPlanView`; add `lib/ics.ts` (no dependency).
- **Done when**: the .ics opens in Google Calendar and Apple Calendar with correct dates.

### D5. Leaderboard tab (`?view=leaderboard`)

Same component as C3 with `subject` prop (`WebLeaderboard subject=…` data), columns Name · Lessons · Skills mastered.
Build: reuse the C3 table component `components/courses/LeaderboardTable.tsx`. Done when as C3.

---

## E. The lesson reader (T3) — DSA lessons and written notes lessons

Routes: notes `/courses/:subject/:lesson` (`pages/gate/notes/NotesLessonPage.tsx`), DSA
`/courses/dsa/:topic/:page?` (`learn/ui/TopicPage.tsx`), languages `/learn/languages/:topic/:page?` and AI
`/learn/ai-courses/:course/:topic/:page?` (also `TopicPage.tsx`), tutorials `/courses/tutorials/:id` (new).
CSS: `styles/reader.css` (1,627 lines), `styles/reading.css`, `gate/notes/notes-reading.css`,
`gate/notes/notes.css` (3,745 lines), `learn/learn.css`, `theme/styles.css` (`--nr-col`).

**One reader for all of them.** Today two page components draw two layouts. Build one frame,
`components/reader/ReaderFrame.tsx`, with slots, and make both pages render through it. Each part
below is one slot or tool of that frame.

### E1. Reader frame (`components/reader/ReaderFrame.tsx`)

- **Job**: the three-column reading layout that every lesson uses.
- **Today** (`d_courses_dsa_arrays.png`, `d_courses_os_process-states.png`, phones): the column grows to `clamp(44rem, 60vw, 62rem)` (`theme/styles.css:524`) and `styles/reader.css:712–722` — about 95–100 characters per line; titles 56–60px; the AI button covers text on phones; two layouts (DSA vs notes); a "Reading width" setting (Standard/Wide/Full) that defaults to Wide.
- **Target layout**:
  ```
  DESKTOP ≥1280 (app sidebar hidden on reader routes; peeks at the left edge on hover)
  ┌ 2px reading line (ink) with the stop at its end ───────────────────────────────────────────┐
  │ rail 264px          │ gap 48 │   column 680px (--read-max)        │ gap 48 │ toc 224px      │
  │ (folds to 48px      │        │   figures/code may break out to    │        │ (folds to 48px │
  │  strip, key [)      │        │   --nr-wide = min(100%, 960px)     │        │  strip, key ]) │
  └─────────────────────┴────────┴────────────────────────────────────┴────────┴────────────────┘
  Bottom strip (TimeLeft, 32px, --t-cap, sticky at viewport bottom inside the column): "8 min left in this lesson"

  1024–1279: rail folded to its strip by default; toc 224px.
  768–1023: one column 680px centred; rail and toc open as Sheets (left/right, 320px) from the slim strip.
  PHONE 360–430:
  ┌ sticky strip 44px: ‹ Back   3 / 24   On this page   ⋯ ┐
  ├ 2px reading line ──────────────────────────────────────┤
  │ column: 16px gutters, body --t-read at 17px/28          │
  │ …                                                       │
  └ TimeLeft strip above the tab bar (hidden while scrolling down, shown on scroll up) ┘
  ```
  **Changed by the owner, 2026-12-25: the column fills the room between the panels, up to `--lesson-max` (1280px; 1480px with one panel folded, 1680px with both), the same in every course; the rest of this paragraph is the older rule.**
  The column is **always 680px max** (D17). Remove the Standard/Wide/Full setting (`READER_WIDTHS`
  in `components/reader/panels.ts`) — a 680px column is the rule; extra width goes to the margins,
  sidenotes and breakouts. Keep `panels.left`/`panels.right` (`[`, `]`, `\`).
- **Parts**: `Sheet` (Base UI Drawer per D35) for rail/TOC on narrow screens; `ToolRow`; `PageStepper`; `TimeLeft`; `EndBlock`.
- **Features**:
  - Panels fold/unfold, remembered per device (existing `nexora:reader:panels`, drop `width`).
  - On reader routes the app sidebar is hidden (peek on hover at the left 8px edge, per D24) and the phone tab bar hides while scrolling down.
  - First open ever: one line under the tool row "Press ? for shortcuts" (shown once, `nx.reader.hint`).
  - Coming back: a quiet banner at the top of the column "Continue where you left off · Section 4, Paging" — tap scrolls there; it never jumps by itself.
  - Prefetch previous and next lesson/page on open.
  - Copy link to the current section: ⌘⇧C copies `…#heading-id`.
  - `scroll-margin-top: calc(var(--topbar) + 16px)` on headings and figures.
- **States**: loading (title bar, meta line, 8 paragraph lines in the column; rail and toc skeleton lines); lesson not found (404 page); error + Retry; offline (cached text; figures say "Needs a connection" with their poster, §G7); signed out (reads fully; Highlight/Save/finish ask to sign in); lesson being written (`BeingWritten` in `TopicPage.tsx`: one sentence and "Notify me" only if push is on); draft (staff label "Draft" in crumb).
- **Motion**: page change = D19 fade of the column only; panels fold with width transition `--d-menu` `--ease-move` (reduced: instant).
- **Accessibility**: landmarks: `nav` (lessons), `main` (column), `aside` (On this page); skip link "Skip to lesson text"; focus to h1 on route change; strips are `aria-hidden` when folded except their expand button.
- **Data and API**: as each page today.
- **Build steps**:
  1. Create `ReaderFrame.tsx` + `components/reader/frame.css`. Set in `theme/styles.css`: `--nr-col: min(680px, 100%)` for every breakpoint; `--nr-wide: min(100%, 960px)`; delete the three clamp rules at lines ~515–525 and the duplicate rules in `styles/reader.css` ~703–740.
  2. Port `NotesLessonPage.tsx` `Reader()` to the frame (keep data logic: `reportScroll`, `markRead`, `useScrollSpy`, `SectionExplain`, `ExplainVideos`, `LessonPyqs`).
  3. Port `TopicPage.tsx` to the frame (keep `useTopic`, `pageKey`, `mark`, `ScrollyFigure`, `PlLangMenu` → A11).
  4. Remove `NotesRoot color={subject.color}` subject hue.
  5. Delete `ReaderTools.tsx`, width code in `panels.ts`, `nr-icon`, `nr-btn--status`, `nr-finish*`, `nr-mini*` dot rules after porting.
- **Done when**: a 680px column at 1440px wide (measure 66–72 characters per line at 18px Newsreader); both lesson kinds use the frame; axe 0; light/dark/360; crawl passes.

### E2. Lesson list rail (left)

- **Job**: where this lesson sits in its course, one click from any other lesson.
- **Today**: DSA lists 24 page titles with circled numbers; OS lists every lesson of every chapter (~40 rows) with hollow circles; folded state is a `MiniRail` of rings and dots.
- **Target layout**: header row: subject name link (`--t-sm` 600) + fold button (Lucide `panel-left-close`, labelled "Fold the lesson list ["). Below: `ChapterFold`s — **only the current chapter open**; rows are compact (32px, `--t-sm`) with `StateGlyph`; current row has the 1.5px ink line at its left and the stop beside its number. DSA: the list is the lesson's pages ("1 What an array really is" …) under the lesson title, and the other lessons of the chapter as folded rows. Folded strip (48px): one ink line the full height with a stop at the current position (a "you are here" spine), plus the expand button; hover on the spine shows the chapter/lesson name.
- **Parts**: `ChapterFold`, `IndexRow` (compact), `StateGlyph`, `ScrollArea` (`components/sc/scroll-area.tsx`).
- **Features**: keeps the current row in view on open (`scrollTop` on the scroll area, never `scrollIntoView` on the page); "Read progress: 4 of 24 pages" line under the header in `--t-cap` `--text-3`; prefetch on hover.
- **States**: loading; chapters not written (muted rows).
- **Motion**: fold per frame; no stagger.
- **Accessibility**: `nav aria-label="Lessons in Operating Systems"`; current link `aria-current="page"`.
- **Data and API**: `chapters` from `useNotesSubjects`; DSA `topic.pages`.
- **Build steps**: create `components/reader/LessonRail.tsx`; delete `MiniRail` and `LessonTree` in `NotesLessonPage.tsx` and the DSA sidebar markup in `TopicPage.tsx`.
- **Done when**: OS rail shows one chapter open; DSA rail shows pages; strip spine shows position.

### E3. Title block and tool row

- **Job**: name the lesson, say how long it takes and what is in it, and offer the tools.
- **Today**: kicker "Chapter 1 · …" + dots row + h1 at 56–60px bold with negative tracking + 22px grey subtitle + meta "1 h 30 min · Core · 18 animations · 60 questions · 9 past questions" + six icons + finish pill + Skills/Practice outlined buttons in a bar above.
- **Target layout**:
  ```
  Chapter 1 · The process                                   ‹ 3 / 24 ›   (crumb --t-sm --text-3 | PageStepper for DSA)
  Process states, the PCB and context switching             (h1: Newsreader 500, --t-h1 (28→38)/1.15, max 2 lines, tracking 0)
  What the kernel keeps for each process, and what it saves when it switches.   (standfirst: --font-read --t-h4 400, --text-2)
  22 min · 5 checks · 2 animations · ▮▮▯ medium            (meta --t-sm tnum --text-3; difficulty = D27 3-bar ink meter + word)
  Before this: Process creation, System calls               (prereq line, links with HoverPreview)
  Listen   Highlight   Save   ⋯                             (ToolRow, A5)
  ───────────────────────────────────────────── (hairline, then --s6)
  ```
  "Core" is dropped (unexplained). Skills/Practice links move to the end block ("Practise this"), and "Skill" to the ⋯ menu ("Open the skill this teaches").
- **Parts**: crumb (top bar on desktop, the strip on phone), `PageStepper`, `DifficultyMeter` (shared with the practice plan; if absent, create `components/learn-kit/DifficultyMeter.tsx`: three 3×10px bars, 2px gap, filled `--text`, empty `--hair`, plus the word), `ToolRow`.
- **Features**: meta counts are computed from the lesson (never typed); the h1 gets `view-transition-name: lesson-title-<id>` so the subject row title → heading shares (research/10 §2.6).
- **States**: lesson split into parts (see E16): meta adds "Part 2 of 4".
- **Motion**: the shared-title view transition 160 ms; reduced: none.
- **Accessibility**: h1 is the page name; meta is a `<p>`; difficulty word is real text.
- **Build steps**: create `components/reader/LessonHead.tsx`; delete `nr-kicker`, `nr-title`, `nr-meta*`, `nr-bar*` CSS.
- **Done when**: titles never exceed 2 lines at 1280px for the current lesson set (check the 10 longest titles).

### E4. "On this page" rail (right)

- **Job**: the lesson's sections, with where you are.
- **Today**: `components/reader/Outline.tsx` lists 18 entries with h3s, then "0% read", then "9 past questions", plus a mono "Question bank (220)".
- **Target layout** (Fumadocs clerk-style track — https://www.fumadocs.dev/docs/ui/layouts/page): header "On this page" `--t-cap` `--text-3` + fold button; a 1px `--hair` vertical track with the active section shown as a 1.5px ink segment beside its label; labels `--t-sm`, active `--text` 500, others `--text-3`; h2 only (max 10), h3 appear under the active h2 only. Below: "Questions on this lesson (9) →" one text link. Folded strip: the reading meter as a vertical 1.5px ink line with the stop.
- **Parts**: `Outline.tsx` rewritten; `outlineSpy.ts` kept.
- **Features**: clicking scrolls with `scroll-behavior: smooth` (auto under reduced motion) and updates `#hash` with `replaceState`; `j`/`k` move by section.
- **States**: lesson with fewer than 3 headings (rail hidden, column centred).
- **Motion**: the active segment moves `--d-hover` `--ease-move`; reduced: jumps.
- **Accessibility**: `nav aria-label="On this page"`; active link `aria-current="location"`.
- **Build steps**: rewrite `Outline.tsx`; remove `nr-toc-progress`, `nr-toc-bar`, `nr-toc-link` CSS (progress lives in the top line and TimeLeft).
- **Done when**: never more than 10 visible entries; works on DSA and notes.

### E5. The 680px column and body type

- **Job**: comfortable, book-quality reading.
- **Today**: 20px sans body at ~95–100 characters a line; h2 with a full-width underline.
- **Target**:
  | Element | Spec |
  |---|---|
  | Body | Newsreader (D7) `--t-read`: 18/30 desktop, 17/28 phone; `--text`; paragraph gap `--s5`; `hanging-punctuation: first`; `text-wrap: pretty` |
  | Plain reading font option | Appearance → "Reading font: Book / Plain" switches body to Inter 17/28 (D39) via `[data-read-font='plain']` |
  | h2 | Inter 600 `--t-h2`, margin-top `--s7`, margin-bottom `--s3`; **no underline** |
  | h3 | Inter 600 `--t-h3`, margin-top `--s6` |
  | h4 | Inter 600 `--t-h4` |
  | Lists | `--s2` between items; markers `--text-3` |
  | Bold | 600; colour words in figures (G1) repeat here in `--link` 600 only when the figure uses the accent for that word |
  | Links | `--link`, underline 1px offset 3px (always underlined when Appearance → "Underline links" is on) |
  | Inline code | JetBrains Mono 0.9em, `--surface-2`, radius `--r-xs`, padding 1px 4px |
  | Tables | Inter `--t-sm` `tnum`, horizontal hairlines only, header `--text-3` 500; wide tables scroll inside a breakout |
  | Quotes | 1.5px ink line at left, `--s4` padding, `--text-2` |
  | Selection | `--selection` |
  | Hindi / Devanagari | Tiro Devanagari Hindi for reading (D9) via `:lang(hi)` |
- **Build steps**: write these rules once in `styles/reader.css` under `.nr-prose` (rename `notes-prose`/`nx-read` to it); delete duplicates in `notes.css`, `notes-reading.css`, `reading.css`, `learn.css`.
- **Done when**: same text in DSA and notes lessons renders identically (screenshot pair in PR).

### E6. Sidenotes (Tufte margin notes)

- **Job**: remarks, definitions and "why" notes beside the text, not boxes inside it.
- **Today**: `components/reader/Sidenote.tsx` exists (margin at ≥1180px reading area, else an inline "note" marker) but most remarks are coloured callout boxes.
- **Target layout**: at ≥1280px, notes float into the right margin between column and TOC rail (width 200px, `--t-sm`/20 Inter, `--text-2`), aligned to their reference line; the reference is a superscript number in `--link`; the note starts with the same number. When the TOC rail is open and space < 200px, notes render inline. Below 1280: the number is a button; tapping opens the note inline under the paragraph (Tufte's ⊕ toggle — https://edwardtufte.github.io/tufte-css/).
- **Features**: numbered per lesson; never overlap (stack with `--s2` and push down); hover on the number highlights the note.
- **States**: inline-expanded; collapsed.
- **Accessibility**: number is `<button aria-expanded aria-controls>` (narrow) or `<a href="#sn-3">` (wide); note `role="note"`.
- **Build steps**: rewrite `Sidenote.tsx` (`MARGIN_AT` from 1180 to the 1280 layout breakpoint, measured on the frame); add authoring support: notes Markdown `[^side: …]` in the notes renderer (`gate/notes/render/`) and `{ t: 'side' }` block in `learn/types.ts`; update `client/src/learn/AUTHORING.md` and `docs/gate/notes-pipeline/README.md` with one paragraph each.
- **Done when**: a test lesson with 3 sidenotes shows them in the margin at 1440 and inline at 390.

### E7. Callouts (three kinds only)

- **Job**: set apart a note, a pitfall or an optional deep dive.
- **Today**: many coloured callout kinds with icon tiles in `notes.css` and `learn.css`.
- **Target**: react.dev's family (https://react.dev/learn):
  | Kind | Look |
  |---|---|
  | Note | `--surface-2` block, radius `--r-sm`, padding `--s4 --s5`, a run-in label "Note." in Inter 600 `--t-sm` |
  | Pitfall | the same block plus a 2px `--warn` line at left and the run-in label "Pitfall." with the warning glyph (word + icon, D3) |
  | Go deeper | a `<details>` with summary "Go deeper: <title>" Inter 500, chevron; body in the column; closed by default |
  | Worked example (notes) | run-in label "Example 4.2" (Inter 600), question in the body face, solution in a "Show working" fold; one surface step, no border, no icon (research/03 §1.3) |
  Every other existing kind maps to one of these (write the mapping table in the PR). No icon tiles, no emoji.
- **Build steps**: create `components/reader/Callout.tsx`; map node types in `gate/notes/render/NotesContent.tsx` and block types in `learn/ui/Blocks.tsx`; delete the extra kinds' CSS.
- **Done when**: grep shows only these four classes in reader CSS.

### E8. KaTeX

- **Job**: maths that sits quietly in text and scrolls when long.
- **Today**: KaTeX 0.19.1 at the default 1.21em.
- **Target**: `.nr-prose .katex { font-size: 1.1em }` inline; `.katex-display { font-size: 1.21em; overflow: auto hidden; padding: var(--s2) 0 }` (https://katex.org/docs/issues); equation numbers in the right margin `--text-3`; colour `--text`; long displays get a 24px edge fade on the scrolling side.
- **Accessibility**: KaTeX's MathML output stays (`output: 'htmlAndMathml'`); the scroller is `tabindex="0"` with `aria-label="Equation, scrolls sideways"` only when it overflows.
- **Build steps**: add rules to `styles/reader.css`; check `node scripts/gate/audit-render.mjs --solutions` still passes.
- **Done when**: no vertical scrollbar on any display equation in the OS and DSA lessons.

### E9. Figures in lessons

The look of every figure is §G. In the reader: the prose introduces each figure; figures sit in the
column (600px "medium" or the full 680) and break out to `--nr-wide` (960px) only when needed; caption
"Fig. 3.2 — …" under it; at most **one live figure per section**, other figures in the same section
render as posters with "Play" (research/03 §2.2). Static images: no frame, radius 0, a caption.

### E10. Code blocks

Use `CodeBlock` (A10) everywhere in the reader; DSA solutions in five languages use `SyncedLangTabs`
(A11). Long solutions fold after 24 lines with "Show all 60 lines".

### E11. Highlights, notes and the Notebook

- **Job**: mark lines, write notes beside them, find them later.
- **Today**: `components/reader/LessonHighlights.tsx` (CSS Custom Highlight API, anchors in `anchor.ts`), listed in GATE → Notebook → Highlights; an icon in the tool row; notes lessons only.
- **Target**:
  - **One** highlight style: `::highlight(nx-hl)` background = `--link` at 22% (dark) / 30% (light) mixed into `--bg` (Readwise has one style and uses tags — https://docs.readwise.io/reader/docs/faqs/highlights-tags-notes).
  - Selecting text shows a small floating bar (`--surface-3`, radius `--r-sm`, 36px tall): `Highlight · Note · Copy`. Keys: `h` highlight selection; with no selection, `↑`/`↓` move a paragraph focus marker (a 1.5px ink line at the paragraph's left) and `h` highlights the paragraph; `n` adds a note; `t` adds a tag.
  - Notes show in the right margin (like sidenotes) at ≥1280, as a small count marker at the line's end below that.
  - **Notebook sheet** (right `Sheet`, 400px; ⌘⇧N): tabs "Highlights (4) · Notes (2)"; each item quote (Newsreader `--t-sm`), note, tags, "Go to"; multi-select with `x` → Export Markdown / Delete (undo); tags filter.
  - Highlights in DSA lessons too (target key `dsa/<topic>/<page>`).
- **States**: signed out (bar shows "Sign in to highlight"); none yet ("Select text in any lesson and press H."); anchor not found after a lesson edit (listed as "Couldn't place this highlight" with the quote, never lost); offline (queued).
- **Motion**: floating bar fades in 150 ms; no movement.
- **Accessibility**: highlights carry no meaning for screen readers (MDN — https://developer.mozilla.org/en-US/docs/Web/API/CSS_Custom_Highlight_API), so the Notebook list is the accessible view; the bar is a `toolbar`; delete uses Undo (6 s, D36).
- **Data and API**: `GET /api/gate/me/highlights`, `POST /api/gate/me/highlights/:subject/:lesson`, `PATCH /api/gate/me/highlights/:id`, `DELETE …/:id` (existing). **New:** accept `subject = 'dsa'` and lesson `topic/page` (check validation in `src/routes/gate-notes.js` ~569; extend + test); add `tags TEXT` (JSON array, max 5 tags of 24 chars) to `gate_notes_highlights` with a migration in `src/db.js` (core store) and accept it in PATCH. Test: extend the existing highlights test file or add `tests/highlights-tags.test.js`.
- **Build steps**: 1. Restyle `highlights.css`. 2. Create `components/learn-kit/Notebook.tsx`. 3. Mount `LessonHighlights` in `TopicPage.tsx`. 4. Server change + test.
- **Done when**: highlight → note → tag → export works by keyboard only.

### E12. Read aloud (Listen)

- **Job**: hear the lesson with the spoken word marked.
- **Today**: `components/reader/ReadAloud.tsx` (word highlight `nr-word`, `wordTrack.ts`, voices from the voice server with browser fallback) behind an icon.
- **Target layout**: **Listen** in the tool row opens a slim bar docked at the bottom of the column (above TimeLeft; 48px; `--surface-3`; radius `--r-md`): Play/Pause · ‹ 10 s · 10 s › · speed `0.75× 1× 1.25× 1.5× 2×` (a menu, up to 3× per Readwise — https://readwise.io/reader/update-march2023) · voice › · sleep timer (10/20/30 min) · ✕. The spoken word: `::highlight(nr-word)` underline 2px `--link` (not a fill, so highlights stay readable).
- **Features**: start from any paragraph (paragraph context menu "Listen from here", or `r` with the focus marker); position saved with reading position (E14); voice "padh ke sunao" / "stop reading" (existing); figures are skipped with "Figure 3.2: <caption>" spoken.
- **States**: voice server unreachable (falls back to the browser voice, one line "Using your browser's voice"); no voice at all ("Listening isn't available in this browser"); Hindi lesson uses an Indian voice where available.
- **Motion**: bar slides up 8px + fade `--d-menu`; reduced: fade.
- **Accessibility**: bar is `region aria-label="Listening"`; Space toggles when the bar has focus; current sentence is not announced (would double the audio).
- **Build steps**: restyle `ReadAloud.tsx`; move its trigger to `ToolRow`; add speed/sleep state to `components/reader/speech.ts`.
- **Done when**: works on DSA and notes; keyboard only; reduced motion.

### E13. Reading language and Translate

Two different things, both under ⋯:

1. **Reading language** (existing, authored): English · Hinglish · हिंदी from `LanguageMenu.tsx` / `gate/notes/lang.ts`. Languages not written yet show "Soon" muted. The "This lesson isn't in Hindi yet" note stays as one muted line.
2. **Translate on this device** (new): Chrome's built-in Translator API (desktop Chrome 138+; check `'Translator' in self` and `Translator.availability({ sourceLanguage: 'en', targetLanguage })` — https://developer.chrome.com/docs/ai/translator-api). Free and private: text never leaves the device. Offer Tamil, Telugu, Bengali, Marathi, Kannada, Malayalam, Gujarati when available. Translates text nodes of `.nr-prose` only (never code, maths, figures: `translate="no"` on them). A one-line banner "Translated on your device from English · Show original". **Hidden** when the API is missing; no paid fallback.

- **States**: downloading a language pack ("Getting Tamil ready… 40%"); failed ("Couldn't translate on this device").
- **Build steps**: create `components/reader/translate.ts` (feature detect, `Translator.create`, translate in chunks of paragraphs, cache per lesson in memory); add menu rows.
- **Done when**: menu row absent in Firefox/Safari; works in desktop Chrome.

### E14. Reading position sync

- **Job**: open any lesson on any device exactly where you left it.
- **Today**: notes save a scroll percentage (`reportScroll`, `flushScroll`); DSA marks pages read; no cross-device "where".
- **Target**: save `{ key, anchor (last heading id passed), frac (0–1 within that section), page (DSA), figure step (if a figure has focus), device ('phone'|'tablet'|'desktop'), at }` every 10 s while reading and on `visibilitychange` via `navigator.sendBeacon` (research/10 §5.5).
- **Features**: the "Continue where you left off · Section 4 · on your phone, 2 h ago" banner (E1); Home's Continue (§B1) and subject ReadingLines use it.
- **Data and API (new)**: `PUT /api/me/reading-position` (body above; rate-limited like `progressLimit`), `GET /api/me/reading-position?key=` and `GET /api/me/reading-positions?limit=5` (most recent). Table `reading_positions(user_id, key, anchor, frac, page, step, device, updated_at, PRIMARY KEY(user_id, key))` in the **core** store (`src/db-stores.js`), never touching two stores. Router: add to `src/routes/learn.js` (or a new `src/routes/reading.js` mounted in `src/server.js`). Test: `tests/reading-position.test.js` (save, read back, newest wins, other user can't read, beacon body accepted as `text/plain`). Uses `tests/helpers/free-port.js`.
- **Built (server, S4c)**: `src/routes/reading.js`, table `reading_positions` keyed by `username` like the other per-member tables. `POST` is accepted beside `PUT` because `navigator.sendBeacon` can only POST; a save carries the device's `at`, so a late beacon never moves the place back.
- **Build steps**: server first (own PR), then `client/src/lib/readingPosition.ts` used by `ReaderFrame`.
- **Done when**: reading on a phone emulation then opening desktop shows the banner with the right section.

### E15. Time left (`TimeLeft` strip)

- **Job**: say how much is left, the Kindle way (https://www.makeuseof.com/show-reading-progress-kindle/).
- **Target**: a 32px strip at the bottom of the column, `--t-cap` `tnum` `--text-3`, centred: "8 min left in this lesson". Tap or `t` cycles: "8 min left" → "Page 3 of 24" (DSA) / "Section 4 of 9" → "52% read". The choice is remembered (`nx.reader.timeleft`) and never changes by itself (Kindle users disliked forced changes — https://blog.the-ebook-reader.com/2024/08/09/last-kindle-update-changed-reading-progress-indicator-and-some-hate-it/).
- **How time is computed**: words left ÷ the member's own pace (words/minute from their last 10 lesson sessions, stored locally; default 200 wpm), plus 30 s per figure and 60 s per check left.
- **Accessibility**: a `button` with `aria-live="off"` (no chatter); the reading line at the top carries `role="progressbar"` with `aria-valuenow`.
- **Build steps**: create `components/learn-kit/TimeLeft.tsx`; remove `ReadLine`/`ReadMeter` in `NotesLessonPage.tsx`.
- **Done when**: values change as you scroll and match the meta minutes at the start (±10%).

### E16. Splitting long lessons

- **Job**: no single page longer than about 25 minutes.
- **Today**: some notes lessons are 90 minutes on one page ("1 h 30 min").
- **Target**: notes lessons over 30 minutes get **parts**: one lesson, several pages (`/courses/os/process-states/2`), split at h2 boundaries closest to every 20–25 minutes. The `PageStepper` shows "Part 2 of 4"; progress, checks and "done only when earned" stay per lesson (read to the end of the last part).
- **Build steps**: 1. In the notes API (`src/routes/gate-notes.js` `GET /api/gate/notes/:subject/:lesson`), add `parts: [{ from: headingId, minutes }]` computed at build time by the notes pipeline (`scripts/gate-notes/`), not at request time. 2. Client renders only the current part's nodes. 3. `#anchor` links to a heading in another part redirect to that part. 4. Add route param `:part?` in `App.tsx`. 5. Test `tests/notes-parts.test.js`: parts cover every node once, each ≤ 30 min, anchors resolve.
- **Done when**: no rendered page has meta over 30 min; old links with `#hash` land correctly.

### E17. Focus mode

- **Job**: only the text.
- **Target**: `f` or ⋯ → Focus: folds both panels, hides the top bar (peeks on hover at the top 8px), and dims every block except the one in view to 40% opacity (Apple Books Line Guide — https://support.apple.com/fr-ca/HT201478). Esc exits. Remembered per person (`POST /api/settings` key `reader_focus`).
- **Motion**: dim 150 ms; reduced: no transition.
- **Accessibility**: announce "Focus mode on" politely. Only blocks **outside** the reading band (the middle 60% of the viewport) are dimmed; the block being read stays full ink, so the text you read always keeps its 4.5:1 contrast. Dimming is visual only; screen readers are unaffected.
- **Build steps**: `components/reader/focus.ts` with an IntersectionObserver on direct children of `.nr-prose`.
- **Done when**: Esc always exits; works with Listen running.

### E18. Print

- **Job**: a clean paper copy of a lesson.
- **Target**: `@media print` in `components/reader/print.css`: only the column; Newsreader 11pt/15pt; figures print their **poster** (§G7) plus a QR code to the live figure (`qrcode` already used by ShareSheet — check the package); code in JetBrains Mono 9pt with wrapping; links show their URL after the text for external links only; `@page { margin: 18mm 16mm; @top-left { content: "NexoraGuru · " string(title) } @bottom-right { content: counter(page) " / " counter(pages) } }` (Chrome 131+ margin boxes — https://developer.chrome.com/blog/print-margins); KaTeX prints as is; sidenotes print as footnotes at the section end.
- **Build steps**: create print CSS; ⋯ → Print calls `window.print()` after switching every figure to poster mode.
- **Done when**: Chrome "Save as PDF" of the OS lesson has no UI chrome and page numbers.

### E19. Explain marks, videos and past questions in the reader

- "Explain" marks beside h2 (`explain/SectionExplain.tsx`): visible on hover/focus of the heading on desktop; on touch a small "Explain" text after the heading in `--text-3`. The side sheet keeps its function; restyle to `Sheet`.
- `ExplainVideos` under the lesson: a T1 list of videos (poster 16:9 thumbnail, title, author monogram, length, "Helpful (12)"); the player is Video.js 10 per D34 (owned by the video plan).
- Past questions (`LessonPyqs`): a `Collapsible` "Past GATE questions from this lesson (9)" before the end block, rows as in D2.

### E20. Phone reader strip and sheets

- Sticky 44px strip: `‹` (BackButton, no props), `3 / 24` (opens the page list sheet), `On this page` (opens TOC sheet), `⋯` (ToolRow menu). Hides on scroll down, shows on scroll up (`transform: translateY`, `--d-menu`).
- Sheets are Base UI Drawer bottom sheets (D35), max-height 85dvh, a 4px × 36px grab handle in `--edge`, swipe to close (follows the finger 1:1).
- The end block's Finish is a full-width 48px button.
- The floating AI button is gone (D24); Ask lives in the top bar; on reader routes the phone's Ask is in ⋯.

---

## F. Skill page (`/courses/:subject/skill/:node`, `/courses/dsa/skill/:node`; T2 small)

- **Job**: one skill: what it is, how well you know it, and what moves it.
- **Today** (code only, no screenshot): `SubjectPage.tsx` "blooms" the node in place with a spring zoom into `components/nexus/CourseLesson.tsx` (635 lines): a path rail, `MasteryRing`, `MasteryMeter`, `ExamInsight`, `Flashcards`, `TestOut`, `UnlockPath`, `CrossChips`, `Badge`s, a `Lock` icon, `Sparkles`; the zone colour drives the page.
- **Target layout**:
  ```
  DESKTOP (max 840 column inside the 1120 page; right column 280px at ≥1280 for "Needs / Leads to")
  Courses › Operating Systems                                   (top-bar crumb)
  Context switching                                              (h1 --t-h1 Newsreader 500)
  Saving one process's state and loading another's.              (one-line definition, --font-read)
  Familiar  ▮▮▯▯   → next: Proficient                            (LevelMeter + text)
  What moves it: finish 2 lessons and answer 6 questions right.  (--t-sm --text-2)
  [ Continue: Process states ]   ⋯ (Test out · Flashcards · Notes · Copy link)
  ─────────────────────────────────────────
  Lessons                         (h2 --t-h3)
   1.2 Process states …     22 min · 5 checks    ◐
  Practice questions              (h2)
   GATE-2019-17 …                     solved ✓
  Past GATE questions (4)         (h2, rows)
  Your notes                      (h2; inline-editable textarea, optimistic save)
  Right column: Needs (prerequisite skills with level words) · Leads to (dependents)
  PHONE: one column; Needs/Leads to become a "Prerequisites" Collapsible after the meter.
  ```
- **Parts**: `PageHeader`, `LevelMeter` (D3), `IndexRow`, `Textarea` (`components/sc/textarea.tsx`), `Collapsible`, `DropdownMenu`, `HoverPreview`.
- **Features**: the skill card (`?card=1`) opens the written notes in the reader (keep); **Test out** (existing `GET/POST /api/nexus/testout/:subject/:node`) as a T6 flow in a Dialog: "8 questions · about 10 min" → questions → result "Mastered" or "Familiar"; Flashcards open in a Sheet; notes save optimistically with `mutate()` (Undo on clear); "Mark for review" (`POST /api/nexus/review/:subject/:node`) in ⋯; ⌘K "Test out of this skill".
- **States**: not started ("Start with: <lesson>"); mastered ("Mastered on 12 Dec · Keep it fresh: 3 review questions due"); no lessons written (Practice first); loading; error + Retry; signed out (level hidden; "Sign in to track this skill").
- **Motion**: no bloom, no zoom, no ring fill. Normal route fade. On reaching Mastered: the level word changes with a 150 ms cross-fade; nothing else (the pen moment is only for lessons, D20).
- **Accessibility**: h1, h2 sections; `LevelMeter` hidden, the word read; notes textarea labelled "Your notes on Context switching".
- **Data and API**: `GET /api/nexus/node/:subject/:node`, `/api/nexus/content/:subject/:node`, `/api/nexus/pyqs/:subject/:node`, `/api/nexus/mistakes/:subject/:node`, `PUT /api/nexus/notes/:subject/:node`, `POST /api/nexus/done/:subject/:node`, test-out endpoints (all existing).
- **Build steps**:
  1. Create `pages/subject/SkillPage.tsx` rendered by the `/skill/:node` routes instead of the in-place bloom.
  2. Reuse data parts of `CourseLesson.tsx`; delete `MasteryRing`, `CrossChips` colours, `Lock`, `Sparkles`, `Badge` uses; delete `NodePanel.tsx`/`NodeExtras.tsx` pieces no longer imported (grep).
  3. Remove the `bloom` object and the `AnimatePresence` tree/lesson swap from `SubjectPage.tsx`.
- **Done when**: no lock, ring or dial; Back from a skill returns to the subject's Skills tab at the same scroll (React Router `<ScrollRestoration>`); axe 0; light/dark/360.

---

## G. Nexora Motion figures everywhere (the Ink figure grammar, D29)

Every animation on the site is drawn by Nexora Motion (`client/src/motion/`). This section restyles
the library itself, so DSA traces (`motion/adapt/trace.ts`), GATE solution scenes
(`motion/adapt/gate.ts`), notes figures (`viz/VizScene.tsx`), the dry run, Mirror Run, Engineering
views and the 404 figure all change at once. `research/12` is binding; this section turns it into
exact edits.

**Rule for this section:** figure transitions follow research/12 §2.8 timings (up to about 1 s per
stage). D19's 400 ms ceiling is for interface chrome, not for the teaching move inside a figure.
Figure chrome (buttons, scrubber thumb, menus) follows D19.

### G1. Grammar tokens (`motion/motion.css`, top of file)

Replace the `--nm-*` block (lines 9–42 today) with ramp tokens derived from the theme (so both modes follow automatically):

```css
.nm {
  --fig-ink:    color-mix(in oklab, var(--text) 92%, var(--bg));   /* current fill, the one emphasised stroke */
  --fig-line:   color-mix(in oklab, var(--text) 70%, var(--bg));   /* structure strokes, values */
  --fig-quiet:  color-mix(in oklab, var(--text) 45%, var(--bg));   /* indices, inactive pointers, lifelines */
  --fig-faint:  color-mix(in oklab, var(--text) 20%, var(--bg));   /* done items, guides, grid */
  --fig-wash:   color-mix(in oklab, var(--text) 7%,  var(--bg));   /* visited / in-range fill */
  --fig-paper:  var(--bg);                                           /* figures sit on page paper */
  --fig-on-ink: var(--bg);                                           /* text on a current (ink-filled) cell */
  --fig-accent: var(--link);                                         /* ONE element per frame */
  --fig-error:  var(--err);                                          /* real faults only, always with a word */
  --fig-stroke: 1.25px;  --fig-stroke-strong: 2px;  --fig-stroke-guide: 1px;
  --fig-r-cell: 2px;     --fig-r-box: 4px;
  --fig-sans: var(--font-ui);  --fig-mono: var(--font-code);
}
@media (pointer: coarse) { .nm { --fig-stroke: 1.5px; } }
```

Contrast rules, added to `tests/theme-contrast.test.js` for both modes:
- `--fig-line` against `--bg` ≥ 3:1 (strokes are graphics, WCAG 1.4.11).
- `--fig-quiet` and `--fig-faint` are for **strokes and fills only**, never for text. Small text in figures (indices, captions, edge labels) uses a new token `--fig-index: var(--text-3)`, which already passes 4.5:1 on every surface (00 §3).

**Interpretation of D8 inside figures:** program tokens (values, indices, variable and pointer names, addresses) are data from code, so they use JetBrains Mono; every name or label written for people (box titles, captions, edge labels, step sentences, counters) uses Inter. State this rule at the top of `docs/ui/motion-library.md`.

### G2. The `Figure` shell (`motion/Figure.tsx`, new; replaces the `nm-player` card)

- **Job**: the one frame every figure lives in: drawing, caption, controls, step sentence, code.
- **Today** (`Player.tsx`, `.nm-player` 20px card → `.nm-stage-wrap` 14px darker inset → lit blocks; `.nm-head` title + eyebrow; "Hide the stage"; accent dot row; accent counter): three nested surfaces read as a widget.
- **Target layout** (Distill/Tufte/Ciechanowski frameless figures — https://distill.pub/guide/, https://ciechanow.ski/css/base.css):
  ```
  DESKTOP (inside the reading column or breaking out to --nr-wide)
                  [ drawing on page paper, no frame, fixed aspect per figure ]
  ───────────────────────────────────────────────────────────────── 1px --hair
  Fig. 3.2  Binary search halves the range each step.                        ⋯
  ◀  ▶  ▶|   ─────────┼──┼──┼──●──┼──┼──┼──┼──┼──   7 / 23      0.5×  1×  2×
  Step 7 · mid = (4 + 7) / 2 = 5. a[5] = 41 > 37, so hi moves to 4.
  ┌ code panel (beside at ≥1100 when the figure has code; below otherwise) ┐
  └─────────────────────────────────────────────────────────────────────────┘

  PHONE
  [ drawing, full column width ]
  ─────────────
  Fig. 3.2  Binary search halves…            ⋯
  ◀ ▶ ▶|  ────────●──────  7/23
  Step 7 · mid = 5 …
  code: 4-line window, current line centred, "Show all code"
  ```
  Margins: `margin: 2.25em auto 2em` (Ciechanowski 2.3/2em). Widths: `small` 400px, `medium` 600px, `column` 680px, `wide` `--nr-wide`. Aspect fixed per figure (`aspect` prop or computed from the largest frame), so steps never change the height.
- **Parts**: `Stage` (G6), `Scrubber` (G3), `ControlsRow` (G3), `StepSentence`, `CodePanel` (G4), `VarsStrip` (G4), `FigureMenu` (`DropdownMenu`).
- **Features**:
  - Caption "Fig. *chapter*.*n*" numbered by the reader (`FigureNumberContext` provided by `ReaderFrame`); "Fig." in Inter 600 `--text`, text `--t-sm` `--text-2`, bold parts `--text`.
  - ⋯ menu: Hide figure, Pause all figures (site-wide, `nx.figures.paused`; Ciechanowski's global toggle), Copy link to this step (`?fig=3.2&step=14`), Pop out (G8), Full screen (`F`), Show all passes (sorts, G9), Download still (SVG of the current frame).
  - Deep link: `?fig=3.2&step=14` opens paused at that frame and scrolls the figure into view (research/10 §4.10).
  - Interruptible: Next mid-move jumps to the end state at once (Apple HIG Motion).
  - Swipe left/right on the figure steps (phones), using pointer capture only after horizontal intent > 10px (Red Blob — https://www.redblobgames.com/making-of/draggable/), never trapping vertical scroll.
  - One live figure per section: the reader passes `live={false}` to the others, which render as posters (G7) with a "Play" text button that makes them live (and the previous live one becomes a poster).
  - Pauses when off screen (IntersectionObserver) and when the tab is hidden.
  - Starts by itself when it comes on screen (owner, 2026-12-23; `motion/inView.ts`), from its first step, until the reader uses its controls.
- **States**: loading (poster or a fixed-aspect blank area with "Loading figure…" after 200 ms); failed ("This figure couldn't load. Retry" with the poster if available); reduced motion (cut to end states, autoplay off, traffic dots off and rates as numbers — research/12 §2.9); paused-all (figures show their poster and a "Paused · Play" button); offline (poster + "Needs a connection" only if the frames need the server; recorded frames work offline).
- **Motion**: see G5.
- **Accessibility**: `<figure>` with `<figcaption>`; the drawing is `role="img"` with `aria-label` = the current step sentence; the step sentence is `aria-live="polite"` only while stepping by keyboard or controls (not while autoplaying, to avoid chatter); every control ≥ 36px desktop / 44px touch; keys in §0.5 when the figure has focus (the `<figure>` is `tabindex="0"` with `aria-keyshortcuts`).
- **Data and API**: none.
- **Build steps**:
  1. Create `motion/Figure.tsx`, `motion/Scrubber.tsx`, `motion/CodePanel.tsx`, `motion/FigureMenu.tsx`, `motion/figure.css`.
  2. Rewrite `motion/Player.tsx` (`MotionPlayer`) to render `Figure`; keep its props and the maker inputs row (inputs become a quiet row of `Field`s above the caption with a secondary "Run" button).
  3. Make `learn/engine/FramePlayer.tsx` (DSA) and `viz/VizPlayer.tsx` (notes) render through `Figure` so there is **one** chrome. Their frame logic stays.
  4. Delete `.nm-player`, `.nm-head`, `.nm-eyebrow`, `.nm-title`, `.nm-stage-wrap`, `.nm-side`, `.nm-count`, `.nm-dots`, `.nm-dot*`, `.nm-btn[data-primary]`, `.nm-speed` from `motion.css`, and the equivalent player CSS in `viz/viz.css` and `learn/learn.css`.
- **Done when**: every figure on `/courses/dsa/arrays`, an OS lesson and the Engineering lesson shows identical chrome; `node --test tests/nexora-motion*.test.js tests/viz-*.test.js` pass; axe 0.

### G3. Controls row and scrubber

- **Controls**: icon buttons 36×36 (44×44 touch), Lucide `chevron-left` "Previous step", `play`/`pause`, `chevron-right` "Next step", `skip-forward` "Last step"; 1.5px stroke, no fill, hover `--surface-2` (`--fig-wash` on paper), radius `--r-sm`. **Play is the only filled button and only before the first play** (ink fill per D5); after that it is a plain icon button.
- **Scrubber** (`motion/Scrubber.tsx`):
  - Track 2px `--fig-faint`; played part 2px `--fig-line` (the ink line, §0.2). No accent.
  - Step ticks: 1px × 6px `--fig-quiet` per step; key steps (predict stops, phases from step ids `phase:*`) 1px × 10px.
  - Thumb: 12px ink circle (`--text`) desktop, 20px on touch, 44px hit area.
  - "This step": a 6px `--stop` dot 6px above the current tick (§0.2).
  - Many steps (> 60): ticks only for key steps; others implied.
  - Optional **execution timeline** (Bret Victor's dot-per-line — https://worrydream.com/LearnableProgramming/) for loop traces: a 12px row of 3px dots under the track, one per executed step; hovering a code line lights its dots in `--fig-ink`.
  - ARIA slider (https://www.w3.org/WAI/ARIA/apg/patterns/slider/): `aria-valuemin=1`, `aria-valuemax=n`, `aria-valuenow`, `aria-valuetext="Step 7 of 23: hi moves to 4"`; arrows step, Home/End, PageUp/PageDown 5.
- **Counter**: "7 / 23" Inter `tnum` `--t-sm` `--text-3` (not mono, not accent).
- **Speed**: text segmented control `0.5×  1×  2×` (`ToggleGroup`, items 32px, selected `--text`, others `--text-3`); 1.5× dropped (three choices are enough; the menu offers 1.5× under "More speeds"). On phone it moves into ⋯. Remembered site-wide (`nx.figures.speed`; replaces `viz/speed.ts` storage).
- **Autoplay dwell**: `max(1800, 1400 + 40 × words(stepSentence))` ms at 1× (research/12 §2.8), replacing the fixed `1100 / speed` in `Player.tsx:75`.
- **Done when**: a keyboard-only user can scrub, and NVDA reads the value text.

### G4. Code panel and variables strip

- **Code panel** (`motion/CodePanel.tsx`): `CodeBlock` look (A10) on `--surface-2`, radius `--r-sm` (6 in research/12 → use the 8px token D15), JetBrains Mono 13.5px/1.65; line numbers only when the step sentence cites them.
  - Current line: 8% `--text` band full width + 2px `--fig-accent` bar in the gutter (the one accent that appears every step, unless an item claims it — then the gutter bar is `--text`).
  - Just-ran line: 4% `--text` band (Python Tutor's next/just-ran pair, monochrome).
  - Focused range: other lines at 55% opacity, 200 ms fade (Motion Canvas selection — https://motioncanvas.io/docs/code).
  - Version changes (translate, fix, Mirror Run diffs): patience diff morph 600 ms (Motion Canvas) — removed lines fade 180 ms, added lines fade in 240 ms, kept lines move.
  - Language follows `SyncedLangTabs`; the tab row sits on the panel's top edge.
  - Phone: a 4-line window that keeps the current line centred; "Show all code" expands.
  - Replace `.nm-code div[data-on='true']` (accent 16% fill + inset shadow) with the bands above.
- **Variables strip** (`VarsStrip`, above the code): `name = value` pairs, JetBrains Mono 13px, names `--fig-index`, values `--fig-ink`, separated by `--s4`; a value changed this step gets a 1px `--text` underline for one step. Delete `.nm-var` chips (boxes) and the `nm-tick` translate/glow animation (`motion.css:103`).
- **Step sentence** (`StepSentence`): Inter `--t-sm` (15px)/1.5 `--text`, "Step 7 ·" in `--text-3`; when the step names a thing (the frame's accent item), that word is `--fig-accent` 600 (the colour-word link, Ciechanowski/Distill). Long sentences wrap; never truncate.

### G5. Motion inside figures (`motion/choreo.ts`, `MotionStage.tsx`)

| Move | Duration at 1× | Easing |
|---|---|---|
| Value changes in place | 180 ms cross-fade, no glow, no translate | `cubic-bezier(0, 0, 0.3, 1)` |
| Pointer slides | 320–600 ms, `320 + 70 × cells moved` capped at 600 | `cubic-bezier(0.4, 0.14, 0.3, 1)` (Carbon expressive — https://carbondesignsystem.com/elements/motion/overview/) |
| Swap | ~1000 ms, one stage; arcs one over, one under (keep `traderAt`) | same |
| Structure change | staged detach → move → attach, ≤ 1000 ms each, ≤ 3 stages (Heer & Robertson — https://homes.cs.washington.edu/~jheer/files/2007-AnimatedTrans-InfoVis.pdf) | same |
| Enter | 240 ms fade + 4px rise | `cubic-bezier(0, 0, 0.3, 1)` |
| Leave | 180 ms fade (no scale) | `cubic-bezier(0.4, 0.14, 1, 1)` |
| Traffic dot | 3px round dots, constant speed, spacing by rate | linear |
| Camera pan (only when a structure outgrows the frame) | 600 ms, never zoom and pan together | `--ease-move` |
| Chrome press | 110 ms | `--ease-out` |

Rules: no bounce, overshoot, scale pulse, glow, shake or rotation; a mark that keeps its identity
**moves**, a different thing fades (never morph one item into another); every in-between frame is a
valid picture (the t = 0.25/0.5/0.75 tests stay).

**Exact edits in `choreo.ts`:**
1. `ease` (line 23) stays for layout tweens; add `export const easeExpressive = bezier(0.4, 0.14, 0.3, 1)`, `easeEnter = bezier(0, 0, 0.3, 1)`, `easeExit = bezier(0.4, 0.14, 1, 1)` (a small cubic-bezier solver in `motion/bezier.ts`, no dependency).
2. `planBeats` (line 586): cap each of `detach`, `move`, `attach` at 1000 ms and the total at 3000 ms; pointer-only frames use the distance formula above.
3. `picture()` (line 975): set `glow: 0` always and delete the `Math.sin(Math.PI * at)` glow; changed values cross-fade via `swap` with `easeEnter` over the first 180 ms of the move window.
4. Leaving blocks (line 1020): remove `scale: 1 - 0.08 * k` and the drift `ex * k * 0.6`; opacity only, with `easeExit`.
5. Entering blocks (line 1026): replace `scale: 0.92 + 0.08 * k` with `scale: 1` and a 4px rise (`y + 4 × (1 − k)`).
6. Remove `glow` from `DrawBlock` (line 661) once `Stage.tsx` no longer reads it.

**`MotionStage.tsx`:** honour `usePrefersReduced()` (exists) by jumping to `t = 1`; add `paused` prop (Pause all figures); stop rAF when off screen.

### G6. Drawing primitives (`motion/Stage.tsx`, `motion/parts.tsx`, `motion/layout.ts`)

**Exact edits in `Stage.tsx`:**
1. `Face` (line 60): drop the `.nm-rim` path (no lit top edge); one `<rect class="nm-face">` with `vector-effect="non-scaling-stroke"`.
2. `Record` (line 77): `rx = 12` → `rx = 2` (data records) — use `var(--fig-r-cell)` through a `R_CELL = 2` constant; `Cell` (line 122): `rx = 10` (and chip/token up to 17) → `R_CELL` for cells; chips/tokens are no longer boxes (pointer tags are text, G6 item 6).
3. `Part` (line 155) and `Card` (line 172), `Keys` (line 251): `rx = 12/10` → `R_BOX = 4`.
4. `Circle` (line 200): remove the rim arc (line 208).
5. Remove every `nm-glow` rect/ellipse (lines 112, 141, 158, 195, 211, 258).
6. `TagView` (line 362): draw pointer names as **text on a 1px stem** (no `<rect rx=7>` behind): mono 12px, `--fig-ink` for the pointer that moved this step, `--fig-index` for others. Stem 1px, 10px long, from the cell's top/bottom edge.
7. Tray (line 497) `rx={12}` → remove trays for data figures; keep a 1px `--fig-faint` outline with `R_BOX` only for named groups (scope frames, components).
8. Selection ring (line 536): 2px `--fig-ink`, `rx` = shape radius + 2, no accent.
9. Zones (line 553): 6% / 12% / 18% `--fig-wash` steps or line styles (solid / dash 4 4 / dot 1 3) with a **name label**, never `--nm-z` hues.
10. Rule labels (line 571): text with a paper halo (`paint-order: stroke; stroke: var(--fig-paper); stroke-width: 3px`), no rect.

**Exact edits in `motion.css` (after G1 tokens):**
- `.nm-block { filter: var(--nm-shadow) }` → delete (no shadows inside figures).
- `.nm-face { fill: var(--fig-paper); stroke: var(--fig-line); stroke-width: var(--fig-stroke) }`.
- `.nm-cell-field { fill: transparent }`; slot holding a value: `[data-state='filled'] .nm-face { fill: var(--fig-wash) }`.
- `.nm-label { fill: var(--fig-index); font: 400 11px var(--fig-mono) }` (indices above cells).
- `.nm-value { fill: var(--fig-line); font: 450 14px var(--fig-mono); font-variant-numeric: tabular-nums }`; current: `fill: var(--fig-on-ink); font-weight: 600`.
- `.nm-null` → not text: null is a diagonal slash across the field (SICP — https://sarabander.github.io/sicp/html/2_002e2.xhtml); add `.nm-null-slash { stroke: var(--fig-quiet); stroke-width: 1px }`.
- `.nm-caption`, `.nm-corner`, `.nm-mark`: Inter 12px `--fig-index` (not mono).
- Wires: `.nm-wire { stroke: var(--fig-faint); stroke-width: var(--fig-stroke) }`, active `stroke: var(--fig-ink); stroke-width: 2px`; `.nm-wire-halo { stroke: var(--fig-paper); stroke-width: 4px }`; heads `fill` follows the wire's state.
- Wire labels: Inter 12px `--fig-index` with a 3px paper halo; delete `.nm-wire-label rect`.
- Cards (UML): `.nm-card-name` Inter 600 13px; `.nm-card-kind` Inter 12px `--fig-index`; `.nm-card-row` mono 12px; `.nm-card-lit` → `--fig-wash` only.
- Gates: `.nm-gate-back { stroke: var(--fig-line); stroke-width: var(--fig-stroke) }`; `.nm-gate-label` Inter 11px, no letter-spacing.
- Tokens (`.nm-token`): delete halo; a state token is the **ink fill of the state box** (research/12 §4 state diagrams).
- **Tones → states.** Replace every `[data-tone=…]` rule with the state table below, and map `Tone` in `model.ts` (line 16) to it:

| Old `Tone` | New state | Drawing |
|---|---|---|
| `base` | `untouched` | outline `--fig-line`, value `--fig-line` |
| `focus` | `compared` | 2px `--fig-ink` outline, value 600 |
| `active` | `current` | `--fig-ink` fill, value `--fig-on-ink` 600 |
| `done` | `done` | outline `--fig-faint`, value `--fig-index` (settles quiet; **no green**) |
| `muted` | `ghost` | 1px dash 4 4 `--fig-faint`, value muted or none |
| `warn` | `warn` | 2px `--warn` outline **plus a word label** ("collision"); max one per frame |
| `error` | `error` | 2px `--fig-error` outline **plus a word label** ("overflow"); max one per frame |
| `cat1`–`cat3` | `group1`–`group3` | wash 6/12/18% **plus a name label**, or line styles solid/dash/dot; never hue |
| (new) `visited` | `visited` | `--fig-wash` fill, outline `--fig-line` |
| (new) accent | `named` | the item the step sentence names: label and stroke `--fig-accent` (one per frame) |

  Keep `Tone` names as aliases for one release so recorded content keeps working (`model.ts`
  `TONES`), add the new names, and write a lint in `tests/nexora-motion.test.js`: **per frame at most
  one `current`, at most two `compared`, at most one `named`, at most one `error`/`warn`** (research/12 §2.6).
  Where existing lessons break the limit, fix the lesson's steps (never the test).

**`layout.ts` `FONT` (line 127):** `value: '450 14px var(--font-code)', valueSize: 14, small: 11, tag: 12`;
`textWidth()` default weight 450. Cells shrink from the old 18px-value sizes: array cells 44×44
desktop / 36×36 phone (G9). The geometry tests recompute; if a test holds fixed numbers, update them
by re-running the generator the test documents — never weaken a check.

**`parts.tsx`:** remove pictograms inside nodes (server racks, phone, cylinder); components are
text-first boxes (G9 system). Keep the drawings only behind a `legacyIcon` flag for one release if
an approved Engineering picture depends on them (check `tests/engineering-shots/`), then re-approve
the pictures.

### G7. Posters (still frames) and small multiples

- Every figure gets a `poster: stepId` (the most telling step, chosen by the author; default = last step) in `Lesson` (`model.ts` line 241) and in the notes/DSA viz specs.
- Poster = the same drawing at the same weights, no controls, a caption line; used for: non-live figures in a section, print, offline, `prefers-reduced-motion` before play, the Motion lab grid, and anywhere outside lessons.
- Build-time posters: `scripts/motion/posters.mjs` renders each poster to `public/fig/<lesson>/<fig>.{light,dark}.svg` (server-side SVG from `Stage` via `react-dom/server`, no browser) so index pages and print get an image without loading the engine. Add the script to CI's build step; `tests/nexora-motion-posters.test.js` checks every figure has a poster and no poster truncates a label.
- **Small-multiple strip** for processes (Sedgewick's row-per-pass trace — https://algs4.cs.princeton.edu/21elementary/TraceSelection.java.html): 3–4 posters of key steps in one row with tiny step captions, `minmax(0,1fr)` columns, one column on phone. Used on Home's "Pick up" if an idea preview is wanted (owner, §Y) and in the reader as an alternative to a second live figure.
- **No figures on index, subject or dashboard pages** (research/03 §2.2), except the 404's binary search.

### G8. Pop out (Document Picture-in-Picture)

- ⋯ → "Pop out" (`p`): `documentPictureInPicture.requestWindow({ width: 480, height: 360 })` (Chrome/Edge 116+, Firefox 151; not Safari — https://developer.chrome.com/docs/web-platform/document-picture-in-picture). Copy the stylesheets by iterating `document.styleSheets`, move the `Figure` (drawing + controls + step sentence, no code panel) into the PiP window with a React portal, and set `data-theme` on its `<html>`.
- The page shows the poster with "Playing in a separate window · Bring back".
- Closing the PiP window returns the figure to the page at the same step.
- Feature-detect `'documentPictureInPicture' in window`; hide the menu row elsewhere.
- Canonical use: keep a lesson figure beside the Solve editor.
- Build: `motion/popout.ts`; test manually in Chrome; note in the PR.

### G9. Per-structure specs (what changes in each kind)

Common grammar G1–G6 applies to all. `StructureKind` values from `model.ts` line 104.

| Kind | Spec |
|---|---|
| `array` (and strings) | Cells 44×44 desktop / 36×36 phone, radius 2, **0 gap with shared 1.25px edges** (one block of memory, CLRS — https://walkccc.me/CLRS/Chap02/2.1/). Indices above in mono 11 `--fig-index`. Range `lo..hi` = a 1px ink bracket under the cells with end ticks, labelled once; cells outside the range drop to `--fig-faint`. Swaps arc (keep). Sorts offer "Show all passes" (a row-per-pass table, small multiples). `dense: true` cells 24×36 for bits and digits. |
| `list` | Records = value cell 44 + next cell 22, radius 2; the pointer tail is a 2.5px dot inside `next`; null = diagonal slash. `head`/`tail` are text tags on stems. New records appear **below** the row until linked, then slide in (keep `tidy()`). |
| `tree` (BST, heap, trie, segment tree) | Circles 32px with values, or 10px bullet nodes for big trees; straight 1.25px edges stopping 2px short; tidy layout; optional faint level guides. Heap shows the array beneath, linked to the step's node by one 1px dotted line. Rotations staged: edges re-point, then nodes move (≤1 s each). |
| `graph` (BFS, DFS, Dijkstra, MST, topo) | 28px circles (label inside) or bullet nodes (label beside). Weights at edge midpoints, Inter 12 with paper halo. Frontier = 2px ink outline; visited = wash; current = ink fill. Tree edges found = 2px ink; others faint. Distance labels under nodes mono 11; on update the old value shows struck through for one step. Directed edges: 60° solid head 7px. Layout computed once, never moves. |
| `table` (DP) | Horizontal hairlines only (1px, 12% ink), header Inter 12 `--fig-index`; no per-cell boxes. Current cell = ink fill; its dependencies = 2px ink outlines with 1px arrows dep → cell **for this step only**. Unfilled cells blank. Wide tables scroll inside the figure; the current column kept in view (600 ms pan). |
| `grid` (maze, flood fill, matrix) | Square cells with shared 1px faint lines; walls solid `--fig-line`; start = ring, goal = cross (Red Blob — https://www.redblobgames.com/pathfinding/a-star/introduction.html). Frontier = wash + 2px outline; final path = 2px ink polyline through centres. Distances as 10px mono numbers, never colour. |
| `stack` / `queue` (deque, circular queue) | Stack vertical, top up, cells 120×32, names left (call stacks) or values centred; "top" text tag. Queue horizontal with `front`/`rear` tags. Push/pop move along one axis only. Circular queue = array + a wrap arrow (no donut). |
| `hash` | Bucket array vertical, 28px slots with index labels; chains as lists to the right. The hash written as one line above: `h("cat") = 312 mod 8 = 0`, result digit in ink. Collision = the word "collision" beside the bucket. Open addressing: small numbered probe dots under visited slots. |
| `scope` (dry run variables) | A frame = named box radius 4, 1.25px line, Inter 13 name top-left (`main`, `f(n=3)`); rows `name  value` mono 13 with hairlines. Active frame: 2px ink left rule; others quiet text. Uninitialised = `?`. Changed value underlined one step. |
| memory (bytes, stack and heap; `free`/`array` dense) | Byte strip of 24×24 cells; addresses grey mono 10 every 4 or 8 bytes; allocated block = wash + one outline around the whole block; free = blank. Pointer arrows from the variable's dot to the block's left edge. |
| `filemap` | Files = 8px square bullet + file name mono 12; grouped in layer columns titled Inter 12 `--fig-index`; import edges faint orthogonal with radius-6 elbows; the selected file's imports and dependents in ink; "Impact" = dependents' names to full ink and the count in the caption. |
| `classes` (UML) | Three compartments (name Inter 13/600 centred · attributes · operations mono 12) split by hairlines; radius 4; no fill (4% wash when selected). Visibility `+ − # ~` quiet; static underlined. Ends exactly UML: hollow triangle inheritance; dashed + hollow triangle realisation; hollow diamond aggregation; filled diamond composition; dashed + open arrow dependency. Multiplicities mono 11. |
| `sequence` | Participants are text headers (Inter 13/600) over a hairline, not boxes; lifelines 1px dotted (1 3) `--fig-quiet`; activation bars 8px wash + 1px outline; sync = solid + filled head, async = open head, reply = dashed. The message being sent = a 3px ink dot along its line (400–600 ms); arrived messages settle to `--fig-line`; labels above the line mono 12. |
| `pipeline` / `wire` / system (Engineering) | Text-first boxes: Inter 13/600 name + Inter 12 `--fig-index` role line ("load balancer · round robin"); radius 4; 1.25px line; paper fill; no icons; at most one 16px status badge, one reason at a time (IBM — https://www.ibm.com/design/language/infographics/technical-diagrams/design/). Multiple instances: two offset lines + "(×3)". Orthogonal wires, rounded elbows r 6. Traffic = 3px round ink dots at constant speed; rate shown by spacing, by a number on hover, and as a number under reduced motion ("120 req/s"). Overload = 2px `--fig-error` line + "overloaded"; down = faint + diagonal strike + "down". `200 OK` = plain mono text on the wire, ink when current (no green pill). The Geist hairline grid (1px, 6–8% ink — https://vercel.com/geist/grid.md) only behind system figures, `aria-hidden`. |
| course map | Bullet nodes (8px rings), Inter 12 labels beside; clusters as Newsreader 15 headings, no panels; edges 1px at 12% ink; focused subject's links 1.5px ink (§C2). |
| `timeline` (Gantt, events) | Gantt: one lane per process **or** the single-lane GATE style (offer both); bars 24px, radius 0, abutting, name inside mono 12; idle = blank labelled "idle"; integer ticks mono 11 below; running bar ink-filled, finished bars outlines; the ready queue as text beside a 1px ink "now" line moving at constant speed; waiting/turnaround in a small table beside, not more bars. Events: 1px axis, 6px ink dots, Inter 12 labels above, durations 2px ink spans. |
| state diagrams (`free` + links) | States = rounded rectangles radius 8, Inter 13; transitions labelled "event / action" Inter 12; initial = 8px filled dot; final = bullseye. The current state is the **ink fill of its box**; moving draws the arrow in ink tail→head over 500 ms, then the target fills (no travelling coin). Invalid transitions: dashed + an × and "not allowed". |
| automata (DFA, NFA, PDA, TM) | Circles 36px, names inside (q0). Accepting = double circle (3px gap); start = an arrow with no origin; self-loops above. Input tape below as an array strip with an ink caret. NFA current set = wash + ink outline on several states (the one case of several "current"; say so in the caption). PDA stack right, TM tape below, both in array grammar. |
| `circuit` | ANSI/IEEE Std 91 distinctive shapes, NOT bubble; wires 1.25px orthogonal with 3px junction dots; a wire carrying 1 = 2px ink, 0 = 1.25px faint; `0`/`1` mono 10 at output pins; propagation thickens along the wire, 300 ms per gate level, staged. K-maps: table grammar; groups as 1.5px rounded rectangles in solid/dash/dot line styles labelled with their term. |
| `venn` / `axis` / `note` | Venn: 1.25px outlines, regions shaded by wash steps with labels, no hues. Axis: 1px axis, ticks mono 11, marks 1.5px (Observable Plot defaults — https://raw.githubusercontent.com/observablehq/plot/main/src/marks/arrow.js). Note: Inter `--t-sm` text block, no box. |

Arrowheads everywhere: solid triangle, 60°, 7px at 1.25px stroke, filled with the shaft's colour (drawn per state). Edge routing: orthogonal with radius-6 elbows (systems, UML, file maps), arcs for array moves, straight for trees and graphs.

### G10. Predict pauses

- At a key step (`predict: true` on the step, or a `phase:` id chosen by the author) the scrubber stops on its long tick and the step sentence becomes a question.
- Arrays/pointers: "Where does **mid** go next?" — cells become targets (a solid 1.5px `--fig-ink` outline on hover and focus; never dashed); tap or arrow + Enter picks.
- Other figures: three text choices as `RadioGroup` rows under the figure + "Lock in".
- After answering, the true move plays; the sentence says "Right." or "It goes to 5, because a[5] > 37." A wrong pick leaves a 1px dashed `--fig-faint` ghost where the reader pointed (the only dashed use besides UML/ghost states).
- No confetti, no colour flash. One predict stop per figure at first; "More predictions" in ⋯ turns on the rest.
- Keyboard: arrows move between targets, Enter locks in, Esc skips ("Skip this prediction").
- Answers are logged locally only (no server change) unless the lesson is an Engineering lesson (§K2 uses its predictions API).

### G11. Mirror Run and Scene Voice entry points

- **Mirror Run** (`voice/mirror/MirrorRun.tsx`): under every lesson figure, one quiet text button in the controls row's right end: "Mirror Run" (and ⋯ → "Mirror Run: say your approach"). It opens **below the figure** as a second `Figure` titled "Your steps" with the same chrome; the comparison (`compare.ts`) shows the lesson's frame and the learner's frame as a **pair of posters** (small multiples) at the first difference, with one question as the step sentence. Typing steps (no AI) is a `Textarea` with "Run my steps". The mic is the top-bar mic.
- **Scene Voice** (`voice/scene/`): no new button. When a figure has focus and the mic is listening, the figure's caption line shows "Listening to this figure" in `--text-3`, and recognised commands ("swap pe ruko", "what if sorted") show as the step sentence prefix "You said: …". "What if" inputs rebuild the figure through the maker and show "What if: sorted input · Reset" in the caption.
- Both register voice actions; both obey reduced motion.
- Build: move the Mirror Run trigger from `learn/engine/VizPlayer.tsx` into `Figure`'s slot `extraActions`; restyle `voice/mirror/mirror.css` to tokens.

### G12. Motion lab / gallery (`/motion-lab`, `pages/motion/MotionLab.tsx`; T5) and Viz lab (`/viz-lab`)

- **Job**: the author's contract: every kind, every state, both modes, phone width.
- **Today**: dev-only (404 in production) yet named in crumbs; Viz lab is a separate dev page (`learn/ui/VizLab.tsx`).
- **Decision needed (§Y)**: serve `/motion-lab` to staff in production (recommended: the owner reviews figures on a phone). Until decided, remove any crumb or link that points there in production.
- **Target layout** (Storybook shape — https://storybook.js.org/docs/writing-stories): left list of kinds → examples (280px, folds); canvas in the middle on page paper; top strip toggles: Light · Dark · 360 px · Reduced motion · Pseudo-language +40% · Contact sheet; right panel (320px): grammar notes for the kind, the state limits per frame, the test status.
  - **Grammar sheet** at the top (staff): ink ramp swatches, stroke samples, the state table drawn with real cells, arrowheads, label scale.
  - **Contact-sheet mode**: every step of one figure as small multiples, plus t = 0.25/0.5/0.75 between pictures, light and dark side by side, and a 360px column.
  - Search (ledger line) filters by kind, lesson and structure.
  - Merge Viz lab into it (one gallery); delete `learn/ui/VizLab.tsx` after.
- **States**: permission denied (non-staff: "This page is for staff."); empty search.
- **Data and API**: static from `motion/lessons.ts`, `lessons-subjects.ts`, adapters.
- **Build steps**: rewrite `MotionLab.tsx`; route behind `AdminRoute`-style `StaffRoute` (the pattern in `components/admin/AdminRoute.tsx`) in production; keep `import.meta.env.DEV` lazy import for the dev-only extras.
- **Done when**: owner can open it on a phone; every `StructureKind` has at least one example; axe 0.

### G13. The 404 page figure

`pages/NotFoundPage.tsx` keeps its binary-search figure (it teaches, so it is allowed). Restyle to G grammar: the found cell = ink fill with paper text (not lavender); grey chip text fails contrast today — chips become cells with mono values. "Back to Today" becomes "Go to Home" ink primary (one per screen).

---

## H. The dry-run stage look (shared with Solve)

- **Job**: draw the student's own program step by step (Solve → Dry run; `docs/ui/dry-run.md`).
- **Today**: `components/solve/dryrun/DryRunPanel.tsx` + `StepExplain.tsx` drive `MotionStage` with `scope` boxes and the lens (`lens.ts`: `x = 8 + 12 → x = 20`); it uses the old lit blocks, mono 18px values and accent chips. The Solve page frame itself belongs to the practice plan; **this file owns only the stage look**, so Solve and lessons look the same.
- **Target layout** (inside Solve's bottom or right pane):
  ```
  ┌ pane header (owned by Solve) ─ Dry run · Input: [5 3 8]  ▾ ─────────────────┐
  [ stage on --bg: scope frames (G9 scope) + structures in their kinds ]
  ─────────── hairline
  ◀ ▶ ▶|  ───────●──────────  14 / 52        0.5× 1× 2×      ⋯
  Line 7 · sum = 8 + 12 → sum = 20                (lens line: mono for the expression, Inter for "Line 7 ·")
  ```
  The current line in the editor gets the G4 band (8% + 2px `--link` gutter) through a Monaco/CodeMirror decoration, not a separate code panel.
- **Parts**: `Figure` (G2) in `variant="pane"` (no caption numbering, no outer margins), `Scrubber`, `VarsStrip` hidden (variables are on the stage as scope boxes).
- **Features**: everything in G (keys, speed, deep link `?dry=14` on Solve, pop out to PiP so the stage floats beside the editor), plus: "Explain this step" (`StepExplain.tsx`) as a text button in ⋯; input editing stays in Solve's pane header.
- **States**: compile error (stage area shows "Fix the compile error to dry-run" with the first error line linked); program too long ("Showing the first 2,000 steps" note); no stage for a structure is **not allowed** (AGENTS.md: no step may have an empty stage; keep `tests/dryrun-structures.test.js`).
- **Motion**: G5. Reduced: cuts.
- **Accessibility**: as G2; the lens line is the `aria-valuetext` of the scrubber.
- **Data and API**: unchanged (client-side replay).
- **Build steps**: 1. Render `DryRunPanel` through `Figure` `variant="pane"`. 2. Delete dry-run-specific chip/glow CSS. 3. Run every `tests/dryrun-*.test.js`.
- **Done when**: the same scope frame looks identical in a lesson figure and in Solve's dry run (screenshot pair); all dry-run tests pass.

---

## I. Programming languages course (`/learn/languages`, `pages/LanguagesCoursePage.tsx`; T1 → T3)

### I1. Course home (T1)

- **Job**: pick a language and see the topics in teaching order with progress.
- **Today** (`d_learn_languages.png`, `p_learn_languages.png`): a second boxed back button (`BackButton` in the page) under the top-bar back; a tracked-caps eyebrow; seven language slabs (`PlLangCards`); a checkbox "Show the 13 topics for other languages"; then the numbered topic index (good, keep); on phone the slabs fill a screen.
- **Target layout**:
  ```
  DESKTOP (max 840)
  Programming languages                                         (h1)
  One course for C, C++, Java, Python, JavaScript, Go and Rust.  (line)
  Python · C · C++ · Java · JavaScript · Go · Rust               (SyncedLangTabs-style segmented control, text only)
  Python: readable, everywhere. {applies} of {total} topics apply.   (one muted line, numbers computed)
  12 of 28 topics · next: Loops · 18 min                [ Continue ]
  Unit 1  Getting started                                       (h2 --t-h3, unit summary under it)
   01  Your first program            3 pages · 15 min        ✓
   02  Variables                      …                      ◐
   07  Pointers           Not in Python                      (muted, no link)
  PHONE: the language control becomes one "Python ▾" select; rows as A1.
  ```
- **Parts**: `ToggleGroup` (language), `NativeSelect` (phone), `ReadingLine`, `IndexRow`.
- **Features**: choice stored via `lib/langStore.ts` (`nx.lang`, synced to settings), the same store as A11; topics not in the language show "Not in Python" (replaces the checkbox); search field (ledger line) over topics; `?lang=go` deep link.
- **States**: topic being written ("Being written", no link; "Notify me" only if push is on); loading; signed out (no progress).
- **Motion**: none.
- **Accessibility**: units are sections with h2; language control is a radio group named "Language".
- **Data and API**: `learn/content/languages/curriculum.ts` + `registry.ts` (`isPlTopic`, `plTopicLangs`), `useProgress()`.
- **Build steps**: rewrite `LanguagesCoursePage.tsx`; delete the in-page `BackButton`, eyebrow, `PlLangCards`, checkbox; keep `ai-topics` rows replaced by `IndexRow`.
- **Done when**: one back affordance only (top bar); axe 0; light/dark/360.

### I2. Topic lesson (T3) with code beside text

- **Job**: learn one topic in the chosen language, with runnable labs.
- **Today** (`d_learn_languages_pl-loops.png`): language as a small outlined button in the meta row; left panel lists 5 pages plus "Question bank 20"; "Fig. 1" has a lavender Run button cut in half by the Dock.
- **Target layout**: the reader (§E) plus, for walk-through sections, the **Stripe quickstart pattern** (https://docs.stripe.com/quickstarts.md): at ≥1100px the section becomes two columns — prose 1fr (max 520px) left, sticky code pane right (max 560px, `position: sticky; top: calc(var(--topbar) + 16px)`); as each step paragraph crosses 40% of the viewport (IntersectionObserver), its lines highlight in the code pane (A10 line highlight) and the pane scrolls to keep them in view. Below 1100px the code appears inline after each step (The Pudding stacked fallback — https://pudding.cool/process/responsive-scrollytelling/).
  The meta row reads "In Python · Change" (text; Change opens the language menu).
- **Parts**: `CodeBlock`, `SyncedLangTabs` on every code block and figure, `LabBlock` (I3), `StickyCode` (`components/learn-kit/StickyCode.tsx`, new).
- **Features**: switching language changes every block without moving scroll (A11); DocC-style "compare with previous step" — the code pane marks lines changed since the previous step with the diff gutter (`+`) (https://wwdcnotes.com/documentation/wwdc21-10235-build-interactive-tutorials-using-docc/).
- **States**: topic not in the chosen language: banner "This topic is about pointers, which Python doesn't have. Read it in C →"; lab language missing for a sample (tab disabled with tooltip).
- **Motion**: line highlight fades 150 ms; pane scroll `smooth` (auto under reduced motion).
- **Accessibility**: the sticky pane is `aria-hidden="false"` but its highlights are announced only when a step is activated by keyboard; every step paragraph has a "Show code for this step" link for screen-reader users that moves focus to the pane.
- **Data and API**: `learn/content/languages/*`.
- **Build steps**: 1. Add `{ t: 'walk', steps: [{ md, lines: { py: '3-5', c: '4-7', … } }] }` block type to `learn/types.ts` and render it with `StickyCode`. 2. Update `client/src/learn/AUTHORING.md` and `docs/languages/README.md`. 3. Convert one topic (`pl-loops`) as the reference in the same PR; others convert topic by topic (one topic per PR, AGENTS.md).
- **Done when**: `node scripts/languages/verify.mjs pl-loops` passes; the walk works at 1440 and 390.

### I3. Lab with output diff (`learn/ui/LabBlock.tsx`)

- **Job**: run the sample, change it, and see exactly how your output differs.
- **Today**: Run (lavender), editor, recorded output text; "You changed the code: press Run…".
- **Target layout**:
  ```
  Fig. 1  A while loop over the digits                         Python · C · …
  [ editor (CodeMirror on phone, Monaco on desktop per D31) ]
  [ Run ]  Reset  Copy                                   ⌘↵ to run
  Output                                         Expected · Yours · Differences   (segmented)
  ┌ mono 13.5, --surface-2 ───────────────────────────────┐
  │ 1  1                                                    │
  │ 2  3      ← line differs: yours "3", expected "2"       │
  └─────────────────────────────────────────────────────────┘
  stdin: 5   (shown when the lab has stdin)
  ```
  Run is the neutral solid secondary style (the page's one primary is Continue/Finish). Differences view: unified line diff, `−` expected / `+` yours with 6% `--err`/`--ok` tints, trailing spaces shown as `·`, missing final newline noted in words ("Your output has no newline at the end").
- **Features**: ⌘↵ runs; Reset restores the sample (Undo available, 6 s); output compared byte for byte, matching the course's own verification (AGENTS.md); "Open in Solve" in ⋯.
- **States**: running ("Running… 3 s" in the button, after 150 ms); queue busy ("The runner is busy. Trying again in 5 s…", auto-retry once); compile error (error lines mapped to editor lines with an underline and the message under the editor); runtime error / timeout (words, the exit code); offline ("Running needs a connection"; editing still works).
- **Motion**: none.
- **Accessibility**: output is `role="log" aria-live="polite"` announcing "Output matches" or "3 lines differ"; editor Esc leaves the editor (Josh Comeau's escape rule — https://www.joshwcomeau.com/css/interactive-guide-to-flexbox/).
- **Data and API**: `POST /api/run` (existing).
- **Build steps**: restyle `LabBlock.tsx`; add `lib/lineDiff.ts` (Myers diff, ~60 lines, no dependency).
- **Done when**: a deliberately wrong edit shows the right differing line in all 7 languages.

---

## J. AI courses (`/learn/ai-courses`, `/learn/ai-courses/:course`, `pages/AiCoursesPage.tsx`; T1 → T2 → T3)

- **Job**: the ten-course AI programme in teaching order, with what each topic needs.
- **Today** (`d_learn_ai-courses.png`): duplicate back button; tracked-caps eyebrow; a two-line slogan h1; "being written" grey text after titles; "Needs: …" links underlined on every row.
- **Target layout**:
  ```
  DESKTOP ≥1280: course contents list on the left (240px), topics on the right (max 840)
  AI courses                                                  (h1)
  Ten courses in teaching order. {written} topics written so far.   (numbers computed from curriculum data)
  Foundations · Probability · … (underline tabs <1280; left list ≥1280; ?course= in URL via the route)
  Course 1  Numbers and functions                              (h2)
   1.1  Numbers, sets and intervals        3 pages    Read ✓
   1.2  Functions and their graphs         4 pages    ◐
   1.3  Limits                             Being written      (muted, no link)
  PHONE: course switcher as a select at the top; rows as A1.
  ```
  "Needs" appears only as a muted line when a prerequisite is **not done** ("Needs: Functions and their graphs"), with a `HoverPreview` of that topic (Quartz popover previews — https://quartz.jzhao.xyz/features/popover-previews).
- **Parts**: `Tabs`/side list, `IndexRow`, `HoverPreview`, `ReadingLine` per course page.
- **Features**: course page = T2 with ReadingLine "4 of 24 topics · next: …"; lessons open in the reader (§E) with `AiWeb.tsx` parts (`WhatYouNeed`, `WhereNext`, `Stuck`) restyled as plain sections in the end block; topic rows prefetch on hover.
- **States**: an all-unwritten course: "This course is being written." (a date only if a real one exists); loading; signed out.
- **Motion**: none.
- **Accessibility**: as T1/T2.
- **Data and API**: `learn/content/courses` (`courseOfTopic`, `isAiTopic`), `docs/ai-courses/` curriculum data.
- **Build steps**: rewrite `AiCoursesPage.tsx`; restyle `learn/ui/AiWeb.tsx`; delete the second back button and eyebrow.
- **Done when**: no underlined "Needs" on finished prerequisites; axe 0; light/dark/360.

---

## K. Nexora Engineering pages

Code: `pages/engineering/` (home `EngineeringPage.tsx`, player `player/*`, studio `Studio.tsx` + `studio/`,
design `design/DesignStudioPage.tsx`, gallery `gallery/*`, preview, prototype) and `client/src/engineering/`
(engines, views, roles, studio). The plan files in `docs/engineering/` (`UX.md`, `VISUALS.md`,
`LESSON-SPEC.md`) stay binding for behaviour; this section changes the **look** only. Update `UX.md`
and `VISUALS.md` in the same pull request wherever a rule here changes what they say, and run
`node scripts/engineering/check-plan.mjs`. Approved pictures in `tests/engineering-shots/` will change:
re-approve them from the run's `engineering-pictures-<shard>` artifact after the owner looks.

### K1. Engineering home (`/engineering`; T1, "coming soon" state)

- **Job**: say what the course is, show every module, and open the published lesson.
- **Today** (`d_engineering.png`): `ComingSoon` = h1, two lines and one outlined "Browse Courses" button; the top crumb reads "NexoraGuru"; 75% empty.
- **Target layout**:
  ```
  Courses › Nexora Engineering                                        (top-bar crumb)
  Nexora Engineering                                                  (h1)
  How software works end to end, taught with live engines you drive.  (line)
  [ Try the first lesson: Why does refreshing a payment page warn you? · 25 min ]   (the one primary)
  Module 0  …                                    Planned
  Module 2  HTTP and the browser                 1 lesson published
     02-01  Why does refreshing a payment page warn you?   25 min   Published ✓/○
  …
  Get a note when Module 2 opens   (muted link; only when push is on)
  PHONE: same, one column.
  ```
- **Parts**: `PageHeader`, `Button` primary, `ChapterFold` per module, `IndexRow`.
- **Features**: module rows from `player/courseContent.ts`; lesson minutes from the lesson data (never typed); drafts show only to staff with the word "Draft".
- **States**: nothing published (no primary; modules listed "Planned"); signed out (progress kept on this device, line "Your progress stays on this device until you sign in", existing rule R15).
- **Motion**: none. **Accessibility**: as T1. **Data and API**: `GET /api/engineering/progress`.
- **Build steps**: rewrite `ComingSoon` in `EngineeringPage.tsx`; fix the crumb label in the shell's route map to "Courses › Nexora Engineering".
- **Done when**: crumb correct; one primary; axe 0; light/dark/360.

### K2. Lesson player (`/engineering/:slug`, `player/LessonPlayer.tsx`; T4 Stage)

- **Job**: a question, a live engine you drive, predictions, checks and a drill, in the one reader.
- **Today** (`d_engineering_02-01-refresh-warning.png`, phone): TOC of 25 entries named by step type ("Explore 1, Explain 1, Predict 1…"); a "Your progress" slab under the TOC covered by the AI button; meta "about 25 minutes · Live · Model · Checked…"; placement check as a slab banner; stage = three nested slabs with a green "Live" chip and three controls; on phone progress and the module list come before the question.
- **Target layout**:
  ```
  DESKTOP ≥1280 (ReaderFrame; the stage is sticky beside the text inside each section that uses it)
  rail 264 │ column 560 (text)            │ stage 560, sticky top: topbar+16  │ (TOC folds to strip by default)
           │ The question                 │ ┌ one surface --surface-1, r 8 ───┐
           │ Predict: refresh after POST  │ │ Browser · Wire · Server · Code   │ ← segmented control on the top edge
           │ …                            │ │ [ engine view, G9 system grammar ]│
           │                              │ │ Running            Why?  Side by side │
           │                              │ └──────────────────────────────────┘
           │                              │ Ask about what the stage shows…  [field]
  1024–1279: stage inline above each step that uses it.
  PHONE: question first → stage inline, full width, view switch as a select, "Pin stage" keeps it at the top (max 45dvh) while steps scroll → progress only in the end block.
  ```
  Meta: "25 min · 4 predictions · 1 drill · Checked against its sources on 11 Dec 2026" — "Live" and "Model" become a muted state word on the stage ("Running" / "Replay") with a tooltip explaining it. Placement check = one line under the meta: "Know this module? Take the placement check · 8 min →".
- **TOC by meaning**: entries name the idea ("The question", "What the browser sends", "Predict: refresh after POST", "Safe and idempotent", "Two fixes shops use", "Check", "Drill"); only Predict and Check keep a muted prefix. Under the TOC one text line "4 of 7 parts". Headings come from the lesson's own step titles (`headings()` in `LessonPlayer.tsx`): add a required `title` to each step in `LESSON-SPEC.md` and the lesson checker.
- **Parts**: `ReaderFrame`, `StickyStage` (`components/learn-kit/StickyStage.tsx`: sticky within its section parent, The Pudding pattern — https://pudding.cool/process/scrollytelling-sticky/; never `100vh`, use `dvh`), `ToggleGroup` view switch, `EndBlock`.
- **Predictions** (`PredictBox` in `player/parts.tsx`): a `CheckQuestion`-style block in the text: question, choices or a value field, **Lock in**; then the stage runs and the result line reads "You said 'resend'. It was 'warn first'." Locked state disables choices.
- **Checks / AI check / Drill** (`CheckBox`, `AiCheckBox`, `DrillBox`): same block look as A8; the AI check shows its rubric points as a plain list with each quoted phrase in Newsreader italic is **not** used (italic serif emphasis is banned in headlines only; quotes in body are fine) — show quotes in `--font-read` regular inside “ ”.
- **Ask about this** (`StageAsk.tsx`): one-line field under the stage ("Ask about what the stage shows…"); answers open in a right `Sheet` (400px) and never cover the stage; on phone a bottom sheet. Engine-record answers first, then Guru (existing rule).
- **Go deeper** (`GoDeeper.tsx`): the E7 "Go deeper" fold.
- **Features**: stage keys (`1`–`4` views, figure keys G0.5); `?step=` deep link (existing `pinStep`); stage voice actions (`stageVoice.ts`); Pop out the stage (G8); progress export/delete stay in ⋯ (`PrivacyPanel`).
- **States**: engine loading (poster + "Starting the browser model…" after 200 ms); engine failed ("The stage couldn't start. Read on; the steps still make sense." + Retry — `Failed` in `LessonStage.tsx`); prediction locked; reduced motion (steps jump, packets don't fly, rates as numbers); draft (staff "Draft" in crumb); signed out (device store).
- **Motion**: G5; view switch is a 150 ms cross-fade; reduced: instant.
- **Accessibility**: stage is a `region` named "Stage: Browser view"; view switch is a radio group; predictions are fieldsets; results announced politely.
- **Data and API**: existing `POST /api/engineering/lessons/:id/predictions|check|ai-check|drill|complete|deeper`, `POST /api/engineering/placement/:module`, `POST /api/engineering/ask`, `GET /api/engineering/me/export`, `DELETE /api/engineering/me`.
- **Build steps**: 1. Port `LessonPlayer.tsx` onto `ReaderFrame` + `StickyStage`. 2. Delete `ProgressPanel` slab (progress in end block + TOC line). 3. Restyle `player/player.css` (748 lines) to tokens; remove the nested slabs and the green chip. 4. Restyle `engineering/views/views.css` and `views/grammar.ts` to the G9 system grammar (text-first boxes, 3px dots, Geist grid). 5. Run `node scripts/engineering/e2e/lesson-run.mjs` (all 4 shards) and `tests/engineering-*.test.js`.
- **Done when**: lesson-run passes in light, dark, 360px and reduced motion with axe 0; new pictures approved by the owner.

### K3. Lesson studio (`/engineering-studio`, `pages/engineering/Studio.tsx`; T7 Ledger, staff)

- **Job**: the ledger of every lesson with its checks and health.
- **Today** (`d_engineering-studio.png`): frosted slab around a table; the same lesson repeated three times with identical titles; boxed segmented control; two equal heavy buttons.
- **Target layout**: header "Lesson studio" + one primary "Open lesson…" (a combobox) + ⋯ (View gallery, Staff preview, Design studio); underline tabs `Lessons · Health · Device errors` (`?tab=`); a plain `Table` on the page surface: Lesson · Status (Published / Draft / Fixture) · Verified (date) · Engines · Checks ("12 of 12 pass") · ⋯; group headings as section rows (Course, Test lessons, Broken on purpose). The broken fixture reads "Fails on purpose" and "12 of 12 failed as expected" in muted text. Detail (`/engineering-studio/:source/:lesson`) opens as T5: play the lesson left, `en.md` editor with preview right (`resizable.tsx`, layout remembered), findings list under.
- **Features**: sticky table header; `j`/`k`; row context menu (Open, Open in studio, Copy link); Health tab shows the weekly report as a table; Device errors tab is a table with filter.
- **States**: permission denied; health report missing ("The weekly report hasn't arrived. It needs the ENG_HEALTH_TOKEN secret." — existing rule); loading; error + Retry.
- **Data and API**: `GET /api/engineering/studio/check/:source/:id`, `GET /api/engineering/studio/health`.
- **Build steps**: restyle `Studio.tsx`, replace `studio/studio.css`; keep `tests/engineering-studio.test.js` green.
- **Done when**: no slab; titles disambiguated by group rows; axe 0.

### K4. Design Studio (`/engineering-design`, `design/DesignStudioPage.tsx`; T5 Workbench)

- **Job**: design a system from cited blocks, run it, review it, export it.
- **Today** (`d_engineering-design.png`): "Start from" slab with a native "Choose File" input; a guide slab (Back/Next/Close); Name field; canvas in a slab in a slab; heavy labels with pictograms; the Dock covers the sixth box.
- **Target layout**:
  ```
  DESKTOP (full bleed under the top bar)
  ┌ top strip 44px: [Untitled design ✎]  New ▾  Open…  │  Run  Review  Export ▾  │  ⋯ ┐
  ├ left palette 240 (folds) ┬ canvas (ELK layout, G9 system grammar, Geist grid) ┬ right sheet 360 ┤
  │ Load balancer            │                                                    │ selected block: │
  │ Cache                    │      [Visitors] ─── [Load balancer] ─── [Web ×3]   │ settings,       │
  │ …(10 blocks; hover shows │                                                    │ cited numbers   │
  │  its cited number)       │                                                    │ with sources    │
  └──────────────────────────┴────────────────────────────────────────────────────┴─────────────────┘
  PHONE: "Building a design is easiest on a laptop." once; canvas read-only with Run.
  ```
  The guide = `CoachPopover` (A14) attached to the part it explains ("1 of 8 · Next"), the eight steps of the method. "Open…" is a styled button over a hidden file input. Run in progress: strip shows "Running · 12 s · Stop". Review findings: a numbered list in the right sheet, each linking to its block.
- **Parts**: `Button`, `DropdownMenu`, `Sheet` (docked, non-modal), `CoachPopover`, `Input` inline title; canvas via the existing ELK worker and Nexora Motion `system` kind.
- **Features**: drag blocks from palette (and a keyboard alternative: Enter on a palette row adds it to the selected block's right); ⌘Z/⇧⌘Z undo/redo of canvas edits (`lib/undo.ts`); autosave to the device with "Saved on this device" text; Export ▾ (design document, Module 14 spec, PNG/SVG); `?design=` share links if designs are stored (they are local today; do not add a server store without the owner, §Y).
- **States**: empty canvas ("Drag a block here, or start the guided design"); invalid file (inline under the strip: "This file isn't a NexoraGuru design."); run failed; review with no findings ("No findings. 15 rules checked.").
- **Motion**: traffic dots per G5; sheet slides `--d-sheet` `--ease-sheet`; reduced: numbers instead of dots.
- **Accessibility**: canvas nodes focusable with names ("Load balancer, round robin, 3 instances"); arrow keys move selection; the guide is skippable.
- **Data and API**: client-only (`engineering/studio/*`, `content/engineering/studio/blocks.json`). After behaviour changes run `node scripts/engineering/studio-records.mjs`.
- **Build steps**: restructure `DesignStudioPage.tsx` (1,123 lines) into `design/TopStrip.tsx`, `Palette.tsx`, `Inspector.tsx`, `Guide.ts`; replace `design.css`; remove pictograms from blocks (G6 `parts.tsx`).
- **Done when**: no native file input visible; nothing covers the canvas; axe 0; light/dark/360.

### K5. View gallery (`/engineering-gallery`, `gallery/EngineeringGalleryPage.tsx`; T5, staff)

- **Job**: every engine view in every state, for review and owner approval.
- **Today** (`d_engineering-gallery.png`): 12 boxed tabs in a row (`?section=stage|states|parts|diagrams|why|time|worlds|knobs|map|roles|design|message`).
- **Target layout** (Storybook shape): left list of sections → states (240px); canvas middle with a toolbar `Light · Dark · 360 px · Reduced motion`; right panel: the record's notes and the **approval control** ("Approved by owner on 11 Dec" or "Waiting for approval · Approve") — the page's one primary for the owner.
- **Features**: `?section=&state=&mode=` in the URL (existing `section`, `mode`); keys `j`/`k` through states.
- **States**: permission denied; approval failed (inline + Retry).
- **Data and API**: existing gallery data; approval stays as the repo does it today (committed pictures) — the control links to the instructions if there is no server approval endpoint; do not invent one.
- **Build steps**: rewrite the section nav as a side list; restyle `gallery.css`.
- **Done when**: all 12 sections reachable from the side list; axe 0.

### K6. Project map (`views/map/ProjectMapView.tsx`, gallery `?section=map`) and code design (`?section=design`)

- File map in G9 `filemap` grammar: layer columns, 8px square bullets, mono file names, faint orthogonal imports, the selected file's imports/dependents in ink; "Impact: 7 files depend on cart.js" in the caption.
- Code design view (`CodeDesignView.tsx`) and `SequenceView.tsx` in G9 `classes` / `sequence` grammar; design checks (`design/smells.ts`) listed under the figure as numbered findings, each linking to its card.
- Public GitHub repo input (`GET /api/engineering/repo`): one field "github.com/owner/repo" + "Read"; states: reading, not public ("This repository isn't public."), too large (the existing limit message).
- Build: restyle `views/map/map.css` and the design view CSS; run `tests/engineering-map*.test.js`, `tests/engineering-code-design-*.test.js`.

### K7. Be the system (roles: `engineering/roles/*`, gallery `?section=roles`)

- The learner plays the server, balancer, DNS or the database scheduler. Layout: the stage (G9 system) on top; under it a **response builder** (`ResponseBuilder.tsx`) as a plain form: status line select, headers as rows (name · value inputs), body editor (CodeMirror), **Respond** (primary); the waiting request shown as the message view (`views/message/`, labelled parts of an HTTP/1.1 exchange) in mono with Inter part labels.
- States: waiting for you ("The browser is waiting for your answer · 12 s"), answered (result line in words), wrong (the browser's real reaction shown on the stage, plus "Why?").
- Restyle `roles/roles.css`; keep `tests/engineering-roles.test.js` green.

### K8. Preview and prototype pages (`/engineering-preview`, `/engineering-prototype`)

Staff-only; same T3/T4 templates; the word "Staff preview" in the crumb. Restyle `prototype/prototype.css` (600 lines) to tokens; no separate look.

---

## X. Done when (whole file)

Tick every box before calling the learning redesign finished.

- [ ] Every part in §A–§K has its own pull request merged with green CI, in the §Z order.
- [ ] `npm test` passes, including new tests: `tests/reading-position.test.js`, `tests/notes-parts.test.js`, `tests/highlights-tags.test.js` (or the extended highlights test), `tests/settings-focus.test.js`, `tests/nexora-motion-posters.test.js`, the per-frame state limits in `tests/nexora-motion.test.js`, the bullet-layout check in `tests/courses-tree.test.js`, and the figure contrast pairs in `tests/theme-contrast.test.js`.
- [ ] Existing suites untouched in spirit and green: `tests/nexora-motion*.test.js`, `tests/viz-*.test.js`, `tests/dryrun-*.test.js`, `tests/engineering-*.test.js`, `tests/gate-notes*.test.js`, `tests/reader-*.test.js`, `tests/notes-bank.test.js`. No test skipped, disabled or deleted.
- [ ] `cd client && npx tsc -b`, `npx oxlint src`, `npx vite build` pass; first-route JS ≤ 170 KB brotli; Shiki, React Flow, pdf.js and the figure engine load only where used.
- [ ] `node scripts/site/crawl.cjs` (signed in as the owner): 0 page errors, 0 failed API calls, 0 axe violations, no sideways scroll, on every route in this file, in dark, light and at 360px.
- [ ] `node scripts/engineering/e2e/lesson-run.mjs` all shards pass; new pictures approved.
- [ ] `node scripts/gate/audit-render.mjs --solutions`, `npm run notes:check`, `npm run nexus:check`, `npm run courses:tree` (no diff after commit), `node scripts/languages/verify.mjs <topic>` for converted topics.
- [ ] Screenshots retaken in **real light mode** (research/12 and 15 found every `l_*` capture was dark): fix the capture first (set the theme in storage and `data-theme` before load), then attach light, dark and 360px images of every page to its PR.
- [ ] Keyboard-only pass on: Home, Courses Index and Map, a subject page, a notes lesson, a DSA lesson (including a figure, a check, Finish), a languages lab, the Engineering lesson.
- [ ] Reduced motion: nothing moves except ≤120 ms fades; figures cut between steps.
- [ ] Banned list (00 §4) clean on every page in this file: no gradients, glass, grain, glows, coloured icon tiles, rainbow per item, cards in cards, pill buttons, bounce, tracked capitals, mono eyebrows, flames, XP bars, badges, dials, padlocks, dashed outlines (except UML/ghost states inside figures), more than one primary per screen, floating buttons over content.
- [ ] The pen moves only at the moment a lesson is earned (D20) in this area; the stop appears only for "you are here", "this step" and "done".
- [ ] `AGENTS.md` updated in the same PRs where a rule changed: reader width (680px, no width setting), figure grammar (tones → states, fonts in figures), one reader frame, Courses opens on Index, skill pages are routes (no bloom), Explore's `syn`/`added` fields, the reading-position API.
- [ ] `docs/ui/motion-library.md`, `client/src/learn/AUTHORING.md`, `docs/gate/notes-pipeline/README.md`, `docs/languages/README.md`, `docs/engineering/UX.md` and `VISUALS.md` updated to match.

---

## Y. Open questions for the owner

Ask these in the first message of the build session. Defaults are given so work never stops.

1. **Motion lab in production**: serve `/motion-lab` to staff on the live site so you can review figures on your phone? Default: yes, staff only.
2. **Home "idea" preview**: keep a small still "Idea of the day" strip (three posters, plays only inside its lesson), or nothing? Default: nothing.
3. **Discover / random picks** (`/api/today/picks`): remove from Home entirely, or move to Explore as one "Something new" line? Default: remove.
4. **Explore "Most used"**: confirm the six — Courses, GATE past questions, Problems, Live rooms, Messages, Review.
5. **Course map dragging**: positions are laid out at build time; remove box dragging? Default: remove.
6. **Ranks tab**: a plain leaderboard table only (XP and level move to Profile, per D26). If "Rating" isn't in the leaderboard data yet, show Lessons and Questions until it is. OK?
7. **Reader width setting**: remove Standard / Wide / Full and always use the 680px column (D17)? Default: remove.
8. **Splitting long notes lessons** into parts of about 25 minutes (same lesson, same finish rule). OK to change the notes pipeline for this?
9. **DSA subject description**: the current line ("The competitive-programming rift…") is jargon. Approve a replacement, for example "Data structures and algorithms, from arrays to graphs, with animations, proofs and problems in five languages."
10. **On-device translation** (Chrome only, free, private) for Indian languages beyond English, Hinglish and Hindi: offer it, clearly labelled "Translated on your device"? Default: yes, hidden where unsupported.
11. **Welcome focus choices**: GATE CSE, GATE DA, Placements and DSA, Learning computer science, Teaching. Add or remove any?
12. **Design Studio designs**: stay on the device (today), or add saving to the account (a new server table)? Default: stay on the device.

---

## Z. Build order (one pull request each)

| # | Branch | Contents | Depends on |
|---|---|---|---|
| 1 | `redesign/learn-kit` | §A1–A8, A14–A16 components + CSS (no page changes yet) | foundation tokens and kit |
| 2 | `redesign/code-shiki` | A10 `CodeBlock`, Shiki worker, A11 `SyncedLangTabs`, `lib/langStore.ts` | 1, Nexora Ink Shiki theme |
| 3 | `redesign/reading-position-api` | §E14 server table, routes, `tests/reading-position.test.js` | — |
| 4 | `redesign/motion-grammar` | §G1, G5, G6 (tokens, choreo, Stage, motion.css, tones → states, FONT), test updates and state limits | foundation tokens |
| 5 | `redesign/motion-figure` | §G2–G4, G10–G11 (`Figure`, scrubber, code panel, predict, Mirror Run slot); FramePlayer and VizPlayer through `Figure` | 4 |
| 6 | `redesign/motion-posters` | §G7 posters script + test, G8 pop out | 5 |
| 7 | `redesign/reader-frame` | §E1–E5, E7, E8, E10, E15, E17, E19, E20; both lesson pages on `ReaderFrame` | 1, 2, 3, 5 |
| 8 | `redesign/reader-tools` | §E6 sidenotes authoring, E11 highlights + Notebook + server tags, E12 Listen, E13 translate, E18 print | 7 |
| 9 | `redesign/notes-parts` | §E16 (pipeline + API + route + test) | 7 |
| 10 | `redesign/learn-home` | §B1 | 1, 3 |
| 11 | `redesign/learn-welcome` | §B2 (+ settings focus test) | 1 |
| 12 | `redesign/learn-explore` | §B3 | 1 |
| 13 | `redesign/courses-index` | §C1, C3, C4, C5 | 1 |
| 14 | `redesign/courses-map` | §C2 (+ build-tree bullet layout and test), C6 | 13 |
| 15 | `redesign/learn-subject` | §D0–D5, §F skill page | 1, 14 |
| 16 | `redesign/dryrun-stage` | §H | 5 |
| 17 | `redesign/languages` | §I1–I3 (reference topic `pl-loops`) | 2, 7 |
| 18 | `redesign/ai-courses` | §J | 7 |
| 19 | `redesign/engineering-reader` | §K1, K2 (+ re-approved pictures) | 5, 7 |
| 20 | `redesign/engineering-staff` | §K3–K8 | 19 |
| 21 | `redesign/motion-lab` | §G12, G13 | 5, 6 |

After each merge: retake that page's light, dark and 360px screenshots, run the crawl, and tick its "Done when" list in the PR body.
