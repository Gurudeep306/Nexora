# Keep it and lesson health: research and decisions

The card on `/learn/languages` and Admin → Lesson health. Plan: `docs/languages/PLAN.md` §10, part 26.

## What others do and what studies found

| Source | What it says | What we took |
|---|---|---|
| **Cepeda and others, 2008** ([abstract](https://pubmed.ncbi.nlm.nih.gov/19076480/)) | More than 1,350 people. The best gap grows with how long you want to remember: 20 to 40% of a week, 5 to 10% of a year | Gaps that grow, ending at 30 days (about 8% of a year) |
| **Successive relearning**, Rawson and Dunlosky ([summary](https://www.retrievalpractice.org/archive/2018/successive-relearning)) | Remember it correctly three times, on different days. Its example goes 1, 3, 8, 10 and 15 days | A miss comes back after 1, 3, 10 and 30 days |
| **Nine university courses, 2024** ([study](https://stemeducationjournal.springeropen.com/articles/10.1186/s40594-024-00468-5)) | A small gain, about 2 points in 100, and uneven | Five at most, easy to leave, no promise on the card |
| **Codecademy, Smart Practice** ([post](https://www.codecademy.com/resources/blog/behind-the-build-smart-practice/)) | Picks by when you last saw something and how you did; holding practice back for a week was dropped after feedback | A miss is back the next day |
| **Duolingo, Practice Hub** ([post](https://blog.duolingo.com/guide-to-duolingo-practice-hub/)) | A set made from your own past mistakes | Your own mistakes, asked the same way as in the lesson |
| **Rust book, Brown** ([paper](https://cel.cs.brown.edu/paper/profiling-pl-learning/)) | Each question's results showed where readers fail; 12 changes raised those scores by about 20% on average | Lesson health goes down to one question and its wrong options |

## Decisions

- **Only the first answer of a day counts as remembering.** Trying again until it is right leaves the date alone.
- **At most two from one stop** while others wait, so the five are mixed.
- **A pile is never shown.** The card says what today holds, never how much is waiting.
- **Lesson health needs ten students** for a page and for each thing on it. Below that a share means little, and one
  person could be recognised.
- **Text, not colour, says what is wrong** in the table: every bar has its number.

## Published code used

No new library. The card is `pm-card`, buttons, sheet, segmented control and dropdown are the site's kit
(`components/sc`, listed in `docs/ui/libraries.md`), the questions are the lesson's own blocks, and the staff page follows
Device errors (table in a card, side sheet, choices in the address).
