---
id: candidate-keys
subject: dbms
chapter: functional-dependencies
title: All candidate keys
order: 5
prerequisites: []
pyq_topics: [db/normalization]
est_minutes: 34
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures, worked out from the definitions by _checks/dbms/ch07_lessons.py, ch07_tricks.py and ch07_practice.py."
  - "GATE past questions with their official or proved keys, checked by _checks/dbms/ch07_tricks.py."
  - "The definitions checked against Silberschatz, Korth and Sudarshan, Database System Concepts, and Elmasri and Navathe, Fundamentals of Database Systems."
updated: "2026-12-29"
---

You found a key for a table in one minute and went on. In the exam the next question says: “How many candidate keys are there?” Your one key is right, and your answer is wrong. How do you know
when you have them all?

:::why{#why}
- **The problem:** A table with 8 attributes can have several candidate keys. Every normal form of the next chapter needs **all** of them.
- **The obvious way:** Take each set of attributes, compute its closure, and see if it reaches everything.
- **Where it hurts:** 8 attributes have $2^8 = 256$ sets. That is 256 closures, by hand, in two minutes.
- **The idea:** Let the dependencies choose. They show what must be in every key, and how one key turns into the next.
:::

:::terms{#terms}
- **Superkey:** A set that reaches every attribute.
- **Candidate key:** A superkey with nothing to spare. In GATE, “key” means this.
- **Primary key:** The one candidate key that the designer picked. The others stay candidate keys.
- **Prime attribute:** An attribute that is in at least one candidate key. All others are non-prime.
- **Core:** Our word for the attributes that no arrow gives. They are in every key.
:::

## One table, two keys

Take the tickets with their class: `pnr, train_no, day, seat_no, class`. A ticket number names one ticket. And one seat of one train is sold only once on a day. So a row has two names.
Test the sets one by one.

:::machine{#fig-plan spec="dbms-07-plan" depth="quick"}
:::

- One key has one attribute, the other has three. Keys need not have the same size.
- `train_no, seat_no` is no key: the same seat is sold again on another day.
- `pnr, day` names a row too, but `day` is spare. It is a superkey and no key.

## How one key leads to the next

Say you found `train_no, day, seat_no`. Must you search again from zero for the others? Try to reuse it.

1. **Take another set and test it.** *Fails:* there are too many sets, and you never know when to stop.
2. **Exchange what something else gives.** `pnr` gives the train, the day and the seat. So these three can go, and `pnr` comes in their place: a new superkey.
3. **Check the new set for spare members.** *It may hold too much.* Leave out what is not needed. Here `pnr` stands alone, so nothing is spare: a new key.
4. **Do the same with each new key.** When no exchange gives anything new, you have them all.

In letters: $T$ train, $D$ day, $S$ seat, $P$ ticket number, $C$ class.

:::machine{#fig-exchange spec="dbms-07-exchange" depth="quick"}
:::

:::proof{#exchange-complete of="the exchange: it finds every key" depth="deep"}
Suppose all exchanges of the keys found so far give nothing new, and there is one more key $K$. Walk from $K$: $K^+$ is everything, one arrow after another. Take the **largest** set $S$ that contains $K$
and none of the found keys. It is not the whole table, for that contains them. Since $S^+$ is everything, some arrow $L \to R$ has $L \subseteq S$ and gives a letter outside $S$.

$S$ with $R$ is larger than $S$, so it contains a found key $M$. That key uses some of $R$. Exchange it: $L \cup (M - R)$ lies inside $S$ and is a superkey. By assumption it contains a found key. Then $S$
contains one too, which it does not. So $K$ cannot exist.
:::

:::intuition{#picture title="Keep this picture" depth="quick"}
A team with fixed members and substitutes. The fixed ones play in every match, since nobody can replace them. For each of the others you ask: who could come in here? When every
change leads to a team you know, the list is complete.
:::

:::world{#world}
- **Our tickets:** `booking` has `pnr` as its primary key, and declares `train_no, day, seat_no` unique. So the database refuses to sell a seat twice.
- **A flight:** Plane and departure time name it. So do pilot and departure time.
- **Declaring keys:** A database checks only the keys you tell it. A forgotten candidate key lets in two rows that cannot both be true.
:::

## What must be in every key?

**Picture it:** you pack for a trip. Some things you can buy there, some things nobody sells. The second kind goes into the bag before you think about anything else.

- An attribute on **no right side** is given by nothing. Every key must bring it.
- An attribute **only on right sides** gives nothing to others. No key needs it.
- Only attributes on **both** sides are open.

:::machine{#fig-sort spec="dbms-07-sort" depth="quick"}
:::

:::note{#rule-core title="Rule: start with the core" depth="quick"}
$$\text{core} = R - \text{(all right sides)}$$

The core is in every key. If $\text{core}^+ = R$, the core is the **only** key. Otherwise add attributes that stand on both sides, one at a time.

Before you read the right sides, strike letters that also stand on the left of the same arrow: $AB \to BC$ gives only $C$.
:::

::::example{#ex-core-only level="medium" title="Is the core enough?" depth="quick"}
$R(A, B, C, D, E)$ with $AB \to C$ and $C \to D$. Find all candidate keys.

:::step{why="The right sides are $C$ and $D$. Take them away from the table."}
core $= ABE$. Note $E$: no arrow names it.
:::

:::step{why="$AB$ gives $C$, and $C$ gives $D$."}
$(ABE)^+ = ABCDE$
:::

:::step{why="Every key contains $ABE$, and $ABE$ is a superkey already. Anything more would be spare."}
No other key can exist.
:::

:::answer
**$ABE$, and only this one.**
:::
::::

**Spot it:** “find the candidate keys” with a list of dependencies, and an attribute in the schema that no dependency mentions.

:::trick{#trick-core-strikes title="Strike options without the core" depth="quick"}
Compare the schema with the right sides. What is missing there must be in **every** key of the right option.

- **Works when:** the options are lists of keys.
- **Fails when:** two options both have the core everywhere. Then test the keys in which they differ.
- **Example:** $A \to B$, $B \to C$ on $R(A, B, C, D)$: core $AD$. Each option with a key without $D$ is out.
:::

:::trick{#trick-core-closes title="Core reaches everything: stop" depth="quick"}
If $\text{core}^+ = R$, there is exactly one key. Do not search further.

- **Works when:** the closure of the core is really the whole table.
- **Fails when:** one attribute is missing. Then the core is in no option alone, and there may be many keys.
- **Example:** $AB \to C$, $C \to A$: core $B$, $B^+ = B$. There are two keys, $AB$ and $BC$.
:::

::::example{#ex-core view="row" level="easy" title="An attribute nobody mentions" adds="a letter on no side belongs to the core" depth="quick"}
$R(A, B, C, D)$ with $A \to B$, $B \to C$. What is the key?

:::step{why="$B$ and $C$ are given. $A$ and $D$ are not."}
core $= AD$
:::

:::step{why="$A$ gives $B$, $B$ gives $C$, and $D$ is there."}
$(AD)^+ = ABCD$
:::

:::answer
**$AD$**, the only key.
:::

:::machine{#fig-x-core spec="dbms-07-ex-core" depth="quick"}
:::
::::

::::example{#ex-core-short view="row" level="medium" title="The core is too small" adds="then each key is the core and something more" depth="quick"}
$R(P, Q, R, S)$ with $P \to Q$, $Q \to R$, $R \to P$. Find all keys.

:::step{why="$P$, $Q$, $R$ are all given. $S$ is not."}
core $= S$, and $S^+ = S$
:::

:::step{why="One of $P$, $Q$, $R$ gives the other two."}
$PS$, $QS$, $RS$ reach everything.
:::

:::answer
**$PS$, $QS$ and $RS$.**
:::

:::machine{#fig-x-core-short spec="dbms-07-ex-core-short" depth="quick"}
:::
::::

::::example{#ex-core-add view="row" level="gate" title="Try the letters one by one" adds="a letter that stands on both sides need not help" depth="quick"}
$R(A, B, C, D, E, F)$ with $AB \to C$, $C \to D$, $D \to E$, $E \to B$. The core is $AF$. Which single letters complete it to a key?

:::step{why="$B$ with $A$ starts the chain $C$, $D$, $E$."}
$ABF$: yes
:::

:::step{why="$C$, $D$ and $E$ each lead to $B$, and then to all."}
$ACF$, $ADF$, $AEF$: yes
:::

:::step{why="Remove $A$, and no arrow gives $A$. $F$ likewise."}
All four are minimal.
:::

:::answer
**$B$, $C$, $D$, $E$**: four candidate keys.
:::
::::

:::pyq{id="cse-2005-cs-78" view="row" title="All keys of six attributes" tests="trick-core-strikes" depth="quick"}
:::
:::pyq{id="cse-1995-b-74-b" view="row" title="The minimal keys of R(A, B, C)" tests="rule-core" depth="quick"}
:::
:::practice{id="nx-dbms-07-05-q01" view="row" title="The size of the only key" depth="quick"}
:::
:::practice{id="nx-dbms-07-05-q02" view="row" title="In every key" depth="quick"}
:::

## From one key to all of them

**Picture it:** you have one key, and nothing tells you whether it has brothers. Look at each member and ask: **who gives you?** 

If an arrow ends at a member, its left side can take that place. If no arrow ends at any member, the key is alone.

:::machine{#fig-all spec="dbms-07-all" depth="quick"}
:::

:::note{#rule-exchange title="Rule: the exchange" depth="quick"}
$$K \text{ is a key},\; L \to R \;\Rightarrow\; L \cup (K - R) \text{ is a superkey}$$

Take the letters of $R$ out of the key and put $L$ in. Shrink the result to a key. Repeat with every key and every arrow that ends in it, until nothing new comes.
:::

::::example{#ex-exchange level="medium" title="Follow the exchange" depth="quick"}
$R(A, B, C, D)$ with $AB \to CD$ and $D \to A$. $AB$ is a key. Are there others?

:::step{why="Which arrow ends at $A$ or at $B$? Only $D \to A$."}
Take $A$ out and put $D$ in: $BD$
:::

:::step{why="Nothing is spare: $B^+ = B$, and $D^+ = AD$."}
$BD$ is a key.
:::

:::step{why="Which arrow ends at $B$ or $D$? $AB \to CD$ ends at $D$."}
$AB \cup (BD - CD) = AB$: known already
:::

:::answer
**Two keys: $AB$ and $BD$.**
:::
::::

**Spot it:** “how many candidate keys”, or dependencies that run in a circle.

:::trick{#trick-circle title="A circle: each member can replace the next" depth="quick"}
Find a circle of single letters, such as $A \to B \to D \to A$. If the core and one of them make a key, then the core and any other of them do too.

- **Works when:** single letters give each other all the way round.
- **Fails when:** the circle is open: from $A \to B \to D$ alone you get only the key with $A$.
- **Example:** core $C$ and the circle $A, B, D$: three keys.
:::

:::trick{#trick-pairs title="Independent circles multiply" depth="quick"}
If a key needs one letter from each of several separate circles, multiply their sizes.

- **Works when:** the circles share no letters and no arrow joins them.
- **Fails when:** one circle gives the other. With $A \leftrightarrow B$, $C \leftrightarrow D$ and $A \to C$ the keys are just $A$ and $B$.
- **Example:** $A \leftrightarrow B$ and $C \leftrightarrow D$: $2 \cdot 2 = 4$ keys.
:::

::::example{#ex-twins view="row" level="easy" title="Two names for one thing" adds="arrows in both directions double the keys" depth="quick"}
$R(A, B, C)$ with $A \to B$ and $B \to A$. Find all keys.

:::step{why="Nothing gives $C$."}
$C$ is in every key.
:::

:::step{why="$A$ and $B$ stand in for each other."}
$AC$ and $BC$
:::

:::answer
**2 keys**: $AC$, $BC$.
:::

:::machine{#fig-x-twins spec="dbms-07-ex-twins" depth="quick"}
:::
::::

::::example{#ex-ring view="row" level="medium" title="A ring of four" adds="without a core every letter can be a key" depth="quick"}
$R(A, B, C, D)$ with $A \to B$, $B \to C$, $C \to D$, $D \to A$. How many candidate keys?

:::step{why="Each letter leads round to all the others."}
$A^+ = B^+ = C^+ = D^+ = ABCD$
:::

:::step{why="Each larger set contains one of them."}
Nothing else is minimal.
:::

:::answer
**4**.
:::

:::machine{#fig-x-ring spec="dbms-07-ex-ring" depth="quick"}
:::
::::

::::example{#ex-spare-exchange view="row" level="gate" title="The exchange brings too much" adds="shrink after every exchange" depth="quick"}
$R(A, B, C, D)$ with $AB \to CD$, $C \to B$, $CD \to A$. Find all candidate keys.

:::step{why="$AB$ reaches all. $C \to B$ ends at $B$."}
$AC$: a key
:::

:::step{why="$CD \to A$ ends at $A$. In $AB$ this gives $BCD$, but $C$ gives $B$."}
$BCD$ shrinks to $CD$: a key
:::

:::step{why="$C^+ = BC$ and $D^+ = D$, so $CD$ has nothing to spare."}
All other exchanges lead back.
:::

:::answer
**3 keys**: $AB$, $AC$, $CD$. Counting $BCD$ is the usual mistake.
:::

:::machine{#fig-x-spare-exchange spec="dbms-07-ex-spare-exchange" depth="quick"}
:::
::::

:::pyq{id="cse-2013-cs-54" view="row" title="How many keys for eight attributes?" tests="trick-circle" depth="quick"}
:::
:::practice{id="nx-dbms-07-05-q03" view="row" title="Three circles" depth="quick"}
:::
:::practice{id="nx-dbms-07-05-q04" view="row" title="Count the keys" depth="quick"}
:::

## Prime or not?

**Picture it:** lay all keys of a table over each other, like sheets of clear film. Whatever is covered by at least one sheet is **prime**. The rest is non-prime.

The next chapter asks this about nearly every
attribute, so one forgotten key can turn a right answer into a wrong one.

:::machine{#fig-prime spec="dbms-07-prime" depth="quick"}
:::

:::note{#rule-prime title="Rule: prime means in some candidate key" depth="quick"}
$$\text{prime} = K_1 \cup K_2 \cup \dots$$

In **some** key, not in all, and not only in the primary key. All attributes of the core are prime. An attribute that stands only on right sides is non-prime.
:::

::::example{#ex-prime level="medium" title="Which are non-prime?" depth="quick"}
$R(A, B, C, D, E)$ with $AB \to C$, $C \to A$, $C \to D$. Which attributes are non-prime?

:::step{why="Nothing gives $B$ or $E$."}
core $= BE$
:::

:::step{why="$A$ completes it, and $C$ gives $A$."}
Keys: $ABE$ and $BCE$
:::

:::step{why="Lay them over each other."}
Covered: $A$, $B$, $C$, $E$
:::

:::answer
**Only $D$.**
:::
::::

**Spot it:** “prime attribute”, “non-key attribute”, or any question about 2NF and 3NF.

:::trick{#trick-only-right title="Only on the right: non-prime" depth="quick"}
An attribute that stands on right sides and never on a left side is non-prime, before you know any key.

- **Works when:** you have struck letters that stand on both sides of one arrow.
- **Fails when:** you turn it round. A letter on some left side need not be prime: in $A \to B$, $B \to C$ the letter $B$ is not.
- **Example:** $AB \to C$, $C \to AD$: $D$ is non-prime at once.
:::

::::example{#ex-one-key view="row" level="easy" title="Only one key" adds="with one key, prime means a member of it" depth="quick"}
$R(A, B, C, D)$ with $AB \to C$, $C \to D$. Count the prime attributes.

:::step{why="The core $AB$ reaches everything."}
$AB$ is the only key.
:::

:::answer
**2**: $A$ and $B$. $C$ stands on a left side and is still non-prime.
:::

:::machine{#fig-x-one-key spec="dbms-07-ex-one-key" depth="quick"}
:::
::::

::::example{#ex-all-prime view="row" level="medium" title="No attribute is left over" adds="a table can have only prime attributes" depth="quick"}
$R(A, B, C)$ with $AB \to C$, $C \to A$. Is there a non-prime attribute?

:::step{why="$B$ is the core. $A$ or $C$ completes it."}
Keys: $AB$, $BC$
:::

:::answer
**No.** All three are prime. Remember this table: it comes back in every lesson of the next chapter.
:::

:::machine{#fig-x-all-prime spec="dbms-07-ex-all-prime" depth="quick"}
:::
::::

::::example{#ex-prime-hidden view="row" level="gate" title="The key that is easily missed" adds="one forgotten key changes prime to non-prime" depth="quick"}
`exam(roll, reg_no, paper, mark)`: `roll` and `reg_no` give each other, and `roll, paper → mark`. The primary key is `roll, paper`. Is `reg_no` prime?

:::step{why="`reg_no` gives `roll`. Exchange it."}
`reg_no, paper` is a candidate key as well.
:::

:::answer
**Yes**, although it is not in the primary key. Only `mark` is non-prime.
:::
::::

:::pyq{id="cse-2014-3-cs-22" view="row" title="What is a prime attribute?" tests="rule-prime" depth="quick"}
:::
:::practice{id="nx-dbms-07-05-q05" view="row" title="How many are non-prime?" depth="quick"}
:::

## Try your own table

:::machine{#fig-keys-lab spec="dbms-07-keys-lab" depth="quick"}
:::

**Task:** write three dependencies on $A, B, C$ that make every single letter a key..

:::summary{#summary title="On one screen" depth="quick"}
- Core: what no arrow gives. It is in every key. If it reaches everything, it is the only key.
- One key found: for each arrow that ends in it, take the right side out, put the left side in, shrink.
- Stop when no exchange gives a new key.
- A circle of single letters: each one can replace the others.
- Prime: in at least one candidate key. Only on the right: non-prime.
:::

Next: how many superkeys these keys make.
