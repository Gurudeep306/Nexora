---
id: dates-and-times
subject: sql
chapter: working-with-values
title: "Dates and times"
order: 3
prerequisites: [types-and-numbers]
pyq_topics: [db/sql]
est_minutes: 35
difficulty: core
scope: beyond
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every table and result is printed by PostgreSQL 19 when the page is built."
  - "Facts checked against the PostgreSQL 19 manual, sections 8.5, 9.8 and 9.9; ISO 8601 for the numbering of weekdays."
updated: "2026-12-28"
---

The report for March says 48 sales. The cash desk says 53.
**Every month, the last day is missing, and nobody notices until the tax office asks.**

The query says `BETWEEN '2027-03-01' AND '2027-03-31'`. It looks right. This lesson shows what it really says.

Scope: **beyond GATE**. “Per month” and “within 7 days” are common tasks in interviews.

:::why{#why}
- **The problem:** Questions speak of March, of last week, of an age.
- **The obvious way:** Compare dates like texts, and count a month as 30 days.
- **Where it hurts:** Months have 28 to 31 days, and a day has 24 hours in it, not one moment.
- **The idea:** Think of a **line of time**. A moment is a point, a period is a stretch with a first point and an end.
:::

:::terms{#terms}
- **date:** A day without a time: `2027-03-31`.
- **timestamp:** A day with a time. Without a time you get 00:00.
- **timestamptz:** A moment of the whole world. It is shown in the reader's time zone.
- **interval:** A length of time: 7 days, 1 month, 45 minutes.
- **Half-open range:** The first moment belongs to it, the end does not.
:::

## A shelf with twelve boxes

You sort receipts into boxes, one for each month.

1. You take a receipt from 31 March, 18:30.
2. You do not ask: “is it at most the 31st?” You ask: “is it before April?”
3. It is. It goes into the box March.

“Before the first of the next month” works for every month. You need not know how long it is.

:::sql{#sql-first db="railway" title="Trips of the week from 11 January"}
```sql
SELECT train_no, day
FROM run
WHERE day >= '2027-01-11'
  AND day < '2027-01-18'
ORDER BY day, train_no;
```
:::

:::world{#world}
- **Hotel nights:** From the 3rd to the 5th are two nights. The day of leaving is free for the next guest.
- **Free trial, 30 days:** The end is a date plus 30, not “one month”.
- **Monthly rent:** Due on the 5th of each month, not every 30 days.
- **Flights:** A ticket shows local times. To know how long you fly, both must be in one time zone.
:::

## A period on the line of time

**Picture it:** a ruler. A date without a time is a thin mark at 00:00, not the whole day behind it.

:::machine{#fig-month spec="sql-03-month" depth="quick"}
:::

**Rule:** write a period as `t >= first day AND t < first day of the next one`. It fits every month, every year and every type.

::::example{#ex-february level="easy" title="All of February 2028" depth="quick"}
Write the condition for a timestamp `t`.

:::step{why="The first moment belongs to it."}
`t >= '2028-02-01'`
:::

:::step{why="The next month begins on 1 March. No need to know whether it is a leap year."}
`t < '2028-03-01'`
:::

:::answer
Both with `AND`. It covers all 29 days.
:::
::::

**Spot it:** “in March”, “in 2027”, “on 5 May”, “this week”, “the last 7 days”.

:::trick{#trick-next title="Say “before the next one”" depth="quick"}
Do not look for the last moment of a period. Name the first moment of the next period, and write `<` in front of it.

- **Works when:** periods follow each other without gaps: days, months, years, prices from … to.
- **Fails when:** the last day is given and belongs to it: a coupon valid until 5 May. Then write `< '2027-05-06'`.
- **Example:** one day: `t >= '2027-05-05' AND t < '2027-05-06'`.
:::

::::example{#ex-week view="row" level="easy" title="The last 7 days" adds="counting days from today" depth="quick"}
Today is 22 January, and today counts. From which day on?

:::step{why="Count back: 22, 21, 20, 19, 18, 17, 16."}
The first day is the 16th.
:::

:::answer
`day > today - 7`. With `>=` you get 8 days.
:::

:::machine{#fig-ex-week spec="sql-03-ex-week" depth="quick"}
:::
::::

::::example{#ex-index view="row" level="medium" title="A function on the column" adds="the same rows with less work" depth="quick"}
`extract(month FROM day) = 1` or a range: which one is better for a large table?

:::step{why="An index holds the values of day, not of extract(…)."}
With the function every row must be read.
:::

:::answer
**The range.** Leave the column alone on its side.
:::

:::machine{#fig-ex-index spec="sql-03-ex-index" depth="quick"}
:::
::::

::::example{#ex-2359 view="row" level="gate" title="Until 23:59:59?" adds="why a last second does not exist" depth="quick"}
Somebody writes `t <= '2027-03-31 23:59:59'`. What is lost?

:::step{why="A timestamp has parts of a second."}
23:59:59.4 is later than 23:59:59.
:::

:::answer
All sales of the **last second**. `< '2027-04-01'` has no such hole.
:::
::::

:::practice{id="nx-sql-03-03-q01" view="row" title="Exactly February" depth="quick"}
:::
:::practice{id="nx-sql-03-03-q02" view="row" title="How many days?" depth="quick"}
:::
:::solve{id="nx-sql-03-03-s01" view="row" depth="quick"}
:::

## Parts of a date, and the start of a month

**Picture it:** a long street with a post at the first of each month. `date_trunc` walks back from each house to the last post.

:::machine{#fig-trunc spec="sql-03-trunc" depth="quick"}
:::

**Rule:** `date_trunc('month', t)` gives the first moment of the month and keeps the year. `extract(month FROM t)` gives only a number from 1 to 12. Group by the first for a line over time, by the second to compare seasons.

::::example{#ex-cut level="easy" title="Cut 14 February" depth="quick"}
What do both functions give for `2027-02-14`?

:::step{why="Back to the start of the month."}
`date_trunc`: 2027-02-01
:::

:::step{why="Only the number of the month."}
`extract`: 2
:::

:::answer
The first is a date, the second is a **number**.
:::
::::

**Spot it:** “per month”, “each week”, “by weekday”, “in which hour”.

:::trick{#trick-year title="Two years or one?" depth="quick"}
Imagine the same month of two years. Should they be one row or two? Two rows: `date_trunc`. One row: `extract`.

- **Works when:** a question says “per month” and you must choose.
- **Fails when:** all data is from one year: then both group in the same way, until next January.
- **Example:** “sales over time”: two rows. “When do people buy ice cream?”: one.
:::

::::example{#ex-per-month view="row" level="easy" title="Orders in each month" adds="GROUP BY with date_trunc" depth="quick"}
Count the orders per month.

:::step{why="Give all orders of a month the same value."}
`date_trunc('month', ordered)::date`
:::

:::answer
Then `GROUP BY` that value. A month without orders has no row.
:::

:::machine{#fig-ex-per-month spec="sql-03-ex-per-month" depth="quick"}
:::
::::

::::example{#ex-sunday view="row" level="medium" title="Trains at the weekend" adds="the number of a weekday" depth="quick"}
Which runs fall on a Saturday or a Sunday?

:::step{why="isodow counts from Monday, 1, to Sunday, 7."}
`extract(isodow FROM day) >= 6`
:::

:::answer
Those of 16 and 17 January 2027. Careful: `dow` counts Sunday as 0.
:::

:::machine{#fig-ex-sunday spec="sql-03-ex-sunday" depth="quick"}
:::
::::

::::example{#ex-years view="row" level="gate" title="Two Januaries in one row" adds="extract over several years" depth="quick"}
A report over two years has only 12 rows. Why?

:::step{why="extract(month …) has thrown the year away."}
January 2026 and January 2027 are both 1.
:::

:::answer
Use `date_trunc('month', day)`.
:::

:::machine{#fig-ex-years spec="sql-03-ex-years" depth="quick"}
:::
::::

:::practice{id="nx-sql-03-03-q04" view="row" title="Three groups or two?" depth="quick"}
:::
:::solve{id="nx-sql-03-03-s02" view="row" depth="quick"}
:::

## Differences, ages and due dates

**Picture it:** a tape measure between two marks. You may read it in days, or in months and days. The tape is the same.

:::machine{#fig-ages spec="sql-03-ages" depth="quick"}
:::

**Rule:** date − date is a number of days. date + number is a date. `age(later, earlier)` counts months and days. For “each month” add an `interval`, not 30.

::::example{#ex-exam level="easy" title="Days until the exam" depth="quick"}
From 20 January to 7 February 2027: how many days?

:::step{why="Eleven days are left in January."}
31 − 20 = 11
:::

:::step{why="And seven in February."}
11 + 7 = 18
:::

:::answer
`date '2027-02-07' - date '2027-01-20'` is **18**.
:::
::::

**Spot it:** “more than 30 days ago”, “how old”, “due in one month”, “how long did it take”.

:::trick{#trick-later title="Later minus earlier" depth="quick"}
Write the later date first. The result must be positive. Then ask: days or months? For days subtract, for full years use `age`.

- **Works when:** both sides are dates, or both are timestamps.
- **Fails when:** you mix them: timestamp − timestamp is an interval, not a number.
- **Example:** full years: `extract(year FROM age(today, born))`. Dividing days by 365 goes wrong near birthdays.
:::

::::example{#ex-gap view="row" level="easy" title="Members for over 60 days" adds="a difference in WHERE" depth="quick"}
Today is 1 April 2026. Who joined more than 60 days ago?

:::step{why="date minus date is a number, so it can be compared with 60."}
`date '2026-04-01' - joined > 60`
:::

:::answer
Aman with 88 days and Bina with 81. Charu has 59.
:::

:::machine{#fig-ex-gap spec="sql-03-ex-gap" depth="quick"}
:::
::::

::::example{#ex-night view="row" level="medium" title="A trip of minus 11 hours" adds="times that cross midnight" depth="quick"}
Leaves 19:55, arrives 08:40. Why is the difference of the times negative?

:::step{why="A time alone does not know its day."}
08:40 − 19:55 = −11:15
:::

:::answer
Subtract timestamps, with the day: **12:45**.
:::

:::machine{#fig-ex-night spec="sql-03-ex-night" depth="quick"}
:::
::::

::::example{#ex-end view="row" level="gate" title="Rent from the 31st" adds="adding months at the end of a month" depth="quick"}
A contract begins on 31 January. When is the second payment after it, in March?

:::step{why="Two months at once: the 31st exists in March."}
31 March
:::

:::step{why="One month, and one more: 28 February comes in between."}
28 March
:::

:::answer
Add `n` months to the **first** date. Then no day is lost.
:::

:::machine{#fig-ex-end spec="sql-03-ex-end" depth="quick"}
:::
::::

:::practice{id="nx-sql-03-03-q03" view="row" title="One month after the 31st" depth="quick"}
:::
:::practice{id="nx-sql-03-03-q05" view="row" title="Number, date or interval?" depth="quick"}
:::
:::solve{id="nx-sql-03-03-s03" view="row" depth="quick"}
:::
:::solve{id="nx-sql-03-03-s04" view="row" depth="quick"}
:::

:::summary{#summary}
- `'2027-03-31'` compared with a timestamp means 00:00 of that day.
- A period is `>= first day AND < first day of the next one`.
- `date_trunc` keeps the year, `extract` gives only a number.
- date − date is a number of days, date + 7 is a date.
- `+ interval '1 month'` is not `+ 30`.
- Leave the column alone, so that an index can help.
:::
