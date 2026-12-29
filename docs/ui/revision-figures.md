# Revision figures and timed tests

## Revision figures (`client/src/motion/revision/`)

The two big tables of the Theory of Computation, and the path from a language to its class. A lesson uses them through a
`:::machine` file with `"kind": "revision"`:

| `show` | Fields | The student can |
|---|---|---|
| `table` | `table`: `closure` or `decidable`; `rows`: only these rows, for one example | read it class by class, press a cell for its reason, or fill it in from memory |
| `path` | `cases`: two or more ids from `CASES` in `rules.ts` | watch a language meet the six questions, or answer them |

Every file also has a `title` and an optional `hint`. A bad file stops the notes build (`revisionProblems` in `spec.ts`).

The tables are never typed here. The closure table comes from `_checks/toc/_closure.py` (chapter 9) and the
decidability table from `_checks/toc/_decidability.py` (chapter 10). After a change there, run
`python3 content/gate-notes/_checks/toc/_tables11.py --write`. `tests/revision-figures.test.js` fails while they differ.

A new language for the path is one entry in `CASES`: one reason for each question it meets, a "No." for each until the
"Yes." that names its class.

## Timed tests (`:::mock`, `client/src/gate/notes/render/TimedTest.tsx`)

A set of the lesson's own practice questions with a clock and GATE's marking:

```
::::mock{#test-1 title="Test 1" minutes="27"}
:::practice{id="toc-revision-q04" title="Question 1"}
:::
::::
```

- A test may hold `:::solve` problems in place of questions (SQL, company style): the reader may run and check at any time, hints and solutions open at the end, and the
  result says how many are solved. A problem in `problems.json` takes `"revise"` too.
- Works in every notes subject. No verdict shows until the reader finishes or the time is up.
- A wrong MCQ costs a third of its marks. MSQ and NAT have no negative marks (`testRules.ts`).
- Give each question in `practice.json` a `"revise": "<lesson id>"`; the result lists the lessons to open again.
- A reload keeps the clock and the answers (session storage, this tab only). "Open without a clock" shows ordinary rows.
- About 1.8 minutes a mark is GATE's pace: 15 marks, 27 minutes.
