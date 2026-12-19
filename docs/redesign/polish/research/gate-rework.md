# GATE, reworked like the lessons (lane C2, 2026-12-19)

Owner: "rework the GATE part the same way as the lessons … as premium, good
looking and clean as possible; remove all wasteful and repeating parts."

## What repeated

| Repetition | Where | Fix |
|---|---|---|
| The same 15-subject table three times | Lessons, Past questions → By subject, Syllabus | Lessons and By subject are calm rows with the subject's picture (the Courses shelf shape); Syllabus keeps its topic tree |
| A "Marks a paper" chart beside a table that already had a Marks a paper column | Syllabus | The marks are drawn once, as a bar in their own column |
| 5,700 px of one-card-per-paper rows | Tests | One card per year with a button per set (CSE and IT named where a year has both): about 2,000 px |
| The exam date twice on Home | GATE bar countdown + Home's Exam card | Kept the bar's (it also offers the official date) |

## Also fixed
- **Question of the day** showed raw maths ("bmatrix2&0&0&0\\8&1…"): it now
  renders with the same Markdown and KaTeX as the question page, clipped to a
  few lines.
- GATE pictures take GATE's amber, not one colour per subject (no rainbow).
- Home's lists and side panels sit on cards like the rest of the site.

Same references as the Courses note (`courses-redesign.md`): Brilliant's one
calm row per course, NN/g on progressive disclosure.

## Report on cards (2026-12-19)

The Report's summary was bare rows on the page with a small dot per subject and
an underlined "Practise 10" on every line, and subjects between 55% and 75%
were not shown at all. Now, in the finish layer's language:

- Four number tiles at the top (answered, right, net marks, average time
  against GATE's pace), the same numbers the Charts view lists.
- Each section is a card with a toned icon tile, a count and one plain line
  that states its rule (from `gate/insights/report.ts`: strong at 75% or more,
  needs work under 55%, judged after 5 answers).
- Order follows what to do next: Needs work, Where the next marks are, Recent
  mistakes, then Strong, the new Steady (55–75%) and Too early to tell.
- Accuracy is a filled bar in the section's tone with the members' median as
  a tick (when 30 or more members answered), named for screen readers.
- Actions are quiet outlined pills; the header's Practise 10 stays the one
  primary. "Too early to tell" subjects are chips that open their practice.

## Leaderboard on cards (2026-12)

- Member pictures now come from `PersonAvatar`, so a chosen picture from the
  set (`set:<id>`) shows on the board, not only uploaded photos.
- "Your standing" card first: rank of how many, marks or active days,
  answered and right, and how many more graded answers put you on the board.
- The top three stand on a podium (first in the middle on wide screens, a
  list on phones), each with a coloured place pill and base edge; the rest of
  the table sits on one finish-layer card with your row tinted and edged.
- Checked: axe 0 on every board, period and scope at 1440 and 390, light and
  dark; no sideways scroll.
