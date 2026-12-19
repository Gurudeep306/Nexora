# Subject pages: research and decisions (polish lane P-A, pull request 2)

The page: `/courses/<subject>` and `/courses/dsa` (`client/src/pages/subject/`).
Before this pull request it was the Ink "book" page: the title, a one-line
reading line with Start, and the chapters as plain folding rows. The owner's
brief: "premium subject pages (hero, progress ring, next lesson, GATE weight,
chapter cards)", and the best study features from other products.

## What the best products do

| Product | What its course or subject page shows first | What we took |
|---|---|---|
| **Khan Academy** (reimagined course pages, 2025) | A "Course progress" section at the top summarising progress, expanding per unit; unit cards say how many skills are left before Proficient ([help](https://support.khanacademy.org/hc/en-us/articles/48487691680653), [course mastery note](https://support.khanacademy.org/hc/en-us/articles/47216131257997)) | Progress first, above the units; each unit (our chapter) says what is left |
| **Coursera** | A Resume button that returns you to where you stopped; the recommended next item is highlighted with Start; a second progress bar and a week-by-week summary ([blog](https://blog.coursera.org/new-progress-tracking-features-on-coursera), [Warwick guide](https://warwick.ac.uk/services/its/servicessupport/academictechnology/ldcu/workshops/university_of_warwick_-_coursera_learner_guide.pdf)) | One next step with one primary button, named after the lesson |
| **Coursera critique** ([uxdesign.cc](https://uxdesign.cc/coursera-a-mobile-redesign-case-study-28486273d80b)) | "The course page is bulky and doesn't reveal enough at the top" | Keep the top to two cards; no paragraph of text |
| **Brilliant** | Learning paths with clear direction but freedom of choice; topics need not be unlocked in order ([help](https://brilliant.org/help/features/what-are-learning-paths), [ustwo case study](https://ustwo.com/work/brilliant)) | Never lock a chapter; the next lesson is a suggestion, every lesson stays one click away |
| **Duolingo** (path redesign) | A path with units; a guidebook per unit; a "scroll to current lesson" button ([blog](https://blog.duolingo.com/new-duolingo-home-screen-design), [uxdesign.cc](https://uxdesign.cc/duolingos-redesign-4-things-they-got-right-1-possible-improvement-acec8af9ec10)) | The chapter holding your next lesson opens by itself (already in ChapterFold) and the hero links straight to it |
| **LeetCode** Explore and study plans | A chapter catalogue to move between sections; a progress bar per plan ([help](https://support.leetcode.com/hc/en-us/articles/360013578114-How-to-use-Explore), [study plan post](https://leetcode.com/discuss/study-guide/1422121/introducing-new-feature-study-plan)) | A thin bar per chapter card |
| **Open edX** (visual course progress, mobile) | Cards with progress and the next to-do for each section ([wiki](https://openedx.atlassian.net/wiki/spaces/COMM/pages/4601348103)) | Chapter cards with their own progress |
| **ibl.ai** course player | A labelled progress ring for overall completion plus a "Keep Learning" button ([docs](https://ibl.ai/docs/lms/course/layout.md)) | A ring with the percentage, beside the counts |
| **Absorb LMS** course player | Collapsible chapters with a small progress pill; previous/next lesson controls ([help](https://support.absorblms.com/hc/en-us/articles/52717024289427-The-Course-Player)) | Folding chapter cards with a count |
| **Webflow University** | Progress in a box beside the lesson; completion only through "Continue to next lesson" ([guide](https://university.webflow.com/guide/navigating-webflow-university)) | Progress counts only earned lessons (our rule: read to the end and answer the checks) |
| **iQualify** | Course cards show progress and the next one or two items due ([help](https://intercom.help/iqualify/en/articles/16433909-course-cards-for-learners)) | The next lesson shows its time ("75 min") or pages read |
| **Testbook, Unacademy, PW, Careers360** | GATE CSE "subject-wise weightage" articles: marks per subject per year ([Testbook](https://testbook.com/gate-cs/subject-wise-weightage), [Unacademy](https://unacademy.com/content/gate/notification/gate-cse-subject-wise-weightage/), [PW](https://www.pw.live/exams/gate/gate-cse-subject-wise-weightage/), [Careers360](https://engineering.careers360.com/articles/gate-cse-chapter-wise-weightage-2026)) | Students look for this number; we compute it from our own bank of 54 papers, so it is true and current |
| **GATE Overflow** | A subject-wise marks spreadsheet linked from its blog ([blog](https://gateoverflow.in/blog/15807/?show=15809)) | Same: marks a paper, by year |

Their sources disagree year to year (PW's tables differ from Unacademy's),
which is why our number comes from the bank (`GET /api/gate/trends`: each
subject's marks per year, sets of a year averaged) and says which years it
averages.

## Open-source sources

| Source | Licence | Use |
|---|---|---|
| **Tremor ProgressCircle** v0.0.3 ([docs](https://tremor.so/docs/visualizations/progress-circle)) | Apache-2.0 | **Used.** `components/learn-kit/ProgressRing.tsx` adapts its SVG: a track circle and an arc with `stroke-dasharray` = circumference and `stroke-dashoffset` for the share, the SVG turned to start at twelve o'clock |
| Twistail and openlane-ui progress circles ([Twistail](https://twistail.netlify.app/docs/components/progress-circle), [openlane](https://www.mintlify.com/theopenlane/openlane-ui/components-api/progress)) | Apache-2.0 (Tremor ports) | Confirmed the licence and the technique |
| AlignUI, HeroUI, Chakra UI progress circles ([AlignUI](https://alignui.com/docs/ui/progress-circle), [HeroUI](https://heroui.com/en/docs/react/components/progress-circle), [Chakra](https://chakra-ui.com/docs/components/progress-circle)) | Various | Same dash technique; we kept Tremor's because it is the smallest and has no dependency |
| shadcn/ui radial charts on Recharts ([shadcn.io](https://www.shadcn.io/charts/radial)) | MIT upstream; shadcn.io's own terms restrict commercial use | Not used: a ring needs no chart library, and Recharts would add a chunk to a page that has none |
| The kit's **StatCard / Sparkline / pm-card** (`components/ink/premium.tsx`, lane C2; patterns from shadcn/ui stats blocks and Tremor KPI cards) | Ours (Apache-2.0 patterns) | **Used** for the cards and the GATE line |
| **Base UI Collapsible** via `components/sc/collapsible` | MIT | **Used** (unchanged) for the chapter cards |

## Articles on progress and motivation

- The goal-gradient effect: effort rises as the goal gets close ([Laws of UX](https://lawsofux.com/goal-gradient-effect/)). A visible ring and per-chapter bars give a nearer goal than "0 of 36".
- A small study on a learning platform: students who saw a progress bar reported a much clearer overview of the course (d = 1.31) ([Thinkable](https://thinkableletters.substack.com/p/the-strange-power-of-the-progress)); effects on other outcomes were weak.
- AMCIS 2025 proposes ten design principles for progress bars in online learning (colour, shape, text, placement, animation) ([paper](https://aisel.aisnet.org/amcis2025/sig_game/sig_game/5)).
- A warning: misleading or inflated progress costs trust ([supercharge.design](https://supercharge.design/articles/goal-gradient-effect-ux-design)). So the ring never shows 100% before the last lesson is earned and never 0% once one is, and lessons "being written" never count.

## What we built

1. **The progress card** (`SubjectHero`): a ring with the percentage (Tremor's
   technique, the area's colour), "12 of 36 lessons", "2 of 7 chapters · about
   41 h left", and the next lesson with its chapter, number and time, and the
   page's one primary button (Continue or Start). Signed out it shows the
   course's size and Start.
2. **In GATE** (rail): "7 marks a paper", the last ten years as a line, which
   years it averages, your accuracy on the subject's past questions (signed
   in) and a link to them. Subjects without past questions skip it.
3. **Skills** (rail): mastered of total, linking to the Skills tab.
4. **Chapter cards**: each chapter is a solid card with its lessons and time
   ("7 lessons · about 10 h"), a count and a thin bar; it folds open to its
   lessons. Chapters still being written stay outlined and quiet.
5. **Layout**: the rail sits beside the chapters from 1360px (beside the
   sidebar the chapters need their 760px); narrower, it is drawn under the
   progress card, two cards side by side from 640px, stacked on phones.
6. **Old look removed**: `SubjectPage.tsx` keeps only the Ink page; the old
   page's parts (`SubjectBook`, `SubjectContents`, `SubjectExtras`,
   `NexusPalette`, `CourseLesson`, `nexus/extras`, `subject-contents.css`)
   are deleted.

## For our students

Most open a subject to answer two questions: "where was I?" and "how much
does this matter for GATE?". The first card answers the first with one
button; the second answers the other with a number from real papers and
their own accuracy, one tap from practising.
