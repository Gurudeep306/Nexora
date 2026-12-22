# Mock questions

One file per mock, `<paper id>.json`: `{ "paper": {…}, "questions": […], "solutions": { "<question id>": {…} } }`.

- `paper.id` equals the file name; question ids start with it and are unique.
- Every question has a `subject` and a `topic` of that subject, both ids from
  `subjects.CSE` in `src/gate/questions.json` (never `legacy`), `marks` 1 or 2,
  a `type` (MCQ, MSQ, NAT), an `answer` and a solution.
- `level` is 1 (easy) to 5 (hard); the builder filters on it. `basis` says why the
  question is expected and is never sent to an open paper.
- Figures go in `public/gate-fig/<paper id>/`.

The server reads these beside the past questions but keeps them apart
(`mockQuestions` in `src/routes/gate.js`): no past-question list or count
includes them. The test builder (GATE → Tests) draws on them by subject and
topic. `tests/gate-mock-builder.test.js` checks every file.
