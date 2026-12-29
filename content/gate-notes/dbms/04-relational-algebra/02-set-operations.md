---
id: set-operations
subject: dbms
chapter: relational-algebra
title: "Union, difference, intersection and rename"
order: 2
prerequisites: []
pyq_topics: [db/ra]
est_minutes: 32
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every result, count and equivalence is worked out from the definitions by _checks/dbms/ch04_lessons.py, ch04_tricks.py and ch04_practice.py."
  - "GATE past questions with their official or proved keys, checked by _checks/dbms/ch04_tricks.py."
  - "The definitions checked against Silberschatz, Korth and Sudarshan, Database System Concepts, and Elmasri and Navathe, Fundamentals of Database Systems (relational algebra, set operations and rename)."
updated: "2026-12-26"
---

Two trains leave Delhi: the Aravalli Express and the Sabarmati Mail. “Who has booked both? Who only the first?” Each train has its passenger list, and both lists look the same: a number and a name. So you only have to compare rows.

:::why{#why}
- **The problem:** Some questions put whole answers against each other: in this list **or** that one, in this one **but not** in that one.
- **The obvious way:** Use $\sigma$ with a clever test.
- **Where it hurts:** $\sigma$ sees one row at a time. “This row is not in the other list” needs the other list.
- **The idea:** A relation is a set of rows, so use what you know about sets: $\cup$, $\cap$ and $-$. The two tables only need the same shape.
:::

:::terms{#terms}
- **Union $r \cup s$:** Rows that are in $r$, in $s$, or in both. Each once.
- **Difference $r - s$:** Rows of $r$ that are not in $s$.
- **Intersection $r \cap s$:** Rows that are in both.
- **Union compatible:** Same number of columns, and the same kind of values column by column. The names may differ.
- **Rename $\rho$ (rho):** $\rho_{e}(r)$ is the table $r$ under the name $e$.
:::

## Lay one list beside the other

Take the first row of the left list. Is the same row anywhere in the right list? The three operators ask the same thing and only decide differently.

:::machine{#fig-set-walk spec="dbms-04-set-walk" depth="quick"}
:::

- Rows are compared **whole**. The same name with another number is another row.
- $\cup$ and $\cap$ do not care which list comes first. The difference does: $r - s$ and $s - r$ have no row in common.
- The columns of the result take the names of the first table.

## Two names for one table

Now a question about one table: which two passengers have the same name? You need two fingers, one on each passenger. But both fingers move in the same table, so `name` would mean two things.

1. Give the table two names: $\rho_{p_1}(passenger)$ and $\rho_{p_2}(passenger)$. No row is copied anywhere, you only talk about two readers.
2. Now $p_1.name$ and $p_2.name$ are different columns, and a test can compare them.
3. Pair the rows of the two with $\times$. The next lesson looks at it closely; here it means “every row beside every row”.

$\rho$ can also give new names to columns: $\rho_{s(a, b)}(r)$ calls the table $s$ and its columns $a$ and $b$. You need that when two tables must get the same column names.

:::intuition{#picture title="Keep this picture" depth="quick"}
Two sheets of glass with names on them. $\cup$ is everything you see through both. $\cap$ is what lies exactly on top of each other. $-$ is what is left on the first sheet when you wipe off whatever the second one covers.
:::

:::world{#world}
- **SQL:** `UNION`, `INTERSECT` and `EXCEPT` are these three. They remove copies, and `UNION ALL` does not.
- **Comparing two backups:** Take the rows that are only in the old one and the rows that are only in the new one. If both are empty, nothing changed.
- **Finding double entries:** The same customer twice, under two numbers: a table paired with itself.
:::

## One operator from the others

**Picture it:** you have the Aravalli list and only one tool, an eraser that wipes from one list what stands in another. How do you find the passengers of both trains? Wipe twice: find those who are **only** on it, then wipe exactly these.

:::machine{#fig-set-twice spec="dbms-04-set-twice" depth="quick"}
:::

:::note{#rule-intersection title="Rule: ∩ is not a basic operator" depth="quick"}
$$r \cap s \;=\; r - (r - s) \;=\; s - (s - r) \;=\; r \bowtie s$$

The last form needs the same column names on both sides. Then the join compares every column, and only equal rows can meet.
:::

:::note{#rule-set-sizes title="Rule: how many rows" depth="quick"}
$$|r \cup s| = |r| + |s| - |r \cap s| \qquad |r - s| = |r| - |r \cap s|$$

$r \cap s$ has at least 0 and at most $\min(|r|, |s|)$ rows. Everything else follows from its size.
:::

::::example{#ex-both-lists level="easy" title="Work out r − (r − s)" depth="quick"}
Two lists of passenger numbers: $r = \{1, 2, 3, 5\}$ and $s = \{3, 6\}$. What is $r - (r - s)$?


:::step{why="The bracket first: what is only in $r$?"}
$r - s = \{1, 2, 5\}$
:::

:::step{why="Take these away from $r$."}
$\{3\}$
:::

:::answer
$\{3\} = r \cap s$. The 6 never played a part: it is not in $r$.
:::
::::

**Spot it:** “using only …”, “equivalent to $R \cap S$”, “which operator is redundant”, or a join that compares **all** columns.

:::trick{#trick-only-then-not title="“Both” is “not only”" depth="quick"}
In both means: in $r$, and not **only** in $r$. Write “only in $r$” as $r - s$ and put it behind a minus.


- **Works when:** you have $-$ and the two tables have the same shape.
- **Fails when:** you write $(r \cup s) - (r - s)$. That wipes only one side, and what is left is all of $s$.
- **Example:** $r - (r - s)$ has two operators, and one operator from $\{\cup, -\}$ is never enough.
:::

:::trick{#trick-three-areas title="Two circles, three areas" depth="quick"}
Draw two circles and call the areas $a$ (only $r$), $b$ (both), $c$ (only $s$). Every set expression is a choice of these areas.


- **Works when:** only $\cup$, $\cap$ and $-$ are used. If two expressions choose the same areas, they are equal.
- **Fails when:** a $\pi$ stands in between. It can make rows from different areas equal.
- **Example:** $(r - s) \cup (s - r)$ is $a$ and $c$.
:::

::::example{#ex-exactly-one view="row" level="easy" title="In exactly one list" adds="both differences together" depth="quick"}
$a = \{1, 2, 3, 5\}$ and $b = \{3, 6\}$. Who stands in exactly one of the two?


:::step{why="Only in $a$."}
$\{1, 2, 5\}$
:::

:::step{why="Only in $b$."}
$\{6\}$
:::

:::answer
$(a - b) \cup (b - a) = \{1, 2, 5, 6\}$, which is also $(a \cup b) - (a \cap b)$.
:::

:::machine{#fig-set-x-sym spec="dbms-04-set-x-sym" depth="quick"}
:::
::::

::::example{#ex-order view="row" level="medium" title="Do the brackets matter?" adds="− is not associative" depth="quick"}
Is $r - (s - t)$ the same as $(r - s) - t$?


:::step{why="In the first, a row of $t$ is **saved** from being taken away by $s$."}
In the second, $t$ takes away more.
:::

:::step{why="Try 1 in all three tables."}
first form: 1 stays; second form: 1 goes
:::

:::answer
**No.** $(r - s) - t$ equals $r - (s \cup t)$.
:::

:::machine{#fig-set-x-order spec="dbms-04-set-x-order" depth="quick"}
:::
::::

::::example{#ex-set-bounds view="row" level="gate" title="Smallest and largest" adds="all sizes from the size of ∩" depth="quick"}
$r$ has 12 rows, $s$ has 8, and they are union compatible. How many rows can $r \cup s$ and $r - s$ have?


:::step{why="The two share $x$ rows."}
$0 \le x \le 8$
:::

:::step{why="$|r \cup s| = 20 - x$"}
from 12 to 20
:::

:::step{why="$|r - s| = 12 - x$"}
from 4 to 12
:::

:::answer
**12 to 20, and 4 to 12.** Both ends are reached by the same $x$: more in common means less in both.
:::
::::

:::pyq{id="cse-1998-a-33" view="row" title="A join that compares everything" tests="rule-intersection" depth="quick"}
:::
:::pyq{id="cse-1994-a-3-8" view="row" title="Intersection with two operators" tests="trick-only-then-not" depth="quick"}
:::

:::practice{id="nx-dbms-04-02-q01" view="row" title="Size of a double difference" depth="quick"}
:::
:::practice{id="nx-dbms-04-02-q02" view="row" title="Which ones are the intersection?" depth="quick"}
:::

## Two, but not the same: self-pairs

**Picture it:** you look for namesakes in the passenger list. Your left finger rests on Ravi, and the right one goes down the same list. It finds Ravi: another Ravi, or
the **same row** again? The names cannot tell. The key can.

:::machine{#fig-set-self spec="dbms-04-set-self" depth="quick"}
:::

:::note{#rule-self-pair title="Rule: a pair inside one table" depth="quick"}
$$\sigma_{e_1.x = e_2.x \;\wedge\; e_1.key \ne e_2.key}(\rho_{e_1}(r) \times \rho_{e_2}(r))$$

The first test says what the two rows share. The second says that they are **two** rows. With $<$ instead of $\ne$ each pair stands there once instead of twice.
:::

::::example{#ex-namesakes level="medium" title="Which names stand twice?" depth="quick"}
$passenger(pid, name)$ holds $(1, Asha)$, $(2, Ravi)$, $(3, Meera)$ and $(6, Ravi)$. How many of the 16 pairs pass both tests, and what is left after $\pi_{p_1.name}$?


:::step{why="Same name."}
Each row with itself, and the two Ravis with each other: $4 + 2 = 6$
:::

:::step{why="Different number."}
The 4 pairs with themselves go. 2 are left.
:::

:::step{why="$\pi_{p_1.name}$"}
Ravi, Ravi
:::

:::answer
**2 pairs, one name:** Ravi.
:::
::::

**Spot it:** “more than once”, “the same … as another”, “two different …”, or one table that stands twice in the expression under two names.

:::trick{#trick-two-tests title="One test to match, one to differ" depth="quick"}
Say the question with two people: “$e_1$ and $e_2$ have the same …, and they are not the same person”. Each half is one test, and the second half uses the key.


- **Works when:** rows are told apart by a key.
- **Fails when:** you forget the second half. Then every row pairs with itself and the answer is **everybody**.
- **Example:** Names that stand twice: $e_1.name = e_2.name \wedge e_1.regno \ne e_2.regno$.
:::

::::example{#ex-same-pay view="row" level="easy" title="Two trains, one price" adds="< gives each pair once" depth="quick"}
Trains 29101 and 29102 cost 540 rupees, train 29205 costs 1180. Which pairs of trains cost the same?


:::step{why="Same amount, and the first number before the second."}
29101 and 29102
:::

:::step{why="With $\ne$ the pair 29102 and 29101 would stand there too."}
2 rows
:::

:::answer
**One pair:** (29101, 29102).
:::

:::machine{#fig-set-x-pay spec="dbms-04-set-x-pay" depth="quick"}
:::
::::

::::example{#ex-once view="row" level="medium" title="Names that stand only once" adds="“once” is “all” minus “twice”" depth="quick"}
Write a query for the names that exactly one of the four passengers has.


:::step{why="Names that stand twice are the self-pairs."}
{Ravi}
:::

:::step{why="All names."}
{Asha, Ravi, Meera}
:::

:::step{why="Take the first from the second."}
a difference
:::

:::answer
$\pi_{name}(passenger) - \pi_{p_1.name}(\dots) = \{Asha, Meera\}$. A single $\sigma$ cannot do it: “no other row” is not visible in one row.
:::

:::machine{#fig-set-x-once spec="dbms-04-set-x-once" depth="quick"}
:::
::::

::::example{#ex-forgotten view="row" level="gate" title="What if one test is missing?" adds="what each of the two tests is there for" depth="quick"}
On the same four passengers, what does $\pi_{p_1.name}$ return when only $p_1.name = p_2.name$ is tested? And when only $p_1.pid \ne p_2.pid$ is?


:::step{why="Only the name: every row has itself as a partner."}
all names
:::

:::step{why="Only the number: every row has some other row."}
all names again
:::

:::answer
**Three names both times.** The two wrong queries look different and fail in the same way.
:::
::::

:::pyq{id="cse-2001-b-69-a" view="row" title="Names that appear more than once" tests="trick-two-tests" depth="quick"}
:::

:::practice{id="nx-dbms-04-02-q03" view="row" title="Count the self-pairs" depth="quick"}
:::

## At least k of something

**Picture it:** a guard has to report every city with at least three passengers. The guard cannot count. But the guard has fingers: if three fingers fit on
three different passengers of one city, that is enough.

:::machine{#fig-set-fingers spec="dbms-04-set-fingers" depth="quick"}
:::

:::note{#rule-at-least-k title="Rule: k rows need k copies" depth="quick"}
$$\text{at least } k \text{ rows of one group} \;\Rightarrow\; k \text{ copies of the table},\; k - 1 \text{ products}$$

The test says that all copies have the same group, and that their keys are different: $e_1.key < e_2.key < \dots < e_k.key$.
:::

:::proof{#why-k of="Why fewer products can never do it" depth="deep"}
Take an expression with $\sigma$, $\pi$, $\rho$ and $m$ products. It reads $m + 1$ tables, so each row of its answer is made from **at most $m + 1$ rows**.

Suppose it answers “at least $k$” with only $m = k - 2$ products. Take a city with exactly $k$ persons. It is in the answer because of at most $k - 1$ rows. Delete the other persons. The same $k - 1$ rows are still there, so the city is **still** in the answer, although only $k - 1$ persons are left. That is wrong.
:::

::::example{#ex-two-bookings level="medium" title="At least two bookings" depth="quick"}
$booking(pnr, pid, train\_no)$ has the key $pnr$. Write “passengers with at least two bookings”.


:::step{why="Two fingers in one table."}
$\rho_{a}(booking) \times \rho_{b}(booking)$
:::

:::step{why="The same passenger, two different rows."}
$a.pid = b.pid \wedge a.pnr < b.pnr$
:::

:::step{why="Report the passenger."}
$\pi_{a.pid}$
:::

:::answer
**One product** is enough:

$$\pi_{a.pid}(\sigma_{F}(\rho_{a}(booking) \times \rho_{b}(booking)))$$

$F$ is the test of the second step.
:::
::::

**Spot it:** “at least 3”, “two or more”, “minimum number of cross products”, with no counting operator allowed.

:::trick{#trick-fingers title="Count the fingers, subtract one" depth="quick"}
“At least $k$” needs $k$ fingers, so $k$ copies and $k - 1$ signs $\times$ between them.


- **Works when:** only $\sigma$, $\pi$, $\rho$ and $\times$ are allowed, and the answer needs no other table.
- **Fails when:** the group must come from a second table, for example its name. Then one more $\times$ is needed for that table.
- **Example:** At least 3 persons in a city: 3 copies of $Person$, 2 products.
:::

:::trick{#trick-chain-less title="Use <, not ≠" depth="quick"}
$e_1.key < e_2.key < e_3.key$ makes all three different with two tests. With $\ne$ you need all three pairs.


- **Works when:** the key has an order, as numbers and texts do.
- **Fails when:** you write $e_1 \ne e_2 \wedge e_2 \ne e_3$ and stop. The third finger may stand on the first row again.
- **Example:** For $k = 4$ the chain has 3 tests, and $\ne$ needs 6.
:::

::::example{#ex-popular view="row" level="easy" title="Trains with two bookings or more" adds="the group is the train, the finger the booking" depth="quick"}
The six trains have 4, 3, 2, 2, 1 and 1 bookings. What does the query with two copies return, and what if there are three copies?


:::step{why="Two fingers fit wherever 2 or more rows stand."}
29101, 29205, 29311, 29417
:::

:::step{why="Three fingers."}
29101, 29205
:::

:::answer
**4 trains, then 2.** Set the copies to 3 to see it.
:::

:::machine{#fig-set-x-two spec="dbms-04-set-x-two" depth="quick"}
:::
::::

::::example{#ex-exactly-two view="row" level="medium" title="Exactly two" adds="“exactly” is a difference of two “at least”" depth="quick"}
Which trains have exactly two bookings?


:::step{why="At least two."}
{29101, 29205, 29311, 29417}
:::

:::step{why="At least three."}
{29101, 29205}
:::

:::step{why="Exactly two means at least two, but not at least three."}
a minus
:::

:::answer
**{29311, 29417}.** Without $-$ this cannot be written: adding a booking can throw a train out of the answer, and $\sigma$, $\pi$, $\times$ never lose a row when a table grows.
:::

:::machine{#fig-set-x-exactly spec="dbms-04-set-x-exactly" depth="quick"}
:::
::::

::::example{#ex-at-most view="row" level="gate" title="At most two persons" adds="“at most” starts from everybody" depth="quick"}
$Person(pid, city)$. Write “cities with at most 2 persons”. Which cities can never appear?


:::step{why="The opposite is “at least 3”."}
3 copies, 2 products
:::

:::step{why="Take it from all cities the table knows."}
$\pi_{city}(Person) - \pi_{p_1.city}(\dots)$
:::

:::answer
**One difference and 2 products.** A city without any person is not in $Person$, so the query cannot report it, although 0 is at most 2.
:::
::::

:::pyq{id="cse-2024-2-cs-35" view="row" title="How many products for three persons?" tests="trick-fingers,why-k" depth="quick"}
:::

:::practice{id="nx-dbms-04-02-q04" view="row" title="Four different items" depth="quick"}
:::
:::practice{id="nx-dbms-04-02-q05" view="row" title="Two ≠ where three are needed" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- $\cup$, $\cap$ and $-$ compare whole rows of two tables with the same shape.
- $r \cap s = r - (r - s)$. The basic operators are $\sigma, \pi, \times, \cup, -$ and $\rho$.
- All sizes follow from $|r \cap s|$.
- $\rho$ gives one table two names, so that its rows can meet.
- A self-pair needs two tests: what is the same, and that the rows are two.
- At least $k$: $k$ copies, $k - 1$ products. Exactly $k$: a difference of two.
:::

Next: what happens when two tables of different shape meet, and how many rows come out.
