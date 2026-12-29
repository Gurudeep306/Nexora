---
id: granularity
subject: dbms
chapter: crashes-many-users
title: Multiple granularity and intention locks
order: 3
prerequisites: []
pyq_topics: []
est_minutes: 30
difficulty: core
scope: beyond
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every walk is worked out by rules/tree.ts and compared with the rows that two transactions really share, _checks/dbms/ch13_tricks.py and tests/database-concurrency.test.js."
  - "The definitions checked against Gray, Lorie, Putzolu and Traiger, Granularity of Locks and Degrees of Consistency in a Shared Data Base, 1976, and Silberschatz, Korth and Sudarshan, Database System Concepts (multiple granularity)."
updated: "2026-12-29"
---

**Extra: GATE does not ask this.** It explains why one small change can hold up a whole table.

A clerk holds a lock on one row out of ten million. Now somebody wants to lock the whole table. The database has to find out whether any row is locked. Does it look at ten million rows?

:::why{#why}
- **The problem:** Clerks want small locks, reports want large ones. Both work on the same table at the same time.
- **The obvious way:** Let everybody choose. Rows for one, the table for the other.
- **Where it hurts:** The two kinds do not see each other. Before a table lock is granted, every row lock below it would have to be searched for.
- **The idea:** Whoever locks something small leaves a **sign** on everything above it: “I am at work further down”. One look at the top is enough.
:::

:::terms{#terms}
- **Granularity tree:** Database, tables, pages, rows. A lock on an object covers all below it.
- **Intention lock:** The sign on the objects above. It locks nothing by itself.
- **IS:** “Further down I will take S locks.”
- **IX:** “Further down I will take X locks”, and perhaps S locks as well.
- **SIX:** S on all of this object, and IX: “I read everything and change some of it.”
:::

## A sign at every door

$T_1$ changes row 1. On its way down it leaves IX at the database, at the table and at the page. Then it takes X on the row.

- $T_2$ comes and wants to read the whole table. It asks for S at the table and finds the sign there.
- Choose other wishes for $T_2$ and see how far each one gets.

:::machine{#fig-signs spec="dbms-13-signs" depth="quick"}
:::

$T_2$ never looked at a row. If it wants row 6, both signs stand side by side, and the rows decide.

## Down, and up again

1. **Lock only the row.** *Fails:* nobody above notices.
2. **Leave the sign after the row is locked.** *Fails:* for a moment the row is locked without a sign. In this moment a table lock can slip in.
3. **So first the signs, from the root down,** and the row last.
4. **And give back from the leaf up.** Otherwise the sign would be gone while the row is still locked.

:::machine{#fig-leave spec="dbms-13-leave" depth="quick"}
:::

:::intuition{#picture title="Keep this picture" depth="quick"}
A hotel. Whoever works in room 312 hangs a sign at the front door, on floor 3 and on the room. Who wants to close the whole floor reads one sign and need not knock at every room.
:::

:::world{#world}
- **SQL Server, Oracle, MySQL and PostgreSQL** all have such signs on tables. MySQL shows them as IS and IX in its list of locks.
- **Lock escalation:** When a transaction holds thousands of row locks, SQL Server turns them into one table lock.
- **`ALTER TABLE`** needs the whole table. One forgotten open transaction on a single row can keep it waiting.
:::

## May both hold these locks?

**Picture it:** two transactions meet at the same object, the table for example. Each brings one of five signs. May both stand there? You need not learn 25 fields. Ask what each one
does with the **parts**.

- S and X use them **without asking**.
- IS and IX **ask again** at each part.

:::machine{#fig-matrix5 spec="dbms-13-matrix5" depth="quick"}
:::

:::note{#rule-modes title="Rule: which modes go together" depth="quick"}
| | IS | IX | S | SIX | X |
|---|---|---|---|---|---|
| **IS** | yes | yes | yes | yes | no |
| **IX** | yes | yes | no | no | no |
| **S** | yes | no | yes | no | no |
| **SIX** | yes | no | no | no | no |
| **X** | no | no | no | no | no |

Above S or IS there must be at least IS. Above X, IX or SIX there must be **IX** or SIX.
:::

::::example{#ex-walk level="medium" title="Which locks does a clerk need?" depth="quick"}
The tree is database, table, page, row. A clerk changes one row. Which locks are taken, in which order?

:::step{why="The wish is X, so the signs are IX."}
database IX, table IX, page IX
:::

:::step{why="The row comes last."}
row X
:::

:::answer
**Four locks:** IX, IX, IX, X from the top. They go back in the other order.
:::
::::

:::machine{#fig-pairs spec="dbms-13-pairs" depth="quick"}
:::

**Spot it:** “intention locks”, “multiple granularity”, “compatibility matrix with IS, IX, SIX”.

:::trick{#trick-without-asking title="Who does not ask, and who writes?" depth="quick"}
X clashes with all. Others clash if one uses the parts **without asking** (S, SIX) and the other **writes** (IX, SIX).

- **Works when:** two transactions meet at one object.
- **Fails when:** both locks belong to one transaction. Its S and IX make SIX.
- **Example:** IX with IX: both ask, yes. S with IX: no.
:::

:::trick{#trick-only-is title="Learn one column" depth="quick"}
Count what each mode goes with: IS four, IX two, S two, SIX one, X none.

- **Works when:** you check a printed matrix.
- **Fails when:** you need to know which two: IX takes IS and IX, S takes IS and S.
- **Example:** SIX goes with IS only.
:::

::::example{#ex-two-rows view="row" level="easy" title="Two rows of one page" adds="two intentions always go together" depth="quick"}
$T_1$ changes row 1, $T_2$ changes row 2. Both rows lie in page 1. Does anybody wait?

:::step{why="At the database, table and page both have IX."}
IX goes with IX
:::

:::step{why="At the rows they part."}
two different X locks
:::

:::answer
**Nobody waits.** With page locks one of them would.
:::

:::machine{#fig-x-two-rows spec="dbms-13-ex-two-rows" depth="quick"}
:::
::::

::::example{#ex-page-row view="row" level="medium" title="A page against a row" adds="the clash shows at the larger object" depth="quick"}
$T_1$ reads all of page 1 with an S lock. $T_2$ wants to change row 2, which lies in page 1. Where is $T_2$ stopped?

:::step{why="Database and table: IS and IX."}
go together
:::

:::step{why="Page 1: S against IX."}
does not go
:::

:::answer
At the **page**. It never reaches the row.
:::

:::machine{#fig-x-page-row spec="dbms-13-ex-page-row" depth="quick"}
:::
::::

::::example{#ex-six view="row" level="gate" title="Read all, change some" adds="SIX lets single readers in" depth="quick"}
$T_1$ reads the whole table and corrects a few rows: SIX on the table. $T_2$ wants to read row 6. Does it have to wait at the table?

:::step{why="$T_2$ asks for IS at the table."}
IS goes with SIX
:::

:::step{why="At row 6 it asks for S."}
granted, unless $T_1$ is changing this row
:::

:::answer
**No.** With X on the table in place of SIX, $T_2$ would wait at once.
:::

:::machine{#fig-x-six spec="dbms-13-ex-six" depth="quick"}
:::
::::

::::example{#ex-many view="row" level="gate" title="One lock or many?" adds="a coarse lock saves the locks below it" depth="quick"}
A table has 200 pages with 40 rows each. A report reads all rows. How many locks does it take with row locks, and how many with S on the table? The database is the root.

:::step{why="Rows: IS on the database, the table and each page, and S on each row."}
$1 + 1 + 200 + 8000 = 8202$
:::

:::step{why="Table: IS on the database, S on the table."}
2
:::

:::answer
**8,202** or **2**.
:::
::::

:::practice{id="nx-dbms-18-03-q01" view="row" title="The signs above a page" depth="quick"}
:::
:::practice{id="nx-dbms-18-03-q02" view="row" title="Which pairs go together?" depth="quick"}
:::
:::practice{id="nx-dbms-18-03-q03" view="row" title="How many locks?" depth="quick"}
:::
:::practice{id="nx-dbms-18-03-q04" view="row" title="Where does it stop?" depth="quick"}
:::
:::practice{id="nx-dbms-18-03-q05" view="row" title="Two modes in one hand" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- A lock covers everything below its object. An intention lock tells those above that something is locked below.
- Root to leaf for locking, leaf to root for unlocking.
- S needs IS above it, X needs IX.
- Two intentions always go together. X goes with nothing.
- SIX is S and IX together. It goes with IS only.
:::

**Read the originals:** [PostgreSQL, Explicit Locking](https://www.postgresql.org/docs/current/explicit-locking.html); [Gray, Lorie, Putzolu and Traiger, Granularity of Locks and Degrees of Consistency in a Shared Data Base, 1976](https://www.cs.purdue.edu/homes/bb/cs542-20Spr/readings/cc/granularity-locks.pdf).

Next: how real systems recover, with checkpoints that stop nobody.
