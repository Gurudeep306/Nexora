---
id: referential-actions
subject: dbms
chapter: relational-model
title: "Referential actions: cascade and set null"
order: 4
prerequisites: []
pyq_topics: [db/ra, db/sql]
est_minutes: 26
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every statement with a number, every example and every trick is worked out by _checks/dbms/ch03_lessons.py, ch03_tricks.py and ch03_practice.py."
  - "GATE past questions with their official or proved keys, checked by _checks/dbms/ch03_tricks.py."
  - "The actions checked against the SQL standard as described in the PostgreSQL documentation (foreign keys, ON DELETE and ON UPDATE) and Silberschatz, Korth and Sudarshan, Database System Concepts (cascading actions in referential integrity)."
updated: "2026-12-26"
---

A passenger closes the account. The saved cards go too. The payments must stay: the tax office wants them for years. The reviews of old trips may stay, without a name. One delete, three foreign keys, three different wishes.

:::why{#why}
- **The problem:** A row shall go, but other rows point at it.
- **The obvious way:** Refuse the delete. The user must first delete all rows that point at it.
- **Where it hurts:** These rows have rows that point at them as well. By hand, that is a long hunt.
- **The idea:** Write down **for each foreign key** what shall happen to the pointing rows. Then the DBMS does the hunt.
:::

:::terms{#terms}
- **Referential action:** What happens to the pointing rows when the row they point at is deleted or its key changes.
- **Restrict, no action:** The change is refused. This is what you get when nothing is declared.
- **Cascade:** The pointing rows are deleted too. On an update they take the new value.
- **Set null:** The foreign key becomes NULL. The rows stay.
- **Set default:** The foreign key takes a fixed value that must exist.
:::

## One delete, three answers

Choose an action and delete the same row again.

:::machine{#fig-three spec="dbms-03-three" depth="quick"}
:::

- **Cascade** can go on: a deleted booking is pointed at by rows of `payment`. Here five rows vanish with one passenger, money included.
- **Set null** stops at once. The row stays with its key, so nobody behind it notices anything. The column must allow NULL for it.
- **Restrict** changes nothing at all if anyone points at the row.

## The action belongs to the arrow

It is written at the **foreign key**, in the pointing table. Two arrows to one table can have different actions.

1. **Read the direction.** “T2.S references T1.P on delete set null” speaks of what happens to **T2** when a row of **T1** is deleted.
2. **Deleting a pointing row does nothing.** Nobody loses a target.
3. **Delete and update have separate actions.** A key change often cascades even where a delete is refused.

:::machine{#fig-mixed spec="dbms-03-mixed" depth="quick"}
:::

:::note{#note-restrict title="Restrict and no action" depth="quick"}
Both refuse. “Restrict” checks at once, “no action” checks at the end of the statement, or later if declared so. In exam questions they give the same result unless the text says more.
:::

:::intuition{#picture title="Keep this picture" depth="quick"}
A row of people, each with a hand on the shoulder of another. With cascade, whoever loses the shoulder sits down too, and then those behind them. With set null, they put the hand in the pocket and stay.
:::

:::world{#world}
- **Cascade is quick and dangerous:** One wrong delete of a customer can remove years of orders. Many teams allow it only for parts that mean nothing alone, such as lines of an order.
- **Weak entity sets** want cascade: a seat without its train has no name. In the train bookings `seat` is the only table that cascades.
- **SQL:** The actions are written behind the foreign key as `on delete` and `on update`. The SQL lesson on creating tables has them.
:::

## What else is deleted?

**Picture it:** a small table is given in which one column points at another column of the same table. One row is deleted, with cascade. The options are lists of rows.

The danger is to follow the arrows the wrong way: from the deleted row to the row **it** points at. That one stays. You want those that point at the **deleted** row.

:::machine{#fig-wave spec="dbms-03-wave" depth="quick"}
:::

:::note{#rule-cascade title="Rule: the wave" depth="quick"}
1. Write the **key** of the deleted row on a list.
2. Find rows whose **foreign key** is on the list, and whose arrow says cascade. Write their keys on the list.
3. Repeat until nothing new comes. Rows with set null only lose their value.
4. If a restricting arrow still points at a listed row from a row that stays, **nothing** is deleted.
:::

::::example{#ex-comments level="medium" title="Replies under a comment" depth="quick"}
comment(cno, reply_to): (1, NULL), (2, 1), (3, 1), (4, 2), (5, 4), (6, 3). reply_to points at cno, on delete cascade. Comment 2 is deleted. Which rows go too?

:::step{why="Look for reply_to = 2."}
Comment 4 goes. List: 2, 4
:::

:::step{why="Look for reply_to = 4."}
Comment 5 goes. List: 2, 4, 5
:::

:::step{why="Nobody has reply_to = 5."}
The wave ends.
:::

:::answer
**(4, 2) and (5, 4).** Comment 1 stays: 2 pointed at it, not the other way round.
:::
::::

**Spot it:** “on delete cascade”, “additional records”, “to preserve referential integrity”, “set NULL”.

:::trick{#trick-key-to-foreign title="Key left, foreign key right" depth="quick"}
Always go from a **key** to the same number in the **foreign key** column. Circle the key of the deleted row, look for it in the other column, circle the keys of the rows found, and so on.

- **Works when:** all arrows on the way say cascade.
- **Fails when:** an arrow says set null. The wave ends there, and the row is not deleted.
- **Example:** (2, 4) is deleted: look for 2 in the second column, not for 4.
:::

:::trick{#trick-first-arrow title="Look at the first arrow only" depth="quick"}
Ask first: who points at the **deleted row**, and what does **that** arrow say? If set null, 0 more are deleted, whatever the rest says.

- **Works when:** only one arrow points at the table of the deleted row.
- **Fails when:** it also points at itself, or a third table points at it. Then follow these arrows too.
- **Example:** T2 points at T1 with set null. Delete from T1: T2 loses values, not rows.
:::

::::example{#ex-manager view="row" level="easy" title="Who goes with the manager?" adds="the row itself is not counted as additional" depth="quick"}
emp(emp, boss): (1, NULL), (2, 1), (3, 1), (4, 2), (5, 4), (6, 3), on delete cascade. How many **additional** rows go when 2 is deleted?

:::step{why="Look for boss = 2."}
Employee 4 goes.
:::

:::step{why="Look for boss = 4."}
Employee 5 goes.
:::

:::step{why="Nobody has boss = 5."}
The wave ends.
:::

:::answer
**2** additional rows.
:::

:::machine{#fig-x-manager spec="dbms-03-ex-manager" depth="quick"}
:::
::::

::::example{#ex-ring view="row" level="medium" title="A ring of rows" adds="the wave can come back to its start" depth="quick"}
R(K, F): (1, 2), (2, 3), (3, 1), (4, 2), (5, 5), on delete cascade. Delete (3, 1). What is left?

:::step{why="Look for F = 3."}
Row 2 goes.
:::

:::step{why="Look for F = 2."}
Rows 1 and 4 go.
:::

:::step{why="F = 1 is only in row 3, which is gone already. F = 4 is nowhere."}
The wave ends.
:::

:::answer
Only **(5, 5).** Three additional rows went. A row on the list is never added twice, so the wave ends.
:::

:::machine{#fig-x-ring spec="dbms-03-ex-ring" depth="quick"}
:::
::::

::::example{#ex-new-key view="row" level="medium" title="The key itself changes" adds="update cascade passes on only the changed key" depth="quick"}
student.dept_id points at department, on update cascade. club.roll points at student. CS becomes CSE. Which rows change?

:::step{why="They hold the old value CS."}
Students 1 and 2 become CSE.
:::

:::step{why="roll, the key of student, is the same."}
Nothing goes on to `club`.
:::

:::answer
**Two student rows.** `club` notices nothing. A cascade of updates goes on only where a **key** changed.
:::

:::machine{#fig-x-new-key spec="dbms-03-ex-new-key" depth="quick"}
:::
::::

::::example{#ex-stopped view="row" level="gate" title="A restrict behind a cascade" adds="one refusal undoes all" depth="quick"}
orders points at customer with cascade. invoice points at orders with restrict. Customer c1 has the orders 1 and 2, and an invoice exists for order 2. Delete c1. What happens?

:::step{why="They point at customer c1 with cascade."}
Orders 1 and 2 would go.
:::

:::step{why="An invoice points at order 2 with restrict."}
The delete is refused.
:::

:::answer
**Nothing is deleted**, not even order 1. A statement works as a whole or not at all.
:::

:::machine{#fig-x-stopped spec="dbms-03-ex-stopped" depth="quick"}
:::
::::

::::example{#ex-chain-of-numbers view="row" level="gate" title="Which rows can go?" adds="an inequality passes along the chain" depth="quick"}
step(low, high) with low < high in each row. low is the key, high points at low of the same table, on delete cascade. (x, y) is deleted. Can a row (z, w) with z > x go too?

:::step{why="Rows that point at x go, and in each row low < high."}
The first rows have high = x and low < x.
:::

:::step{why="The next rows point at these smaller numbers."}
For them $w < x$ and $z < x$.
:::

:::answer
**No.** Every further row has $z < x$. The wave runs to smaller numbers only.
:::
::::

:::pyq{id="cse-2017-2-cs-19" view="row" title="Two tables that point at each other" tests="trick-first-arrow" depth="quick"}
:::
:::pyq{id="cse-2005-cs-76" view="row" title="A wave in one table" tests="trick-key-to-foreign" depth="quick"}
:::
:::pyq{id="cse-2001-a-50" view="row" title="Greater than or equal" tests="ex-chain-of-numbers" depth="quick"}
:::

:::practice{id="nx-dbms-03-04-q01" view="row" title="Count the wave" depth="quick"}
:::
:::practice{id="nx-dbms-03-04-q02" view="row" title="Set null in the middle" depth="quick"}
:::
:::practice{id="nx-dbms-03-04-q03" view="row" title="The wrong direction" depth="quick"}
:::
:::practice{id="nx-dbms-03-04-q04" view="row" title="What can be said about the actions?" depth="quick"}
:::
:::practice{id="nx-dbms-03-04-q05" view="row" title="A key change" depth="quick"}
:::


:::summary{#summary title="On one screen"}
- The action belongs to the foreign key and says what happens to the **pointing** rows.
- Restrict or no action: refused. Cascade: they go too. Set null: they stay, with NULL.
- The wave: key of the deleted row, find it in the foreign key column, take those keys, repeat.
- Set null ends the wave. A restrict on the way undoes everything.
- Deleting a pointing row never touches its target.
- An update goes on only where a key has changed.
:::

Tables, keys, arrows and a wave: this is the whole relational model in one piece.

:::machine{#fig-scene spec="dbms-03-scene" depth="quick"}
:::

Next: the tables keep their word. How do you ask them something? The next chapter has the operators of relational algebra.
