---
id: mock-tests
subject: sql
chapter: mastery
title: "Timed tests"
order: 3
prerequisites: [gate-sql]
pyq_topics: []
est_minutes: 160
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own questions and problems. Every result is worked out by PostgreSQL 19."
updated: "2026-12-29"
---

You can write a query. Can you also write it in **ten minutes**, while somebody waits for it?
That is another skill, and only a clock teaches it.

## How the time is spent

- **GATE** gives 180 minutes for 100 marks: 1.8 minutes for a mark. The first two tests keep this pace. An unanswered question costs nothing. A wrong choice of four costs a third of its marks. Typed numbers and “one or more” questions have no minus.
- **Companies** give a few problems and an editor. A query counts only if it is right on tables that you do not see. So before you hand it in, think of a tie, a `NULL` and an empty table.
- **In both:** solve what you see at once. Leave everything else after a short look, and come back.

After each test, open the solution of what went wrong. The result names the lesson to read again.

## GATE test 1: one query, step by step

Rows, `NULL`, joins and groups: 10 questions, 15 marks.

::::mock{#test-1 title="GATE test 1" minutes="27" depth="quick"}
:::practice{id="nx-sql-15-03-q01" view="row" title="Question 1" depth="quick"}
:::
:::practice{id="nx-sql-15-03-q02" view="row" title="Question 2" depth="quick"}
:::
:::practice{id="nx-sql-15-03-q03" view="row" title="Question 3" depth="quick"}
:::
:::practice{id="nx-sql-15-03-q04" view="row" title="Question 4" depth="quick"}
:::
:::practice{id="nx-sql-15-03-q05" view="row" title="Question 5" depth="quick"}
:::
:::practice{id="nx-sql-15-03-q06" view="row" title="Question 6" depth="quick"}
:::
:::practice{id="nx-sql-15-03-q07" view="row" title="Question 7" depth="quick"}
:::
:::practice{id="nx-sql-15-03-q08" view="row" title="Question 8" depth="quick"}
:::
:::practice{id="nx-sql-15-03-q09" view="row" title="Question 9" depth="quick"}
:::
:::practice{id="nx-sql-15-03-q10" view="row" title="Question 10" depth="quick"}
:::
::::

## GATE test 2: queries inside queries

Subqueries, sets, algebra and changes: 10 questions, 15 marks.

::::mock{#test-2 title="GATE test 2" minutes="27" depth="quick"}
:::practice{id="nx-sql-15-03-q11" view="row" title="Question 1" depth="quick"}
:::
:::practice{id="nx-sql-15-03-q12" view="row" title="Question 2" depth="quick"}
:::
:::practice{id="nx-sql-15-03-q13" view="row" title="Question 3" depth="quick"}
:::
:::practice{id="nx-sql-15-03-q14" view="row" title="Question 4" depth="quick"}
:::
:::practice{id="nx-sql-15-03-q15" view="row" title="Question 5" depth="quick"}
:::
:::practice{id="nx-sql-15-03-q16" view="row" title="Question 6" depth="quick"}
:::
:::practice{id="nx-sql-15-03-q17" view="row" title="Question 7" depth="quick"}
:::
:::practice{id="nx-sql-15-03-q18" view="row" title="Question 8" depth="quick"}
:::
:::practice{id="nx-sql-15-03-q19" view="row" title="Question 9" depth="quick"}
:::
:::practice{id="nx-sql-15-03-q20" view="row" title="Question 10" depth="quick"}
:::
::::

## Company test 1: the first round

Four problems on the tables of a company and a shop. You may run your query as often as you like.

::::mock{#test-3 title="Company test 1" minutes="45" depth="quick"}
:::solve{id="nx-sql-15-03-s01" view="row" depth="quick"}
:::
:::solve{id="nx-sql-15-03-s02" view="row" depth="quick"}
:::
:::solve{id="nx-sql-15-03-s03" view="row" depth="quick"}
:::
:::solve{id="nx-sql-15-03-s04" view="row" depth="quick"}
:::
::::

## Company test 2: the second round

Four longer problems. Say in one sentence what one row of the answer stands for, and only then begin to write.

::::mock{#test-4 title="Company test 2" minutes="60" depth="quick"}
:::solve{id="nx-sql-15-03-s05" view="row" depth="quick"}
:::
:::solve{id="nx-sql-15-03-s06" view="row" depth="quick"}
:::
:::solve{id="nx-sql-15-03-s07" view="row" depth="quick"}
:::
:::solve{id="nx-sql-15-03-s08" view="row" depth="quick"}
:::
::::

:::summary{#summary}
- GATE: 1.8 minutes for a mark. First what you see at once, then what needs care.
- Company: a query is right only if it is right on tables you do not see.
- Before you hand in: a tie, a `NULL`, an empty table, a repeat.
- One sentence first: what does one row of the answer stand for?
:::
