# Pages that sit to one side (2026-12-20)

The owner: "many pages are a bit left tilted … the entire thing is shifting to
one side." This note says what was measured, what the best products do and
what was built.

## What was measured

Every main page, signed in as the owner, at 390, 1366, 1440, 1536, 1920 and
2560 px, with the sidebar open and folded to the rail. A script
(`scripts/site/left-shift.cjs`) looks for a block narrower than its column that
starts at the column's left edge and leaves a wide empty band on its right.

Found (before the fix):

| Page | What hugged the left | Empty on the right at 1920 px |
|---|---|---|
| Settings and every tab (`.st`) | the nav + form block, 1008 px | 312 px |
| Saved (`.svi`) | the whole page, 880 px | 440 px |
| GATE Tests, Review, Report (`.tsi`, `.rvi`, `.rpi`) | the body, 960 px, under a full-width GATE bar | 360 px |
| GATE Leaderboard (`.lbi`) | the body, 880 px | 440 px |
| GATE Daily question (`.gdi`) | the body, 760 px | 560 px |
| GATE Home (`.ghi`) | a 720 + 320 px grid packed to the left | 216 px |
| Community Friends, Rooms, Leaderboard (`.ppl`) | the body, 880 px, under full-width tabs | 440 px |
| Courses → Browse (`.cs-family`, `.cs-bar`) | the subject list, 880 px, under full-width tabs | 240 px |
| GATE Past questions, Lessons (`.pqr-list`, `.lsr-list`) | the list, 960 px | 360 px |

At 1440 px the same pages already showed 100–240 px of empty space on the
right only. Phones were fine (chip rows scroll on purpose).

## Root cause

Each of these pages gives its own column a `max-inline-size` but no
`margin-inline: auto`, so the column sits at the left of the frame. The page
title and tab bars above them run the full width, which makes the body look
pushed left. The same bug, with the same cause, is common in app shells: a
course project's issue describes exactly this ("left-pinned 1080px column …
`max-width:1080px` but lacks `margin-inline:auto`") and fixes it by centring
and aligning the header with the content.

## What the best products do

- **Linear, Vercel, Stripe Dashboard, GitHub settings**: one content container
  per page, centred in the space beside the sidebar; the page title, tabs and
  body share its edges. Narrow pages (settings, forms) centre the whole block,
  title included, rather than leaving the body to the left.
- **shadcn/ui sidebar blocks (`SidebarInset`)**: the inset holds `<main>`; the
  page adds its own `mx-auto max-w-*` container. The centring is the page's
  job and is never implied.
- **Nielsen Norman Group, "Content dispersion"**: on wide screens, keep related
  content together in one view and test how pages render on desktop; stretched
  or scattered layouts make people miss content. So the fix is centring and
  aligning, not stretching text: reading text keeps its own measure (the GATE
  question keeps its line length inside a full-width body).

## What was built

1. **A safety net in the shell** (`styles/ink-shell.css`): every block a page
   puts straight in the frame gets `margin-inline: auto` at zero specificity
   (`:where(...)`), so a column with a max width sits in the middle unless the
   page sets its own margins (edge-to-edge bars and the stage keep theirs).
   This fixes Settings and Saved and any future page of the same shape.
2. **GATE bodies fill the GATE bar's width** (`gate/ink/gate-ink.css`): Tests,
   Review, Report, Leaderboard and the Daily question line up with the title
   and the tab bar above them. GATE Home's main column grows with the page and
   the rail stays on the right edge.
3. **Community's people tabs, the Courses list, and GATE's Past questions and Lessons lists** fill the column like the tabs above them.
4. **The check stays**: `node scripts/site/left-shift.cjs` (against a local
   server, like the site crawl) exits 1 when a page sits to the left again.

## Sources

- Nielsen Norman Group, Content dispersion: https://www.nngroup.com/articles/content-dispersion/
- shadcn/ui Sidebar (SidebarInset): https://ui.shadcn.com/docs/components/base/sidebar
- The same bug and fix in another app shell: https://github.com/CSCI3356-Fall2026/Turma/issues/49
- Web Style Guide, page width and line length: https://www.webstyleguide.com/wsg3/7-page-design/6-page-width-line-length.html
