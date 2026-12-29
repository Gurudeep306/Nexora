---
id: sharding
subject: dbms
chapter: many-machines
title: Rows spread over machines
order: 2
prerequisites: [replication]
pyq_topics: []
est_minutes: 32
difficulty: core
scope: beyond
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every number of moved rows and asked machines is counted in _checks/dbms/ch19_lessons.py and ch19_tricks.py."
  - "Karger and others, Consistent Hashing and Random Trees, 1997 https://doi.org/10.1145/258533.258660"
  - "Kleppmann, Designing Data-Intensive Applications (partitioning); PostgreSQL documentation, Table Partitioning https://www.postgresql.org/docs/current/ddl-partitioning.html"
updated: "2026-12-29"
---

The festival is near, and ten thousand people book in the same minute. You add followers, but it does not help: every booking still goes to the one leader. The table has to be cut.

This lesson is **beyond the GATE syllabus**.

:::why{#why}
- **The problem:** One machine writes everything. Some day its disk is full, or it cannot keep up.
- **The obvious way:** Buy a larger machine. Do that as long as you can, because everything stays simple.
- **Where it hurts:** The next size costs many times as much, or does not exist.
- **The idea:** Put **some** of the rows on each machine. One column decides which one, by a rule that everybody can work out alone.
:::

:::terms{#terms}
- **Shard:** The part of a table that one machine keeps. Also called partition.
- **Shard key:** The column that decides on which machine a row stands.
- **Hash:** A function that turns a key into a number that looks random.
- **Hot spot:** A machine that gets much more work than the others.
- **Rebalancing:** Moving rows when a machine is added or taken away.
:::

## Copy it, or cut it

:::machine{#fig-split spec="dbms-19-split" depth="quick"}
:::

- **Copies** make reading faster, and protect against a broken machine.
- **Parts** make room, and make writing faster. If a machine breaks, its part is gone.
- Large systems do **both**: ten parts, for example, with three copies of each.

## Which rule finds the row?

The rule must name the machine from the key alone. Here are three, each an answer to the trouble of the last:

1. **Ranges:** each machine has a stretch of keys. *Trouble:* new keys are often the largest, so one machine gets them all.
2. **The rest of a division:** key mod number of machines. *Trouble:* with one machine more, nearly every row must move.
3. **A circle:** machines and keys get places on a circle, and a key belongs to the next machine clockwise.

:::machine{#fig-circle spec="dbms-19-circle" depth="quick"}
:::

:::intuition{#picture title="Keep this picture" depth="quick"}
Watchmen stand around a round city wall. Each guards the wall from the last watchman up to his own place. One more watchman takes over a piece from **one** neighbour. All others stay where they are.
:::

:::world{#world}
- **Consistent hashing:** The circle comes from a [paper of 1997](https://doi.org/10.1145/258533.258660) about web caches. Cassandra and Dynamo use it.
- **Many small parts:** Other systems cut the table into, say, 1024 parts at the beginning. Later they move whole parts, and no key changes its part.
- **Inside one machine:** PostgreSQL can [cut a table into partitions](https://www.postgresql.org/docs/current/ddl-partitioning.html) too. Old months are then dropped in one go.
:::

## On which machine is this row?

**Picture it:** three shelves for tickets. Sorted by number, neighbours lie together, and all new tickets go onto the last shelf. Thrown by the last digit, every shelf is equally full, but neighbours are scattered.

:::machine{#fig-place spec="dbms-19-place" depth="quick"}
:::

:::note{#rule-move title="Rule: how many keys move when machine m + 1 comes" depth="quick"}
$$\text{key mod } m\text{: } \frac{m}{m+1}$$

$$\text{circle: about } \frac{1}{m+1}$$

These are shares of all keys. The second one is an average over many places on the circle.
:::

::::example{#ex-move level="medium" title="From three to four" depth="quick"}
The passengers 1 to 12 are placed by pid mod 3. Then a fourth machine comes, and the rule becomes pid mod 4. How many must move?


:::step{why="A key stays only when both rests are equal."}
1: rests 1 and 1. 2: rests 2 and 2. 12: rests 0 and 0.
:::

:::step{why="All others change, 5 for example: rest 2, then rest 1."}
$12 - 3 = 9$
:::

:::answer
**9 of 12**, exactly $\tfrac34$. On a circle about 3 would move.
:::
::::

**Spot it:** “hot spot”, “a node is added”, “consistent hashing”, “range partitioning”, “hash partitioning”.

:::trick{#trick-stay title="Count what stays" depth="quick"}
Going from $m$ to $m + 1$ machines with key mod $m$, only one key in $m + 1$ stays.


- **Works when:** there are many keys, evenly spread, and **one** machine is added.
- **Fails when:** the number of machines is doubled. Then half of the keys stay.
- **Example:** from 4 to 5: a fifth stays, 80% move.
:::

::::example{#ex-hot view="row" level="easy" title="All writes on one machine" adds="ranges and growing keys make a hot spot" depth="quick"}
Booking numbers count upwards. M1 has them up to 4104, M2 up to 4108, M3 the rest. The bookings 4114 to 4119 arrive. What does each machine do?


:::step{why="All six are above 4108."}
M3 writes all of them.
:::

:::answer
**M3 does everything**, M1 and M2 do nothing. More machines would not help here.
:::

:::machine{#fig-x-hot spec="dbms-19-ex-hot" depth="quick"}
:::
::::

::::example{#ex-mod view="row" level="medium" title="Everybody packs" adds="a small set can even move completely" depth="quick"}
The bookings 4110 to 4117 stand on 4 machines by pnr mod 4. A fifth machine comes. Which may stay?


:::step{why="Equal rests by 4 and by 5 come only at 4100 to 4103, 4120 to 4123 and so on."}
None of 4110 to 4117 is among them.
:::

:::answer
**None: 8 of 8 move.** Over many keys it is $\tfrac45$.
:::

:::machine{#fig-x-mod spec="dbms-19-ex-mod" depth="quick"}
:::
::::

::::example{#ex-ring view="row" level="gate" title="A new place on the circle" adds="only the stretch before the new machine moves" depth="quick"}
M1 stands at 20, M2 at 55, M3 at 85. The keys are at 5, 14, 28, 37, 49, 62, 74 and 93. M4 joins at 70. Which keys move, and from where?


:::step{why="M4 takes the stretch after 55 up to 70."}
Only 62 lies there.
:::

:::step{why="Before, the next machine after 62 was the one at 85."}
It comes from M3.
:::

:::answer
**One key, 62, from M3.** The other seven stay.
:::
::::

:::practice{id="nx-dbms-19-02-q01" view="row" title="Twenty passengers, one machine more" depth="quick"}
:::
:::practice{id="nx-dbms-19-02-q02" view="row" title="A machine on the circle breaks" depth="quick"}
:::

## Which queries hurt?

**Picture it:** a chain of shops sorts its bills by customer. “What did Asha buy?” is one phone call. “How many lamps were sold?” means a call to every shop, and you wait for the slowest one.

Choose the column, and watch three questions:

:::machine{#fig-ask spec="dbms-19-ask" depth="quick"}
:::

:::note{#rule-ask title="Rule: work for each machine" depth="quick"}
$a$ questions a second name the shard key, $b$ do not. There are $m$ machines:

$$\frac{a}{m} + b$$

More machines make only the first part smaller. So choose the column that stands in **most** of the questions.
:::

::::example{#ex-load level="medium" title="More machines, and little help" depth="quick"}
Each second 600 questions name the passenger, and 100 do not. The table is spread by pid. How much does each machine have to do with 3 and with 6 machines?


:::step{why="A third of the 600, and all of the 100."}
$600 / 3 + 100 = 300$
:::

:::step{why="Twice the machines."}
$600 / 6 + 100 = 200$
:::

:::answer
**300, then 200**, and not 150. It never falls below 100.
:::
::::

**Spot it:** “shard key”, “partition key”, “scatter-gather”, “cross-shard join”, “tail latency”.

:::trick{#trick-inside title="Is the column in the WHERE?" depth="quick"}
Look for `shard key = …` in the query. Found: one machine. Not found: all of them.


- **Works when:** rows are placed by a hash or by ranges of this one column.
- **Fails when:** the rows are placed by ranges, and the query gives a range of the key. Then a few machines are enough.
- **Example:** spread by train_no: `WHERE pid = 1` asks everybody.
:::

:::trick{#trick-key title="Three tests for a shard key" depth="quick"}
Is it in most questions? Does it have many values? Do new rows spread over them?


- **Works when:** all three are true, as for the passenger or the train.
- **Fails when:** one single value is very large, such as a train with half of all bookings. A second column must then join the key.
- **Example:** status has 3 values, so a fourth machine would stay empty. The day fails the third test.
:::

::::example{#ex-asha view="row" level="easy" title="Asha looks at her bookings" adds="without the key, everybody is asked" depth="quick"}
Bookings are spread by train_no over 3 machines. How many are asked for `pid = 1`?


:::step{why="The query says nothing about the train."}
Her bookings could stand anywhere.
:::

:::answer
**All 3.** Here each of them even has one.
:::

:::machine{#fig-x-asha spec="dbms-19-ex-asha" depth="quick"}
:::
::::

::::example{#ex-list view="row" level="medium" title="The list for the conductor" adds="a column can answer the query and still be a bad key" depth="quick"}
Bookings are spread by day. The list of train 29205 on 16 January is wanted. How many machines are asked? Is the day a good key?


:::step{why="The day is in the query."}
One machine
:::

:::step{why="Before a holiday, nearly all bookings are for the same day."}
One machine gets nearly all the work.
:::

:::answer
**One is asked, and still it is a bad key.** The train number does both: it stands in the query and spreads the work.
:::

:::machine{#fig-x-list spec="dbms-19-ex-list" depth="quick"}
:::
::::

::::example{#ex-slow view="row" level="gate" title="Waiting for the slowest" adds="many machines make rare delays common" depth="quick"}
A machine answers late in 1 of 100 cases. A question goes to 50 machines and needs all answers. How often is it late?


:::step{why="All 50 must be on time."}
$0.99^{50} \approx 0.605$
:::

:::answer
**In about 39.5% of the cases.** With the shard key it is 1%.
:::
::::

:::practice{id="nx-dbms-19-02-q03" view="row" title="Questions that reach the machines" depth="quick"}
:::
:::practice{id="nx-dbms-19-02-q04" view="row" title="Which column decides?" depth="quick"}
:::
:::practice{id="nx-dbms-19-02-q05" view="row" title="True about shards" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- Copies help reading, parts help writing. Large systems do both.
- Ranges keep neighbours together, a hash spreads the work.
- key mod m moves nearly everything when a machine comes, a circle only one stretch.
- With the shard key one machine is asked, without it all.
- A good key stands in most questions and spreads new rows.
:::

Next: a booking that needs two of these machines.
