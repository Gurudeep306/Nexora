---
id: keys
subject: dbms
chapter: relational-model
title: "Keys: how to name a row"
order: 2
prerequisites: []
pyq_topics: [db/normalization]
est_minutes: 28
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every statement with a number, every example and every trick is worked out by _checks/dbms/ch03_lessons.py, ch03_tricks.py and ch03_practice.py."
  - "GATE past questions with their official or proved keys, checked by _checks/dbms/ch03_tricks.py."
  - "Primary keys after E. F. Codd, A Relational Model of Data for Large Shared Data Banks, 1970 (https://web.eecs.umich.edu/~michjc/eecs584/Papers/codd_1970.pdf)."
  - "And after the PostgreSQL documentation, Constraints (https://www.postgresql.org/docs/current/ddl-constraints.html)."
updated: "2026-12-29"
---

“Please send Ravi Kumar’s ticket again.” The clerk looks, and there are two passengers called Ravi Kumar. Which one?

A table has no first or third row, so there is only one way to point at a row: say enough of its values that no other row fits.

:::why{#why}
- **The problem:** Rows have no place and no number. How do you say which row you mean?
- **The obvious way:** Give all its values. That works, because no two rows are equal.
- **Where it hurts:** It is long, and it breaks when a phone number changes.
- **The idea:** Find a **small** set of attributes that never repeats, and let everybody use it.
:::

:::terms{#terms}
- **Superkey:** A set of attributes in which no two tuples ever agree.
- **Candidate key:** A superkey from which nothing can be left out.
- **Primary key:** The candidate key that the designer chose. It may never be NULL.
- **Alternate key:** Any other candidate key.
- **Composite key:** A key of two or more attributes.
- **Prime attribute:** An attribute that is in some candidate key.
:::

## Cover the columns

Here is the test for a key, done by hand. Cover all columns except the ones you want to test. If two rows now look the same, they are no key.

:::machine{#fig-cover spec="dbms-03-cover" depth="quick"}
:::

- `name` fails: there are two called Ravi Kumar.
- `pid` works, and one column has nothing to leave out. It is a candidate key.
- `{pid, name}` works too, but `name` does nothing. It is a superkey, not a candidate key.

## From many to one

The three words are three steps. Each one is picked from the one before.

1. **Superkeys:** everything that tells rows apart. *Too many:* add any attribute to a superkey, and it still is one.
2. **Candidate keys:** the ones with no spare part. There can be several, and they can have different sizes.
3. **Primary key:** one of them, chosen because it is short and never changes.

:::machine{#fig-ladder spec="dbms-03-ladder" depth="quick"}
:::

:::note{#note-smallest title="“Minimal” does not mean “fewest”" depth="quick"}
A candidate key is minimal in the sense that no part can be **left out**. {A} and {B, C} can both be candidate keys of one table, though one has more attributes.
:::

:::intuition{#picture title="Keep this picture" depth="quick"}
Ways to call somebody out of a crowd. “The tall one with the red bag and glasses” may work. A good key is the shortest call to which exactly one person ever turns round.
:::

:::world{#world}
- **Invented keys:** The passenger’s pid, the PNR of a booking, an order number. They mean nothing, so nothing ever makes them change.
- **Real properties as keys:** Email addresses look unique, but people change them and families share them. Many systems store them as an alternate key only.
- **Pairs:** In booking, (train_no, day, seat_no) is unique. This is what stops two people from getting one seat.
:::

## Which sets are keys here?

**Picture it:** you see five rows of a table and are asked which columns form a key **for this instance**, or which value must not stand in a cell.

No meaning is needed, only your eyes. You look for two rows that agree in the columns of the question, and for nothing else. Type your own rows and see what is left.

:::machine{#fig-lab spec="dbms-03-lab" depth="quick"}
:::

:::note{#rule-keys title="Rule: key tests" depth="quick"}
- $K$ is a **superkey** if no two tuples agree on all of $K$.
- $K$ is a **candidate key** if it is a superkey and no part of $K$ is one.
- Every superset of a superkey is a superkey. Every subset of a non-superkey is none.
:::

::::example{#ex-five-rows level="medium" title="All keys of a small instance" depth="quick"}
R(A, B, C) has the rows (1, x, 5), (2, x, 6), (3, y, 5). Which sets are candidate keys of this instance?

:::step{why="A differs everywhere. B repeats x, and C repeats 5."}
Of the single attributes only **A** is a key.
:::

:::step{why="The pairs are (x, 5), (x, 6), (y, 5): all different."}
**BC** is a key.
:::

:::step{why="A is a key alone, so any set with A and more has a spare part."}
There are no other candidate keys.
:::

:::answer
**A and BC.** A key of two attributes can stand beside a key of one.
:::
::::

**Spot it:** “key for this instance”, “X should not be equal to”, “which is NOT a candidate key”, attributes described in words.

:::trick{#trick-only-equal-partner title="Look only at rows that already agree" depth="quick"}
To test a pair (P, Q), first mark the rows with the same P. Only among them can two rows clash, so only there compare Q.

- **Works when:** rows are given.
- **Fails when:** P has a different value everywhere. Then no partner exists, and P alone is a key already.
- **Example:** names Asha, Ravi, Ravi: compare the cities of the two Ravis, and nobody else.
:::

:::trick{#trick-shared-thing title="“Can two rows share it?”" depth="quick"}
For attributes given in words, find a story in which two **different** rows share the value. If the text allows it, it is no key.

- **Works when:** the meaning is described and no rows are given.
- **Fails when:** you ask about the wrong things. Account numbers are unique among **accounts**, but the rows are students, and two may own one account.
- **Example:** phone of the parents in a table of pupils: two children, one phone.
:::

::::example{#ex-room-hour view="row" level="easy" title="A room at an hour" adds="a key can need two attributes" depth="quick"}
A timetable says who teaches in which room at which hour. No room is used twice in one hour. Which set is a key: {room}, {room, hour}, {room, hour, teacher}?

:::step{why="A room is used many times a day."}
{room} is no key.
:::

:::step{why="No room is used twice in one hour."}
{room, hour} is a key.
:::

:::step{why="The teacher can be left out."}
{room, hour, teacher} is only a superkey.
:::

:::answer
**{room, hour}** is the candidate key.
:::

:::machine{#fig-x-room-hour spec="dbms-03-ex-room-hour" depth="quick"}
:::
::::

::::example{#ex-by-hand view="row" level="medium" title="Four attributes, five rows" adds="start with single columns, then pairs" depth="quick"}
Rows of R(A, B, C, D): (1, a, p, 7), (2, a, q, 7), (3, b, p, 8), (4, b, q, 8), (5, a, r, 8). Find all candidate keys of this instance.

:::step{why="B, C and D repeat values."}
Of the single attributes only **A** is a key.
:::

:::step{why="The pairs are ap, aq, bp, bq, ar: all different."}
**BC** is a key.
:::

:::step{why="The pairs are p7, q7, p8, q8, r8: all different."}
**CD** is a key.
:::

:::step{why="a7 stands twice."}
BD is no key.
:::

:::answer
**A, BC and CD.**
:::

:::machine{#fig-x-by-hand spec="dbms-03-ex-by-hand" depth="quick"}
:::
::::

::::example{#ex-supersets view="row" level="gate" title="How many superkeys?" adds="each other attribute may join or not" depth="quick"}
R(K, X, Y) has the only candidate key K. How many superkeys does R have?

:::step{why="Without K nothing tells the rows apart."}
K must be in: 1 way.
:::

:::step{why="X may be in or out, and so may Y."}
$2 \cdot 2 = 4$ ways
:::

:::answer
**4:** K, KX, KY, KXY. With $n$ attributes and one candidate key of $k$ attributes there are $2^{n-k}$. Several keys are counted in the chapter on dependencies.
:::

:::machine{#fig-x-supersets spec="dbms-03-ex-supersets" depth="quick"}
:::
::::

:::pyq{id="cse-2014-2-cs-22" view="row" title="The age that is not allowed" tests="trick-only-equal-partner" depth="quick"}
:::
:::pyq{id="cse-2011-cs-12" view="row" title="A joint bank account" tests="trick-shared-thing" depth="quick"}
:::

:::practice{id="nx-dbms-03-02-q01" view="row" title="Keys of six rows" depth="quick"}
:::
:::practice{id="nx-dbms-03-02-q02" view="row" title="A library card" depth="quick"}
:::
:::practice{id="nx-dbms-03-02-q03" view="row" title="One value is forbidden" depth="quick"}
:::

## What can an instance prove?

**Picture it:** a friend shows you ten rows and says: “All phone numbers are different, so phone is the key.” You look, and it is true: they are all different.

But you were asked about the table for the next ten years, not about ten rows. What has your friend shown, and what not?

:::machine{#fig-promise spec="dbms-03-promise" depth="quick"}
:::

:::note{#rule-instance title="Rule: what rows can say" depth="quick"}
- A key is a promise about **every** legal instance, now and later.
- Two equal values **refute** a key, for ever.
- Different values prove nothing. The meaning must do it.
:::

::::example{#ex-phone-story level="easy" title="What do the rows say?" depth="quick"}
In 200 rows of customer(cid, name, phone) no phone repeats, but one name does. What is certain about phone and name?

:::step{why="It repeats in a legal state."}
name is no key: this is certain.
:::

:::step{why="No phone repeats so far, but one may tomorrow."}
phone may be a key or not.
:::

:::answer
**Only that name is no key.** Whether two customers may share a phone, the shop must say.
:::
::::

**Spot it:** “can you conclude”, “an instance has distinct values”, “must be a key”.

:::trick{#trick-no-is-certain title="Rows can only say no" depth="quick"}
“X is **not** a key” can follow from an instance. “X **is** a key” never can.

- **Works when:** the question speaks of the **schema** or of all instances.
- **Fails when:** the question says “for **this instance**”. Then only the rows count.
- **Example:** one row alone has no repeated value in any column. It would make everything a key.
:::

::::example{#ex-shared-phone view="row" level="easy" title="A phone for each customer" adds="the meaning allows a second one" depth="quick"}
Three customers have three different phones. A fourth one comes and gives the phone of the family, which is there already. Was phone a key before?

:::step{why="The new row breaks no rule of the shop."}
The new state is legal.
:::

:::step{why="Two rows now have the same phone."}
phone is refuted as a key.
:::

:::answer
**No.** It was never a key. It only looked like one.
:::

:::machine{#fig-x-shared-phone spec="dbms-03-ex-shared-phone" depth="quick"}
:::
::::

::::example{#ex-one-row view="row" level="medium" title="A table with one row" adds="no second row, no clash" depth="quick"}
R(A, B, C) has the single row (1, x, 5). Which sets are superkeys of this instance?

:::step{why="Two rows are needed for a clash."}
With one row nothing can clash.
:::

:::step{why="The test only fails when two rows agree."}
Any set of attributes passes it.
:::

:::answer
**Every set.** This shows how little one instance proves.
:::

:::machine{#fig-x-one-row spec="dbms-03-ex-one-row" depth="quick"}
:::
::::

::::example{#ex-what-is-certain view="row" level="gate" title="Which claim is certain?" adds="refuting goes down to subsets" depth="quick"}
In an instance two rows are (1, 4, 6, 2) and (1, 4, 7, 3) for (A, B, C, D). Which is certain for the schema: AB is no key, A is no key, ABC is a key?

:::step{why="The two rows agree in A and in B."}
AB is no superkey.
:::

:::step{why="So they agree in A as well."}
A is no superkey.
:::

:::step{why="They differ in C, and that proves nothing."}
About ABC nothing is known.
:::

:::answer
The first **two** are certain. A clash on a set is a clash on every part of it.
:::
::::

:::pyq{id="cse-1994-a-3-7" view="row" title="Distinct values in one column" tests="trick-no-is-certain" depth="quick"}
:::

:::practice{id="nx-dbms-03-02-q04" view="row" title="What follows from the rows?" depth="quick"}
:::
:::practice{id="nx-dbms-03-02-q05" view="row" title="One more row" depth="quick"}
:::


:::summary{#summary title="On one screen"}
- Superkey: no two tuples agree on it. Candidate key: a superkey with no spare part.
- Primary key: the chosen candidate key, never NULL. The others are alternate keys.
- In given rows, compare only rows that already agree in the other attributes.
- For words, ask: can two different rows share this value?
- One instance can refute a key, never prove one.
:::

Next: a key names a row. So a row in another table can point at it. Who makes sure that it points at something?
