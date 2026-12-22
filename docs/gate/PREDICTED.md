# Predicted GATE 2027 mocks (CSE)

GATE → Tests → Predicted mocks. 103 full papers: three best predictions and 100 numbered mocks.
Each has 65 questions, 100 marks and 3 hours, in the real shape (aptitude 5 + 5, subject 25 + 30).

## What we may say

- "Predicted" means likely question types, worked out from past papers. It is never a leak, a promise or a score.
- The method was tested on past years: of the 55 types it predicts for a paper, about 20 appeared in the real one.
  Best prediction 3 deliberately uses types the ranked list leaves out, so about 18 are expected there.
- Everything stays inside the 2027 syllabus (`scripts/gate/predicted/SYLLABUS-2027.md`, from the official PDF).

## How the papers are made

- `families/*.mjs`: 541 question patterns. A pattern draws numbers, works out the answer in code, writes the
  steps and the reason for every option, and names the past questions it comes from (`basis`). Most check the
  answer a second way (`chk`), and C programs are compiled and run (`run`).
- `patterns.json`: how often GATE asked each pattern since 2021.
- `build.mjs`: puts the 100 mocks together. Each follows the marks per subject and the mix of question types of one
  real paper since 2021; likelier patterns come more often; no question is used twice. The same code gives the
  same papers.
- `best.mjs`: copies in the three best predictions, which were written by hand and solved blind by a second solver.
- Every question has a `subject`, a `topic` and a `level` (1 to 5), so the test builder can draw subject mocks from them.

```bash
node --no-warnings scripts/gate/predicted/try.mjs <family file> 60   # check patterns
node --no-warnings scripts/gate/predicted/build.mjs 100 --c          # build the mocks again (needs gcc)
node --test tests/gate-predicted-mocks.test.js                       # check every file
```

## Correcting a question

Its `family` names the pattern. Fix the pattern, run `try.mjs`, build again. A question of a best prediction
(`pred-2027-1..3`) is corrected in its own file, with its solution. Building again can change which questions a numbered mock
has, so prefer it before the mocks are widely used; after that, correct only what is wrong.
