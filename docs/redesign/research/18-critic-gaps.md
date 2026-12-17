# 18 — Round 4: critic and gap-filler

This round reviews the screenshots earlier rounds could not judge, audits coverage, and fills the gaps:

- every `l_*` (light, retaken);
- every `out_*` (signed out);
- every `*_act_*` (clicked-through states).

It covers every route in `client/src/App.tsx` and every overlay, and lists the contradictions between files 01–17.

**How it was checked.** Contact sheets are in `<scratch>/r4/` (`l1.png`–`l5.png`, `act_d.png`, `act_l.png`, `act_p.png`, `land.png`, `landp.png`, `outsys.png`, `outp.png`) and crops are in `r4/*_crop.png`. Pixels were sampled with PIL. About 30 searches and page reads were made; every source is cited inline.

---

## 0. The ten findings that matter most

1. **Light mode is upside down.** The page is `#F9F9FC`, a cool blue-white. The cards sampled `#F4F4F4`–`#F8F8F8`, which is darker than the page. The light palette asks for white cards (`bg[1] = oklch(1 0 0)` in `theme/palettes.ts`), but the "frost" box material multiplies grain over them and turns them grey. As a result:
   - every box looks like a dent rather than a raised surface;
   - the screen reads as "washed out";
   - shadows have almost nothing to separate.

   Radix's own rule is the opposite: "Use white for the app background in light mode" ([Radix scale](https://www.radix-ui.com/colors/docs/palette-composition/understanding-the-scale)).
2. **Three of the `l_` captures are not light at all.** `l_overlay_palette`, `l_overlay_ai` and `l_gate_cbt_cse-2024` were taken in dark mode; the palette even offers "Switch to light mode". So the light ⌘K, the light AI panel and the light exam-console error have never been seen. Retake them.
3. **The ⌘K scrim lightens the page in dark mode** (`d_overlay_palette`). The page turns a milky grey-blue around a navy palette. A scrim must darken the page, never lighten it.
4. **The Solve result contradicts itself** (`*_act_solve_run`, crop `r4/run_crop.png`). It shows:
   - "Accepted" in green italic;
   - beside it, a red "differs from Sample 1" chip;
   - "Line 1 · expected 15 but got ∅ (no line)";
   - a blue "OK" badge on the tab.

   The editor holds only the stub `main()`, so nothing was printed. Either the verdict is wrong or the run used another program. This is a trust bug, not only a looks bug.
5. **The dry run shows an empty stage**: "Nothing made yet on this step." (`*_act_solve_dryrun`, phone `p_act_solve_dryrun`). AGENTS.md says "No step may have an empty stage".
6. **The desktop lesson-animation capture shows no animation.** `d_act_dsa_animation` and `l_act_dsa_animation` show the text above the first figure. Only the phone capture reached a figure (Fig. 1, address arithmetic). Retake the desktop shot scrolled to the figure.
7. **The practice "answered" and "solution" captures do not show what they are named for.**
   - `*_act_practice_answered` shows no selected option and no verdict.
   - `*_act_practice_solution` is scrolled past the solution to "Handwritten working" and "Video explanations".

   The premium target for the solution (13 §4) was never checked against a real render.
8. **Signed out, any unknown address shows the sign-in page, not a 404** (`out_*_nope`). Visitors never see "This page wandered off the map".
9. **The numbers disagree across screens.** All counts must come from one source at build time:

   | Where | What it says |
   |---|---|
   | Landing | "3,987 … 54 papers", "1,394 lessons across 65 subjects", "1,394 lessons in 331 chapters" |
   | Courses | "66 subjects · 348 chapters · 1395 lessons" |
   | Past questions | "3,792 questions from 51 GATE CSE and IT papers" |
   | Practice | "3,987 … 54 papers" |
   | AGENTS.md | "69 subject maps" |
   | Auth panel | "1,394 lessons across 65 subjects" |

10. **The landing's two feature pictures are blank frames** in both themes (`out_d_`, `out_l_`; "nexoraguru.in/gate/practice" and "/courses"). They did not load in a full-page capture, which means they are lazy images without a size or a placeholder. A blank framed window is the worst possible first impression.

---

## 1. Light mode

### 1.1 What the current light theme gets wrong (measured)

| Token / thing | Now (sampled or read) | Problem |
|---|---|---|
| Page | `#F9F9FC` (oklch 0.983 0.004 280) | Slightly blue paper. It is fine on its own, but it is lighter than the cards. |
| Card / box | `#F4F4F4`–`#F8F8F8` (`l_hub` at (300,700) and (1100,560); `l_gate` `#F8F8F8`) | It should be `#FFFFFF`. The frost material makes it grey, so elevation is inverted. Grey boxes on a lighter page read as "disabled" (NN/g: grey-on-grey reads as disabled, [NN/g](https://www.nngroup.com/articles/low-contrast/)). |
| Auth card | `#F1F1F1` (`out_l_auth`) | It is darker still. The sign-in card looks dusty next to the white phone capture of the same card (`out_pl_auth` is white). The material renders differently by viewport. |
| Shadows | Radix `--ui-solid` light values over grey boxes | They are almost invisible: a 1px `gray-a3` ring around a grey box on a near-white page. Boxes have no edge, so the page reads as one flat wash. |
| Muted text | `fg[2]` oklch 0.52 0.014 265 ≈ `#6B6F78` | It passes AA on white (about 5:1), but on the grey cards it drops toward 4.5:1. The many 11–12 px meta lines ("0 / 5", "Not tried yet", Dock-hidden captions) fall below a comfortable size. Hilton measured Linear's hint grey `#90959D` at only 3:1 and calls it unusable for small text ([Hilton](https://hilton.org.uk/blog/text-contrast)). |
| Accent | indigo oklch 0.544 0.191 267 | It is used for at least seven jobs on one screen: primary buttons, eyebrow labels ("Start your journey", "Animation of the moment"), links ("Ladder →"), the streak chip, the selected weekday, the CBT "Save & next", tab badges ("13", "OK"), and the palette's selected question. Blue everywhere makes nothing primary. |
| State colours | jade, ruby, amber and blue bars and dots (`l_gate_syllabus` weightage bars, `l_problems` Easy/Medium/Hard, admin status chips) | They are fully saturated in light mode, so they shout more than in dark. |
| Box-in-box | `l_admin_section_*`, `l_gate_lessons`, `l_settings` | A card inside a card inside a page: three greys within 3% lightness of each other. In light mode the nesting reads as dirty paper, not structure. |
| Dock | `l_*` bottom bar | A white floating pill with grey glyphs over content. It covers the last row on every page (`l_gate_planner`, `l_contests`, `l_courses_os`). |
| Floating AI button | bottom right | A lavender square tile. It is the only tinted tile on light pages, so it pulls the eye on every screen. |
| Live / lecture stage | `l_lecture`, `l_live_*` | A neon green camera placeholder `#22FF22`-ish with a lime pie. This is the test pattern of the fake camera, but nothing frames or tones it down, and it is the loudest thing on the whole light site. The real stage should be dark in both themes (11 §4.0). |
| Tablet board | `l_tablet_board` | A full-saturation colour row (black, blue, red, green, orange, purple) sits above a grey grid. On light, the grid plus the white page gives a "graph paper" look; the board should be plain paper with a dot grid at 8% (11 §4.11). |
| Course map | `l_courses` | Pastel lavender cluster panels ("Mathematics", "Core Computer Science") with a 1px tint edge and a dozen grey boxes joined by grey arrows. Light mode makes this the most "diagram-looking" page on the site. |
| Profile and leaderboard | `l_profile`, `l_social_tab_leaderboard` | A cream or gold card with a pastel ring around the avatar for the first rank. It reads as a game. |
| Achievements | `l_achievements` | Twenty-plus grey lock tiles ("First Blood", "Marathon") on light grey. Light mode shows how empty it is. |
| Error in the console | `l_gate_cbt_cse-2024` | It renders dark. Either the capture was wrong or the console forces dark. Check `ExamConsole`, and retake. |

**Page by page.**

- **Fine bones; fix the surface:**
  - `l_` (landing);
  - `l_courses_os_process-states` and `l_courses_dsa_arrays` (readers);
  - `l_learn_languages_pl-loops`;
  - `l_engineering_02-01-refresh-warning`;
  - `l_gate_cbt_cse-2026-1` (instructions);
  - `l_admin_section_system`.

  In each, the reading column is good: ink text, white field, quiet rails. What spoils it is the grey boxes and the Dock over the text.
- **Wash-out worst (grey cards on grey page, tiny meta text):**
  - `l_hub`;
  - `l_gate` (Exam desk);
  - `l_gate_tests`;
  - `l_gate_syllabus`;
  - `l_analytics`;
  - `l_admin_section_overview`;
  - `l_problems_sets`;
  - `l_explore`;
  - `l_settings*`.
- **Colour noise worst:**
  - `l_gate_planner`: blue bars, blue chips, a blue "Save plan" and a blue slider, all on one screen;
  - `l_gate_tests`: blue sliders, a blue segmented control and blue chips;
  - `l_admin_section_announcements`: a five-colour dot picker and a lavender disabled button;
  - `l_courses`: lavender clusters;
  - `l_gate_cbt` with the TCS palette: red and green pentagons.
- **Empty-state monotony.** Every empty state is the same: an NG mark, a bold line, a grey line and a blue button, centred in a big grey box. This applies to:
  - `l_analytics`, `l_bookmarks`, `l_social*`, `l_gate_review`;
  - `l_gate_notebook`, `l_gate_leaderboard`, `l_gate_report`;
  - `l_submissions`, `l_problems`.

  In light mode the big grey box makes them look broken rather than calm.

### 1.2 What premium light themes do (sources read this round)

| Source | What it does in light | Lesson for NexoraGuru |
|---|---|---|
| **Linear 2024** ([blog](https://linear.app/now/how-we-redesigned-the-linear-ui)) | The theme is built from 3 inputs (base, accent, contrast) in LCH. In light they "increase the overall contrast and return to a more neutral and timeless appearance", limited the blue in chrome, and "made text and neutral icons darker in light mode". | Light needs darker text and icons than a straight mirror of dark, and less blue in chrome. |
| **Linear 2026 refresh** ([blog](https://linear.app/now/behind-the-latest-design-refresh)) | They moved from "a cool, blue-ish hue" toward "a warmer gray that still feels crisp", with the warning "go too warm … muddy". The sidebar is "a few notches dimmer" so content leads. Borders were "softening the contrast", with "fewer separators". "Reduces icon usage, scales their sizes down." | Chrome recedes and content leads. There are fewer lines and fewer icons. Pick the neutral carefully: neither blue nor cream. |
| **Radix Colors** ([scale](https://www.radix-ui.com/colors/docs/palette-composition/understanding-the-scale)) | "Use white for the app background in light mode, and step 1 or 2 … in dark." Step 6 is for subtle borders, steps 7–8 for interactive borders and focus, step 11 is Lc 60 text, and step 12 is Lc 90 text. | Page `#FFFFFF` (or gray-1 `#FCFCFC`). Muted text is never lighter than step 11. |
| **Radix Themes** ([color](https://www.radix-ui.com/themes/docs/theme/color), [shadows](https://www.radix-ui.com/themes/docs/theme/shadows), [source `tokens/base.css` 3.2.1](https://unpkg.com/@radix-ui/themes@3.2.1/tokens/base.css)) | Separate tokens: `--color-background` for the page, `--color-panel-solid` for cards, `--color-surface` for fields, `--color-overlay` for the scrim. The light card shadow is `--shadow-2: 0 0 0 1px gray-a3, 0 0 0 .5px black-a1, 0 1px 1px gray-a2, 0 2px 1px -1px black-a1, 0 1px 3px black-a1`; popovers use shadow-4/5 and dialogs shadow-6. Dark uses `gray-a6`/`black-a6` instead. | Keep the exact Radix light stack on **white** cards. Today the same stack sits on grey cards and vanishes. |
| **Vercel Geist** ([colors.md](https://vercel.com/geist/colors.md)) | "Background 1 … default", "Background 2 … use sparingly". The gray steps are 100 bg, 200 hover, 300 active, 400 border, 900 secondary text and 1000 primary text. "Use solid gray by default. Use the matching gray-alpha step only when the edge needs to blend." Light values in 01 §1: bg `#FFFFFF`, secondary `#FAFAFA`, text `#171717`. | Two backgrounds only, with the second used sparingly. Text is never above step 900. |
| **Primer** ([color overview](https://primer.style/foundations/color/overview)) | "The light neutral scale … starts with white." The high-contrast light theme targets "a minimum of 7:1 for most text and interactive elements" and, for softer backgrounds, "make use of borders around elements". | Offer a high-contrast light setting later; the base theme targets 7:1 for body text. |
| **Stripe** ([accessible colour systems](https://stripe.com/blog/accessible-color-systems)) | They audited the light UI: "none of the default text colors … except black" met contrast. They rebuilt the palette in CIELAB so that "two colors at least five levels apart" are safe for small text, and badges moved "up one level" to keep contrast. | Generate light steps perceptually (OKLCH, as 08 proposes), and pair by step distance, not by eye. |
| **Material 3** ([tone-based surfaces](https://m3.material.io/blog/tone-based-surface-color-m3), [Flutter roles](https://docs.flutter.dev/release/breaking-changes/new-color-scheme-roles)) | Surface Container roles (Lowest → Highest) are "no longer tied to elevation". The light surface moved from tone 99 to 98. | Name surfaces by role (page, panel, field, well), not by "elevation 1/2/3". The light page is not pure 100 in Material; Radix says white. The owner must pick one (§5, C1). |
| **Notion** (community measurements: [classmethod](https://dev.classmethod.jp/articles/check-notion-contrast-ratio-by-change-color/), [gridfiti](https://gridfiti.com/notion-dark-mode/)) | Page `#FFFFFF`; sidebar `#F7F6F3` (one step dimmer, warm); text `#37352F` (12.3:1); grey text `#787774`. | A white page, a dimmer sidebar and soft-black text. Notion's warmth is its own; 08 warns that warm cream now reads as the "2026 AI look". |
| **Readwise Reader** ([appearance docs](https://docs.readwise.io/reader/docs/faqs/appearance)) | Reading themes Crisp (the default), Sepia, Soft, Slate, Ink and Night, each in light and dark. Default 20 px, line height 1.4, width medium. Atkinson Hyperlegible and OpenDyslexic are offered. | The default reading theme is **crisp white**. Paper tints are a reader option, never the site default. |
| **Apple Books** ([TidBITS iOS 16](https://tidbits.com/2022/10/03/apples-books-ios-16/), [MacRumors](https://www.macrumors.com/2022/06/07/ios-16-books-app-redesign/)) | Six themes (Original, Quiet, Paper, Bold, Calm, Focus); the colours include "a lighter gray, a different shade of white, and a light yellow". | Same lesson: tints are per-reader choices for long reading only. |
| **Things 3** ([MacStories](https://www.macstories.net/reviews/things-3-beauty-and-delight-in-a-task-manager/), [MacRumors 3.8](https://www.macrumors.com/2018/12/12/things-3-gains-dark-mode/)) | White, airy and type-led, with one blue for the current item and the checkbox ring. Dark is "a nice shade of gray"; Black is true OLED black. | The accent appears where the hand acts, nowhere else. Light is mostly white space and type. |
| **iA Writer** ([settings](https://ia.net/writer/support/basics/settings)) | Light, Dark and System, with no tint pickers. The look is carried by type. | A light theme is premium through type and space, not surfaces. |
| **Apple HIG Color** ([HIG](https://developer.apple.com/design/human-interface-guidelines/color); text not readable by the fetcher, values from UIKit) | `systemBackground` is white; `secondarySystemBackground` / grouped background is `#F2F2F7`; cells on grouped backgrounds are white. | The grouped pattern: a grey page with white cells is valid **only** when the cells are white and the page is visibly grey (`#F2F2F7`, about 5% below white). Today NexoraGuru has the inverse. |
| **Josh Comeau, shadows** ([article](https://www.joshwcomeau.com/css/designing-shadows/)) | Black-alpha shadows "desaturate" the surface below; tint shadows to the background hue. Use layered shadows, one light source, and as an element rises a bigger offset and blur with lower opacity. | Light shadows tinted to the neutral hue (Radix gray-a already does this). Layer them, and never animate them. |
| **NN/g, low contrast** ([article](https://www.nngroup.com/articles/low-contrast/)) | "Instead of adopting low-contrast designs, consider other ways to alter the prominence": density, size, position, accordions. | Do not create hierarchy with paler and paler greys. Use size, weight, space and position. |
| **Vercel web guidelines** ([guidelines](https://vercel.com/design/guidelines)) | "Set the appropriate color-scheme", and "align the browser's theme color with the page background". | `color-scheme: light` and `<meta name="theme-color">` per mode, so the scrollbars, form controls and phone address bar follow. |

### 1.3 What the redesign's light theme must get right (acceptance list)

1. **The ground is white or one tiny step off white, and cards are never darker than the ground.** Choose one of two models and use it everywhere:
   - **(A) White page, flat** (Linear, Vercel, Notion, Readwise Crisp): page `#FFFFFF`, rows separated by hairlines, raised things white with the Radix shadow-2, and wells (code, inputs at rest) one step **down** (`#F7F7F8`).
   - **(B) Grouped** (Apple): page about `#F3F3F5`, every card `#FFFFFF` with the shadow.

   **Never** a near-white page with grey cards, which is today's bug.
2. **Remove the material from light boxes**, or at least never let it lower the card's lightness. Check with a pixel test: every `.ui-solid` box's mean lightness must be ≥ the page's. This can go in `scripts/site/crawl.cjs` as a light-mode assertion.
3. **Text set:**
   - primary is `gray-12` (about `#1C1C1F`, about 16:1);
   - secondary is `gray-11` (about `#60646C`, ≥ 6:1 on the page and on cards);
   - there is no third text grey for anything people must read;
   - icons may use `gray-9` only when they have a text label beside them.

   This follows Linear's "darker text and icons in light" and Stripe's finding that only near-black passed.
4. **Accent budget per screen in light:**
   - one filled primary button;
   - the current nav item;
   - the focus ring;
   - links in body text: blue-black or underlined ink (08 §3), not accent blue.

   Eyebrow labels, chips, tab counts, streaks and weekday selectors go neutral.
5. **State colours in light use the Radix step-11 text with a step-3 tint fill** for chips (Stripe's "move up one level"). Use step 9 solids only for one-glyph markers. Difficulty and exam status are shown by shape and text first (04 §4, 13 §6).
6. **Shadows, light:**
   - cards use Radix `--shadow-2` (resting) and `--shadow-3` (hover, only where clickable);
   - menus and popovers use `--shadow-4`;
   - dialogs use `--shadow-6`;
   - the scrim (`--color-overlay`) is a dark alpha, about `black-a6` in light and `black-a8` in dark. It must never be white or blue.
7. **Hairlines** are `gray-6` for rows and `gray-7` for field edges at rest (≥ 3:1 for controls under WCAG 1.4.11; 08 already computed `#82858A` at 3.5:1).
8. **Dark-only things stay dark in light:**
   - the video stage and its tiles (11 §4.0);
   - the code editor gutter? No: the editor follows the theme (03 §4);
   - the exam console follows the theme too, but its "Classic" TCS look is light only (13 §6).
9. **`color-scheme` and `theme-color`** are set per mode, so native scrollbars, date pickers, `<select>` and the iOS address bar follow.
10. **Print is light** always (§4, print).
11. **Retake every `l_` capture after the fix.** Add the three missing light states (⌘K, AI panel, console error) and the light landing at 390 px (`out_pl_` exists).

---

## 2. The clicked-through states

### 2.1 Exam console: question view (`*_act_cbt_question`, `p_act_cbt_question`)

**What is wrong.**

- **The top bar has six controls of equal weight:**
  - exit;
  - mic;
  - Calculator;
  - Question paper;
  - Instructions;
  - full-screen.

  The timer is a mono chip, "Time left 02:59:57". The timer is the most important item, yet it looks like a button.
- The section tabs show "General Aptitude 1/10" as a chip with a mono count.
- **The question header row is three small grey items** (Multiple choice, Marks +1 −0.33), and the red/green marks are the only colour.
- **Options are tall full-width pills with letter tags "A." in mono.** In dark, the pills are slate slabs with a grey radio. In light, they are grey-edged boxes. A selected option shows only a radio dot, with no fill change: `p_act_cbt_question` vs `p_act_cbt_marked`, where B is selected only by the dot.
- **The candidate panel on the right:**
  - The legend repeats TCS's exact pentagon shapes in saturated green, red and blue, with a 4-line legend in 11 px type.
  - The question grid is 5 per row with 32 px squares.
  - "Submit" is a lavender full-width button in dark and blue in light. It is the strongest thing on the screen, stronger than "Save & next".
- **Bottom bar:** "Mark for review & next" and "Clear response" sit on the left; ‹ and "Save & next" sit on the right.
  - The Prev chevron is a lone square.
  - "Save & next" is lavender in dark and blue in light, so there are two equally strong accent buttons ("Save & next" and "Submit") at the same time.
- **Phone:**
  - The question palette is hidden behind a grid icon; good.
  - The labels shrink to "Review" and "Clear", which loses meaning ("Mark for review & next").
  - There are 6 icon buttons in 360 px and the timer competes with them.

**Premium target** (adds to 13 §6 and 04 §4):

- **Timer:**
  - It is a plain tabular figure top right ("2:59:57"), in the interface face with `tnum`, about 20 px, medium weight. It is not a mono chip.
  - At ≤ 5 min it turns state-warning; at ≤ 1 min it turns state-error with a single 1 Hz tick that respects reduced motion.
  - A "Hide timer" toggle, as in Bluebook ([Bluebook tools](https://bluebook.collegeboard.org/students/tools)).
- **The bar holds only:**
  - the paper name (left);
  - section tabs (text with an underline);
  - Calculator, Question paper and Instructions (text buttons, ghost);
  - full-screen (icon);
  - the timer.

  The mic moves into the console's ⌘K / voice key.
- **Options:**
  - A row 48 px high with a 1px hairline frame at rest.
  - Selected: a 2px ink ring plus a `gray-3` fill plus a filled radio.
  - Hover: a `gray-2` fill.
  - The letter sits in a 24 px circle in the interface face.
  - Keyboard: A–D or 1–4 select, and ←/→ move.
  - It is the same component as Practice (04 §4, 13 §4), so muscle memory carries over.
- **One accent button: "Save & next"** (Classic TCS look: blue as in TCS). "Submit" becomes a ghost button in the panel footer, enabled always, and it opens the confirmation (2.4).
- **Palette:**
  - Classic keeps TCS shapes and colours (muscle memory; 13 §6).
  - Calm draws the statuses in ink: an empty square, a filled square, a ring, a filled square with a dot.
  - Squares are 40 px with the number in the interface face.
  - Section summary counts sit above it in a 2-column definition list, not a 4-line legend.

### 2.2 Marked for review (`*_act_cbt_marked`)

**What is wrong.**

- Q2 shows a red pentagon (not answered) and a purple circle with a dot (marked).
- The legend uses the same blue for "Marked for review" and "Answered & marked", told apart only by a tiny green dot.
- The answered count stays "0" in the counts while Q1 shows blue.
- The figure (tile patterns) is a dark slab with white squares in dark mode; in light it is a light-grey slab with black squares. It is fine, but the figure box has a dashed line under the patterns that reads as a separator bug.

**Target.**

- Marked is shown by the **shape** (a ring), not by a second blue.
- Counts update live, and the panel row for the current question has a 2 px ink underline.
- The figure: plain ground (the page), no slab, the caption under it in a small type size, and "Describe" (alt text) as a quiet link. It is good that this exists; keep it.

### 2.3 Calculator (`*_act_cbt_calculator`, `p_act_cbt_calculator`)

**What is wrong.**

- **Desktop:** a 170 × 240 px floating panel pinned bottom-left. It **covers the options and the "Mark for review" buttons**. It has no drag handle visible beyond the title bar and no resize.
  - The keys are 30 × 14 px grey pills with 10 px labels; too small to hit.
  - The "=" key is lavender or blue, "C" is red and "⌫" is red-tinted: three colours.
  - The display shows "0" right-aligned with no expression line.
- **Phone:** it covers the whole question, so you cannot see what you are calculating.

**Facts** (sources):

- The real GATE virtual calculator has the scientific functions on the left and the arithmetic keys on the right. It has dedicated inverse and hyperbolic keys (no SHIFT). It opens from the top right of the test panel ([Careers360](https://engineering.careers360.com/articles/gate-virtual-calculator-how-use-it), [PW](https://www.pw.live/gate/exams/gate-virtual-calculator)).
- Bluebook lets students "resize the calculator", and the question stays visible ([Bluebook new features](https://bluebook.collegeboard.org/test-admin/new-updated-features)). Third-party guides describe it as movable and minimisable ([UWorld](https://collegeprep.uworld.com/blog/digital-sat-built-in-calculator-usage-and-tips/)).

**Target.**

- **Desktop:**
  - It docks as a **side panel** that pushes the question column (the question stays fully visible, as in Bluebook), 320 px wide, resizable 280–420 px.
  - It can pop out to a draggable window that remembers its place.
  - The layout follows TCS: functions left, arithmetic right, keys 40 × 32 px, labels 14 px.
  - Only "=" is filled (ink). "C" and "⌫" are plain text keys.
  - An expression line above the result, both tabular.
  - Keyboard input works (digits, operators, Enter, Esc closes).
- **Phone:** a bottom sheet at 55% height over a question that stays scrollable above it, with a grab handle; swipe down closes it.

### 2.4 Submit dialog (`*_act_cbt_submit`)

**What is wrong.**

- A small 240 px dialog with a summary table whose numbers are coloured (blue 1, red 1, blue 1, 55 grey).
- "Keep working" (outline) and "Yes, submit" (accent) sit side by side.
- The scrim in dark lightens the page (the same bug as ⌘K).
- The phone version shows only "Submit" highlighted in the bar; the dialog was not captured on phone.

**Target.**

- 480 px wide, with title "Submit the test?" and one sentence: "You can't change answers after this. 9 questions are not answered."
- A section table in plain ink numbers, where only "Not answered" > 0 is state-warning text.
- Buttons, from right to left: **Submit** (danger fill is wrong here because it is the intended action; use the ink primary), then "Keep working" (ghost, autofocus, which makes the safe choice the default).
- Esc = keep working.
- On phone: a bottom sheet.
- The scrim is a dark alpha.

### 2.5 Solve: run results (`*_act_solve_run`, crop `r4/run_crop.png`)

**What is wrong.**

- Verdict and detail contradict each other (finding 4).
- The verdict word is a **serif italic green "Accepted"** next to a red chip; that is two typefaces and two state colours in one line.
- The tab strip: "Console · Tests 13 · Result OK · Dry run · How it runs". A blue "OK" pill sits on a tab, and a "Result / Analysis" segmented control is nested **inside** the Result tab, so there are two levels of tabs.
- "local judge" is a mono chip; the time "17 ms" has a clock icon.
- The expected-output block is a white code box with green "15", floating far below the diff with empty space.
- On the phone, results are a third tab, and "Dry run", "Run" and "Submit" are three equal buttons at the bottom, all blue-tinted.

**Target** (adds to 14 §4):

- **One verdict line:**
  - a status glyph plus a word in the interface face, sentence case: "Wrong answer on sample 1", "Accepted · 13 of 13 tests", "Runtime error";
  - then the meta (17 ms · 3.1 MB · local judge) in secondary text.

  Colour only the glyph and the word (state-success / state-error); there is no chip.
- **Never show "Accepted" for a run** that did not pass all the cases it ran. "Run" says "Passed 2 of 2 samples"; only "Submit" can say "Accepted".
- **Diff:**
  - two columns, Expected | Your output, line-numbered and tabular;
  - the first differing line is marked with a left 2px state-error bar;
  - an empty output says "Your program printed nothing", with a hint "Did you forget to print?" (LeetCode/Codeforces style).
- **One tab level:** Tests · Result · Dry run · How it runs. "Analysis" becomes a section inside Result, not a nested toggle.
- **Phone:** a bottom action bar with **Run** (ghost), **Submit** (accent) and Dry run in the "⋯" menu. Only one accent.

### 2.6 Solve: dry run (`*_act_solve_dryrun`, crop `r4/dry_crop.png`)

**What is wrong.**

- The empty stage (finding 5).
- A large header block with a sparkle icon tile, "Dry run", the title "Your code on Sample 1" and "Finished in 12 ms on local judge · 3 steps".
- Then a 13-tab strip of tests (Sample 1 … Test 11), then a blue "Run again". That is three rows before any picture.
- On the phone the stage sits inside a card inside the results panel (box in box in box). The step caption reads "Line 5: ios::sync_with_stdio(false);": the step is a line that has no state to draw.

**Target** (docs/ui/dry-run.md plus 12 §3):

- **Skip steps whose line changes no visible state.** Fold them into "setup (3 lines)", so the first frame is always a picture.
- **The header is one line:** "Dry run · Sample 1 ▾ · step 1 of 3", with the test chosen from a select instead of a 13-tab strip. "Run again" becomes an icon button.
- **The stage is the frameless Ink figure** (12 §3.1), with the code beside it on the right and the current line marked by a 2px ink bar (as now, which is good). Scrubber and keys come from 12 §3.2.
- **Empty is impossible by construction.** If the program has no structures, show the I/O tape (stdin consumed, stdout produced) as the stage.

### 2.7 GATE practice: answered and solution (`*_act_practice*`)

**What is wrong.**

- **The question card header is a mono breadcrumb:** "GATE CSE 2026 Set 1 · GA Q1 · 1 mark · MCQ · General Aptitude / Verbal ability (grammar, vocabulary, reading comprehension, analogies) · 1 of 3,987", underlined, in mono. On the phone it wraps to 6 lines.
- **Options repeat the console problem:** pills with letter squares, and no visible selected state in the "answered" capture.
- **The action row has 7 items of equal weight:**
  - Check;
  - Skip;
  - Show solution;
  - Write by hand;
  - Solve together;
  - Source ↗;
  - a timer "0:36".
- **The left list** "This page 1–25" has mono "GA Q1 CSE 2026-1" labels and a grey tile per question.
- **The solution capture is below the solution.**
  - "Handwritten working" is a box containing a dashed box containing an icon tile.
  - "Video explanations" is a box containing a dashed box.
  - A keyboard legend row ("← → move · 1 2 3 4 pick · Enter check · S solution …") floats at the bottom in 11 px chips.

**Target** (adds to 13 §4):

- **The header is two lines in the interface face:**
  - "GATE CSE 2026 · Set 1 · Q1" (medium);
  - then "General aptitude · Verbal ability · 1 mark · MCQ" (secondary).

  The breadcrumb is a link only on hover. On the phone it is 2 lines, never 6.
- **One primary "Check".** "Skip" and "Show solution" are text buttons. "Write by hand", "Solve together" and "Source" go into a "⋯" menu. The timer sits at the far right in secondary tabular text.
- **After Check:**
  - The chosen option gets a state-success or state-error 2 px ring plus the glyph ✓ / ✗ beside the letter.
  - The correct option, if different, gets a success ring.
  - A one-line verdict above the options: "Correct · 36 s", or "Not quite: the answer is B".
  - The solution opens **inline directly under the options** (not scrolled away), headed "Solution", with the Ink figure grammar for any picture and the "Related questions" fold after it.
- **Handwritten and video sections:**
  - They become one "Community working" section under the solution.
  - It has a tab pair (Written · Video) and an empty state of one line plus one ghost button ("Add your working").
  - There are no dashed boxes inside boxes.
- **The keyboard legend** moves into the `?` sheet; the page shows only "Press ? for shortcuts" once.

### 2.8 Lesson animation (`p_act_dsa_animation`; desktop not captured)

**What is wrong (phone).**

- **The figure card has:**
  - a dark slab;
  - inputs "Array 12 7 30 4 19 8 / Index i 3 / New value 42";
  - two buttons (Run in accent, Random);
  - the cells as rounded slate tiles with white numbers;
  - the addresses (4096…4116) in 8 px mono above the cells;
  - a lavender pill "i" under index 3.
- The step text sits below in large type.
- The code panel has five language tabs and pseudocode.
- The floating AI button overlaps the code tabs.
- **The cells look like keyboard keys** (raised slabs), the "childish" look 12 §0 describes.

**Target:** 12 §2 and §3 already specify this (the frameless figure, hairline cells, the ink ramp, labels at 13 px minimum, controls below). Add:

- the address row at the 12 px minimum, tabular, `gray-11`;
- the pointer "i" as a lowercase label on a 1 px stem (03 §2.2), not a pill;
- inputs collapsed behind "Try your own input" so the figure leads;
- the floating AI button gone (02).

**Retake the desktop capture** scrolled to Fig. 1.

---

## 3. Signed-out landing, sign-in and system pages

### 3.1 Landing, whole page (`out_d_`, `out_l_`, `out_p_`, `out_pl_`)

**What is wrong, top to bottom.**

1. **Nav:**
   - the logo;
   - four centred links (Inside, Features, GATE CSE, FAQ);
   - a light/dark segmented control;
   - "Sign in" and the ink "Start learning".

   That is fine, but the theme switch is in the nav, competing with the CTA. On the phone it is a hamburger.
2. **Hero:**
   - The "Free | Made in India, for every CS student →" badge is the generic Tailark announcement pill.
   - The headline "Computer science, taught the way it should be" is a template promise and does not show the product's uniqueness (the one-line mark, the animated step).
   - Two buttons plus a "No card. No install. Works on a phone." note.
   - A faint grid background behind the hero (still a decorative pattern).
3. **Product still:** a browser-framed screenshot of the OS lesson. It is good and true, but it is cropped at a text paragraph, so it reads as "a page of text", not "every idea is animated". It shows no figure.
4. **Logo row** "Practice problems from Codeforces, CodeChef …" in grey text: fine.
5. **"Built for how you actually study"**, a two-tone headline (ink plus grey): fine, a little generic.
6. **Two feature blocks with blank frames** (finding 10). The copy is fine.
7. **Four mini features** (Spaced review, Timed tests, A question a day, Eleven levels) in tiny 12 px text with icons. "Eleven levels. XP and streaks, from Bit to ∞ Overflow" contradicts the "progress as facts, not rewards" direction.
8. **"Honest numbers"** shows three big numbers. This is good, but the numbers must be one source (finding 9).
9. **FAQ** (5 items) and the closing CTA "The first idea takes ten minutes": fine.
10. **Footer:** 3 columns and a theme toggle again.

**Overall:** a correct, clean SaaS template with nothing ownable. At 1440 the content column is about 1080 px, with large empty sides and too many 12 px lines.

**Premium target** (consistent with 07 §2 Concept A and 17 §4.5):

- **Signature in the hero:** the one-line N G mark is drawn once, or shown as a still per the "nothing moves on landing" rule. That rule is AGENTS.md's and conflicts with 07 (§5, C11).
- **The hero's still is a figure frame**, not a text paragraph: a lesson figure mid-step (the binary-search frame) at 3:2 (08 §2.5), plus its caption line. The product still is the hero's proof.
- **Replace the badge** with a plain line of small text: "Free. Made in India."
- **Feature pictures:** real stills with `width`/`height` set, `loading="eager"` for the first one, and a solid placeholder of the page colour. Never an empty browser frame. Regenerate them with `scripts/landing/capture.cjs` in both themes.
- **Drop "Eleven levels / XP / streaks"** from the landing (it contradicts the new progress model).
- **Numbers** come from one build-time JSON (e.g. `content/site-stats.json` made by a script from the DB and content) that both the landing and the auth panel read. A test fails when they differ from the live counts.
- **The theme switch lives only in the footer** (Vercel and Linear put it in the footer). The nav keeps Sign in plus one ink CTA.
- **Phone:** the CTA is full-width ink, "Look inside" is a text link, the product still is cropped to the figure, and the footer columns collapse into 3 disclosure rows.

### 3.2 Sign-in, sign-up, forgot, reset (`out_*_auth*`, `out_*_reset_abc`)

**What is wrong.**

- **Dark card:** the sign-in card is a **grey-blue gradient slab** (frost material over a slate tone) on the near-black page. It is the "frosted grey slab" the owner called childish, and it fights the white ink button.
- **Light card:** the light card is `#F1F1F1` on desktop (darker than the page) and white on phone (§1.1). The material renders inconsistently by viewport.
- **The right panel** repeats the landing headline plus 3 ticks, a "Get the app Mac · Windows" capsule, and a tiny unreadable product screenshot (the practice page at about 30% scale). It adds clutter and looks blurry.
- **Tabs and duplicate links:** the "Sign in | Create account" segmented tabs plus "New to NexoraGuru? Create an account" below = two ways to the same thing.
- **No provider buttons** are visible, because `/api/auth/providers` is off locally (`AuthPage.tsx` line 281). The capture never shows the real production state with Google and GitHub. Retake it against a server with providers on, or mock the endpoint.
- **Mono and badge details:**
  - an icon inside each field (@, key) plus a placeholder "your_handle" in an underscore handle style;
  - "Forgot password?" placed beside the label, which is good;
  - the footer line "Passwords are hashed; links work once" in 11 px with a shield icon (honest, but tiny).
- **Reset expired:** a grey info box inside the card (box in box) plus an ink "Ask for a new link" button. "Ask for a new link" is ambiguous (ask whom?).
- **Theme switch:** a top-right light/dark segmented control on every auth page.

**Premium target** (17 §4.1 is the brief; additions):

- **The card is not a card.** Use one column of 360 px on the page ground in both themes, with no slab, no gradient and no material, as Linear, Vercel, Clerk and Stripe sign-in do (07 §3).
- **Order:**
  - the mark;
  - "Sign in to NexoraGuru";
  - Google;
  - GitHub;
  - an "or" hairline;
  - the username or email field;
  - Continue (ink);
  - then the password (two-step, 07 §3 point 4);
  - "Create an account" as one text link under it.

  The segmented tabs are dropped.
- **The side panel is gone at ≤ 1280 px.** On wide screens it is one large, sharp product still (a figure frame at 3:2, not a 30% screenshot) with one caption line. "Get the app" moves to the footer as a text link.
- **Reset and forgot:**
  - the same column;
  - an expired link says "This link has expired. Reset links work once and last 30 minutes.";
  - one ink "Send a new link" button that pre-fills the username if known;
  - the note about team-made links is a single secondary line, not a box.
- **Legal and trust line:** 13 px secondary text, "Passwords are stored hashed. Reset links work once." No icon.
- **Light card:** white ground, no box, field edges `gray-7`.

### 3.3 404, signed in (`d_/l_/p_notfound-xyz`, `*_motion-lab` for staff) and signed out

**What is wrong.**

- The signed-in 404 ("This page wandered off the map") has:
  - a big NG mark;
  - a serif-less 40 px headline;
  - a mono path chip `/notfound-xyz`;
  - a grid of 12 grey link chips (achievements, analytics, bookmarks, …) laid out as a ragged tag cloud, with the current "hub" one in accent blue;
  - a mono line "Step 1 of 4 / hub is before it, so that half goes.", which is a binary-search pun that reads as an error message;
  - two buttons.

  It is clever but busy. The chips are a sitemap dump.
- **Signed out** there is no 404 at all; you get the sign-in page (finding 8). Search engines and shared dead links get a login wall with a 200.

**Target.**

- Signed out, unknown paths render the 404 (status 404 from the server for crawlers) with the marketing nav.
- The 404 itself:
  - the mark;
  - "Page not found";
  - one line "There's nothing at /xyz.";
  - a search field (the site search);
  - "Go home" (ink) and "Browse courses" (text).

  Drop the chip cloud and the pun; the binary-search idea can survive as a quiet illustration if the owner wants it.

### 3.4 Error boundary, 500, maintenance, private mode, offline

Earlier files: 17 §4.4 covers 404/500/503/private mode; error boundaries and chunk-load failure are covered nowhere, so see §4.3 below.

---

## 4. Coverage audit

### 4.1 Every route in `client/src/App.tsx` (103 `path=` entries)

Legend: **file §** = where the design target lives; **NEW** = filled in this file; *redirect* = no screen of its own (it only needs to keep `?query` and `#hash`, which it does).

| Route | Screen | Covered by |
|---|---|---|
| `/` | Landing (signed out) or Home | 07 §2, 17 §4.5, 18 §3.1; home 02 §2.3, 15 §2 |
| `/auth`, `?mode=signup`, `?mode=forgot` | Sign-in, sign-up, forgot | 07 §3, 17 §4.1–4.2, 18 §3.2 |
| `/reset/:token` | Reset | 07 §3, 17 §4.3, 18 §3.2 |
| `*` | 404 | 17 §4.4, 18 §3.3 |
| `/hub` | Home | 02 §2.3, 15 §2 |
| `/welcome` | Onboarding | 15 §3, 07 §3 |
| `/explore` | Every feature | 15 §4 |
| `/courses` (`?view=map/list/ranks`, tutorials, paths) | Courses | 03 §3, 15 §5 |
| `/courses/:subject`, `/courses/:subject/skill/:node` | Subject, skill | 15 §6, §8 |
| `/courses/:subject/:lesson`, `/courses/dsa/:topic/:page?` | Reader | 03 §1, 15 §7, 12 |
| `/courses/dsa/:topic/practice`, `/learn/ai-courses/:course/:topic/practice`, `/learn/languages/:topic/practice` | **LearnPracticePage**, a topic's problem set | **Not covered → NEW §4.4** |
| `/courses/dsa/skill/:node` | DSA skill | 15 §8 |
| `/courses/engineering`, `/courses/engineering/*`, `/engineering`, `/engineering/:slug` | Engineering home and lesson | 15 §11.1–11.2 |
| `/engineering-studio`, `/engineering-studio/:source/:lesson` | Lesson studio (staff) | 15 §11.3 (the `:source/:lesson` detail is implied; NEW §4.4 one line) |
| `/engineering-design`, `/engineering-gallery`, `/engineering-preview`, `/engineering-prototype` | Staff pages | 15 §11.4–11.6 |
| `/learn/languages`, `/learn/languages/:topic/:page?` | Languages course | 15 §9 |
| `/learn/ai-courses`, `/:course`, `/:course/:topic/:page?` | AI courses | 15 §10 |
| `/learn`, `/learn/:subject`, `/learn/:subject/:node`, `/learn/dsa`, `/learn/dsa/:topic/:page?`, `/learn/dsa/skill/:node`, `/learn/system-design/*`, `/ailab/*`, `/nexus`, `/gate/notes`, `/gate/subjects/:subject(/:node)`, `/messages` | *redirects* (`Moved`, `Navigate`) | — (no screen); `/messages` → 16 §5 |
| `/gate/notes/:subject`, `/gate/notes/:subject/:lesson` | Redirect to Courses | — |
| `/gate/notes/_fonts` | **Font test page (dev)** | **Not covered → NEW §4.4** (delete with the font cull) |
| `/gate` | GATE home | 13 §2 |
| `/gate/pyqs` | Past questions | 13 §3 |
| `/gate/practice` | Practice | 13 §4, 04 §4, 18 §2.7 |
| `/gate/tests`, `/gate/cbt` | Tests and papers | 13 §5 |
| `/gate/cbt/:paperId`, `/gate/tests/:testId` | Exam console and result | 13 §6, 04 §4, 18 §2.1–2.4 |
| `/gate/review` | Review | 13 §7, 04 §5 |
| `/gate/report`, `/gate/analytics` | Report, analytics | 13 §8 |
| `/gate/syllabus` | Syllabus | 13 §9 |
| `/gate/planner` | Planner | 13 §10 |
| `/gate/notebook` | Notebook | 13 §11 |
| `/gate/lessons` | Lessons | 13 §12 |
| `/gate/leaderboard` | Leaderboard | 13 §13 |
| `/gate/daily` | Daily | 13 §14 |
| `/problems`, `/problems/sets`, `/problems/sets/:id`, `/problems/sets/company/:company` | Problems | 14 §2–3 |
| `/solve/:id`, `/solve/learn/:id`, `/solve/custom/:id` | Solve | 14 §4, 04 §2, 18 §2.5–2.6 |
| `/submissions` | Submissions | 14 §5 |
| `/contests`, `/contests/new`, `/contests/:id/edit`, `/contests/:id/paper`, `/contests/:id/results`, `/contests/c/:code` | Contests | 14 §6 |
| `/workshop`, `/admin/problems/:id` | Workshop and author page | 14 §7 (AuthorProblemPage), 17 §2.6 |
| `/achievements` | Milestones | 14 §8 |
| `/analytics` | Analytics | 14 §9 |
| `/profile`, `/profile/:username`, `/u/:username` | Profile | 14 §10 |
| `/social`, `/social/post/:id`, `/social/tag/:tag` | Community | 16 §2–10 |
| `/bookmarks` | Saved | 16 §18 |
| `/ai-lab` | AI lab (staff) | 16 §19 |
| `/teacher` | Teacher studio (off unless `TEACHER_LIVE`) | 16 §13 |
| `/live`, `/live/:code` | Lobby, room, lecture | 11 §4.1–4.10, 05 §2 |
| `/live/d/:token` | Tablet board | 11 §4.11 |
| `/pad/:token`, `/snap/:token` | Hand-writing pad, camera | 05 §4, 11 §4.11 (board shares tools) |
| `/notes-setup` | **iPad Notes setup** (QR on iPad) | **Not covered → NEW §4.4** |
| `/explain/pad/:token` | **Video-explanation iPad pad** | 11 §4.13 covers the recorder; the device page itself → **NEW §4.4** |
| `/settings` (tabs) | Settings | 05 §6, 17 §3.1 |
| `/theme` | Appearance | 17 §3.2 |
| `/admin` (all sections) | Admin | 17 §2, 05 §8 |
| `/motion-lab`, `/viz-lab` | Galleries (dev and staff) | 12 §5, 15 §12 |
| `/download` | Not a route in App.tsx (17 §3.3 proposes it) | 17 §3.3 |

### 4.2 Every overlay and part

| Part | Covered by | Gap filled here |
|---|---|---|
| Top bar | 02 §1, 16 §12 (mic) | — |
| Sidebar / Dock | 02 §1 (drop the Dock), 06 §3.4 (keeps the Dock as glass) | Contradiction C6 |
| Phone tab bar | 02 §1.2 | — |
| ⌘K palette | 10 §3.1, 16 §16 | Scrim bug: 18 §0.3. Light state never captured |
| AI panel (Guru) | 05 §5, 16 §11 | Light state never captured |
| Quick chat | 16 §6 | — |
| Message alerts | 16 §7, 05 §1 | — |
| Call bar (ongoing) | 11 §4.10, 16 §15 | — |
| Incoming call | 11 §4.10, 16 §14 | — |
| Focus timer (top-bar ⏱) | Only listed in 02 (top bar count) | **NEW §4.4** |
| User menu | 02, 16 | — |
| Route progress line (`RouteProgress.tsx`) | 10 §2 (view transitions) partly | **NEW §4.4** |
| Toasts | 05 §9, 10, 17 §1.5 (sonner is installed) | — |
| Dialogs, sheets, menus, tooltips, popovers, hover cards, context menus | 05 §9, 10 §4, 16 | — |
| Forms (fields, selects, switches, sliders, date pickers) | 05 §9, 17 §1.3, 13 §10 | Date-picker native vs custom: 18 §1.3 item 9 (`color-scheme`) |
| File upload / dropzone | Only 02 mentions it | **NEW §4.4** |
| Tables | 17 §2.2, 14 §5 | — |
| Charts | 06 §5, 13 §8, 14 §9 | — |
| Empty, loading and error states | 06 §1.5, 10 §2.5, 13 §1.3, 17 §1.6 | Error boundary and chunk-load failure: **NEW §4.3** |
| Emails | 07 §4 (React Email, MIT) | — |
| Push notifications | 05 §1, 16 §4 | Badge icon spec: **NEW §4.4** |
| OG images | 06 §1.4, 07 §4, 14 §10 | — |
| Favicon, app icon, PWA manifest | 06 §1.4, 07 §4 | Install prompt and update prompt: **NEW §4.4** |
| Boot screen and MarkLoader | 06 §1.5, 07 §4 | — |
| Desktop app chrome (Tauri) | 07 §4 (title bar per OS), 06 §1.4 (icon), 17 §3.3 | — |
| Print | 10 §4.11 | Global print rules: **NEW §4.4** |
| Keyboard shortcut sheet | 10 §3.2, 16 | — |
| Announcement banner | 17 §2.7 | — |
| Share sheet, QR | 16 §17, 11 §4.7 | — |
| Code editor and code blocks | 03 §4, 04 §2, 14 §4 | — |
| KaTeX maths | 03, 13 | — |
| Video player and recorder | 11 §4.13–4.14 | — |
| Scroll restoration | Nowhere | **NEW §4.4** |
| `color-scheme` / `theme-color` | 03, 06, 10 (theme-color) | Per-mode rule: 18 §1.3 |
| Hindi / Devanagari | 01 (faces), 15 (i18n) | — |
| Captcha, cookies | Only 09 (missing file?) | Not needed: no captcha or cookie banner is in use |

**File 09 is missing from the folder** (`ls` shows 08 then 10), yet grep hits "09" for boot screen, captcha and onboarding. That is a stray reference, possibly to an earlier numbering. Treat 09 as absent.

### 4.3 NEW: error boundary, chunk-load failure, 500 (research)

**Now.** `components/layout/PageErrorBoundary.tsx` shows a serif display line "Sorry, this page tripped over itself." with a clay button that reloads. It uses the retired clay accent and a serif display headline (08 says serif only for reading).

**Sources.**

- Vercel: "Error messages guide the exit… tell the user how to fix it" and "No dead ends" ([Vercel guidelines](https://vercel.com/design/guidelines)).
- Vite: after a deploy, an open tab can request a removed chunk ("Failed to fetch dynamically imported module"). Vite fires `vite:preloadError` on `window`, and the official advice is to reload ([Vite troubleshooting](https://vite.dev/guide/troubleshooting)). Guard against reload loops with a sessionStorage timestamp ([OpenReplay](https://blog.openreplay.com/fix-failed-fetch-dynamic-import/)).
- `react-error-boundary` (MIT, [repo](https://github.com/bvaughn/react-error-boundary)) gives `fallbackRender` with `resetErrorBoundary` and `resetKeys`. Pass the location as a reset key, so navigating away clears the error.

**Spec.**

1. **Chunk-load failure** (the most common "error" after every deploy, and NexoraGuru deploys on every merge):
   - Listen for `vite:preloadError` and reload once silently.
   - If it happens again within 10 s, show a top-of-page notice: "NexoraGuru was updated. Reload to continue." with an ink "Reload" button.
   - Never show the crash page for this case.
2. **Page error (a component throws):**
   - The frame (top bar and sidebar) stays; only the page area is replaced.
   - The page area shows a plain icon (alert-circle, `gray-11`), the title "This page didn't load", one line "Something went wrong on our side. Your work is saved.", and the buttons "Try again" (ink, calls `resetErrorBoundary`) and "Go home" (text).
   - A collapsed "Details" with the error id (to quote to staff), with no stack in production.
   - Reset on route change (`resetKeys: [location.key]`).
3. **API error inside a section:**
   - an inline row "Couldn't load your report. Retry" in state-error text with a retry link;
   - the rest of the page keeps working (Vercel's "No dead ends").
4. **500 / 503 server pages:** 17 §4.4.

### 4.4 NEW: the remaining uncovered parts

**LearnPracticePage** (`/courses/dsa/:topic/practice` and the same for languages and AI courses).

- A topic's problem list. Use the 14 T1 Index template.
- Header: "Arrays · practice", with the count and solved count as plain facts ("24 problems · 3 solved").
- Rows: title, difficulty as text (Easy / Medium / Hard in secondary text, no coloured bars), skills, status glyph (✓ solved, ◐ tried).
- Filters: Not solved · Tried · All.
- The editorial link sits in the row's "⋯".
- Opening a row goes to `/solve/learn/:id`. Back returns to this list at the same scroll position (see scroll restoration below).

**Engineering studio lesson** (`/engineering-studio/:source/:lesson`). Use the 15 §11.3 T7 Ledger with a detail pane: lesson player left, `en.md` editor plus preview right, checker findings as a list under it. It is staff only; there is no extra visual work beyond the shared kit.

**Font test page** (`/gate/notes/_fonts`). This is dev only. When the font cull (05 §9, 08 §2.4) lands, reduce it to the chosen faces or delete the route. It must not be linked anywhere public.

**Device pages: `/notes-setup`, `/explain/pad/:token` (also `/pad`, `/snap`, `/live/d`).**

- **One shared "device page" frame:**
  - the mark, top left, small;
  - the page title;
  - one task per screen;
  - large touch targets (≥ 48 px);
  - no app chrome;
  - the system light or dark mode of the device, since it is not signed in and has no saved setting.

  The owner's two-theme rule still applies, so default to dark.
- **`/notes-setup`:**
  - two numbered steps, "1 Copy your key" (ink button, then "Copied" for 2 s) and "2 Add the Shortcut" (ink button opening the iCloud link);
  - then one line "Then in Notes: Share → NexoraGuru";
  - `DeviceMessage` errors use the same frame with the alert-circle icon and one "how to fix" line.
- **`/explain/pad`:**
  - three choices as large rows: Whiteboard, Whiteboard with my face, Screen recording file;
  - then the 11 §4.11 board tools for the whiteboard;
  - a record bar (red dot only while recording, timer in tabular figures);
  - "Upload" progress as a plain bar with percentage and "You can close this page when it says Done".

**Focus timer** (top-bar ⏱, `FocusTimer.tsx`).

- Keep it as a popover from the top bar or as an item in ⌘K ("Start a 25-minute focus").
- While running, show only "24:13" in tabular secondary text in the top bar; no ring, no colour.
- At the end: one soft chime (if sounds are on, 10 §9.1) and a toast "Focus session done. Take five."

**Route progress line** (`RouteProgress.tsx`).

- A 2 px line at the very top, ink (`gray-12`) at 60% opacity, not accent.
- It shows only after 150 ms and stays at least 300 ms (Vercel's show-delay and minimum time, [guidelines](https://vercel.com/design/guidelines)).
- It is hidden under reduced motion (show nothing, or an instant full line).

**File upload / dropzone** (avatar, handwritten upload, video upload, contest files, PDF on the board).

- Use DiceUI File Upload (MIT, [docs](https://diceui.com/docs/components/file-upload), [licence](https://raw.githubusercontent.com/sadmann7/diceui/main/LICENSE)) via the shadcn CLI.
- Restyle:
  - a `gray-2` well with a 1 px dashed `gray-7` edge (the one allowed dashed line: it means "drop here");
  - an upload icon in `gray-11`;
  - "Drop a file or choose one" plus the limits in secondary text ("PNG or JPG, up to 5 MB");
  - per-file rows with a thin progress bar and a cancel ✕;
  - errors inline in state-error text.
- On phone: no drop area, only a "Choose file" button plus the camera option.

**Push notification badge.** Chrome on Android masks the `badge` image to a monochrome silhouette and suggests about 96 × 96 px ([MDN Notification.badge](https://developer.mozilla.org/docs/Web/API/Notification/badge), [web.dev](https://web.dev/articles/push-notifications-display-a-notification)).

- Ship `badge-96.png`: the one-line N G mark in white on transparent, with no clay dot (it would vanish in the mask).
- The `icon` is the full-colour app icon (06 §1.4).
- The title is the sender or the event; the body is plain text; there is no emoji (05 §1 rules).

**PWA install and update prompts.**

- **Install.** Show a "Get the app" option only after `beforeinstallprompt` fires. Put it in the user menu and once as a dismissible toast after a meaningful moment (first solved problem or finished lesson). Never on first visit. web.dev: "Disruptive use of promotional patterns reduces the usability" ([Patterns for promoting PWA installation](https://web.dev/articles/promote-install)). On iOS, give manual steps in the same menu item.
- **Update.** When a new service worker is waiting, show a toast "A new version is ready. Reload" (no auto-reload mid-exam or mid-call). Auto-reload is allowed only on the next navigation if the user ignores it ([web.dev PWA update](https://web.dev/learn/pwa/update), [Workbox](https://developer.chrome.com/docs/workbox/handling-service-worker-updates)). **Never during the exam console, a live room or an unsaved editor.**

**Scroll restoration.**

- Back and Forward restore the exact scroll position per history entry; new navigations start at the top.
- Use React Router's `<ScrollRestoration>` keyed by `location.key` ([docs](https://reactrouter.com/api/components/ScrollRestoration)).
- Lists (Problems, PYQs, Courses list, Submissions) keep their place when you come back from a detail. This is a premium "feels native" detail the research files never specify.
- The reader keeps its own reading position (03).
- Never scroll the page from inside chats (AGENTS.md rule).

**Print (global).** 10 §4.11 covers the reader, notes, solutions and mock result. Add the global rules ([MDN printing](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_media_queries/Printing), [Smashing](https://www.smashingmagazine.com/2013/03/tips-and-tricks-for-print-style-sheets/)):

- `@media print`:
  - always the light tokens;
  - hide the top bar, sidebar, tab bar, Dock, floating buttons, toasts and the call bar;
  - show external link URLs after the link text (not for `#` or internal);
  - `pre` wraps;
  - figures print their current frame;
  - no box shadows;
  - hairlines in `#000` at 0.5 pt.
- `@page` margins of 18 mm with the running header "NexoraGuru · <title>" and page numbers (Chrome 131+, 10 §4.11).

---

## 5. Contradictions between research files (listed, not resolved)

| # | Topic | Positions |
|---|---|---|
| C1 | **Dark page colour** | 01/00: warm near-black `#0B0B0A` · 05: `#0B0B0C` · 06: Radix gray-1 `#111111` (or `#0A0A0A`) · 08: blue-black `#0D0E12` ("a little bluish", per AGENTS.md) · 11: stage `#0B0B0A` warm black · owner (00): "dark (black)" |
| C2 | **Light page colour** | 01/00: warm paper `#FAF9F6` · 05: `#FAFAFA` · 06: `#FCFCFC` or `#FFFFFF` · 08: `#F9FAFB` (cool, "not cream") · 11: board paper `#FBFAF6` (cream) · Radix and Notion and this file: `#FFFFFF` · Material 3: tone 98 |
| C3 | **Accent** | 01: "sindoor" `#EF6145` / `#B83A1E` as the one accent (stop, focus, current) · 08: vermilion `#F75F4C` / `#CE2C1D` **dot only**, plus a separate blue link and focus colour `#87B3F4` / `#2855AD` · 06: "clay" dot · 04/13: Radix indigo for the primary action · AGENTS.md: indigo accent plus clay dot · 07: ink-only buttons on marketing |
| C4 | **Interface face** | 01, 08: Inter (Inter Display for headings) · 04, 05: Geist Sans (installed) · 03: "Inter or Geist", pick one |
| C5 | **Code and number face** | 00/01: Commit Mono · 08: JetBrains Mono or Geist Mono · 04: Geist Mono, also for numbers in tables and timers · 11 and AGENTS.md: "no mono except code"; numbers in the interface face with `tnum` |
| C6 | **Dock** | 02: remove the Dock and the floating AI button; sidebar plus tab bar · 06 §3.4: glass "for the top bar, the Dock, …", so the Dock is kept · AGENTS.md: the Dock is documented and versioned |
| C7 | **Glass and blur** | 00/06: glass only on floating chrome · 08 §2.7: "No textures, grain, glass, blur" · 02: Linear mobile uses blur on its tab bar |
| C8 | **Box materials and textures** | AGENTS.md: every box carries the material · 02: materials "off by default" · 06: remove all eight · 17: remove them from admin after approval · 18: the material is the cause of the inverted light elevation |
| C9 | **Serif use** | 00/01: serif for display (Newsreader or Instrument Serif), hero 56/60 · 08: drop Instrument Serif; serif is the **reading** face, display ≤ 64 px once per page, UI headings in Inter · 03: serif optional for titles; body one sans "or one text serif" · 11: room title in serif display 20 px · 01: lesson body Inter 18/30 (Source Serif as a toggle) |
| C10 | **Radii** | 08: 4 / 8 / 12, no pills for buttons · 06: up to 16 for sheets and full screen · 11: tiles 14, control bar 20, buttons full (pill) · 16 and others: pill chips |
| C11 | **Motion on landing and sign-in** | AGENTS.md: nothing moves on landing, sign-in or private mode · 07 Concept A: the one-line mark draws itself on the landing · 17 §4.1: "unique and superb" sign-in with a written mark |
| C12 | **Icon stroke** | 00/06: Lucide 1.5 · 11: 1.75 at 20 px · Lucide default 2 still used in the code |
| C13 | **Exam console look** | 13 §6: two looks, "Classic" (TCS colours exactly) by default for full papers, "Calm" for custom · 04 §4: one calm look drawn in ink, statuses by shape · 08: one function, one colour |
| C14 | **Live stage colour** | 11 and 05: the stage is dark in both themes · AGENTS.md "Light and dark must both work" (does not forbid it) · the 02 shell's uniform surfaces |
| C15 | **Link colour** | 08: a separate blue-black link colour · 01: the accent does links and focus · 13: nav tabs never use the accent · 05: Vercel-style ink links |
| C16 | **Sign-up flow** | 07: email first, two-step, magic link by default · 17 §4.1: username and password kept (members sign in with a handle today), plus passkeys · AuthPage today: handle plus password tabs |
| C17 | **Progress and levels** | 04 §6 and 14 §8: keep the Rift levels as "facts" (Milestones) · 02: remove the level chip from home · the landing (live) still sells "Eleven levels, XP and streaks" |
| C18 | **Reading body size** | 01: 18/30 · 03: 18/1.7, 68ch · Readwise: 20 px, 1.4 |
| C19 | **Sidebar tone** | 02 and Linear 2026: the sidebar one step **dimmer** than the page · 06: sidebar `gray-2` (light) but `#0D0D0D` one step **below** the page in dark · 17: the admin sidebar on the page colour |
| C20 | **Light shadows** | 06/AGENTS.md: Radix Themes stacks · 08: its own two-layer `0 1px 2px / 0 4px 16px` at 6% · Josh Comeau: hue-tinted layered stacks |

---

## Sources added this round

- Linear, how we redesigned the UI: https://linear.app/now/how-we-redesigned-the-linear-ui
- Linear, behind the latest design refresh (2026): https://linear.app/now/behind-the-latest-design-refresh
- Radix Colors, understanding the scale: https://www.radix-ui.com/colors/docs/palette-composition/understanding-the-scale
- Radix Themes, color: https://www.radix-ui.com/themes/docs/theme/color
- Radix Themes, shadows: https://www.radix-ui.com/themes/docs/theme/shadows
- Radix Themes token source 3.2.1: https://unpkg.com/@radix-ui/themes@3.2.1/tokens/base.css
- Vercel Geist colours: https://vercel.com/geist/colors.md
- Vercel web interface guidelines: https://vercel.com/design/guidelines
- Primer colour overview: https://primer.style/foundations/color/overview
- Stripe, accessible colour systems: https://stripe.com/blog/accessible-color-systems
- Material 3 tone-based surfaces: https://m3.material.io/blog/tone-based-surface-color-m3
- Flutter, new ColorScheme roles: https://docs.flutter.dev/release/breaking-changes/new-color-scheme-roles
- Notion colours (community measurements): https://dev.classmethod.jp/articles/check-notion-contrast-ratio-by-change-color/ and https://gridfiti.com/notion-dark-mode/
- Readwise Reader appearance: https://docs.readwise.io/reader/docs/faqs/appearance
- Apple Books iOS 16 themes: https://tidbits.com/2022/10/03/apples-books-ios-16/ and https://www.macrumors.com/2022/06/07/ios-16-books-app-redesign/
- Things 3 reviews: https://www.macstories.net/reviews/things-3-beauty-and-delight-in-a-task-manager/ and https://www.macrumors.com/2018/12/12/things-3-gains-dark-mode/
- iA Writer settings: https://ia.net/writer/support/basics/settings
- Apple HIG colour: https://developer.apple.com/design/human-interface-guidelines/color
- Josh Comeau, designing shadows: https://www.joshwcomeau.com/css/designing-shadows/
- NN/g, low-contrast text: https://www.nngroup.com/articles/low-contrast/
- Peter Hilton, text contrast: https://hilton.org.uk/blog/text-contrast
- GATE virtual calculator: https://engineering.careers360.com/articles/gate-virtual-calculator-how-use-it and https://www.pw.live/gate/exams/gate-virtual-calculator
- Bluebook tools and features: https://bluebook.collegeboard.org/students/tools and https://bluebook.collegeboard.org/test-admin/new-updated-features
- UWorld on the SAT calculator: https://collegeprep.uworld.com/blog/digital-sat-built-in-calculator-usage-and-tips/
- Vite troubleshooting: https://vite.dev/guide/troubleshooting
- OpenReplay on dynamic import failures: https://blog.openreplay.com/fix-failed-fetch-dynamic-import/
- react-error-boundary (MIT): https://github.com/bvaughn/react-error-boundary
- DiceUI file upload (MIT): https://diceui.com/docs/components/file-upload
- MDN Notification.badge: https://developer.mozilla.org/docs/Web/API/Notification/badge
- web.dev, displaying a notification: https://web.dev/articles/push-notifications-display-a-notification
- web.dev, promoting installation: https://web.dev/articles/promote-install
- web.dev PWA update: https://web.dev/learn/pwa/update
- Workbox, handling service worker updates: https://developer.chrome.com/docs/workbox/handling-service-worker-updates
- React Router ScrollRestoration: https://reactrouter.com/api/components/ScrollRestoration
- MDN printing: https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_media_queries/Printing
- Smashing, print style sheet tips: https://www.smashingmagazine.com/2013/03/tips-and-tricks-for-print-style-sheets/
