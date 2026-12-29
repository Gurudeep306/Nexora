---
id: timed-tests
subject: dbms
chapter: revision
title: "Timed tests with new questions"
order: 3
prerequisites: [er-to-tables, division, closure, highest-form, index-sizes, conflict-serializability, recoverability, two-phase-locking, checkpoints]
pyq_topics: []
est_minutes: 150
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own questions. Every answer is worked out by _checks/dbms/ch15_timed_tests.py, and every SQL result comes from PostgreSQL (_checks/dbms/_pg15.py)."
updated: "2026-12-29"
---

You know the chapters one by one. In the exam nobody tells you which chapter a question comes from, and the clock is running. These three tests train exactly that.

- Each test has **15 new questions for 27 marks**, mixed over the whole subject. None of them is a past question.
- The mix follows the past papers: most marks for SQL, algebra, normal forms, indexes and transactions.
- The time is **45 minutes**, which is 100 seconds for each mark. The exam gives 108.

## How to use a test
1. Take paper and pen, and start the clock. Do the one-mark questions first.
2. No idea after one minute? Mark the question and go on.
3. **MCQ**: one right option. A wrong one costs a third of the marks. **MSQ**: one or more right options, and only the full set counts. **NAT**: a number. MSQ and NAT cost nothing when they are wrong, so never leave them empty.
4. At the end read the solution of every question that was wrong or slow. After a test with the clock, each mistake shows the lesson to open again.
5. Take the next test a few days later, not on the same day.

## The three tests

::::mock{#test-1 title="Test 1" minutes="45" depth="quick"}
:::practice{id="nx-dbms-15-03-q11" view="row" title="Question 1" depth="quick"}
:::
:::practice{id="nx-dbms-15-03-q12" view="row" title="Question 2" depth="quick"}
:::
:::practice{id="nx-dbms-15-03-q13" view="row" title="Question 3" depth="quick"}
:::
:::practice{id="nx-dbms-15-03-q14" view="row" title="Question 4" depth="quick"}
:::
:::practice{id="nx-dbms-15-03-q15" view="row" title="Question 5" depth="quick"}
:::
:::practice{id="nx-dbms-15-03-q16" view="row" title="Question 6" depth="quick"}
:::
:::practice{id="nx-dbms-15-03-q17" view="row" title="Question 7" depth="quick"}
:::
:::practice{id="nx-dbms-15-03-q18" view="row" title="Question 8" depth="quick"}
:::
:::practice{id="nx-dbms-15-03-q19" view="row" title="Question 9" depth="quick"}
:::
:::practice{id="nx-dbms-15-03-q20" view="row" title="Question 10" depth="quick"}
:::
:::practice{id="nx-dbms-15-03-q21" view="row" title="Question 11" depth="quick"}
:::
:::practice{id="nx-dbms-15-03-q22" view="row" title="Question 12" depth="quick"}
:::
:::practice{id="nx-dbms-15-03-q23" view="row" title="Question 13" depth="quick"}
:::
:::practice{id="nx-dbms-15-03-q24" view="row" title="Question 14" depth="quick"}
:::
:::practice{id="nx-dbms-15-03-q25" view="row" title="Question 15" depth="quick"}
:::
::::

::::mock{#test-2 title="Test 2" minutes="45" depth="quick"}
:::practice{id="nx-dbms-15-03-q26" view="row" title="Question 1" depth="quick"}
:::
:::practice{id="nx-dbms-15-03-q27" view="row" title="Question 2" depth="quick"}
:::
:::practice{id="nx-dbms-15-03-q28" view="row" title="Question 3" depth="quick"}
:::
:::practice{id="nx-dbms-15-03-q29" view="row" title="Question 4" depth="quick"}
:::
:::practice{id="nx-dbms-15-03-q30" view="row" title="Question 5" depth="quick"}
:::
:::practice{id="nx-dbms-15-03-q31" view="row" title="Question 6" depth="quick"}
:::
:::practice{id="nx-dbms-15-03-q32" view="row" title="Question 7" depth="quick"}
:::
:::practice{id="nx-dbms-15-03-q33" view="row" title="Question 8" depth="quick"}
:::
:::practice{id="nx-dbms-15-03-q34" view="row" title="Question 9" depth="quick"}
:::
:::practice{id="nx-dbms-15-03-q35" view="row" title="Question 10" depth="quick"}
:::
:::practice{id="nx-dbms-15-03-q36" view="row" title="Question 11" depth="quick"}
:::
:::practice{id="nx-dbms-15-03-q37" view="row" title="Question 12" depth="quick"}
:::
:::practice{id="nx-dbms-15-03-q38" view="row" title="Question 13" depth="quick"}
:::
:::practice{id="nx-dbms-15-03-q39" view="row" title="Question 14" depth="quick"}
:::
:::practice{id="nx-dbms-15-03-q40" view="row" title="Question 15" depth="quick"}
:::
::::

::::mock{#test-3 title="Test 3" minutes="45" depth="quick"}
:::practice{id="nx-dbms-15-03-q41" view="row" title="Question 1" depth="quick"}
:::
:::practice{id="nx-dbms-15-03-q42" view="row" title="Question 2" depth="quick"}
:::
:::practice{id="nx-dbms-15-03-q43" view="row" title="Question 3" depth="quick"}
:::
:::practice{id="nx-dbms-15-03-q44" view="row" title="Question 4" depth="quick"}
:::
:::practice{id="nx-dbms-15-03-q45" view="row" title="Question 5" depth="quick"}
:::
:::practice{id="nx-dbms-15-03-q46" view="row" title="Question 6" depth="quick"}
:::
:::practice{id="nx-dbms-15-03-q47" view="row" title="Question 7" depth="quick"}
:::
:::practice{id="nx-dbms-15-03-q48" view="row" title="Question 8" depth="quick"}
:::
:::practice{id="nx-dbms-15-03-q49" view="row" title="Question 9" depth="quick"}
:::
:::practice{id="nx-dbms-15-03-q50" view="row" title="Question 10" depth="quick"}
:::
:::practice{id="nx-dbms-15-03-q51" view="row" title="Question 11" depth="quick"}
:::
:::practice{id="nx-dbms-15-03-q52" view="row" title="Question 12" depth="quick"}
:::
:::practice{id="nx-dbms-15-03-q53" view="row" title="Question 13" depth="quick"}
:::
:::practice{id="nx-dbms-15-03-q54" view="row" title="Question 14" depth="quick"}
:::
:::practice{id="nx-dbms-15-03-q55" view="row" title="Question 15" depth="quick"}
:::
::::

:::summary{#summary title="After the test" depth="quick"}
- Sort your mistakes: **not known**, **misread**, or **miscounted**. Only the first kind needs the lesson again.
- Misread most of the time? Underline the last sentence of the question before you begin.
- Miscounted most of the time? Do the small check at the end: does the size make sense?
:::
