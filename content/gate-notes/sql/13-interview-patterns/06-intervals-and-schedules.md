---
id: intervals-and-schedules
subject: sql
chapter: interview-patterns
title: Overlaps and schedules
order: 6
prerequisites: [gaps-and-islands]
pyq_topics: [db/sql]
est_minutes: 55
difficulty: advanced
status: published
needs_review: false
scope: beyond
sources:
  - "Nexora's own text, examples and figures. Every table and result is printed by PostgreSQL 19 when the page is built."
  - "Facts checked against the PostgreSQL 19 manual: sections 9.9 (OVERLAPS), 9.20 (Range Functions), 5.7 (Temporal Tables) and CREATE TABLE (WITHOUT OVERLAPS)."
updated: "2026-12-29"
---

You want a room from 10 to 11. The list shows a booking from 9:30 to 11, one from 9 to 10 and one from 10:30 to 12. You look for bookings that **begin** between 10 and 11, find one, move it, and walk in at 10. Somebody is sitting there since half past nine.

**Which test finds every booking that is in your way, and no other?**

:::why{#why}
- **The problem:** A period has two ends. Two periods can lie to each other in many ways: before, after, inside, across.
- **The obvious way:** Write a condition for each way.
- **Where it hurts:** It becomes four conditions with `OR`, and one is forgotten: the booking that began before you and ends after you.
- **The idea:** Ask the other question: when do they **not** touch? There are only two such cases.
:::

:::terms{#terms}
- **Period:** A start and an end. The start belongs to it, the end does not: 9 to 10 is free again **at** 10.
- **Overlap:** At least one moment belongs to both.
- **Event:** One moment at which something changes: +1 when somebody comes, −1 when somebody goes.
- **Merge:** Make one period out of all that overlap.
:::

## A start in my hour is not enough

You look for bookings that begin between 10 and 11.

:::machine{#fig-begin spec="sql-13-over-begin" depth="quick"}
:::

- The booking from 9:30 to 11 is in the way, but it begins too early for this test.
- The booking from 9 to 10 only touches. It must **not** be found.

:::world{#world}
- **Hotels, cinemas, clinics:** Nobody may get a bed that is already taken for one of the nights.
- **Calendars:** “This meeting collides with another one.”
- **Networks and call centres:** How many calls ran at the same moment? That number says how many lines are needed.
- **Pay:** Two overlapping shifts must not be paid twice. First merge them, then count the hours.
:::

## Do two periods overlap?

**Picture it:** two trains on one track. They miss each other in only two ways: one has left before the other comes, or the other way round. In every other case they meet.

:::machine{#fig-overlap spec="sql-13-over-two" depth="quick"}
:::

**Rule:** `a.starts < b.ends AND b.starts < a.ends`. Each begins before the other ends. All four ways to overlap are in it.

- With `<` periods that only touch do not collide. With `<=` they do. For hotel **nights** use `<`: one guest leaves on the day the next one comes.
- PostgreSQL has a word for it: `(s1, e1) OVERLAPS (s2, e2)`. The end does not belong to the period there either.

::::example{#ex-free level="easy" title="Who is in my way?" depth="quick"}
Print all bookings that collide with 10:00 to 11:00.

:::step{why="My period is b: it starts at 10:00 and ends at 11:00."}
Each must begin before the other ends.
:::

:::step{why="Put the numbers in. Look out: the start is compared with my END."}
`WHERE starts < '11:00' AND ends > '10:00'`
:::

:::answer
**Bookings 2, 3 and 4.** Booking 1 ends at 10:00, and 10:00 > 10:00 is false.
:::
::::

**Spot it:** “collides”, “double booked”, “free from … to …”, “at the same time as”.

:::trick{#trick-not title="Say when they miss each other" depth="quick"}
They miss: `a.ends <= b.starts OR b.ends <= a.starts`. Turn it around: `NOT (P OR Q)` is `NOT P AND NOT Q`. There stands the rule.

- **Works when:** each period has its start before its end.
- **Fails when:** an end is `NULL`, “still running”. Then the comparison is unknown. Use `coalesce(ends, 'infinity')`.
- **Example:** 9–12 and 10–11: 9 < 11 and 10 < 12, so they overlap, although neither 9 nor 12 lies between 10 and 11.
:::

::::example{#ex-inside view="row" level="easy" title="One inside the other" adds="the case that most conditions forget" depth="quick"}
Booking 9 to 12, wish 10 to 11. Somebody tests: `starts BETWEEN 10 AND 11 OR ends BETWEEN 10 AND 11`. Found?

:::step{why="Neither end of the booking lies in the wish."}
9 is not between 10 and 11, and 12 is not either.
:::

:::answer
**No, although the room is taken all the time.** The rule finds it: 9 < 11 and 10 < 12.
:::

:::machine{#fig-ex-inside spec="sql-13-over-inside" depth="quick"}
:::
::::

::::example{#ex-pairs view="row" level="medium" title="Which bookings collide with each other?" adds="a self join with the overlap in ON" depth="quick"}
Print each pair of bookings of the **same room** that overlap, once.

:::step{why="Same room, and each pair only in one direction."}
`JOIN booking b ON b.room = a.room AND a.id < b.id`
:::

:::step{why="Then the rule, as it is."}
`AND a.starts < b.ends AND b.starts < a.ends`
:::

:::answer
**(1, 2)** in room Blue. Not (2, 3): they only touch. With `a.id <> b.id` each pair would come twice.
:::

:::machine{#fig-ex-pairs spec="sql-13-over-pairs" depth="quick"}
:::
::::

::::example{#ex-room view="row" level="gate" title="Which rooms are free?" adds="free means no colliding booking exists, not that some booking does not collide" depth="quick"}
Rooms Blue, Green and Red. Somebody joins the bookings and keeps those that do **not** overlap with 10 to 11. Why is the answer wrong?

:::step{why="Blue has a booking from 9 to 10 that does not collide, and others that do."}
The join finds one harmless booking and calls Blue free.
:::

:::step{why="Red has no booking at all. An inner join loses it."}
The really free room is missing.
:::

:::answer
Ask for the room: `WHERE NOT EXISTS (… a booking of this room that overlaps …)`. Only **Red** is free.
:::

:::machine{#fig-ex-room spec="sql-13-over-room" depth="quick"}
:::
::::

:::practice{id="nx-sql-13-06-q01" view="row" title="Which periods overlap?" depth="quick"}
:::
:::practice{id="nx-sql-13-06-q02" view="row" title="Which condition is complete?" depth="quick"}
:::
:::solve{id="nx-sql-13-06-s01" view="row" depth="quick"}
:::
:::solve{id="nx-sql-13-06-s02" view="row" depth="quick"}
:::
:::solve{id="nx-sql-13-06-s03" view="row" depth="quick"}
:::

## How many at once?

**Picture it:** a guard at the door of a hall with a counter. One comes in: +1. One goes out: −1. The largest number the counter ever shows is the number of chairs you need.

:::machine{#fig-count spec="sql-13-over-count" depth="quick"}
:::

**Rule:** make **two rows** of each period with `UNION ALL`: `(starts, +1)` and `(ends, −1)`. The running sum in the order of time is the number at once.

- At the same moment first the −1, then the +1: `ORDER BY at, d`. Then a room that is given back at 10 can be used again at 10.
- The largest running sum answers “how many rooms do we need?”.

::::example{#ex-rooms level="gate" title="How many rooms are needed?" depth="quick"}
Five meetings. How many rooms are needed at least?

:::step{why="The number changes only when a meeting begins or ends."}
`SELECT starts AS at, 1 AS d FROM meeting UNION ALL SELECT ends, -1 FROM meeting`
:::

:::step{why="ROWS, so that two events at one moment are added one after the other."}
`sum(d) OVER (ORDER BY at, d ROWS UNBOUNDED PRECEDING) AS n`
:::

:::step{why="The busiest moment decides."}
`SELECT max(n)`
:::

:::answer
**2 rooms.** A room is needed twice at the same time, never three times.
:::
::::

**Spot it:** “at the same time”, “at most how many”, “busiest hour”, “how many rooms, lines, chairs”.

:::trick{#trick-one-moment title="At one moment, two counts are enough" depth="quick"}
How many are inside at the moment t? Everybody who has come minus everybody who has gone: `count(starts <= t) − count(ends <= t)`.

- **Works when:** only one moment is asked. No window is needed.
- **Fails when:** you want the maximum: then every start would have to be tried. That works, but slowly.
- **Example:** at 10:15 three have begun, one has ended: $3 - 1 = 2$.
:::

::::example{#ex-now view="row" level="easy" title="Who is there at 10:00 exactly?" adds="the start belongs to the period, the end does not" depth="quick"}
Meetings 9:00–10:00, 9:30–11:00 and 10:00–10:30. How many run at 10:00?

:::step{why="Started, and not over yet."}
`starts <= '10:00' AND '10:00' < ends`
:::

:::answer
**2**: the second and the third. With `BETWEEN starts AND ends` the first one counts too, although it is over.
:::
::::

::::example{#ex-tie view="row" level="medium" title="Out first, or in first?" adds="the order at one moment changes the maximum" depth="quick"}
At 10:00 one meeting ends and one begins. Order the events once with `at, d` and once with `at, d DESC`. What is the largest number?

:::step{why="−1 is smaller than +1, so ORDER BY at, d lets the leaving ones go first."}
2 → 1 → 2
:::

:::step{why="With DESC the new one comes while the old one is still counted."}
2 → 3 → 2
:::

:::answer
**2 or 3.** For rooms and seats 2 is right. If a room needs cleaning first, make the end later by these minutes.
:::

:::machine{#fig-ex-tie spec="sql-13-over-tie" depth="quick"}
:::
::::

::::example{#ex-busiest view="row" level="gate" title="From when to when was it full?" adds="each event holds until the next one: lead gives the end" depth="quick"}
Not only the largest number, but the times at which it was reached.

:::step{why="The running sum is true from this event until the next."}
`lead(at) OVER (ORDER BY at, d) AS until`
:::

:::step{why="Two events at one moment give a stretch of length 0. It means nothing."}
`WHERE n = (SELECT max(n) …) AND at < until`
:::

:::answer
**9:30–10:00, 10:00–10:30, 10:30–11:00**: three stretches that touch. Merged, it is 9:30 to 11:00.
:::

:::machine{#fig-ex-busiest spec="sql-13-over-busiest" depth="quick"}
:::
::::

:::practice{id="nx-sql-13-06-q03" view="row" title="The largest number at once" depth="quick"}
:::
:::practice{id="nx-sql-13-06-q04" view="row" title="Still running" depth="quick"}
:::
:::solve{id="nx-sql-13-06-s04" view="row" depth="quick"}
:::
:::solve{id="nx-sql-13-06-s05" view="row" depth="quick"}
:::
:::solve{id="nx-sql-13-06-s06" view="row" depth="quick"}
:::

## Merge overlapping periods

**Picture it:** you paint periods on a long wall, one over the other. In the end you see a few coloured pieces with bare wall between them. How many layers there are does not matter.

:::machine{#fig-merge spec="sql-13-over-merge" depth="quick"}
:::

**Rule:** sort by the start. A new piece begins when the start lies **after the largest end so far**. Then number the pieces with a running sum and take `min(starts)` and `max(ends)`.

- It is the pattern “a 1 where something new begins”, with another condition.
- In PostgreSQL 14 and later ranges do it alone: `SELECT unnest(range_agg(tsrange(starts, ends))) FROM meeting`.

::::example{#ex-merge level="gate" title="Merge the meetings" depth="quick"}
Print the times at which at least one meeting runs, as few rows as possible.

:::step{why="Largest end of all rows BEFORE this one, in the order of the starts."}
`max(ends) OVER (ORDER BY starts, id ROWS BETWEEN UNBOUNDED PRECEDING AND 1 PRECEDING) AS reached`
:::

:::step{why="The first row has no row before it: NULL falls into ELSE and begins a piece."}
`CASE WHEN starts <= reached THEN 0 ELSE 1 END AS new`
:::

:::step{why="The running sum is the label of the piece."}
`sum(new) OVER (ORDER BY starts, id) AS piece`, then `GROUP BY piece`
:::

:::answer
**9:00–12:00 and 13:00–14:00.** With `<` in place of `<=` pieces that only touch would stay apart.
:::
::::

**Spot it:** “total time without counting twice”, “combine”, “free slots”, “covered”.

:::trick{#trick-reach title="The largest end, not the last end" depth="quick"}
Remember how far you have painted. A short period inside a long one does not move this point back.

- **Works when:** the rows are sorted by the start.
- **Fails when:** you use `lag(ends)`: it only looks at the row directly before.
- **Example:** 9–12, 9:30–10, 11–13: reached is 12, `lag` says 10.
:::

::::example{#ex-total view="row" level="easy" title="Busy hours, counted once" adds="adding the lengths counts shared time twice" depth="quick"}
How long was at least one meeting running? Somebody adds up `ends - starts` of all five meetings.

:::step{why="From 9:30 to 11:00 two meetings run together."}
$1 + 1.5 + 0.5 + 1.5 + 1 = 5.5$ hours
:::

:::step{why="Merge first, then add."}
$3 + 1 = 4$ hours
:::

:::answer
**4 hours.** The other 1.5 hours were counted twice.
:::

:::machine{#fig-ex-total spec="sql-13-over-total" depth="quick"}
:::
::::

::::example{#ex-lag view="row" level="medium" title="lag forgets the long one" adds="a short period hides the long one that is still running" depth="quick"}
Periods 9–12, 9:30–10 and 11–13. What does `CASE WHEN starts <= lag(ends) … THEN 0 ELSE 1 END` give in the third row?

:::step{why="The row before is 9:30 to 10."}
11 <= 10 is false, so a new piece begins.
:::

:::step{why="But the first period still runs until 12."}
The largest end so far is 12, and 11 <= 12.
:::

:::answer
**1, and that is wrong.** The pieces would be 9–12 and 11–13, and they overlap.
:::

:::machine{#fig-ex-lag spec="sql-13-over-lag" depth="quick"}
:::
::::

::::example{#ex-slots view="row" level="gate" title="The free times between" adds="after merging, the holes lie between one end and the next start" depth="quick"}
Working hours 9 to 18. When is no meeting at all?

:::step{why="Add an empty period at the end of the day, so that the last hole has a border."}
`UNION ALL SELECT '18:00', '18:00'`
:::

:::step{why="A hole lies between the largest end so far and the next start."}
`WHERE reached < starts`, print `reached` and `starts`.
:::

:::answer
**12:00–13:00 and 14:00–18:00.** Merging is not even needed: the largest end so far is enough. For a hole in the morning add `('09:00', '09:00')` too.
:::
::::

:::practice{id="nx-sql-13-06-q05" view="row" title="How many pieces?" depth="quick"}
:::
:::practice{id="nx-sql-13-06-q06" view="row" title="Where does lag go wrong?" depth="quick"}
:::
:::solve{id="nx-sql-13-06-s07" view="row" depth="quick"}
:::
:::solve{id="nx-sql-13-06-s08" view="row" depth="quick"}
:::
:::solve{id="nx-sql-13-06-s09" view="row" depth="quick"}
:::

:::summary{#summary title="On one screen"}
- Overlap: `a.starts < b.ends AND b.starts < a.ends`. Each begins before the other ends.
- The end does not belong to the period. Touching is no collision.
- Free room: `NOT EXISTS` a colliding booking. Never join and keep the harmless ones.
- How many at once: two rows for each period, +1 and −1, running sum. At one moment first the −1.
- Merge: sort by start. New piece when the start lies after the **largest end so far**.
- An open end is `NULL`: `coalesce(ends, 'infinity')`.
- PostgreSQL 18 and later can forbid collisions: `UNIQUE (room, during WITHOUT OVERLAPS)`.
:::
