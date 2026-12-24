# Practice sets: research and decisions

The four programs under a stop's last page. Plan: `docs/languages/PLAN.md` §10, parts 24 and 25.

## What others do and what studies found

| Source | What it says | What we took |
|---|---|---|
| **Many small programs**, Allen, Vahid and others, SIGCSE 2019 ([paper](https://www.cs.ucr.edu/~vahid/pubs/sigcse19_msps.pdf)) | A second programming course, 553 students. Several small programs a week instead of one large: grades alike or slightly better. 54% of the 76 asked used them to study for the exam, against 10% with one large program | Four small programs, not one project |
| **Spacing and mixing**, Moraes and others, 2023 ([paper](https://par.nsf.gov/servlets/purl/10544324)) | 47 students. The group with spaced and mixed exercises did better in the coding exam (8 against 6.84). A small study, and not a strict experiment | The third problem brings back an earlier stop |
| **Exercism** ([why it is built so](https://github.com/exercism/v3/blob/master/docs/rationale-for-v3.md)) | Learning an idea and practising it are two kinds of exercise | The lesson teaches with its own tasks; the set only practises |

## Decisions

- **Under the last page, not a page of its own.** The stop is finished without it. It is an offer, not a gate: nothing is locked, any
  problem can come first.
- **The row says what kind it is** ("Like the lesson", "With Loops", "Hard"), so nobody starts with the hard one by accident.
- **One open at a time.** The editor loads only then, and the page stays short.
- **A known mistake gets its own answer.** Everything else gets the first failing test: input, wanted, printed.
- **The solution can be opened after all three hints, or after a pass**: the same rule as in the lessons (`MakeBlock`).
- Programs do not come back in Keep it (they take minutes), but Lesson health shows them, as "Practice set".

## Published code used

shadcn/ui's Accordion (MIT, already in `components/sc/accordion.tsx`) for the rows. The task, the editor, the tests and the replies are
the lesson's own `MakeTask`.
