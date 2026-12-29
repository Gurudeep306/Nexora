---
id: third-form
subject: dbms
chapter: normal-forms
title: Third normal form
order: 2
prerequisites: []
pyq_topics: [db/normalization]
est_minutes: 30
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures, worked out from the definitions by _checks/dbms/ch08_lessons.py, ch08_tricks.py and ch08_practice.py."
  - "GATE past questions with their official or proved keys, checked by _checks/dbms/ch08_tricks.py."
  - "The definitions checked against Silberschatz, Korth and Sudarshan, Database System Concepts, and Elmasri and Navathe, Fundamentals of Database Systems."
updated: "2026-12-25"
---

The first test finds nothing here: the key of a booking is one single number, `pnr`, so nothing can hang on a half. And still Asha's phone stands there three times. When she gets a new number, three rows
must change. Which arrow does this, if no part of the key is to blame?

:::why{#why}
- **The problem:** `pnr → pid` and `pid → pname, phone`. Every booking of Asha repeats who she is.
- **The obvious way:** Search for parts of the key again. There are none.
- **Where it hurts:** `pid` is not a key, and not a part of one. Yet it gives something, and it stands in many rows.
- **The idea:** Ask each arrow: **who are you allowed to start from?** From a superkey, or else you may end only in a prime attribute.
:::

:::terms{#terms}
- **Transitive dependency:** The key gives $Y$, and $Y$ gives $A$. $Y$ is no superkey, and $A$ is not in $Y$ and not prime.
- **3NF:** For each non-trivial $X \to A$: $X$ is a superkey, **or** $A$ is prime.
- **Non-trivial:** $A$ is not already in $X$. Trivial arrows such as $AB \to A$ are never tested.
- **Prime:** In at least one candidate key.
:::

## The copy without a half key

Cover the phone in the second booking. Can you tell what is under your hand?

:::machine{#fig-chain spec="dbms-08-chain" depth="quick"}
:::

- The first booking has the same `pid`, and it shows the phone. So the covered cell tells nothing new.
- The link is `pid`. It repeats, because it is **not a key** of this table.

## One question for every arrow

A test for 2NF misses this arrow. You look for one test that finds both kinds.

1. **Forbid chains.** *Hard to use:* you would search for a middle attribute for each column.
2. **Demand a superkey on every left side.** Then no left side can repeat, and no copy arises. *Very strict:* you will see in a moment that it can cost you a rule.
3. **Demand it, with one exception.** If the right side is **prime**, let it pass. This is 3NF, and it can always be reached without losing a rule.

:::machine{#fig-two-gates spec="dbms-08-two-gates" depth="quick"}
:::

The repair is like before: the left side takes what it gives into its own table.

:::machine{#fig-repair-chain spec="dbms-08-repair-chain" depth="quick"}
:::

:::proof{#implies-2nf of="the step from 3NF to 2NF" depth="deep"}
Suppose a part $P$ of a key gives a non-prime $a$. Then $P \to a$ is non-trivial, for $a$ is not in $P$: all members of $P$ are prime. $P$ is no superkey, or the key could be shortened to $P$. And $a$ is
non-prime. So $P \to a$ passes neither gate, and 3NF fails.

Every break of 2NF is therefore a break of 3NF. You never need to test 2NF first.
:::

:::intuition{#picture title="Keep this picture" depth="quick"}
A building with two gates side by side. The first opens for whoever starts from a superkey. The second opens for whoever ends in a prime attribute. One open gate is enough. Whoever finds both closed
keeps the whole table out.
:::

:::world{#world}
- **Addresses:** `pin → city, state` makes a chain in each table that stores both. Large address systems keep pins in a table of their own.
- **An old saying:** Each column shall depend on “the key, the whole key, and nothing but the key”. The whole key is 2NF, nothing but the key is 3NF.
- **Working target:** Most tables of business software are designed to reach 3NF.
:::

## 3NF or not?

**Picture it:** all arrows of a table stand in a queue. Each one shows its left side at the first gate. If it is a superkey, it walks through. If not, it shows its right side at the second
gate: is it prime?

:::machine{#fig-gates spec="dbms-08-gates" depth="quick"}
:::

:::note{#rule-two-gates title="Rule: 3NF" depth="quick"}
$$X \to A \text{ non-trivial} \;\Rightarrow\; X \text{ is a superkey, or } A \text{ is prime}$$

Split right sides first, then test each letter by itself: in $D \to AE$ the $A$ may pass while the $E$ is stopped. It is enough to test the **given** arrows.
:::

::::example{#ex-three-nf level="medium" title="Test every arrow" depth="quick"}
$R(A, B, C, D, E)$ with $AB \to C$, $C \to D$, $D \to BE$. Is it in 3NF?


:::step{why="$A$ is the core. $B$ completes it, and $D$ gives $B$, and $C$ gives $D$."}
Keys: $AB$, $AC$, $AD$. Prime: $A, B, C, D$
:::

:::step{why="$AB$ is a key. $C \to D$ and $D \to B$ end in prime letters."}
three pass
:::

:::step{why="$D \to E$: $D$ is no superkey, and $E$ is in no key."}
stopped
:::

:::answer
**Not in 3NF**, because of $D \to E$ alone.
:::
::::

**Spot it:** “transitive dependency”, or “in 2NF but not in 3NF”.

:::trick{#trick-one-stop title="One stopped arrow ends the test" depth="quick"}
Do not test them all. Look first for a right side that is in no key, with a short left side. If the left side is no superkey, the answer is “not in 3NF”.

- **Works when:** you have to decide **whether** it is in 3NF.
- **Fails when:** you are asked **how many** arrows fail, or for the highest form. Then test all of them.
- **Example:** $D \to E$, with key $AD$: $E$ is non-prime and $D^+ = DE$. Finished.
:::

:::trick{#trick-all-prime title="Every attribute prime: 3NF at once" depth="quick"}
If each attribute is in some candidate key, the second gate is open for every arrow. The table is in 3NF.

- **Works when:** you have all keys, and together they cover the table.
- **Fails when:** a single letter is left over: then the arrows that end in it must start from a superkey.
- **Example:** $AB \to C$, $C \to A$: keys $AB$ and $BC$ cover everything. 3NF.
:::

::::example{#ex-chain view="row" level="easy" title="The smallest chain" adds="a non-key gives a non-key" depth="quick"}
$R(A, B, C)$ with $A \to B$ and $B \to C$. 3NF?


:::step{why="The key is $A$."}
$B$ and $C$ are non-prime.
:::

:::step{why="$B \to C$: both gates are closed."}
stopped
:::

:::answer
**No**, it is in 2NF only.
:::

:::machine{#fig-x-chain spec="dbms-08-ex-chain" depth="quick"}
:::
::::

::::example{#ex-prime-saves view="row" level="medium" title="Saved by the second gate" adds="a non-key may give a prime one" depth="quick"}
$R(A, B, C, D)$ with $AB \to CD$ and $D \to B$. 3NF?


:::step{why="$D$ gives $B$, so it can replace $B$."}
Keys: $AB$ and $AD$
:::

:::step{why="$D$ is no superkey, but $B$ is prime."}
passes
:::

:::answer
**Yes, in 3NF.**
:::

:::machine{#fig-x-prime-saves spec="dbms-08-ex-prime-saves" depth="quick"}
:::
::::

::::example{#ex-two-leaks view="row" level="gate" title="Two arrows are stopped" adds="each stopped left side makes a table" depth="quick"}
$R(A, B, C, D, E)$ with $A \to BC$, $C \to D$, $B \to E$. Split it so that all parts are in 3NF. How many tables?


:::step{why="The key is $A$. $C \to D$ and $B \to E$ are stopped."}
Move $CD$ and $BE$ out.
:::

:::step{why="$A$, $B$ and $C$ stay, with $A \to BC$."}
$ABC$
:::

:::answer
**3 tables**: $ABC$, $CD$, $BE$.
:::
::::

:::pyq{id="cse-2025-2-cs-36" view="row" title="Two schemas, four statements" tests="trick-one-stop" depth="quick"}
:::
:::pyq{id="it-2004-it-75" view="row" title="Employees and pin codes" tests="rule-two-gates" depth="quick"}
:::
:::pyq{id="cse-1993-ii-c-24" view="row" title="Which of four tables fails?" tests="rule-two-gates" depth="quick"}
:::
:::practice{id="nx-dbms-08-02-q01" view="row" title="How many arrows are stopped?" depth="quick"}
:::
:::practice{id="nx-dbms-08-02-q02" view="row" title="Which list is in 3NF?" depth="quick"}
:::
:::practice{id="nx-dbms-08-02-q03" view="row" title="Which table goes out?" depth="quick"}
:::

## What does 3NF still allow?

The railway also plans its staff, in a small table outside our database. On a train one member does each duty, and each member is trained for one duty.

**Picture it:** cover a duty in the table. If the member stands in another row as well, you can read it there. A copy, in a table that is in 3NF!

:::machine{#fig-still spec="dbms-08-still" depth="quick"}
:::

The next figure shows the gate that let it in.

:::machine{#fig-let-in spec="dbms-08-let-in" depth="quick"}
:::

:::note{#rule-allowed title="Rule: what 3NF lets through" depth="quick"}
A table that is in 3NF and not in BCNF has a non-trivial $X \to A$ where $X$ is **not a superkey** and $A$ is **prime**. Such an $X$ may repeat, and then $A$ is copied.
:::

::::example{#ex-allowed level="medium" title="Find the arrow that slips through" depth="quick"}
`rent(flat, month, tenant, agent)`. For a flat and a month there is one tenant and one agent, and each agent handles only one flat. Which arrow does 3NF allow, although it makes copies?


:::step{why="`flat, month → tenant, agent` and `agent → flat`."}
Keys: `flat, month` and `agent, month`
:::

:::step{why="`agent` alone is no superkey. But `flat` is prime."}
The second gate opens.
:::

:::answer
**`agent → flat`.** An agent who works for a year has the flat written down 12 times.
:::
::::

**Spot it:** “in 3NF but not in BCNF”, or “the redundancy that remains in 3NF”.

:::trick{#trick-one-key-agree title="One candidate key: 3NF and BCNF are the same" depth="quick"}
An arrow that passes only the second gate needs a prime letter and a left side that can replace it. That makes a second key. With just one key, no such arrow exists.

- **Works when:** the table has exactly **one** candidate key.
- **Fails when:** there are two or more keys. Then test each arrow.
- **Example:** key $A$ only, in 3NF: then it is in BCNF as well.
:::

::::example{#ex-describe-gap view="row" level="easy" title="The gap in words" adds="name both halves of the gap" depth="quick"}
$X \to A$ breaks BCNF in a table in 3NF. What do you know about $X$ and about $A$?


:::step{why="BCNF fails."}
$X$ is not a superkey.
:::

:::step{why="3NF holds all the same, so the second gate was open."}
$A$ is prime.
:::

:::answer
$X$ is **no superkey**, $A$ is **prime**.
:::
::::

::::example{#ex-count-copies view="row" level="medium" title="Count the copies" adds="a repeated left side, and what it gives" depth="quick"}
`post(street, city, pin)` with `street, city → pin` and `pin → city`. The rows are (MG Road, Pune, 411), (Hill St, Pune, 411), (MG Road, Surat, 395), (Lake St, Pune, 412). How many cells can be worked
out from the others?


:::step{why="Pin 411 stands twice."}
The second “Pune” follows from the first.
:::

:::step{why="Pin 412 stands once. Its “Pune” is news."}
no copy
:::

:::answer
**1 cell.**
:::

:::machine{#fig-x-count-copies spec="dbms-08-ex-count-copies" depth="quick"}
:::
::::

::::example{#ex-one-key view="row" level="gate" title="Only one key" adds="with one key the second gate never helps" depth="quick"}
$R(A, B, C, D)$ with $A \to BC$, $C \to D$. A student says: “It is not in BCNF, but perhaps in 3NF.” Is that possible here?


:::step{why="$A$ is the only key."}
Prime: only $A$
:::

:::step{why="For the second gate an arrow would have to end in $A$, and none does."}
3NF and BCNF agree.
:::

:::answer
**No.** $C \to D$ breaks both.
:::

:::machine{#fig-x-one-key spec="dbms-08-ex-one-key" depth="quick"}
:::
::::

:::pyq{id="cse-2020-cs-36" view="row" title="In 3NF, not in BCNF" tests="rule-allowed" depth="quick"}
:::
:::pyq{id="cse-1995-b-74-a" view="row" title="Show it: 3NF, not BCNF" tests="trick-all-prime" depth="quick"}
:::
:::practice{id="nx-dbms-08-02-q04" view="row" title="The arrow that 3NF tolerates" depth="quick"}
:::
:::practice{id="nx-dbms-08-02-q05" view="row" title="Copies in a 3NF table" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- 3NF: every non-trivial $X \to A$ starts from a superkey **or** ends in a prime attribute.
- First all keys, then split the right sides, then one look at each arrow.
- One stopped arrow is enough for “not in 3NF”.
- 3NF contains 2NF. All attributes prime: 3NF at once.
- 3NF still lets a non-key give a prime attribute, and that can make copies.
- With one candidate key, 3NF and BCNF are the same.
:::

Next: close the second gate.
