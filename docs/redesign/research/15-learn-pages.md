# 15 — Learning pages, one by one (round 3 deep dive)

Scope: home (`/hub`), welcome, Explore, Courses (Map, List, Ranks, Tutorials, Guided paths), subject pages (Lessons, Questions, Skills, Plan, Leaderboard, chapter web), the lesson reader (DSA lessons, written notes lessons), skill pages, GATE notes routes, the programming-languages course, AI courses, Nexora Engineering (home, lesson player, studio, design studio, gallery), and the motion/viz labs.

Research date: 2026-12-16. This file builds on `03-learning.md` and does not repeat it. File 03 already settled:
- the 68ch reading column;
- the type sizes;
- sidenotes;
- the three callout kinds;
- KaTeX sizing;
- the clerk-style TOC;
- the stream index for `/courses`;
- the metro-map idea;
- the Nexora Ink code theme;
- the Engineering stage ground.

Home anatomy is in `02-shell-home.md` §2.3. This file adds the **page templates**, the **states**, the **per-page faults seen in the screenshots**, and new references read in depth.

Every reference has a bracketed id. Its URL is in the Sources list at the end.

---

## 0. What the screenshots show across every learning page

These faults repeat on almost every screenshot, so they are fixed once, in the frame, not per page.

1. **The "light" screenshots are dark.** All 25 `l_*` captures (for example `l_courses.png` and `l_hub.png`) are pixel-for-pixel the dark theme. Either the capture did not switch the theme, or the account's saved look overrides it. **Light mode was not reviewed in this round.** Retake the `l_*` set after fixing the capture (set the theme in local storage and `data-theme` before load), and review it before any build sign-off.
2. **Two floating objects cover content.**
   - The AI button (bottom right, 52px) sits on top of:
     - the Engineering "Your progress" panel (`d_engineering_02-01…`);
     - body text on every phone page (`p_courses_os_process-states`, `p_learn_languages`);
     - the reader's last TOC line.
   - The Dock covers:
     - the course map's minimap (`d_courses`);
     - the "Run" button of the languages figure (`d_learn_languages_pl-loops`, where the Run button is cut in half);
     - the sixth Design Studio box (`d_engineering-design`).
3. **Two back buttons and two breadcrumbs.**
   - AI courses and Languages show the top-bar back button and also a second boxed ← button in the page (`d_learn_ai-courses`, `d_learn_languages`).
   - Subject pages show "Grow › Courses" in the top bar and also "Courses › Core Computer Science › Operating Systems" in the page.
   - Engineering pages label the top-bar crumb "NexoraGuru", which tells you nothing.
4. **Deep links do not show their tab.** `/courses/os?view=questions` and `/courses/os?view=ranks` look identical to `/courses/os` (`d_courses_os_view_questions`, `d_courses_os_view_ranks`). The tabs sit below a ~450px chapter web, so the page the link promised is off screen.
5. **The hierarchy is too loud.**
   - Lesson titles are set at about 56–60px bold with negative tracking, wrapping to two or three lines ("Process states, the PCB and context switching").
   - The reading column measures about 800px of text, roughly 95–100 characters per line.
   - The title outweighs the first paragraph, and the first paragraph outweighs everything else.
6. **Rules from AGENTS.md are broken on screen.**
   - Tracked small capitals: "A I  c o u r s e s" and "P r o g r a m m i n g  l a n g u a g e s".
   - A rainbow colour per item: blue, teal, green, orange and purple bullets in the Courses List.
   - Lavender primary buttons.
   - A green "Live" chip.
   - Underlined headings: subject names in the List are underlined links.
7. **Icon-only toolbars.** The reader's tool row is six unlabelled glyphs: bookmark, pencil, speaker, translate, list and expand (`d_courses_os_process-states`). Learners cannot tell "translate" from "language".
8. **Boxes in boxes.**
   - Engineering stage: page › stage slab › tab bar slab › panels.
   - Lesson studio: slab › table.
   - Subject page: "Start reading" slab above a slab of rows.
   - Explore: 44 tiles, each with an icon tile inside it.

---

## 1. The uniform templates (every learning page uses one of seven)

The owner asked for "proper structured uniform work on each page". The cleanest way to get there is a small set of page templates. Each page below names the template it uses. Every template shares the **page header** from `02-shell-home.md` §3: optional crumb, h1, one muted line, and at most one primary action on the right.

| Template | Used by | Skeleton (desktop ≥1024px) | Phone (<640px) |
|---|---|---|---|
| **T1 Index** | Courses List, AI courses, Languages home, Explore, GATE → Lessons, Engineering home, Tutorials, Guided paths | Header. An optional **Continue** line. A segmented control or filter row. Groups, each with a 13px label and **rows** (number · title · one line · facts on the right). Max width 1120px; two columns of rows at ≥1280px. | One column of rows. Filters fold into one "Filter" sheet. Continue stays first. |
| **T2 Book** | Subject page (DSA, OS, all 66), Languages course for one language, an AI course, a skill page | Header with a **reading line** ("12 of 40 lessons · next: Paging →") and one primary "Continue". Underline tabs: Lessons · Questions · Skills · Plan · Leaderboard. Tab content below. No chart above the tabs. | Same order. Tabs scroll sideways with an edge fade. Continue becomes a sticky bottom bar above the tab bar. |
| **T3 Reader** | DSA lessons, notes lessons, languages lessons, AI lessons, tutorials | Three columns: contents (folds), 68ch column, "On this page" (folds). One **tool row** under the title. An **end block** (checks, finish, next). | One column. Contents and TOC open as bottom sheets from a slim top strip ("3 / 24 · On this page"). The tool row folds into "⋯". |
| **T4 Stage** | Engineering lesson player, any lesson section with a live engine | T3, plus a **sticky stage** beside or above the text (Pudding sticky pattern [PD2]). Stage controls sit below the stage. | The stage goes inline between steps (Pudding stacked fallback [PD1]), with a "Pin stage" toggle. |
| **T5 Workbench** | Course Map view, Design Studio, Motion/Viz labs, gallery | Full-bleed canvas. A left inspector (folds). A top tool strip. A right detail sheet. No page slab around the canvas. | Read-only view with "Best on a larger screen" shown once. Pan and zoom only. |
| **T6 Flow** | Welcome / onboarding, placement check intro | One 560px column. A step count ("1 of 3"). One primary per step. "Skip" in the top right. | Same, with the primary pinned to the bottom. |
| **T7 Ledger** | Lesson studio, health, staff tables | Header, underline tabs, then a plain data table on the page surface (no slab). Sticky column header. Row hover only. | Table becomes stacked rows (title, then facts line). |

**Shared states.** Every template must draw all of these:

| State | Rule |
|---|---|
| Loading under 1 s | Nothing. |
| Loading 1–10 s | A skeleton of the real layout. |
| Empty | Glyph, one line, one action. |
| Error | A specific message plus Retry. |
| Offline | Desktop app: a cached copy plus a muted "Saved copy, 2 h ago" line. |
| Signed out | Read-only, with a quiet "Sign in to keep progress" line. |
| Draft / coming soon (staff) | A "Draft" text label, never a coloured chip. |
| Done | A check and muted text. Never confetti. |

Source rules are in 02 §3. The new evidence for the shared parts follows.

### 1.1 Lesson anatomy that the best courses share

The page order below is the "lesson contract". It is the same for DSA, notes, languages and AI lessons. Engineering adds the stage.

1. **Intro.** One paragraph that frames a question. react.dev opens each page with `<Intro>` [RD3]. Brilliant opens "with a problem that is right on the edge of your understanding" [BR4]. Nicky Case: "make them love your question" and give "a concrete experience" before the abstraction [NC].
2. **"You will learn".** 3–5 bullets, shown at the top of the page [RD3]. react.dev chapter overviews use `<YouWillLearn isChapter>` as an "In this chapter" list [RD2].
3. **Body.** Each `##` section ends with one live figure at most.
4. **Pitfall / Deep dive.** react.dev's `<Pitfall>` and `<DeepDive>` [RD3].
5. **Recap.** 3–6 bullets [RD3].
6. **Challenges / Check yourself.**
   - react.dev numbers challenges, and each has `<Hint>` and `<Solution>` [RD3].
   - DocC tutorials end with `@Assessments`, multiple choice where a wrong answer can show a hint and allow a retry [DC4].
   - Execute Program never uses multiple choice: answers run in a real interpreter, so any correct form passes [EP1][EP2].
   - NexoraGuru has both kinds: check questions (choice) and judged problems (run). Order them as recall first, then run.
7. **Finish.** The "done only when earned" button, then **Next lesson** with its title and time. DocC computes time per tutorial from `@Tutorial(time:)` and sums it on the table of contents [DC1][DC3].

### 1.2 Where interactive pieces go

**Josh Comeau's demo shell.**
- One reusable `<Demo>` component gives every widget the same frame and controls [JC1].
- Playgrounds carry "Reset Code", "Format code" and a resize handle that announces "Use left/right arrows" [JC2].
- Focus is trapped "until you press Escape" [JC2].

**NexoraGuru should adopt:**
- one `Figure` shell for every Nexora Motion player, dry-run panel and code runner;
- the same caption line ("Fig. 3 · A while loop over the digits", which the languages lesson already has);
- one control row: Play/Step ◀ ▶, speed, Reset, Expand;
- an Escape-to-leave rule for editors.

**Emil Kowalski's course platform** shows when the layout should change. The first version was centred, with video above the text. Once code exercises arrived, "I added a sidebar and made the main section wider" [EK]. Other details:
- Inter for text, Commit Mono for code;
- the Radix sand scale;
- one accent;
- the colour variables swapped once for dark mode;
- a Vaul drawer for the phone sidebar [EK].

This is close to the round-1 Ink direction. It confirms that a premium course can be built on Radix scales plus one accent.

**Stripe quickstarts.** "Step-by-step implementation instructions that highlight lines of code as you scroll down the page", with language and framework choices [ST1]. Use the same pattern for the languages course and DSA code walkthroughs: text on the left, sticky code on the right, and the lines for the current step highlighted.

**DocC.** "DocC can also automatically compare the current code file with the one from previous step" and highlight the change [DC1].

### 1.3 Reader tools (the tool row)

The tool row today is six bare icons. The premium target is **text buttons with icons**, at most four visible, and the rest under "⋯":

| Button (visible) | Under "⋯" |
|---|---|
| `Listen` | `Translate` |
| `Highlight` | `Focus` |
| `Save` | `Print` |
| | `Explain` (video) |
| | `Report a problem` |

Evidence for each tool:

- **Highlights.** Readwise Reader uses a paragraph **focus indicator** moved by ↑/↓, H to highlight, N to add a note and T to tag. Notes sit in the right margin on wide screens [RW1]. A Notebook tab holds document notes (Shift+N) [RW1].
  - Reader has **one** highlight style; its docs say it does not support multiple colours and suggest tags instead [RW1].
  - Recommendation: one ink-tint highlight (about 22% of the accent in dark, 30% in light), notes in the margin, a "Notebook" sheet per lesson, and tags for meaning ("doubt", "formula"). Never several highlight colours.
- **Highlight engine.** The CSS Custom Highlight API is "Baseline 2025, newly available" and styles ranges "without affecting the DOM structure". Highlights carry no semantics for screen readers, so pair them with an accessible list [MDN-HL]. NexoraGuru already uses it (AGENTS.md). Keep it, and add the accessible "Highlights in this lesson (4)" list in the Notebook sheet.
- **Focus.** Apple Books' **Line Guide** "dims the rest of the page and makes the line you're reading more visible" [AB1]. Readwise lets `[` and `]` hide both side panels [RW2]. NexoraGuru already has `[`/`]`. Make **Focus** do both: fold the panels and dim every block except the one in view to 40%. Respect reduced motion (no fade, just the dim).
- **Keyboard first.** "Reader on web is fully keyboard shortcut driven… `?` for a reference guide" [RW2]. The reader shows its shortcuts with `?`.
- **Translate.** Chrome's on-device Translator API runs in the browser with downloaded language packs:
  - desktop from Chrome 138;
  - Android from Chrome 161;
  - not in Android WebView;
  - check it with `Translator.availability()` [CHR-TR].
  
  It is free and private (text never leaves the device). Offer it where available and hide the button elsewhere. Do not fake it with a paid API.
- **Time left.** Kindle lets readers cycle the progress line through page, **time left in chapter**, time left in book, and location, computed from the reader's own pace [KI1]. A 2024 update that changed the indicator angered users [KI2], so keep it stable and let the reader choose.
  - Recommendation: the bottom strip of the reader shows "8 min left in this lesson". Tapping it cycles to "Page 3 of 24" and then to "52% read".

---

## 2. Home — `/hub` (T: home, from 02 §2.3)

**Wrong now** (`d_hub`, `p_hub`):
- "Good evening, vowner" uses the handle, not a name.
- Four chips: "0d streak", "Lv 1 · Bit", "0/3 today", "Sync".
- A drifting-speck slab holds a second slab, "Animation of the moment", with a box-and-arrow figure.
- "Today's quests", seven day tiles, a "Bit" XP bar, and Quick launch tiles that repeat the Dock.
- Three levels of slab.
- On phone, the chips wrap to two rows before any content.
- "Something to explore… Shuffle" gives three random picks (MLOps, Data Science) unrelated to anything the learner does.

**Target.** The layout is in 02 §2.3. What this round adds:
- **Continue holds the exact place, not just the lesson.** "Process states · section 3 of 18 · 22 min left" (Kindle-style time left [KI1]; Open edX "Resume course" opens "the unit that the learner most recently completed" [EDX2]).
- **"Up next" is ordered by the learner's own plan,** not shuffled. Khan Academy moved its students to goal-ordered "Missions" that "help students know what to work on first", and measures progress per unit, not per course [KA2]. Use: Plan item, then Review due, then the daily GATE question.
- **Remove "Animation of the moment".** If an idea preview stays, it is one still poster frame with "Play in lesson →". It never plays on Home.
- **States:**
  - new member: Continue reads "Start: How NexoraGuru lessons work (3 min)";
  - nothing due: "Nothing due today" in muted text;
  - offline: Continue still works from the cache.
- **Phone:** greeting line → Continue (sticky bottom "Continue" bar once it scrolls off) → Up next rows → Week. No chips.

---

## 3. Welcome / onboarding — `/welcome` (T6 Flow)

**Wrong now** (`d_welcome`, `p_welcome`):
- 32 cartoon avatars fill the first screen. The owner names these as childish.
- Roman numerals "I", "II" for the sections.
- A frosted preview card.
- Pronouns and display name appear before any reason to care.
- On phone, the preview card comes before the choice it previews.

**Evidence:**
- NN/g: "avoid creating app onboarding whenever possible"; no deck-of-cards tours; personalise **content**, not looks. Colour schemes "don't belong in onboarding" because people can't judge them yet. Ask for data briefly and say why. Teach features in context later [NN1].
- Apple's HIG onboarding page did not render for reading (JavaScript only). Its general guidance (short, skippable, ask for permissions in context) matches NN/g, but I could not quote it.

**Premium target.** Three short steps, each skippable:

1. **"What are you here for?"** Single choice, as rows, not tiles:
   - GATE CSE (with a year picker)
   - GATE DA
   - Placements / DSA
   - Learning computer science
   - Teaching
   
   This sets the plan and the Home order. This is content personalisation, which NN/g endorses [NN1].
2. **"Your name and picture."**
   - Display name is prefilled from the account.
   - Picture: "Upload a photo" or keep the **monogram** (initials on a neutral disc; see 06 §1.6).
   - No cartoon set. Keep the old avatars only for accounts that already chose one.
   - Pronouns and bio move to Edit profile.
3. **"Start here."** One card: the first lesson of the chosen path with its time, plus "Go to Home".

Other rules:
- No theme picker (NN/g [NN1]). The site opens in dark (owner's default).
- **Phone:** one step per screen, the primary pinned to the bottom, "Skip" at the top right. Progress is shown as "1 of 3" text, not dots.
- **States:**
  - name taken / invalid: inline message under the field;
  - upload over 2 MB: inline message;
  - offline: the step saves locally and syncs.

---

## 4. Explore — `/explore` (T1 Index)

**Wrong now** (`d_explore`, `p_explore`):
- 44 features as 44 equal slabs in a 4-column grid, each with an icon tile and a mono "path" line ("Courses → Data Structures & Algorithms").
- The category chips look like buttons and overflow off screen on phone.
- Nothing ranks one feature above another.
- The page is long, with no "most used" entry point.

**Evidence: Stripe's docs index** [ST2]:
- groups under plain headings ("Payment options", "Payment methods", "Beyond payments");
- a **"Most popular"** group first;
- each entry is a **link plus one sentence** ("Accept online payments: Build a payment form or use a prebuilt payment page");
- a final "More guides" block of bare link columns.
- No icons, no tiles, no paths.

Stripe aims for docs that "feel like an application rather than a traditional user manual" [ST3].

**Premium target:**
- **Header:** "Explore", one line "Everything NexoraGuru does, in one place", and a search field.
- The search filters as you type and also matches synonyms in `features.ts` (voice → mic, Guru).
- **"Most used"** first: 6 rows (Courses, GATE past questions, Problems, Live rooms, Messages, Review).
- Then one group per area (Learn, Practise, GATE, Together, Voice and AI, Your account). Each row is:
  - a 16px quiet glyph;
  - the **name as a link**;
  - one sentence in muted text;
  - on the right, *where it lives* as a small breadcrumb in the interface face, not mono ("Courses › Ranks").
- Two columns of rows at ≥1280px.
- No slabs: rows on the page surface with hairline separators.
- Category chips become a **sticky in-page index** (text links that scroll to a group), like a book's contents.
- **Phone:** search, then Most used, then the groups as an accordion. The index becomes one "Jump to" select.
- **States:**
  - search with no match: "No feature called '…'. Try 'voice' or 'notes'";
  - new feature: a small "New" text label for 30 days (Josh Comeau marks new properties with a "New" badge [JC2]). One label, no colour.

---

## 5. Courses — `/courses` (T1 Index; the Map view is T5)

### 5.1 Map (`?view=map`, `d_courses`, `p_courses`)

**Wrong now:**
- The default view is a 66-box React Flow graph in a frosted slab with a minimap that the Dock covers.
- Each box has three lines of 8px text.
- 70% of the edges cross other groups.
- Five icon buttons with no labels: + − fit fullscreen fullscreen. Two identical icons.

**Target:** File 03 §3.2 moves the map behind a tab and redraws it. New evidence for **how a map should behave**:
- Quartz's graph has a **local** view by default (`depth: 1`, "notes at most one hop away") and a **global** view on request (`depth: -1`, `focusOnHover: true`) [QZ2].
- Visited nodes take a different shade, "similar to visited links" [QZ2].

Apply this:
- the Map opens **local to what the learner is doing** (the current subject plus its one-hop prerequisites and dependents);
- "Show all subjects" switches to the global view;
- focus-on-hover dims everything but one node's links;
- finished subjects show in full ink, untouched ones at 40%.

Controls: a text toolbar ("Zoom in", "Zoom out", "Fit", "Reset", "Full screen") with tooltips, using React Flow UI's `Zoom Slider` / `Zoom Select` and `Node Search`. These are shadcn-based copy-in components; the xyflow licence is MIT, so check each file [RFUI].

**States:**
- first visit: fit to the learner's stream;
- phone: read-only list fallback ("The map is easier on a larger screen. Showing the list.");
- reduced motion: no animated fit.

### 5.2 List (`?view=list`, `d_courses_view_list`)

**Wrong now:**
- Each subject is a slab with an underlined title and 5–7 coloured bullet chapters.
- Bullet colour changes per row group (blue, teal, green, orange, purple): a rainbow.
- Lesson counts sit on the right but there is no progress.
- On phone, each slab is ~220px tall, so you see two subjects per screen.

**Target:** the stream index of 03 §3.2, plus:
- each subject row shows **"Next: <lesson>"** for subjects in progress;
- chapters appear only on expand (a chevron), as in the Joy of React curriculum page, which shows sections with "Show all lessons" expanders rather than every lesson [JC3];
- MIT OCW's course home keeps a fixed info block (level, topics) and a "Show more" description [OCW]. Reuse the facts line: "7 chapters · 36 lessons · 376 GATE Qs".
- **Phone:** one line per subject plus a facts line (about 64px each), so 8–9 per screen.

### 5.3 Ranks (`?view=ranks`, `d_courses_view_ranks`)

**Wrong now:**
- A leaderboard slab with one row.
- A giant "Bit" dial card ("A single bit", XP 0%, Solves 0%).
- An 11-row ladder with padlocks and mono "800 XP · 100 solves".
- This is the game layer the owner calls childish.

**Target:**
- Ranks is not a learning view. Move it to Profile → Progress (02 §2.2 rule 3) and keep a "Ranks" link here.
- If it stays as a tab, it is one T1 table:
  - Columns: Rank · Title · What it takes · Status.
  - Your row reads "You are here" in text; the next row says "Next: 800 XP and 100 solves".
  - No dials, no padlocks (AGENTS.md: "Nothing shows a lock").
  - Leaderboard: a plain table with segmented Overall / This week / Friends.
- **States:** a leaderboard with one person reads "Only you so far. Invite a friend →" (the Invite share sheet).

### 5.4 Tutorials and Guided paths

These were not captured in screenshots; the code is `TutorialsPanel.tsx` with Badge, Card, StatCard and Select.

**Target:**
- **Tutorials** become T1 rows by category, opening in the **T3 reader** (today they open in their own `TutorialReader`, a second reader to maintain).
- **Guided paths:** Frontend Masters-style ordered paths with total time (03 §3.1). Each path is a T2 Book page with numbered steps.
- The step list uses Fumadocs' `Steps` look (numbered `fd-step` headings; MIT, installable by CLI) [FD3].
- Brilliant groups topics into "Learning Paths" and uses skill checks that "reveal prerequisite gaps" [BR5]. Each path gets an optional **placement check** at the top: "Already know this? Take the 10-minute check" (Engineering already has one).

---

## 6. Subject page — `/courses/<id>` (T2 Book)

Captured for DSA (`d_courses_dsa`) and OS (`d_courses_os`, `?view=questions`, `?view=ranks`, `/gate/notes/os`, which redirects here).

**Wrong now:**
- **Above the fold:**
  - lavender "Continue · Kinds of operating systems" button;
  - two underlined text links;
  - a rank dial "Novice · Kernel Whisperer · Next: Apprentice at 15%".
- **Below that:**
  - OS: a 7-box chapter web (about 450px tall);
  - DSA: a horizontal 7-box chapter trail with arrows, then the tabs.
- The DSA blurb is jargon: "The competitive-programming rift: master skills by solving rated problems, zone by zone."
- The progress bar sits **above** the button and is a 380px rule with "0 of 36 lessons done · 0% · 0 of 36 skills mastered": three numbers saying the same thing.
- The **Lessons tab** has a left "Units" list and a right column. The right column starts with a "Start reading Arrays" slab, then chapter headings with rows in a slab (box in box).
- Deep links to `?view=questions` / `?view=ranks` do not scroll to the tab (§0.4).
- **Phone:** the chapter web becomes stacked boxes two columns wide, pushing the tabs about 3 screens down.

**Target (desktop):**
```
Courses › Core Computer Science                                   (crumb, 13px)
Operating Systems                                                  (h1 40/44, display face)
Processes, scheduling, memory, files — the whole course, GATE syllabus included.   (one line, ≤ 90 ch; "More" opens the full text in a sheet)
12 of 36 lessons · next: Process states (22 min)          [ Continue ]   ⋯   (reading line + the one accent button; ⋯ = Search questions, Past GATE questions, Share, Show map)
─────────────────────────────────────────────────────────────────────
Lessons   Questions   Skills   Plan   Leaderboard                    (underline tabs; URL ?view=)
```

The **Lessons** tab is the numbered table of contents from 03 §1.3, with these additions:
- **Chapter rows fold** like an Open edX outline, with "completed sections auto-collapsed" [EDX1]. The chapter in progress opens by default.
- Each lesson row: number (1.4), title, minutes, and a state glyph: empty ○, part ◐ with "4 of 9 read", done ✓ in muted text.
- Lesson rows also show "5 checks" when the lesson has checks, so "done only when earned" is visible before you start.
- The **chapter web** is removed from above the tabs. It becomes "Show map" (⋯), which opens the local map from §5.1 in a sheet.

The other tabs:
- **Questions:** the existing question bank as T1 rows (id, kind, source, solved state), with filters as a segmented control: All · Worked examples · Practice · Past GATE.
- **Skills:** a table of skills with the Khan-style four levels as text (Attempted, Familiar, Proficient, Mastered) [KA2]. No dials.
- **Plan:** an ordered list with dates, like Khan's unit missions [KA2].
- **Leaderboard:** a plain table.

**Deep links:** on load with `?view=`, scroll so the tab bar sits under the top bar, and move focus to the tab panel. A tab change replaces the URL and does not add a history step.

**Phone:**
- crumb as "‹ Courses";
- h1;
- the reading line;
- a full-width Continue (it becomes a sticky bottom bar once it scrolls off);
- tabs immediately after.

No web, no dial.

**States:**

| State | What shows |
|---|---|
| Not started | "36 lessons · about 18 h". Continue says "Start". |
| Finished | "All 36 lessons done · Review mistakes →". |
| No written lessons yet | Lessons tab: "Lessons for this subject are being written. Practise its questions meanwhile →" (one action). |
| Signed out | The reading line is hidden; "Start" stays. |

**References:** Khan Academy's newer course and unit layout aims at "a better visual overview of their mastery progress" and links lessons straight to content [KA3][KA4]. MIT OCW: fixed course info, then a short description with "Show more" [OCW]. Joy of React: sections with summaries and "Show all lessons" [JC3].

---

## 7. Lesson reader — DSA and notes lessons (T3 Reader)

Captured: `d_courses_dsa_arrays`, `d_courses_os_process-states`, phone versions.

**Wrong now:**
- **Title:** 56–60px bold with negative tracking; it wraps to three lines in the OS lesson. The subtitle is 22px grey.
- **Chapter dots:** "o-o-o-O-o-o-o" with no labels.
- **Meta line:** "1 h 30 min · Core · 18 animations · 60 questions · 9 past questions". "Core" is unexplained, and a 90-minute single page is too long.
- **Tool row:** six unlabelled icons, plus a disabled-looking "Read to the end" pill with a dashed bar.
- **Body:** about 95–100 characters per line at 20px; the h2 has a full-width underline.
- **Left panel:**
  - DSA: 24 page titles with circled numbers.
  - OS: every lesson of every chapter, about 40 rows, with hollow circles.
- **Right TOC:** 18 entries, then "0% read", then "9 past questions".
- **Phone:**
  - a "Page 1 of 24" slab and a "Lessons in Operating Systems" slab before the title;
  - the AI button covers the text;
  - the tool row shows only four icons and the finish pill.

**Target:**

The **title block:**
- crumb (Chapter 1 · The process);
- h1 at 36/40, one or two lines, display serif optional (03 §1.2);
- a one-line standfirst at 18px muted;
- a meta line: "22 min · 5 checks · 2 animations". The figure count is optional; drop "Core".

**Long lessons are split.** A 90-minute page becomes parts of at most about 25 minutes. DocC tutorials carry a per-tutorial `time` and are grouped into chapters [DC1][DC3]. Kindle shows time left per chapter [KI1]. The OS "Process states" lesson becomes 4 pages under one lesson, which the DSA course already does ("Page 1 of 24").

**Page stepper** (DSA has 24 pages per lesson):
- a "3 / 24" text control with ‹ ›;
- the page list opens in a popover;
- no dots row.

**Tool row:** text buttons, as in §1.3: Listen · Highlight · Save · ⋯.

**Finish:**
- Remove the pill from the top.
- The top of the reader gets the 2px reading-progress line (03).
- The **end block** at the bottom of every lesson:
  ```
  Check yourself                                   2 of 5 answered
  [question 3 …]
  ──────
  Finish lesson     ← disabled with the reason in text: "Answer 3 more checks to finish"
  Next: Kernel modes and system calls · 14 min  →
  ```
  This is the "done only when earned" rule with its reason visible. react.dev's order of Recap → Challenges → next [RD3], and DocC's `@Assessments` at the end [DC4].

**Left panel:**
- shows **only the current chapter**, expanded;
- other chapters are single collapsed rows;
- the current lesson is marked with a 2px ink bar, not a filled pill;
- done lessons get ✓, the in-progress lesson ◐.

**Right TOC:**
- the thin clerk track (03);
- at most 10 entries, h2 only (h3 on hover);
- under it, a **"Questions on this lesson"** link (keep), and nothing else.

**Practice inside lessons:**
- The "Practice" and "Skills" buttons at the top move to the end block ("Practise this: 6 problems →").
- The Solve page (`d_solve_learn_arr-c-sum`) belongs to 04-practice-exam. From a lesson it opens with a "‹ Back to Arrays" crumb.

**Highlights, notes, Listen, Translate, Focus:** see §1.3. "Explain" marks beside h2 stay. They show only on hover or focus on desktop, and as a small "Explain" text after the heading on touch.

**Phone:**
- one sticky slim strip at the top: "‹  3 / 24  ·  On this page  ·  ⋯";
- contents and TOC open as bottom sheets (Vaul in Emil Kowalski's course [EK]; 02 recommends Base UI Drawer);
- the AI button hides while reading and comes back on scroll-up;
- the end block's Finish is a full-width button.

**States:**

| State | What shows |
|---|---|
| First open | A one-line hint under the tool row ("Press ? for shortcuts"), shown once. |
| Coming back | "Continue where you left off · section 4" banner at the top; it scrolls there on tap and never jumps by itself. |
| Done | The end block reads "Finished on 14 Dec · Read again / Next →". |
| Figure failed to load | A poster image plus "Retry". |
| Offline | Text from the cache; figures say "Needs a connection". |

**GATE notes subject route** (`/gate/notes/os`): it already redirects to `/courses/os` (the screenshot is identical). Keep the redirect. The GATE frame's "Lessons" tab must use the same T2 page cut to the paper (03 §3.2).

---

## 8. Skill page — `/courses/<id>/skill/<node>` (T2 Book, small)

There is no screenshot in the set. Shape it from the rules above:
- h1 (skill name);
- a one-line definition;
- the **level as text** (Familiar → Proficient, from Khan's four levels [KA2]);
- "What moves it": the lessons and questions that count;
- three rows: Lessons (with done state), Practice questions (with solved state), Past GATE questions.

The skill card (`?card=1`) opens the notes in the T3 reader. **No dial.**

**States:**
- not started: "Start with: <lesson>";
- mastered: "Mastered on <date> · Keep it fresh: 3 review questions due".

---

## 9. Programming-languages course — `/learn/languages` and lessons (T1 → T2 → T3)

Captured: `d_learn_languages`, `d_learn_languages_pl-loops`, phone versions.

**Wrong now:**
- **Home:** a second boxed back button; a tracked-caps eyebrow "Programming languages"; seven language slabs ("Python · Readable, everywhere… · 28 topics"); a checkbox "Show the 13 topics for other languages"; then a numbered topic index. The topic index is good and close to the target.
- **Lesson:**
  - the language is shown as a small outlined "Python" button in the meta row;
  - the left panel lists 5 pages plus "Question bank 20";
  - "Fig. 1" has a lavender Run button that the Dock cuts in half.
- **Phone:** the language slabs take a full screen before the topics.

**Evidence:**
- Stripe lets readers pick a code language once for the docs [ST3].
- Starlight's synced tabs: all tabs "with the same `syncKey` value will display the same active label", and the choice persists "across page navigations" [SL].
- Stripe quickstarts highlight code lines as you scroll [ST1].
- Execute Program's code examples are answered by running them [EP1].

**Target:**

**Home (T1):**
- Header.
- One **language segmented control**: Python · C · C++ · Java · JavaScript · Go · Rust. Text only, with a small 2-letter mark at most; no brand logos (06 icon rules). It remembers the choice site-wide (key `nx.lang`).
- Under it, one line about the chosen language ("Python · readable, everywhere · 28 of 41 topics apply").
- Then the topic index, with progress per row.
- Topics that do not apply to the chosen language show in muted text with "Not in Python". This replaces the checkbox.

**Lesson (T3):**
- The language switch is a **segmented control at the top of every code block and figure**, synced across the page and the site (Starlight `syncKey` behaviour [SL]).
- The meta row shows "In Python · change" as text.
- Walk-through sections use the **sticky code pane** with the current step's lines highlighted, in the Stripe quickstart pattern [ST1] (two columns ≥1100px; inline on phones, the Pudding stacked fallback [PD1]).
- **Labs:**
  - a Run button in the neutral solid style;
  - "Reset" and "Copy";
  - the output panel shows "Expected / Yours" with a diff when they differ.
  
  Execute Program accepts any program that produces the right value [EP1]. NexoraGuru's labs compare output byte for byte (AGENTS.md), so the UI must explain a mismatch line by line.

**Phone:**
- the language control becomes a single "Python ▾" select in the sticky strip;
- figures are full-bleed with controls below;
- the Dock and the AI button hide while a figure is focused.

**States:**

| State | What shows |
|---|---|
| Topic not written yet | "Being written". No link. "Notify me" is optional and only if push is on. |
| Run queue busy | A "Running… 3 s" spinner in the button (NN/g wait rules, 02 §3). |
| Compile error | Error lines mapped to editor lines. |

---

## 10. AI courses — `/learn/ai-courses` (T1 Index → T2 per course)

Captured: `d_learn_ai-courses`.

**Wrong now:**
- a duplicate back button;
- a tracked-caps eyebrow;
- the h1 is a two-line slogan;
- "being written" tags are grey text right after titles;
- "Needs: Numbers, sets and intervals" links are underlined in every row, which is noisy.

The index itself (Course 1 › 1 Numbers and functions › 1.1 …) is already the right structure.

**Target:**
- h1 "AI courses", with the line "Ten courses, 244 topics, in teaching order. 7 written so far."
- A course switcher as underline tabs (Foundations, …, ten courses) or as a contents list on the left at ≥1280px.
- Rows: number · title · pages · state (Read / Being written).
- "Needs" appears **on hover/focus** or as a muted line only when the prerequisite is not done. Quartz's popover previews show the target page on hover [QZ1], so "Needs: Functions and their graphs" previews that topic in a popover.
- Rows that are not written are muted, with no link.
- **Phone:** the course switcher becomes a select at the top.
- **State:** an all-unwritten course shows "This course is being written. Its first topic is planned for …" only if a date is real; otherwise no date.

---

## 11. Nexora Engineering

### 11.1 Home — `/engineering` and `/courses/engineering` (T1, "coming soon" state)

**Wrong now** (`d_engineering`, `d_courses_engineering`, identical):
- h1, two lines, and one outlined "Browse Courses" button with title-case text.
- The top crumb reads "NexoraGuru".
- 75% of the screen is empty.

**Target:** a "coming soon" page should still teach what is coming.
- h1 "Nexora Engineering".
- A line on how it works ("taught with live engines you drive").
- **The module list as a T1 index** (Module 0 … 14), with "Published" on the lessons that are (02-01 is published) and "Planned" on the rest.
- One primary: "Try the first lesson: Why does refreshing a payment page warn you? · 25 min".

Then a muted "Get a note when Module 2 opens" (push, only if enabled). The crumb reads "Courses › Nexora Engineering".

The Joy of React curriculum page lists every module with counts even while the course is in early access [JC3].

### 11.2 Lesson player — `/engineering/02-01-refresh-warning` (T4 Stage)

**Wrong now** (`d_engineering_02-01…`, `p_engineering_02-01…`):
- The **TOC has 25 entries named by step type** ("Explore 1, Explain 1, Predict 1, Explain 2, Explore 2, In depth 1…"), which tells nobody where anything is.
- "Your progress" (Predictions, AI check, Check, Drill) is a slab under the TOC, covered by the AI button.
- The meta line reads "about 25 minutes · Live · Model · Checked against its sources on 2026-12-11". "Live" and "Model" are unexplained.
- The placement check is a slab banner.
- **The stage is three nested slabs:** stage card › a "Browser / Wire / Server" tab bar slab › panels. It has a green "Live" chip and three controls ("Why?", "Side by side", "Hide the stage").
- **Phone:** "Your progress" and "Lessons in module 2" come before the question.

**Evidence:**
- Ask a question first, then a concrete experience, then the abstraction [NC][BR4].
- Bret Victor's explorable explanations: "reactive documents" where readers change assumptions and see results, and contextual information "just-in-time" [BV].
- The Pudding's sticky pattern puts the graphic in a parent that wraps the steps, with only the step triggers in JS [PD2]. On phones, keep scrolly only when the transition carries meaning; otherwise stack the steps. Don't use `100vh` (mobile toolbars change it), and don't override scrolling [PD1].

**Target:**
- **TOC by meaning.** Each entry names the idea ("The question", "What the browser sends", "Predict: refresh after POST", "Safe and idempotent", "Two fixes shops use", "Check", "Drill"). The step type is a small muted prefix only for Predict and Check.
- **Progress lives in the end block and the top line,** like every reader (§7). The right rail shows a compact "4 of 7 parts" under the TOC as one text line. No slab.
- **Stage:**
  - **one** solid surface;
  - its view switch (Browser · Wire · Server · Code) is a segmented control *on* the surface's top edge;
  - "Why?" and "Side by side" are text buttons on the right;
  - "Live" becomes a muted text state ("Running" / "Replay"), not a green chip.
  
  The stage is sticky beside the text at ≥1280px (sticky inside its section's parent [PD2]) and inline above each step below that.
- **Predictions** are a T3 check block inside the text: question, choices or a value field, "Lock in", then the stage runs and the result line says "You said X · it was Y". Brilliant's tutor answers "without simply giving away answers" [BR5]. Guru's ladder stays the same.
- **"Ask about this"** sits under the stage as a one-line field ("Ask about what the stage shows…"). The answer opens in a right sheet and never covers the stage.
- **Placement check** becomes one line under the meta: "Know this module? Take the placement check (8 min) →".
- **Phone:**
  - question first;
  - the stage inline at full width with its view switch as a select;
  - "Pin stage" keeps it at the top while steps scroll;
  - progress only in the end block.
- **States:**

| State | What shows |
|---|---|
| Engine loading | A poster frame plus "Starting the browser model…" under 1 s. |
| Engine failed | "The stage could not start. Read on; the steps still make sense." plus Retry. |
| Prediction locked | Choices disabled, result shown. |
| Reduced motion | Steps jump; packets don't fly. |
| Draft lesson (staff) | A "Draft" text label in the crumb. |

### 11.3 Lesson studio — `/engineering-studio` (T7 Ledger)

**Wrong now** (`d_engineering-studio`):
- a frosted slab around the table;
- the same lesson repeated three times (course, test lessons, broken on purpose) with identical titles;
- "Lessons / Health" as a boxed segmented control;
- "View gallery" and "Staff preview" as two equal heavy buttons.

**Target:**
- Header with one primary ("Open lesson…") and the rest under ⋯.
- Underline tabs: Lessons · Health · Device errors.
- A plain table on the page surface: Lesson · Status (Published / Draft / Fixture) · Verified · Engines · Checks (pass/fail count) · ⋯.
- Group headings as table section rows.
- The broken-on-purpose fixture shows "Fails on purpose" in muted text and its checks as "12 of 12 failed as expected".
- **Phone:** stacked rows.

Storybook defines each story as "the rendered state of a UI component" [SB]. The gallery (§11.5) is the state catalogue; the studio is the ledger of lessons. Keep them separate.

### 11.4 Design Studio — `/engineering-design` (T5 Workbench)

**Wrong now** (`d_engineering-design`, `p_engineering-design`):
- "Start from" is a slab with a select, "Open" and a **native file input showing "Choose File No file chosen"**.
- The guide is a slab with "Back / Next / Close the guide".
- A "Name" field.
- Then the canvas in a slab inside a slab.
- The boxes use a heavy mono uppercase-looking label ("Load balancer") with outline pictograms.
- The Dock covers the canvas.

**Target:**
- **Full-bleed canvas** with a top strip: design name (inline-editable title), "New ▾" (Guided first design, Blank, Templates), "Open…" (a styled file picker), "Run", "Review", "Export ▾".
- **Left:** a block palette (the ten blocks; each row shows the block name and its one cited number on hover).
- **Right sheet:** the selected block's settings and sources.
- **The guide** is a small coach popover attached to the canvas part it explains ("1 of 6 · Next"), not a slab above the canvas.
- **Nodes** use React Flow UI's `Base Node` / `Labeled Handle` / `Animated SVG Edge` restyled to tokens [RFUI]. Labels are in the interface face at 13px; mono only for numbers (rps, ms).
- **Phone:** read and run only (the page already says "Building one is easiest on a laptop"). Keep that line once, above the canvas.
- **States:**

| State | What shows |
|---|---|
| Empty canvas | "Drag a block here, or start the guided design". |
| Run in progress | The top strip shows "Running · 12 s" and Stop. |
| Review findings | Listed in the right sheet, numbered, each linking to its block. |
| Invalid file | An inline error under the strip. |

### 11.5 View gallery — `/engineering-gallery` (T5, staff)

**Wrong now** (`d_engineering-gallery`):
- An approval note in a muted line.
- 12 boxed tabs in a row ("The stage", "View states", "The parts", "Diagrams", "Why chain", …).
- A light preview card inside the dark page: fine, since it shows the light state.

**Target:** the Storybook shape [SB]:
- left list of kinds → states;
- the canvas in the middle with a toolbar (Light / Dark / 360 px / Reduced motion);
- the right panel with the record's notes and the **approval control** ("Approved by owner on …" or "Waiting for approval").

The approval state is the page's one accent action for the owner.

### 11.6 Engineering preview / prototype pages

These are staff-only, with the same T3/T4 templates and a "Staff preview" text label in the crumb.

---

## 12. Motion lab and Viz lab — `/motion-lab`, `/viz-lab` (T5 Workbench, dev and staff only)

**Wrong now** (`d_motion-lab`, `d_viz-lab`):
- In production both routes are **404**: the gallery is dev-only (AGENTS.md: "gallery `/motion-lab` in dev"), but the crumb still names them ("Staff › Motion lab").
- The 404 page's binary-search animation is a good idea, but the found chip is lavender with unreadable grey text ("contests", "submissions": contrast fail).
- "Back to Today" uses a lavender button.

**Target:**
- Decide: either serve `/motion-lab` to staff in production (useful for the owner to review animations on a phone), or remove the crumb names.
- If served: Storybook shape (kinds → states → canvas with Light/Dark/360/Reduced/Pseudo-language-40% toggles, matching the `tests/nexora-motion*` checks).
- The 404 page keeps its one real animation (it teaches binary search, so it is allowed). Fix the found chip to ink on paper / paper on ink.

---

## 13. Shared components this file asks for (build once)

| Component | Where | Source to adapt (licence) |
|---|---|---|
| `PageHeader` (crumb, h1, line, one primary, ⋯) | all | shadcn/Base UI (in repo) |
| `ReadingLine` ("12 of 36 · next: … [Continue]") | T2, Home | own |
| `IndexRow` (number, title, line, facts, state glyph) | T1, T2 | own; Stripe index pattern [ST2] |
| `ChapterFold` (collapsible chapter with auto-collapse when done) | T2, T3 left panel | Open edX FC-0046 behaviour [EDX1]; Base UI Collapsible |
| `ToolRow` (text buttons + ⋯) | T3 | Base UI Menu |
| `EndBlock` (checks, finish with reason, next) | T3, T4 | react.dev order [RD3]; DocC assessments [DC4] |
| `PageStepper` ("3 / 24" ‹ ›) | T3 | own |
| `TimeLeft` strip (time / page / percent cycle) | T3 | Kindle behaviour [KI1] |
| `Figure` shell (caption, controls below, Reset, Expand, Esc) | every figure | Josh Comeau `<Demo>` idea [JC1][JC2] |
| `SyncedLangTabs` (syncKey, persisted) | languages, DSA code | Starlight Tabs behaviour [SL] (MIT; check repo) |
| `StickyStage` / stacked fallback | T4 | Pudding sticky pattern [PD1][PD2]; Scrollama MIT (03 [L9]) |
| `Notebook` sheet (highlights list, notes, tags) | T3 | Readwise Reader behaviour [RW1]; CSS Highlight API [MDN-HL] |
| `HoverPreview` (link popover) | AI courses "Needs", notes cross-links | Quartz popover behaviour [QZ1] (MIT; check repo) |
| `LocalMap` (one-hop graph, global toggle) | Courses Map, subject "Show map" | Quartz graph defaults [QZ2]; React Flow UI [RFUI] |
| `CoachPopover` (step n of m, attached to a target) | Design Studio guide, first-run hints | Base UI Popover |

---

## 14. Per-page checklist for the build agent

| Page | Template | Must remove | Must add |
|---|---|---|---|
| `/hub` | Home | chips, quests, XP card, specks, animation carousel, Quick launch | exact-place Continue, plan-ordered Up next |
| `/welcome` | T6 | 32 cartoon avatars, roman numerals, pronouns step | "What are you here for?", monogram default, Start here |
| `/explore` | T1 | 44 slabs, icon tiles, mono paths | Most used, link + one line rows, sticky index |
| `/courses` Map | T5 | default status, 5 icon buttons, minimap under Dock | local view first, text toolbar, global toggle |
| `/courses` List | T1 | rainbow bullets, underlined titles, slabs | stream index rows with Next, expand for chapters |
| `/courses` Ranks | T1 table | dial, padlocks, mono XP | plain table, or move to Profile |
| Tutorials / Paths | T1 → T3 | second reader, StatCards | one reader, ordered paths with time, placement check |
| `/courses/<id>` | T2 | chapter web above tabs, rank dial, lavender button, triple progress | reading line, folding chapters, deep-link scroll |
| Lesson reader | T3 | 56px titles, dots, icon-only tools, top finish pill, 40-row left list | 36px title, stepper, text tools, end block, time-left strip |
| Skill page | T2 small | dials | four text levels, what moves it |
| Languages | T1/T3 | language slabs, checkbox, boxed back button | synced language control, sticky code steps, output diff |
| AI courses | T1 | duplicate back, tracked caps, always-on "Needs" | course tabs, hover previews |
| Engineering home | T1 coming soon | empty page | module index with Published/Planned, one primary |
| Engineering lesson | T4 | type-named TOC, progress slab, nested stage slabs, green chip | meaning-named TOC, one stage surface, sticky/stacked stage, in-text predictions |
| Lesson studio | T7 | slab, equal buttons | status/checks columns |
| Design Studio | T5 | native file input, guide slab, nested canvas slab | full-bleed canvas, coach popover, right sheet |
| Gallery | T5 | 12 boxed tabs | Storybook shape with approval control |
| Motion/Viz lab | T5 | 404 with live crumb | decide staff route; fix 404 chip contrast |

---

## 15. Gaps and honesty notes

- **Light mode was not reviewed.** Every `l_*` screenshot is dark (§0.1). Retake before sign-off.
- Not captured in screenshots, so judged from code and rules only: Tutorials, Guided paths, skill pages, the subject Skills/Plan/Leaderboard tabs, the end of lessons (checks and finish).
- **Pages that would not render for reading** (JavaScript only): Apple Developer tutorials, Apple's HIG onboarding page, Swift-DocC directive reference, Khan Academy course pages, and Execute Program's own pages. Facts about them come from secondary sources: WWDC notes [DC1], Qiita [DC4], the Khan help centre [KA2]–[KA4], and Andy Matuschak's notes plus the Execute Program search snippet [EP1][EP2]. They are marked as such.
- **Not researched this round**, because the shared web-search budget for this turn ran out after about 26 searches: NYT interactive features, Notion, Coursera's current course page (one third-party case study only [CO1]), edX beyond Open edX docs, Increment beyond two pages [INC1][INC2], and MasterClass beyond its help centre [MC1][MC2]. A follow-up message can continue those searches.
- **Paid items:** Tailwind's Compass course template needs a Tailwind Plus licence (paid) [TW]. Only its free, described ideas are used here: the floating video player and the `{scheme}` light/dark images. Rive has paid plans (03). Nothing else above costs money.
- **Third-party summaries:** the Readwise Reader highlight colours on blakecrosley.com [RW3] contradict Readwise's own docs, which say one highlight style [RW1]. This file follows the docs.

---

## Sources

- [BR4] Brilliant blog, *Solving equations* (Nov 2024): https://blog.brilliant.org/solving-equations/
- [BR5] Brilliant, llms.txt (lesson format, Learning Paths, skill checks): https://brilliant.org/llms.txt
- [BR6] Rive × Brilliant tutor character: https://rive.app/blog/brilliant-builds-its-math-and-coding-tutor-character-with-rive ; motivation team: https://rive.app/blog/how-brilliant-org-motivates-learners-with-rive-animations
- [EK] Emil Kowalski, *How I built my course platform*: https://emilkowal.ski/ui/how-i-built-my-course-platform
- [JC1] Josh Comeau, *How I built my blog (v2)*: https://www.joshwcomeau.com/blog/how-i-built-my-blog-v2/
- [JC2] Josh Comeau, *An interactive guide to Flexbox*: https://www.joshwcomeau.com/css/interactive-guide-to-flexbox/
- [JC3] Joy of React curriculum page: https://courses.joshwcomeau.com/joy-of-react ; launch FAQ (search result): https://www.joshwcomeau.com/email/jor-launch-004-faq-primary
- [EP1] Andy Matuschak, *Readers answer Execute Program's prompts by executing a program*: https://notes.andymatuschak.org/z9DRugkwcBv7iLRACEnWVDL ; https://notes.andymatuschak.org/Execute_Program
- [EP2] Execute Program FAQ (via search snippet: no multiple choice, 3,751 examples): https://www.executeprogram.com/faq ; https://www.executeprogram.com/why-ep
- [RD2] react.dev, *Describing the UI* (chapter overview): https://react.dev/learn/describing-the-ui
- [RD3] react.dev source, *Your First Component* (component order): https://raw.githubusercontent.com/reactjs/react.dev/main/src/content/learn/your-first-component.md
- [RD4] react.dev, *Thinking in React*: https://react.dev/learn/thinking-in-react
- [DC1] WWDC21 notes, *Build interactive tutorials using DocC*: https://wwdcnotes.com/documentation/wwdc21-10235-build-interactive-tutorials-using-docc/ ; session: https://developer.apple.com/videos/play/wwdc2021/10235/
- [DC3] Swift-DocC `Tutorial` reference (time in minutes; via search): https://swiftlang.github.io/swift-docc/documentation/swiftdocc/tutorial
- [DC4] Qiita, DocC tutorial syntax incl. `@Assessments`: https://qiita.com/imchino/items/06a7559e452a09221207
- [ST1] Stripe quickstart guides (highlight code as you scroll): https://docs.stripe.com/quickstarts.md
- [ST2] Stripe Payments docs index: https://docs.stripe.com/payments.md
- [ST3] Mintlify, *How Stripe creates the best documentation*: https://mintlify.com/blog/stripe-docs
- [ST4] Stripe, *How Stripe builds interactive docs with Markdoc*: https://stripe.com/blog/markdoc
- [TW] Tailwind, *Compass: a starter kit for online courses* (Tailwind Plus, paid): https://tailwindcss.com/blog/2025-05-14-compass-course-starter-kit
- [KA2] Khan Academy, *What's changing for students on the reimagined Khan Academy*: https://support.khanacademy.org/hc/articles/46056261189773
- [KA3] Khan Academy, *New layout for Course and Unit pages*: https://support.khanacademy.org/hc/uz/community/posts/17688715412621/comments/17690602418317
- [KA4] Khan Academy, *Content navigation updates*: https://support.khanacademy.org/hc/de/community/posts/14194905281805-Update-Content-navigation-updates
- [RW1] Readwise Reader, *Highlights, tags and notes*: https://docs.readwise.io/reader/docs/faqs/highlights-tags-notes
- [RW2] Readwise Reader, *Navigation*: https://docs.readwise.io/reader/docs/faqs/navigation
- [RW3] Third-party Reader design guide (contradicts RW1 on colours): https://blakecrosley.com/guides/design/readwise-reader
- [KI1] MakeUseOf, *Show reading progress on Kindle*: https://www.makeuseof.com/show-reading-progress-kindle/
- [KI2] The eBook Reader, *Kindle update changed the reading progress indicator*: https://blog.the-ebook-reader.com/2024/08/09/last-kindle-update-changed-reading-progress-indicator-and-some-hate-it/
- [AB1] Apple Support, *Read books in the Books app* (Line Guide, themes): https://support.apple.com/fr-ca/HT201478
- [AB2] Apple Books (reading goals): https://www.apple.com/in/apple-books/
- [QZ1] Quartz, popover previews: https://quartz.jzhao.xyz/features/popover-previews
- [QZ2] Quartz, graph view: https://quartz.jzhao.xyz/features/graph-view
- [OB1] Obsidian Publish, customise your site: https://obsidian.md/help/publish/customize
- [AR3] Are.na, *Introducing Sander*: https://www.are.na/editorial/introducing-sander-our-new-web-client
- [PD1] The Pudding, *Responsive scrollytelling best practices*: https://pudding.cool/process/responsive-scrollytelling/
- [PD2] The Pudding, *Easier scrollytelling with position sticky*: https://pudding.cool/process/scrollytelling-sticky/
- [NC] Nicky Case, *How I make an explorable explanation*: https://blog.ncase.me/how-i-make-an-explorable-explanation/
- [BV] Bret Victor, *Explorable Explanations*: https://worrydream.com/ExplorableExplanations/
- [OCW] MIT OCW 6.006 course home: https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/ ; *Welcome to the new OCW*: https://ocw.mit.edu/pages/welcome-to-the-new-ocw/
- [EDX1] Open edX FC-0046 *Streamlined course navigation*: https://openedx.atlassian.net/wiki/spaces/OEPM/pages/3781754910/Project+-+Streamlined+Course+Navigation+Sequences+FC-0046
- [EDX2] Open edX, *About the course outline* (Resume course): https://docs.openedx.org/en/ulmo/educators/concepts/open_edx_platform/about_course_outline.html
- [CO1] Coursera mobile redesign case study (third party): https://uxdesign.cc/coursera-a-mobile-redesign-case-study-28486273d80b
- [ED1] Educative author guide (widgets): https://www.educative.io/courses/author-guide
- [MC1] MasterClass class guides: https://www.masterclass.com/help-center/masterclass/answers/class-guides-documents-for-sessions--id--J4RtQbpLSsahRNmwHtdObg
- [MC2] MasterClass App Store listing (reviews on finding lessons): https://apps.apple.com/us/app/masterclass-learn-anywhere/id1273867416
- [INC1] Stripe, *Introducing Increment*: https://stripe.com/blog/increment
- [INC2] Typewolf on Increment's type: https://typewolf.com/blog/favorite-sites-of-april-2017
- [NN1] NN/g, *Mobile-app onboarding*: https://www.nngroup.com/articles/mobile-app-onboarding/
- [HIG-ON] Apple HIG, Onboarding (did not render; not quoted): https://developer.apple.com/design/human-interface-guidelines/onboarding
- [MDN-HL] MDN, CSS Custom Highlight API: https://developer.mozilla.org/en-US/docs/Web/API/CSS_Custom_Highlight_API
- [CHR-TR] Chrome, Translator API: https://developer.chrome.com/docs/ai/translator-api
- [SL] Starlight Tabs (syncKey): https://starlight.astro.build/components/tabs/
- [FD3] Fumadocs Steps: https://www.fumadocs.dev/docs/ui/components/steps
- [RFUI] React Flow UI: https://reactflow.dev/ui
- [SB] Storybook, *Writing stories*: https://storybook.js.org/docs/writing-stories
- Screenshots reviewed: `<captures>/{d,l,p}_{hub,welcome,explore,courses*,engineering*,gate_notes_os,learn_*,motion-lab,viz-lab,solve_learn_arr-c-sum}.png`
