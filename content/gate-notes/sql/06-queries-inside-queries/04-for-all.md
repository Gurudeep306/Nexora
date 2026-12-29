---
id: for-all
subject: sql
chapter: queries-inside-queries
title: "“For all”: division in SQL"
order: 4
prerequisites: [correlated-and-exists]
pyq_topics: [db/sql]
est_minutes: 50
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every table and result is printed by PostgreSQL 19 when the page is built."
  - "Facts checked against the PostgreSQL 19 manual, sections 7.4 (Combining Queries) and 9.24.1 (EXISTS)."
updated: "2026-12-29"
---

The railway gives a present to every passenger who has booked **every** train from New Delhi. There are three such trains: 29101, 29205 and 29417.

`WHERE train_no = 29101 AND train_no = 29205` finds nobody: one booking has one train. With `OR`, or with `IN`, one of the three is enough. That is “any”, not “every”.

The word “every” looks at many rows at once, for each passenger. `WHERE` sees one row at a time.

:::why{#why}
- **The problem:** “Has booked **every** train from Delhi.” SQL has `EXISTS` for “some”, but no word for “every”.
- **The obvious way:** One `EXISTS` for each train, tied with `AND`.
- **Where it hurts:** Next month there is a fourth train, and the query is wrong without any error.
- **The idea:** Turn the sentence round: there is **no** train from Delhi that this passenger has **not** booked. SQL can say that.
:::

:::terms{#terms}
- **Needed list:** The rows that stand after “every”: here the trains from Delhi.
- **Candidate:** The row that is tested: here a passenger.
- **Division:** The name of this question in relational algebra: bookings ÷ needed trains.
- **Double negation:** “None that is not there” = “all are there”.
- **Empty rest:** Needed list minus what the candidate has. If nothing is left, the candidate passes.
:::

## A list with ticks

:::machine{#fig-ticks spec="sql-06-ticks" depth="quick"}
:::

- You do not look for ticks. You look for a line **without** a tick.
- What somebody has besides the list does not matter.
- When the list gets longer, the way of checking stays the same.

## By hand, one passenger at a time

1. Write the needed list: 29101, 29205, 29417.
2. Take one passenger, Meera, and her trains: 29205, 29206.
3. Cross off: 29101 and 29417 are left.
4. Something is left, so Meera is out. For Asha nothing is left: she passes.

Run it, then change `'NDLS'` to `'ADI'` and guess first who has booked every train from Ahmedabad. **How it runs** shows the steps.

:::sql{#sql-every db="railway" title="Booked every train from New Delhi" guess="How many of the eight passengers pass?"}
```sql
SELECT p.pid, p.name
FROM passenger p
WHERE NOT EXISTS (
  SELECT * FROM train t
  WHERE t.from_code = 'NDLS'
    AND NOT EXISTS (
      SELECT * FROM booking b
      WHERE b.pid = p.pid
        AND b.train_no = t.train_no));
```
:::

:::intuition{#picture title="Keep this picture" depth="quick"}
A packing list before a journey. You are ready when no line is open. Extra things in the bag do not matter. And with an empty list you are ready at once.
:::

:::world{#world}
- **A job:** “Has **all** the skills we ask for”: no asked skill is missing.
- **A degree:** “Has passed every compulsory course”: no such course is open.
- **A shop:** “Can deliver the whole order”: no item of the order is out of stock.
- **When not to use it:** For “at least one of them”. There `IN` or a single `EXISTS` is enough.
:::

## There is none without

**Picture it:** a teacher calls a name list before a trip. The bus leaves when no name is left without a “here”.

:::machine{#fig-without spec="sql-06-without" depth="quick"}
:::

**Rule:** “**x** has every **y**” is written in three layers:

1. outside: the candidates **x**, what you want to print;
2. `NOT EXISTS`: a needed **y** …
3. `NOT EXISTS`: … for which there is no row that ties this **x** to this **y**.

The innermost query borrows from **both** outer ones. With `EXCEPT` you need only one `NOT EXISTS`: the needed list `EXCEPT` what **x** has must be empty.

::::example{#ex-walk level="medium" title="The same with EXCEPT, by hand" depth="quick"}
`need(y)` holds a, b. `has(x, y)` holds (1, a), (1, b), (1, c), (2, a), (3, c). Which `x` pass `NOT EXISTS (SELECT y FROM need EXCEPT SELECT y FROM has WHERE has.x = t.x)`?

:::step{why="For x = 1 take the needed list and take away a, b, c."}
{a, b} minus {a, b, c} is empty. 1 passes, the extra c does no harm.
:::

:::step{why="For the others something is left."}
2: {b} is left. 3: {a, b} is left.
:::

:::answer
**Only 1.**
:::
::::

**Spot it:** “every”, “all the …”, “each of the …” after the verb. In a query: `NOT EXISTS` inside `NOT EXISTS`, or `NOT EXISTS (… EXCEPT …)`.

:::trick{#trick-cross-off title="Read it as a list to cross off" depth="quick"}
Work out the first inner query **once**: it is the needed list. Then cross off for each candidate.

- **Works when:** the needed list does not use the outer row. Then it is the same list for everybody.
- **Fails when:** it does: “every project of the **own** department”. Then each candidate has a list of its own.
- **Example:** Courses of D01: C11 and C12. Only the students with both of them pass.
:::

::::example{#ex-minus view="row" level="easy" title="What is Ravi missing?" adds="the EXCEPT part alone, for one person" depth="quick"}
Which trains from Delhi has passenger 2, Ravi, not booked yet?

:::step{why="Needed list first, then EXCEPT what this person has."}
{29101, 29205, 29417} minus {29101, 29311}.
:::

:::answer
**29205 and 29417.** The rest is not empty, so Ravi does not have every one. If you swap the two sides, 29311 is left: that is another question.
:::

:::machine{#fig-ex-minus spec="sql-06-ex-minus" depth="quick"}
:::
::::

::::example{#ex-nolist view="row" level="medium" title="Every train from Bhopal" adds="an empty needed list lets everybody pass" depth="quick"}
No train starts in Bhopal. Who has booked **every** train from there?

:::step{why="Look for a needed train that is missing."}
There is no needed train. So none is missing.
:::

:::answer
**All eight**, even Zoya, who has booked nothing. If this is not wanted, ask also that the list has a row: `EXISTS (SELECT * FROM train WHERE from_code = 'BPL')`.
:::

:::machine{#fig-ex-nolist spec="sql-06-ex-nolist" depth="quick"}
:::
::::

::::example{#ex-swap view="row" level="gate" title="The other way round" adds="who is the list, and who is tested" depth="quick"}
Which **trains** has every passenger from Delhi booked? The three layers are the same. What changes places?

:::step{why="After “every” stand the passengers from Delhi: they are the list."}
Needed: 1, 5, 6.
:::

:::step{why="The trains are tested against it."}
29205 lacks 6, 29417 lacks 6. 29101 has all three.
:::

:::answer
**29101.** Outside stands `train`, in the middle `passenger`.
:::

:::machine{#fig-ex-swap spec="sql-06-ex-swap" depth="quick"}
:::
::::

:::pyq{id="cse-2022-cs-46" view="row" title="Students with every course of D01" tests="fig-without,ex-walk" depth="quick"}
:::
:::practice{id="nx-sql-06-04-q01" view="row" title="Cross off, and count" depth="quick"}
:::
:::practice{id="nx-sql-06-04-q02" view="row" title="Say it in words" depth="quick"}
:::
:::practice{id="nx-sql-06-04-q03" view="row" title="One NOT is missing" depth="quick"}
:::
:::solve{id="nx-sql-06-04-s01" view="row" depth="quick"}
:::
:::solve{id="nx-sql-06-04-s02" view="row" depth="quick"}
:::
:::solve{id="nx-sql-06-04-s03" view="row" depth="quick"}
:::

## Count and compare

**Picture it:** three stamps are needed for a free coffee. The cashier does not read them. The cashier counts: three different ones, done.

:::machine{#fig-count spec="sql-06-count" depth="quick"}
:::

**Rule:** keep only rows that are **on the needed list**, group by the candidate, and compare two numbers: `count(DISTINCT y)` with the length of the list.

It is right only with all three parts: the filter, `DISTINCT`, and a needed list that is not empty.

::::example{#ex-count-walk level="medium" title="The filter comes first" depth="quick"}
Needed: a, b. `has(x, y)` holds (1, a), (1, b), (2, a), (2, c). Somebody writes only `GROUP BY x HAVING count(DISTINCT y) = 2`. Who is printed?

:::step{why="Without a filter every y is counted."}
1 has two different ones. 2 has two as well: a and c.
:::

:::step{why="c is not on the list."}
With `WHERE y IN (SELECT y FROM need)` only (2, a) is left for 2, count 1.
:::

:::answer
**1 and 2, but 2 is wrong.** First filter, then count.
:::
::::

**Spot it:** `HAVING count(…) = (SELECT count(*) …)`, or a typed number: “all three of them”.

:::trick{#trick-three-checks title="Three checks for a counting “every”" depth="quick"}
Look for: a filter on the list, no double counting, and a list that has rows.

- **Works when:** (x, y) is a key of the table. Then `count(*)` and `count(DISTINCT y)` are the same.
- **Fails when:** a pair can come twice, as with two bookings on one train.
- **Example:** Bookings 29101, 29101, 29205: `count(*)` is 3, and 29417 is still missing.
:::

::::example{#ex-courses view="row" level="easy" title="All three courses" adds="when count(*) is enough" depth="quick"}
Which students take C1, C2 **and** C3? The key of `enrolled` is (roll, course_id).

:::step{why="Keep only the rows with one of the three."}
Then count for each student. No pair can come twice.
:::

:::answer
**1 and 5.** The typed 3 is wrong as soon as there is a fourth course. A subquery counts for you.
:::

:::machine{#fig-ex-courses spec="sql-06-ex-courses" depth="quick"}
:::
::::

::::example{#ex-twice view="row" level="medium" title="Three bookings are not three trains" adds="DISTINCT saves the count" depth="quick"}
Passenger 6 gets two more bookings: 29101 on another day, and 29205. Does `count(*) = 3` find this passenger?

:::step{why="count(*) counts bookings."}
There are three: 29101, 29101, 29205.
:::

:::answer
**Yes, and that is wrong:** 29417 is missing. `count(DISTINCT b.train_no)` gives 2.
:::

:::machine{#fig-ex-twice spec="sql-06-ex-twice-same" depth="quick"}
:::
::::

::::example{#ex-zero view="row" level="gate" title="Two right ways that disagree" adds="counting finds nobody on an empty list" depth="quick"}
Bhopal again, now by counting. `NOT EXISTS` printed all eight. What does the counting query print?

:::step{why="WHERE removes every booking, since no train starts there."}
Without rows there is no group.
:::

:::step{why="HAVING tests groups. There is none to test."}
0 = 0 would be true, but nobody asks.
:::

:::answer
**Nothing.** The two ways mean the same only when the list has at least one row.
:::

:::machine{#fig-ex-zero spec="sql-06-ex-zero" depth="quick"}
:::
::::

:::practice{id="nx-sql-06-04-q04" view="row" title="With and without DISTINCT" depth="quick"}
:::
:::practice{id="nx-sql-06-04-q05" view="row" title="Which ones mean every?" depth="quick"}
:::
:::solve{id="nx-sql-06-04-s04" view="row" depth="quick"}
:::

## Exactly the same set

**Picture it:** two people compare their shopping bags. “I have everything that you have” is not enough. The other one must say it too.

:::machine{#fig-same spec="sql-06-same" depth="quick"}
:::

**Rule:** two sets are equal when nothing is missing on **either** side: needed minus has is empty, **and** has minus needed is empty. One direction alone means “at least these” or “only these”.

::::example{#ex-three-words level="medium" title="All, only, exactly" depth="quick"}
Needed: a, b. Three people have {a, b, c}, {a} and {a, b}. Who has all of it? Who has only things of the list? Who has exactly the list?

:::step{why="All: needed minus has is empty."}
The first and the third.
:::

:::step{why="Only: has minus needed is empty."}
The second and the third. Somebody with nothing would pass too.
:::

:::answer
**Exactly:** both at once, so only the third.
:::
::::

**Spot it:** “only”, “exactly”, “no other”, “the same … as”.

:::trick{#trick-direction title="Which side stands first?" depth="quick"}
What stands before `EXCEPT` is what must be covered. Read the rest as “too few” or “too many”.

- **Works when:** you test with somebody who has one thing more. “All” keeps this person, “only” does not.
- **Fails when:** you test with somebody who has exactly the list. Then all three questions say yes.
- **Example:** {a, b} minus {a, b, c} is empty; {a, b, c} minus {a, b} leaves c.
:::

::::example{#ex-both view="row" level="easy" title="One direction is not enough" adds="an empty EXCEPT means part of, not equal" depth="quick"}
Passenger 6 has booked {29101}, passenger 2 {29101, 29311}. 6 `EXCEPT` 2 is empty. Are the sets the same?

:::step{why="Look from the other side as well."}
2 `EXCEPT` 6 leaves 29311.
:::

:::answer
**No.** All of 6 is also in 2, but 2 has more.
:::

:::machine{#fig-ex-both spec="sql-06-ex-both" depth="quick"}
:::
::::

::::example{#ex-all-only view="row" level="medium" title="Every course of CS, or only courses of CS" adds="the two parts of EXCEPT change places" depth="quick"}
CS offers C1, C2 and C3. Ravi, number 2, takes C1 and C3. Which of the two queries prints Ravi?

:::step{why="All: is a course of CS missing?"}
C2 is. Ravi is out.
:::

:::step{why="Only: is there a course that is not of CS?"}
No. Ravi stays.
:::

:::answer
**The second one.** It also prints Zoya and the other Ravi, number 7, who take nothing at all.
:::

:::machine{#fig-ex-all-only spec="sql-06-ex-all-only" depth="quick"}
:::
::::

::::example{#ex-pairs view="row" level="gate" title="Two passengers with the same trains" adds="both lists change from pair to pair" depth="quick"}
Find the pairs of passengers who have booked exactly the same trains.

:::step{why="Now the needed list borrows as well: it is the list of the other passenger."}
b minus a must be empty. That holds for many pairs, also for all pairs with Zoya.
:::

:::step{why="And back again."}
a minus b must be empty too.
:::

:::answer
**(1, 5): Asha and Divya.** With `a.pid < b.pid` each pair comes once.
:::

:::machine{#fig-ex-pairs spec="sql-06-ex-pairs-same" depth="quick"}
:::
::::

:::practice{id="nx-sql-06-04-q06" view="row" title="All, only, exactly: count them" depth="quick"}
:::
:::solve{id="nx-sql-06-04-s05" view="row" depth="quick"}
:::
:::solve{id="nx-sql-06-04-s06" view="row" depth="quick"}
:::

:::summary{#summary}
- “Has every y” = there is **no** needed y **without** a row that ties it to x.
- What stands after “every” is the needed list. What you print is tested.
- `NOT EXISTS (needed EXCEPT has)` says the same with one negation less.
- An empty needed list: `NOT EXISTS` lets everybody pass, counting nobody.
- Counting needs the filter on the list, `DISTINCT`, and the right number.
- All = nothing missing. Only = nothing extra. Exactly = both.
:::
