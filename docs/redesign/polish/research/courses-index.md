# Courses index: research and decisions (polish lane P-A, pull request 3)

The page: `/courses` (`client/src/pages/courses/InkCourses.tsx`,
`client/src/components/courses/CourseIndex.tsx`). Before this pull request the
Ink index listed every subject as a plain folding row, "Continue" and "Paths"
as rows too. The owner's brief: premium pages, nothing to hunt for, every
advanced feature kept. This pull request also deletes the old look of
`/courses`, `/learn/ai-courses` and `/learn/languages` (their `useInk()`
branches, the classic panels and their CSS).

## What the best products do

| Product | What its catalogue or dashboard shows | What we took |
|---|---|---|
| **Coursera** (progress tracking) | "In progress" first, each with a Resume button to where you stopped ([blog](https://blog.coursera.org/new-progress-tracking-features-on-coursera)) | Continue cards first, one link each, named after the lesson |
| **Intercom course generator** "Continue learning" block | The course opened most recently comes first ([help](https://intercom.help/mini-course-generator/en/articles/17609921-continue-learning-block)) | Continue is ordered by the last reading position |
| **Anthology course catalog** | One button whose words follow the state: Start Course or Continue Course ([help](https://help.anthology.com/course-catalog/en/learners/dashboard.html)) | Each card says "Continue" or shows "Next: …" for a subject not yet started |
| **Workday Learning** | The learner dashboard holds at most 6 items, for usability ([docs](https://doc.workday.com/admin-guide/en-us/human-capital-management/learning/learning-setup-and-maintenance/gwz1604414986908.html)) | Continue shows three cards, not a long list |
| **Canvas Career** | Finished courses move below the ones in progress ([guide](https://community.instructure.com/en/kb/articles/664327-how-do-i-view-my-progress-in-the-home-page-in-canvas-career)) | The All / In progress / Not started / Finished filter stays |
| **iQualify** | Course cards: progress bar, next items, direct links ([help](https://intercom.help/iqualify/en/articles/16433909-course-cards-for-learners)) | Subject cards: progress ring, size, the next lesson |
| **Accuknox training** | A bar filling left to right with a percentage beside it ([docs](https://training.accuknox.com/docs/welcome/navigating-your-dashboard)) | Path cards: a thin bar and the percentage in words |
| **Adobe Learning Manager** learner home | Cards for courses in progress and recommended ones ([docs](https://experienceleague.adobe.com/en/docs/learning-manager/using/learner/learner-home-page)) | Two kinds of card on top: Continue and Paths |
| **Coassemble** learner course cards | Cards changed to show progress and status at a glance ([update](https://announcekit.app/coassemble/product-updates/learner-course-card-changes-3HnODK)) | The ring sits in the card's top corner, readable at a glance |
| **Boot.dev** catalogue | Every course as a card with lesson count and state; tracks as named paths ([courses](https://boot.dev/courses), [news](https://www.boot.dev/blog/news/bootdev-beat-2026-01)) | Size in words ("7 chapters · 30 lessons · 304 GATE Qs"); paths as their own cards |
| **Scrimba** (catalogue as listed on Coursera) | A flat list of short courses ([page](https://www.coursera.org/partners/scrimba)) | We keep our grouping by stream instead: 69 subjects in one flat list is too many |
| **Khan Academy, Brilliant, LeetCode** (see `subject-pages.md`) | Progress first; nothing locked; a bar per study plan | Never lock a subject; every chapter one click away from the card |

## Open-source sources

| Source | Licence | Use |
|---|---|---|
| **Bootstrap stretched link** ([docs](https://getbootstrap.com/docs/5.1/helpers/stretched-link/)) | MIT | **Used.** The title link's `::after` covers the card; the Chapters toggle sits above it (`z-index: 1`) |
| **Chrome "Build a card"** guidance ([guide](https://developer.chrome.com/docs/modern-web-guidance/guides/ui-components/card)) | CC-BY 4.0 | Only the heading is the link when the card has other actions; we follow it |
| **Adrian Roselli, block links** ([post](https://adrianroselli.com/2023/07/blo)) and **clickable card patterns** ([dev.to](https://dev.to/micmath/clickable-card-patterns-and-anti-patterns-2hl2)) | Articles | Why not wrap the whole card in a link (the link's name becomes the whole card) |
| **Microsoft Learn design stretched link** ([docs](https://design.learn.microsoft.com/components/stretched-link.html)) and **UX4G** ([docs](https://doc.ux4g.gov.in/helpers/stretched-links.php)) | MIT / Government of India | Same pattern; `position: relative` on the card, one link only |
| **Tremor ProgressCircle** v0.0.3 | Apache-2.0 | **Used** through `learn-kit/ProgressRing` (added in pull request 2), size 44 here |
| **Base UI ContextMenu** (via `components/sc`) | MIT | Kept: right-click a subject card for Open, Copy link, Open in a new tab |
| The kit's **pm-card / pm-grid** (`components/ink/premium.tsx`) | Ours | Card surface, shadow and hover raise |

## What we built

- **Subject cards** (`CourseIndex.tsx`, `course-index.css`): number, a 44 px
  progress ring with the percent, the title in the reading face, one line on
  the chapters, the size, and "Next: <lesson>". One stretched link (the
  title), arrow keys move between cards (`useRowKeys`), "Chapters" folds the
  chapter list open inside the card. 1, 2 and 3 columns at 0, 640 and 1180 px
  (`minmax(0, 1fr)`, so no sideways scroll at 360 px).
- **Continue** as up to three cards: subject, lesson, how far read, Continue.
- **Paths** as cards: GATE CSE and GATE DA tracks and the guided paths, each
  with its size and a bar.
- Deleted the old look: `ClassicCourses`, `ClassicAiCoursesPage`,
  `ClassicLanguagesCoursePage`, `TutorialsPanel`, `PathsPanel`,
  `PathJourney`, `RanksPanel`, `WebLeaderboard`, `TitleTrack` and their
  CSS (`title-track.css`, the `.cl-*` list rules, `.ai-topic*`,
  `.pl-card*`).

## Checked

Screenshots at 1440, 1024, 768 and 360 px in light and dark, signed in with
progress and without; axe 0 violations, no sideways scroll, no page errors.

## Continue bars and a quiet "Coming soon" grid (2026-12)

- Continue cards name the chapter the lesson sits in and draw a reading bar
  for the share already read (`ContinueRow.share`, `place`; tested in
  `tests/ink-courses.test.js`).
- In each family, subjects you can read stay full rows; subjects still being
  written move to one "Coming soon" grid of small tiles after them (name,
  GATE mark, still a link to the subject page). Most of the 66 subjects are
  still being written, so the page no longer reads as a wall of empty rows.
- The Continue cards share the shelf's 880 px width, so the page is one column.
- Checked: axe 0 on /courses (Core CS, All, Mathematics) at 1440 and 390,
  light and dark; no sideways scroll.
