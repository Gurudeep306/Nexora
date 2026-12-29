---
id: why-redundancy-hurts
subject: dbms
chapter: functional-dependencies
title: Redundancy and its three anomalies
order: 1
prerequisites: []
pyq_topics: []
est_minutes: 24
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures, worked out from the definitions by _checks/dbms/ch07_lessons.py, ch07_tricks.py and ch07_practice.py."
  - "The definitions checked against Silberschatz, Korth and Sudarshan, Database System Concepts, and Elmasri and Navathe, Fundamentals of Database Systems."
updated: "2026-12-29"
---

The railway office prints one sheet: every ticket, with its train, and with the name and phone of the passenger. Asha has a new phone number. A clerk corrects the
sheet, and the next day two conductors call two different numbers. How can one correction make a sheet wrong?

:::why{#why}
- **The problem:** Ten tickets are sold. A ticket names a train and a passenger, and people also want to read the name of both.
- **The obvious way:** One table with everything in it. Each row is complete, and nobody has to look anywhere else.
- **Where it hurts:** Asha has 3 tickets, so her phone is written 3 times. Change it in one row, and the sheet contradicts itself.
- **The idea:** Find out which column a fact really belongs to, and write the fact once, in a table of its own.
:::

:::terms{#terms}
- **Redundancy:** The same fact is written more than once, although one time would be enough.
- **Anomaly:** An ordinary change that leaves the table wrong, or that the table does not allow.
- **Key:** The columns that name one row. Their values are never empty and never come twice.
- **Decomposition:** Cutting one table into several, each with some of the columns.
:::

## One sheet for every ticket

All ten tickets that have a seat, joined from the tables `booking`, `passenger` and `train`. The key is `pnr`, the number of the ticket. `tname` says something about the **train**, and
`pname` something about the **passenger**. Neither is about the ticket.

:::machine{#fig-wide spec="dbms-07-wide" depth="quick"}
:::

- The table is not too large. Ten rows are nothing. The trouble is that **one fact stands in many rows**.
- Nothing keeps the copies equal. The table does not even know that they are copies.
- Two rows with the same day would be no copies. Two tickets for 16 January are two facts that look alike.

## Change, add, delete

A table lives: rows change, come and go. Now you sit at the ticket desk. Do each of the five jobs, and ask the sheet afterwards.

:::machine{#fig-anomalies spec="dbms-07-anomalies" depth="quick"}
:::

- **Update anomaly:** One fact changes, and many rows have to change with it. Miss one, and the table says two things.
- **Insertion anomaly:** A true fact cannot be written down, because the rest of its row does not exist yet.
- **Deletion anomaly:** You remove one fact, and another one that was in the same row is lost with it.

All three have one cause: a passenger has no row of their own. They live only inside the rows of their tickets.

## Cut it where the fact belongs

Now repair it. Ask of each column: **what is it about?** `train_no` is about a ticket. `pname` and `phone` are about the passenger alone, so they move out, together with the column
that names the passenger.

:::machine{#fig-split spec="dbms-07-split" depth="quick"}
:::

- `pid` stays in both tables. It is the way back: with it the two halves can be joined again.
- Its value still repeats in `booking`. That is no redundancy: each row says something new, namely who bought this ticket.
- Only 2 cells are saved. Room was never the point. Now each fact has **one** place where it is changed.

The rest of these two chapters makes this exact: how to find “what a column is about”, and how to cut without losing anything.

:::intuition{#picture title="Keep this picture" depth="quick"}
A phone number written on one wall is easy to change. Written on twenty walls it will be wrong on some of them. The size of the wall was never
the problem.
:::

:::world{#world}
- **An online shop:** An order line keeps the product number, not the product's name and address of its maker. Those stand once, in the table of products.
- **Your phone:** A chat shows a new profile name in every old message, because the messages keep the person's id, not the name.
- **A spreadsheet:** The same customer typed in 30 rows, in three spellings. That is an update anomaly that has already happened.
- **Copies on purpose:** A bill keeps the price of the day. That is a new fact, not a copy, since the price in the shop may change.
:::

## Which anomaly is it?

**Picture it:** three people complain about the same table on the same morning. One could not enter something, one lost something, one reads two different
answers.

The exam gives you such a story and asks for its name. The name does not come from the damage. It comes from **what the person wanted to do**.

- They wanted to **change** a fact and now rows disagree: update anomaly.
- They wanted to **add** a fact and the table asks for more than they know: insertion anomaly.
- They wanted to **remove** a fact and lost a second one: deletion anomaly.

:::machine{#fig-which spec="dbms-07-which" depth="quick"}
:::

:::note{#rule-copies title="Rule: how many cells are copies" depth="quick"}
$$\text{copies} = (n - k) \cdot m$$

A table has $n$ rows. In the column that a fact is about stand $k$ different values, and the fact fills $m$ columns. Each value needs one row to tell its fact, and all other rows repeat
it. With $n = k$ there are no copies.
:::

::::example{#ex-count level="medium" title="Count the copied cells" depth="quick"}
The booking sheet has 10 rows. Its tickets belong to 6 passengers: one has 3 tickets, two have 2, three have 1. Each row also has the `pname` and the `phone` of its passenger. How many
cells only repeat what another row says?

:::step{why="These are the rows, and the different passengers in them."}
$n = 10$, $k = 6$
:::

:::step{why="A passenger tells two columns: pname and phone."}
$m = 2$
:::

:::step{why="Each passenger needs one row for their facts. The others repeat them."}
$(10 - 6) \cdot 2 = 8$
:::

:::step{why="Count per passenger: 3 tickets make 2 repeats, 2 tickets make 1, one ticket makes none."}
$2 \cdot 2 + (1 + 1) \cdot 2 + 0 = 8$, the same
:::

:::answer
**8 cells**.
:::
::::

**Spot it:** “redundancy”, “inconsistent after an update”, “cannot be stored until”, “information is lost when the last … is deleted”.

:::trick{#trick-verb title="Read the verb, not the damage" depth="quick"}
Look for the verb of what the person **wanted**: change, add or remove. It names the anomaly.


- **Works when:** the story says what somebody tried to do.
- **Fails when:** you go by the result. “After a delete a fact is missing” is a deletion anomaly, but “a fact is missing because it could not be entered” is an insertion anomaly.
- **Example:** “A room without students cannot get a warden.” Somebody wants to add: insertion.
:::

:::trick{#trick-about title="Ask what the column is about" depth="quick"}
For each column say: “this is about …”. If that is only a part of the key, or a column outside it, the fact repeats.


- **Works when:** several rows can share that value.
- **Fails when:** the value can never come twice. If a passport number is about the person, and each person has one row, nothing repeats.
- **Example:** in `booking(seat, flight, from)` the city `from` is about the flight, and a flight has many seats.
:::

::::example{#ex-branch view="row" level="easy" title="A branch moves" adds="the fact can hang on a column outside the key" depth="quick"}
`account(acc, branch, city)` has the key `acc`. Branch B1 has 3 accounts and moves to Delhi. How many rows must change, and what happens if one is forgotten?

:::step{why="The city is about the branch, and B1 stands in three rows."}
3 rows
:::

:::step{why="Two rows of one branch would then name two cities."}
The table contradicts itself.
:::

:::answer
**3 rows**, and a forgotten one is an **update anomaly**.
:::

:::machine{#fig-x-branch spec="dbms-07-ex-branch" depth="quick"}
:::
::::

::::example{#ex-loan view="row" level="medium" title="A copy that nobody borrowed" adds="one table can have two anomalies for one reason" depth="quick"}
`loan(copy, day, book)` has the key `copy, day`. A copy always holds the same book. The library buys copy K3 of “Botany”. Can it be stored? And what is lost when the only loan of
K2 is deleted?

:::step{why="A row needs a day, and `day` is part of the key."}
K3 cannot be stored before somebody borrows it: insertion anomaly.
:::

:::step{why="That row was the only one that said which book K2 is."}
The book of K2 is lost: deletion anomaly.
:::

:::answer
**No**, and **the book of K2**. Both go away with a table `copy(copy, book)`.
:::

:::machine{#fig-x-loan spec="dbms-07-ex-loan" depth="quick"}
:::
::::

::::example{#ex-copies view="row" level="gate" title="Seats and flights" adds="the count without looking at single rows" depth="quick"}
`booking(seat, flight, from, to)` holds 5 rows for 2 flights. A flight has one start and one goal. How many cells are copies? How many cells are there after the table is cut into two?

:::step{why="5 rows, 2 flights, 2 columns about the flight."}
$(5 - 2) \cdot 2 = 6$ copies
:::

:::step{why="`booking(seat, flight)` keeps all 5 rows, `flight(flight, from, to)` has 2."}
$5 \cdot 2 + 2 \cdot 3 = 16$ cells
:::

:::answer
**6 copies**, and **16 cells** in place of 20. The 6 copies go, and the 2 flight numbers are written once more.
:::

:::machine{#fig-x-copies spec="dbms-07-ex-copies" depth="quick"}
:::
::::

::::example{#ex-no-copy view="row" level="gate" title="It repeats, and it is no redundancy" adds="equal values are not always one fact" depth="quick"}
`enrolled(roll, course_id, marks)` has the key `roll, course_id`. In a large year the value C1 stands in 40 rows, and the mark 90 in 3 rows. Is any of this redundant?

:::step{why="Each C1 belongs to another student. Strike one, and you no longer know who takes C1."}
C1 is needed in every row.
:::

:::step{why="No other column tells the mark, so no row can guess it from another one."}
The three 90s are three facts.
:::

:::answer
**No.** A cell is redundant only when the **other rows already tell** its value.
:::
::::

:::practice{id="nx-dbms-07-01-q01" view="row" title="A teacher without a course" depth="quick"}
:::
:::practice{id="nx-dbms-07-01-q02" view="row" title="Count the cells to change" depth="quick"}
:::
:::practice{id="nx-dbms-07-01-q03" view="row" title="What is lost?" depth="quick"}
:::
:::practice{id="nx-dbms-07-01-q04" view="row" title="Which statements about redundancy?" depth="quick"}
:::
:::practice{id="nx-dbms-07-01-q05" view="row" title="Cells saved by a cut" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- Redundancy: a cell whose value other rows already tell. Its number is $(n - k) \cdot m$.
- Update anomaly: one fact, many rows to change. Insertion: a fact without a row. Deletion: two facts in one row.
- The name comes from what you wanted to do.
- The cause: a column that is about something else than the whole key.
- The cure: a table of its own for that fact, with the shared column as the way back.
:::

Next: the exact form of “this column is about that one”, the functional dependency.
