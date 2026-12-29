---
id: trick-sheet
subject: dbms
chapter: revision
title: "Every trick, and when it fails"
order: 2
prerequisites: []
pyq_topics: []
est_minutes: 45
difficulty: core
status: published
needs_review: false
sources:
  - "The tricks are collected from the lessons when the notes are built. Each is proved in its own chapter's checks."
updated: "2026-12-29"
---

A table has the dependencies $AB \to C$ and $C \to B$. You know a trick: “in 3NF, so in BCNF as well”. You tick BCNF, and the mark is gone.

The trick is right. You left out its condition: **one candidate key**. This table has two.

So learn each trick together with its condition:

- Read a title and say the **move** aloud.
- Then say **when it fails**. If you cannot, open it.
- Mark it as known or to repeat. This device remembers it, and the next round can show only the ones to repeat.

The tricks of the SQL chapter are here too.

## All tricks

:::tricks{#all only="gate"}
:::

## When a trick fails

**Picture it:** a question looks like one that you have solved ten times. One word is new: “the file is **not** sorted by this column”, or “**view** serializable”. The habit reads over it.

Here is the table from above, next to one where the trick works. Each dependency tries to pass a gate:

:::machine{#fig-fails spec="dbms-15-sheet-fails" depth="quick"}
:::

- **One key:** $B \to C$ passes neither gate. The table is not even in 3NF, so 3NF and BCNF give the same answer.
- **Two keys:** $C \to B$ passes the 3NF gate only, because $B$ is part of the key $AB$. Here the two forms part.

**Rule:** say the condition of a trick before you use it. If the question breaks it, go back to the rule that the trick came from.

::::example{#ex-condition level="medium" title="Count the keys first" depth="quick"}
$R(A, B, C)$ with $AB \to C$ and $C \to B$ is in 3NF. Is it in BCNF as well?

:::step{why="The trick needs exactly one candidate key. So look for the keys."}
$AB$ gives $C$. $AC$ gives $B$. Two keys: $AB$ and $AC$.
:::

:::step{why="The condition does not hold, so test each dependency by the rule."}
$C^+ = CB$: $C$ is no superkey.
:::

:::answer
**No.** It is in 3NF, but not in BCNF.
:::
::::

**Spot it:** a question that you know, with one more dependency, one other word, or one more column.

:::trick{#trick-condition title="A new word? Say the condition again" depth="quick"}
Mark the word that the last question of this kind did not have. Ask whether the trick still allows it.

- **Works when:** you know the condition of the trick, not only its result.
- **Fails when:** the new word changes nothing, such as the size of a record in a question about B-tree keys with record pointers. Then the trick stands.
- **Example:** “**left outer** join on a key”: the rows without a partner stay, so the answer is the number of rows on the left.
:::

::::example{#ex-lonely view="row" level="easy" title="A customer who is nowhere" adds="no foreign key is promised" depth="quick"}
$r(id, cust)$ has 4 orders, and $cust$ is the key of $s$. The habit says: a join along a key gives 4 rows. Here one order names customer 9, who is not in $s$. How many rows are there?

:::step{why="The key of s promises at most one partner for each order. Only a foreign key promises that there is one."}
Orders 1, 2 and 3 find their customer.
:::

:::step{why="Order 4 looks for customer 9."}
No partner, no row.
:::

:::answer
**3 rows.** “Exactly 4” needs a foreign key without NULL.
:::

:::machine{#fig-ex-lonely spec="dbms-15-sheet-ex-lonely" depth="quick"}
:::
::::

::::example{#ex-circle view="row" level="medium" title="A circle in the graph" adds="the question says view, not conflict" depth="quick"}
The precedence graph of $r_1(X)\ w_2(X)\ w_1(X)\ w_3(X)$ has a circle. Is the schedule **view** serializable?

:::step{why="The circle only answers the question about conflicts. T2 and T3 write without reading: blind writes."}
The graph cannot settle this one.
:::

:::step{why="Check the two things that a view needs, against the order T1, T2, T3."}
$r_1(X)$ reads the first value in both. $w_3(X)$ is the last write in both.
:::

:::answer
**Yes.** It is view equivalent to $T_1, T_2, T_3$.
:::

:::machine{#fig-ex-circle spec="dbms-15-sheet-ex-circle" depth="quick"}
:::
::::

::::example{#ex-dense view="row" level="gate" title="An index on another column" adds="the file is sorted by something else" depth="quick"}
100,000 records, 10 in a block, sorted by `pid`. An index on `city` has 100 entries in a block. The habit says: one entry for each block of the file. How many blocks has the first level?

:::step{why="One entry for each block works when all smaller values lie before it. This file is sorted by pid, so a city may stand anywhere."}
Every record needs its own entry: 100,000.
:::

:::step{why="Pack the entries."}
$100{,}000/100 = 1000$
:::

:::answer
**1000 blocks.** With one entry for each block it would be 100, and most records could not be found.
:::
::::

Five questions, each with one word that breaks a habit:

:::practice{id="nx-dbms-15-02-q11" view="row" title="An arrow back into the key" depth="quick"}
:::
:::practice{id="nx-dbms-15-02-q12" view="row" title="A left outer join" depth="quick"}
:::
:::practice{id="nx-dbms-15-02-q13" view="row" title="Two readers, two writers" depth="quick"}
:::
:::practice{id="nx-dbms-15-02-q14" view="row" title="What a hash index can do" depth="quick"}
:::
:::practice{id="nx-dbms-15-02-q15" view="row" title="An index on the city" depth="quick"}
:::

:::summary{#summary title="Before you use a trick" depth="quick"}
- **Works when** is a condition. Check it on the question first.
- **Fails when** names the look-alike that the exam likes to ask.
- Two tricks give two answers? Then one condition was not met.
- No trick in sight? Draw the small case and count.
:::

Next: [Timed tests with new questions](lesson:timed-tests).
