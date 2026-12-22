# Research: the GATE mock screens (Tests, exam, report)

The owner's ask, 2026-12-22: every mock screen should look "upper premium", on a
computer and a phone, light and dark. The builder has its own note
(`gate-mock-builder.md`); this one covers the Tests page, the exam console and
the report.

## Sources read

| Source | What it shows | What we take | What we leave |
|---|---|---|---|
| [Bluebook testing tools](https://bluebook.collegeboard.org/students/tools) (College Board) | A question menu, mark for review, a timer, an option eliminator, one question per screen | One quiet top bar, the question alone in the middle, the list of questions one tap away on a phone | The eliminator: the real GATE screen has none |
| [My Practice 101](https://satsuite.collegeboard.org/practice/my-practice-101) (College Board) | After a practice test: every question with the right answer, your answer and a Review button | "Every question": your answer, the key, marks and time in a row; the row opens the question and its solution | - |
| [How to analyse GATE mock tests](https://www.madeeasy.in/blog/how-to-analyze-gate-mock-tests) (Made Easy) | What a student should check: wrong, guessed and skipped answers, time per question, topics that keep coming back | "What to do next" (weakest subject, marks lost to wrong answers, skipped questions with no negative marks, slow ones), marks by subject and topic, time per question | A mood or error diary to fill in by hand |
| GATE exam screen facts | `docs/redesign/04-practice-gate.md` §3.5.1 | Structure, button names and the five statuses stay as in the real exam; only the drawing changed | - |

## Parts used

No new library and no copied screen. Buttons, segmented control, dropdown, sheet
and collapsible come from `components/sc` (shadcn/ui on Base UI, MIT); cards and
area colours from the premium layer (`styles/ink-premium.css`); subject pictures
from `components/ink/SubjectArt`.

## What was wrong, and what changed

- **Report:** a built mock and a whole paper had two different reports, and a
  paper's report could not be opened again. Now one report (`gate/report/`) serves
  both, at `/gate/tests/<id>`, and Tests lists every finished one.
- **Exam on a phone:** at 375 px the top bar was wider than the screen and cut off
  the button that opens the question list. The bar now fits; Instructions moved
  into that list.
- **Exam in dark mode:** the Classic look's white "Not visited" tiles filled the
  side of the screen. In dark mode they are quiet dark tiles; light mode keeps the
  real exam's colours.
- **Submit box:** a table wider than a phone. Now a row per status and a column per
  section.
- **Tests page:** 100 tiles that each said "Start", and 36 years of papers in one
  scroll. Now twenty mocks at a time, opening where you are, with scores on the
  finished ones; the last eight years of papers, older ones on request.
