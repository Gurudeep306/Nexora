---
id: bplus-insertion
subject: dbms
chapter: indexing
title: Inserting into a B+ tree
order: 7
prerequisites: [bplus-search]
pyq_topics: [db/indexing]
est_minutes: 44
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every number is worked out by _checks/dbms/ch10_lessons.py, ch10_tricks.py and ch10_practice.py."
  - "Insertion with copied and moved keys checked against Silberschatz, Korth and Sudarshan, Database System Concepts, and Ramakrishnan and Gehrke, Database Management Systems; the split of the last leaf against the PostgreSQL manual."
updated: "2026-12-26"
---


A new booking comes in every second. Each one puts a new key into the index, and the leaf where it belongs may be full. The tree must make room without moving a million other keys. It does so with one small repair, and only one detail decides between right and wrong: is a key **copied** up, or **moved** up?

:::why{#why}
- **The problem:** A new key must stand at its place in the sorted leaves, and that leaf may be full.
- **The obvious way:** Push the keys of all following leaves one place to the right.
- **Where it hurts:** One new key could change every leaf of the index.
- **The idea:** Cut only the full leaf into two halves, and tell the parent about the new leaf. Most of the time nothing else changes.
:::

:::terms{#terms}
- **Leaf split:** A leaf with one key too many becomes two leaves. The first key of the new leaf is copied into the parent.
- **Inner split:** An inner node with one key too many becomes two nodes. Its middle key moves up.
- **Separator:** The key that goes up. It becomes a signpost.
- **Longer half:** With an odd number of keys, one half gets one more. The question should say which one.
:::

## A leaf splits: the key is copied

At most 3 keys fit in a leaf. The fourth key arrives.

:::machine{#fig-bp-copy spec="dbms-10-bp-copy" depth="quick"}
:::

- The leaf becomes (10, 20) and (30, 40). The new leaf is linked behind the old one.
- The parent needs a signpost for the new leaf: its first key, 30.
- 30 also **stays in the leaf**, because its record pointer stands there. So it is a copy.

## An inner node splits: the key is moved

Here the root is full as well.

:::machine{#fig-bp-move spec="dbms-10-bp-move" depth="quick"}
:::

- The leaf sends 90 up. Now the root would have four keys: 30, 50, 70, 90.
- It splits, and 70 goes up into a new root.
- 70 does **not** stay below. It is only a signpost, and one signpost at this place is enough.

:::intuition{#picture title="Keep this picture" depth="quick"}
A new shelf in a library. Half of the books move there, and its first title is written on a sign: the book itself stays. But a **sign** that is moved to the entrance no longer hangs in the corridor.
:::

:::world{#world}
- **Rising keys:** Booking numbers grow, so all new keys go to the last leaf. PostgreSQL knows this case and leaves the old leaf about 90 % full, not half full.
- **Random keys:** Random identifiers hit all leaves. More blocks are touched, and splits happen everywhere.
- **Loading a large table:** It is quicker to sort the keys first and to fill the leaves one after another.
:::

## What does the tree look like after the insert?

**Picture it:** you add a name to a full page of an address book. Half of the names go onto a new page, and its first name goes into the table of contents. If that is full too, it gets a second page as well.

:::machine{#fig-insert spec="dbms-10-insert" depth="quick"}
:::

:::note{#rule-copy-move title="Rule: copy in the leaf, move above" depth="quick"}
$$\text{leaf: } \underbrace{a\;b}_{\text{stays}} \mid \underbrace{\mathbf{c}\;d}_{\text{new}} \;\; c \text{ copied} \qquad \text{inner: } a\;b \mid \mathbf{c} \mid d \;\; c \text{ moved}$$

Here the longer half stays on the left. With the other rule the drawn tree can differ, and both are correct.
:::

::::example{#ex-copy-move level="medium" title="Five keys, step by step" depth="quick"}
At most 3 keys in a node. Insert 5, 10, 15, 20, 25 into an empty tree.


:::step{why="5, 10, 15 fill the first leaf."}
(5, 10, 15)
:::

:::step{why="20 makes it too full."}
(5, 10) and (15, 20), root 15
:::

:::step{why="25 belongs right of 15."}
(15, 20, 25), there is room
:::

:::answer
Root **15**, leaves **(5, 10)** and **(15, 20, 25)**.
:::
::::

**Spot it:** “show the tree after …”, “which node will split”, “the height of the tree will increase”.

:::trick{#trick-full-run title="Count the full nodes from the bottom up" depth="quick"}
Go down to the leaf, then look back up. Every full node splits, until you meet the first one with room. Each split makes one new node.


- **Works when:** one key is inserted.
- **Fails when:** a full leaf may give keys to a neighbour first. Then perhaps nothing splits.
- **Example:** leaf full, root full: 2 splits. The root splits, so there is a new root as well: 3 new nodes, one level more.
:::

::::example{#ex-ins-room view="row" level="easy" title="Room in the leaf" adds="an insert with room changes one leaf" depth="quick"}
Insert 65 into the tree with the root 45.


:::step{why="Right of 45, right of 60."}
Leaf 60, 70
:::

:::step{why="Two of three places are used."}
60, 65, 70
:::

:::answer
Only this leaf changes.
:::


:::machine{#fig-ex-ins-room spec="dbms-10-ex-ins-room" depth="quick"}
:::
::::

::::example{#ex-ins-stop view="row" level="medium" title="The parent has room" adds="the split stops at the first node with room" depth="quick"}
Insert 22 into the same tree.


:::step{why="Leaf 15, 20, 25 is full."}
(15, 20) and (22, 25)?
:::

:::step{why="Sort first, then cut."}
15, 20, 22, 25: the halves are (15, 20) and (22, 25)
:::

:::step{why="22 is copied into 15, 30."}
15, 22, 30: there is room
:::

:::answer
One split, and the height stays.
:::


:::machine{#fig-ex-ins-stop spec="dbms-10-ex-ins-stop" depth="quick"}
:::
::::

::::example{#ex-ins-path view="row" level="gate" title="Only the path is given" adds="which parent does a leaf get after both splits?" depth="quick"}
At most 4 keys in a node. The path is A = (100, 200), B = (20, 40, 60, 80), C = (40, 45, 50, 55). Insert 42. What is the smallest key in the parent of the leaf with 55?


:::step{why="C: 40, 42, 45, 50, 55 splits."}
(40, 42, 45) and (50, 55), 50 goes up
:::

:::step{why="B: 20, 40, 50, 60, 80 splits."}
(20, 40) and (60, 80), 50 moves on to A
:::

:::step{why="The leaf (50, 55) is the first child of the right half."}
Parent (60, 80)
:::

:::answer
**60.** With the longer half on the right, 45 goes up, and the answer is again 60.
:::
::::

:::pyq{id="cse-2025-2-cs-47" view="row" title="The parent of a leaf" tests="rule-copy-move" depth="quick"}
:::
:::pyq{id="cse-2025-1-cs-11" view="row" title="What changes with 23?" tests="trick-full-run" depth="quick"}
:::
:::pyq{id="cse-2001-b-70-a" view="row" title="Seven keys, fan-out 3" tests="rule-copy-move" depth="quick"}
:::
:::pyq{id="cse-2000-b-21-a-i" view="row" title="Six rising keys" tests="rule-copy-move" depth="quick"}
:::
:::pyq{id="cse-2000-b-21-a-ii" view="row" title="Ten rising keys" tests="rule-copy-move" depth="quick"}
:::
:::pyq{id="cse-1994-b-37-a" view="row" title="A tree that cannot be read" tests="trick-full-run" depth="quick"}
:::
:::practice{id="nx-dbms-10-07-q01" view="row" title="The new root" depth="quick"}
:::
:::practice{id="nx-dbms-10-07-q02" view="row" title="Where does the key stand now?" depth="quick"}
:::

## How often do leaves split?

**Picture it:** people arrive at a restaurant with small tables. If they come in a good order, they fill table after table. If they come in a bad order, tables are divided again and again, and many chairs stay empty. The guests are the same.

:::machine{#fig-orders spec="dbms-10-orders" depth="quick"}
:::

:::note{#rule-leaf-splits title="Rule: leaves at the end, minus one" depth="quick"}
$$\text{leaf splits} = \text{leaves} - 1$$

The tree began with one leaf, and each leaf split makes exactly one more. No key may have been deleted.
:::

::::example{#ex-leaf-splits level="medium" title="Ten rising keys" depth="quick"}
At most 3 keys in a leaf, the longer half stays on the left. The keys 1 to 10 are inserted. How many leaf splits?


:::step{why="A leaf splits with 4 keys into 2 and 2."}
Finished leaves hold 2 keys
:::

:::step{why="The leaves in the end."}
(1, 2) (3, 4) (5, 6) (7, 8) (9, 10)
:::

:::step{why="Five leaves, minus one."}
$5 - 1$
:::

:::answer
**4 leaf splits.**
:::
::::

**Spot it:** “number of times leaf nodes would get split”, “maximum number of splits”, keys “in the sequence given below”.

:::trick{#trick-rule-matters title="Ask three times when the rule is missing" depth="quick"}
A leaf with an odd number of keys can be cut in two ways, and the signpost can be the first key of the new leaf or the last key of the old one. Count with each rule.


- **Works when:** the question says “maximum”, or gives no rule.
- **Fails when:** the rule is given. Then count only once.
- **Example:** 10, 3, 6, 8, 4, 2, 1 with 2 places in a leaf: 3, 4 or 5 leaf splits.
:::

::::example{#ex-split-up view="row" level="easy" title="Rising keys, two in a leaf" adds="a good order fills every leaf" depth="quick"}
At most 2 keys in a leaf, the longer half stays on the left. Insert 1 to 8.


:::step{why="Three keys split into 2 and 1."}
The full leaf is never touched again
:::

:::step{why="Leaves: (1, 2) (3, 4) (5, 6) (7, 8)."}
4
:::

:::answer
**3 leaf splits.**
:::


:::machine{#fig-ex-split-up spec="dbms-10-ex-split-up" depth="quick"}
:::
::::

::::example{#ex-split-down view="row" level="medium" title="Falling keys, the same rule" adds="a bad order nearly doubles the leaves" depth="quick"}
The same tree, but the keys come as 8, 7, …, 1.


:::step{why="Three keys split into 2 and 1."}
The single key on the right stays alone
:::

:::step{why="Leaves: (1, 2) and then 3 to 8 alone."}
7
:::

:::answer
**6 leaf splits.** With the longer half on the right, the two results change places.
:::


:::machine{#fig-ex-split-down spec="dbms-10-ex-split-down" depth="quick"}
:::
::::

::::example{#ex-split-bounds view="row" level="gate" title="The least and the most" adds="every order lies between two limits" depth="quick"}
100 keys are inserted, at most 4 in a leaf. How many leaf splits are possible at least and at most?


:::step{why="Fullest leaves."}
$100/4 = 25$ leaves, 24 splits
:::

:::step{why="Emptiest leaves: 2 keys."}
$100/2 = 50$ leaves, 49 splits
:::

:::answer
Between **24 and 49**. No order can leave this range.
:::
::::

:::pyq{id="cse-2009-cs-44" view="row" title="Seven keys, three answers" tests="trick-rule-matters" depth="quick"}
:::
:::practice{id="nx-dbms-10-07-q03" view="row" title="Rising keys, four in a leaf" depth="quick"}
:::

## Fuller leaves

**Picture it:** a bus is full and one more person comes. The driver could call a second bus at once. But the bus in front has free seats. One person changes over, and the second bus stays at home.

:::machine{#fig-lend spec="dbms-10-lend" depth="quick"}
:::

:::note{#rule-fill title="Rule: keys that only grow, m places in a leaf" depth="quick"}
$$\text{split at once: about } \tfrac{m}{2} \text{ keys in a leaf} \qquad \text{ask the left neighbour first: about } m$$

When a key moves to the neighbour, the signpost between them must be corrected.
:::

::::example{#ex-fill level="medium" title="A thousand rising keys" depth="quick"}
A leaf has 10 places. Keys only grow. How many leaves are there in the end, with each rule?


:::step{why="Split at once: 11 keys become 6 and 5."}
Finished leaves hold 6
:::

:::step{why="About $1000/6$."}
166 leaves
:::

:::step{why="With the neighbour's help each leaf gets full."}
$1000/10 = 100$ leaves
:::

:::answer
About **166 against 100** leaves.
:::
::::

**Spot it:** “move a value to the left sibling”, “average number of keys in each leaf”, “inserted in increasing order”.

:::trick{#trick-finished-leaves title="Look at the leaves that are finished" depth="quick"}
Rising keys only touch the last leaf. All leaves before it never change again. So ask how full a leaf is when it stops being the last one.


- **Works when:** the keys come in rising order and the sequence is long.
- **Fails when:** the keys come in random order. Then a leaf is filled later as well, and the average is about 69 %.
- **Example:** 5 places, split at once: 6 keys become 3 and 3, so 3 keys stay.
:::

::::example{#ex-fill-small view="row" level="easy" title="One key moves over" adds="the neighbour takes a key and the signpost changes" depth="quick"}
At most 3 keys in a leaf. The tree has the root 30 and the leaves (10, 20) and (30, 40, 50). Insert 60, and ask the left neighbour first.


:::step{why="The right leaf is full, the left one has a free place."}
30 moves over
:::

:::step{why="The right leaf begins with 40 now."}
Signpost 40
:::

:::answer
Root **40**, leaves **(10, 20, 30)** and **(40, 50, 60)**. No split.
:::


:::machine{#fig-ex-fill-small spec="dbms-10-ex-fill-small" depth="quick"}
:::
::::

::::example{#ex-fill-share view="row" level="medium" title="How full in per cent?" adds="the longer half decides for small leaves" depth="quick"}
4 places in a leaf, keys only grow. How full are the finished leaves, if they split at once?


:::step{why="Longer half on the left: 5 keys become 3 and 2."}
3 of 4: 75 %
:::

:::step{why="Longer half on the right: 2 and 3."}
2 of 4: 50 %
:::

:::answer
**75 % or 50 %.** For large leaves both come close to one half.
:::
::::

::::example{#ex-fill-down view="row" level="gate" title="Falling keys" adds="the rule helps only on the side where it asks" depth="quick"}
The keys fall: 80, 70, …, 10. A full leaf asks its **left** neighbour first. Does that help?


:::step{why="Every new key goes to the first leaf."}
It has no left neighbour
:::

:::step{why="So it splits each time."}
As if there were no such rule
:::

:::answer
**No.** For falling keys the rule would have to ask the right neighbour.
:::


:::machine{#fig-ex-fill-down spec="dbms-10-ex-fill-down" depth="quick"}
:::
::::

:::pyq{id="cse-2000-b-21-b" view="row" title="Nine keys, left sibling first" tests="rule-fill" depth="quick"}
:::
:::pyq{id="cse-2000-b-21-c" view="row" title="The average with splits" tests="trick-finished-leaves" depth="quick"}
:::
:::pyq{id="cse-2000-b-21-d" view="row" title="The average with moving" tests="trick-finished-leaves" depth="quick"}
:::
:::practice{id="nx-dbms-10-07-q04" view="row" title="After moving a key" depth="quick"}
:::
:::practice{id="nx-dbms-10-07-q05" view="row" title="Leaves for 900 keys" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- Go down to the leaf. Room: finished.
- Leaf too full: cut it, and **copy** the first key of the new leaf up.
- Inner node too full: cut it, and **move** the middle key up.
- The tree gets higher only when the root splits.
- Leaf splits are the leaves at the end minus one.
- Rising keys leave half full leaves, unless a neighbour takes some keys first.
:::

Next: the way back. What happens when a leaf gets too empty?
