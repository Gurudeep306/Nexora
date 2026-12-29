---
id: b-trees
subject: dbms
chapter: indexing
title: B-trees
order: 3
prerequisites: [index-sizes]
pyq_topics: [db/indexing]
est_minutes: 44
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every number is worked out by _checks/dbms/ch10_lessons.py, ch10_tricks.py and ch10_practice.py."
  - "Search, insertion and size bounds of B-trees checked against Elmasri and Navathe, Fundamentals of Database Systems, and Cormen, Leiserson, Rivest and Stein, Introduction to Algorithms."
updated: "2026-12-26"
---


Our multilevel index is perfect on the day it is built. Then 500 new bookings arrive. In which block do their entries go, when every block is full? In 1970 two engineers gave an answer that nearly every database still uses: let a full block **split**, and let the tree grow at the **top**.

:::why{#why}
- **The problem:** The blocks of a multilevel index are packed and sorted. A new entry in the middle finds no room.
- **The obvious way:** Hang extra blocks behind the full ones, or build the whole index again each night.
- **Where it hurts:** Chains of extra blocks make some searches slow. Rebuilding a large index takes hours.
- **The idea:** Keep every node between half full and full. When one gets too full, cut it into two halves and send the middle key up. All leaves stay on one level.
:::

:::terms{#terms}
- **Node:** One block of the index. It holds several keys in sorted order.
- **Child pointer:** Leads to a node one level below. Between two keys stands one pointer.
- **Order $p$:** The most **children** of a node. So it has at most $p - 1$ keys.
- **Leaf:** A node without children. All leaves are on the same level.
- **Split:** A node with one key too many becomes two nodes, and its middle key moves up.
- **Record pointer:** In a B-tree it stands beside **every** key, on every level.
:::

## One node, many ways down

A binary tree asks one question in each node. A node of a B-tree is a whole block, so it can hold many keys and lead to many children. The keys here are the last two digits of a PNR.

:::machine{#fig-b-search spec="dbms-10-b-search" depth="quick"}
:::

- Two keys cut the numbers into three parts, so three pointers lead down.
- Keys left of 60 are smaller, keys right of it are larger, on all levels below.
- If the key stands in the node itself, the search stops there. It need not go to a leaf.

## How the tree grows

Order 4: at most 3 keys in a node. Put keys in one after another, and see what happens to the fourth one.

:::machine{#fig-b-insert spec="dbms-10-b-insert" depth="quick"}
:::

1. Go down to the leaf where the key belongs. A new key always lands in a **leaf**.
2. If there is room, finished.
3. If not, split: left half, middle key, right half. The middle key moves up to the parent.
4. The parent may be too full now. Split it in the same way.
5. If the root splits, a new root is made with one key. Only then does the tree get **one level higher**.

:::intuition{#picture title="Keep this picture" depth="quick"}
A crowded table in a restaurant. When too many people sit down, the table is divided into two, and one person stands up and tells newcomers which table is theirs. When too many people stand there, their group is divided too.
:::

:::world{#world}
- **Rudolf Bayer and Edward McCreight** described the B-tree while they worked at Boeing. What the B stands for was never explained.
- **SQLite:** It keeps an index in a B-tree with keys on all levels, and the table itself in a B⁺ tree.
- **Order:** Books define it in different ways. Some mean the most children, some the fewest keys. In an exam, use the words of the question.
:::

## How many splits can happen?

**Picture it:** a row of full glasses on a staircase. You pour one drop into the lowest glass. It runs over into the next one, and that one runs over as well. If one glass on the way has room, the water stops there.

:::machine{#fig-b-splits spec="dbms-10-b-splits" depth="quick"}
:::

:::note{#rule-splits title="Rule: a split runs up, until somebody has room" depth="quick"}
$$\text{splits} \le L \qquad \text{new nodes} \le L + 1$$

This is for **one** insert, and $L$ is the number of levels before it. Each split makes one new node, and the split of the root makes a new root as well.
:::

::::example{#ex-splits level="medium" title="Seven keys, order 3" depth="quick"}
The keys 1, 2, …, 7 are inserted in this order into an empty B-tree of order 3 (at most 2 keys in a node). How many splits?


:::step{why="3 makes the first leaf too full."}
Split 1: 2 goes up
:::

:::step{why="5 fills the last leaf again."}
Split 2: 4 goes up
:::

:::step{why="7 fills it once more, and 6 goes up to 2, 4."}
Splits 3 and 4
:::

:::answer
**4 splits**, and the tree has 3 levels.
:::
::::

**Spot it:** “maximum number of node splits”, “nodes newly created”, “built from scratch”, “successive insertions”.

:::trick{#trick-two-new-keys title="After the first split, count two by two" depth="quick"}
For order 4, a leaf after a split keeps at most 2 of its 4 keys. So each later leaf split needs at least 2 more inserts.


- **Works when:** order 4, and you want the most splits: insert rising keys and leave the longer half on the right.
- **Fails when:** the order is larger. A leaf then needs more new keys: about half of a node.
- **Example:** 4 keys: 1 split. 6, 8 and 10 keys: 2, 3 and 4 leaf splits, and at 10 the root splits too: 5.
:::

::::example{#ex-seven view="row" level="easy" title="Watch the seven keys" adds="a split in a leaf may start another one above" depth="quick"}
Insert 1 to 7 into a B-tree of order 3 and count.


:::step{why="Leaf splits come with 3, 5 and 7."}
3 splits
:::

:::step{why="At 7 the root holds 2, 4, 6."}
One key too many: split 4
:::

:::answer
**4 splits.**
:::


:::machine{#fig-ex-seven spec="dbms-10-ex-seven" depth="quick"}
:::
::::

::::example{#ex-other-way view="row" level="medium" title="The same keys, another order" adds="how often nodes split depends on the order of the keys" depth="quick"}
Insert 3, 6, 1, 2, 4, 5, 7 into a B-tree of order 3. How many splits now?


:::step{why="3, 6, 1: the first split."}
3 becomes the root
:::

:::step{why="2 and 4 find room, then 4, 5, 6 is too full."}
Split 2: 5 goes up
:::

:::step{why="7 finds room beside 6."}
No split
:::

:::answer
**2 splits**, and the tree has only 2 levels.
:::


:::machine{#fig-ex-order spec="dbms-10-ex-order" depth="quick"}
:::
::::

::::example{#ex-count-nodes view="row" level="gate" title="Splits from the number of nodes" adds="each split makes one node, each new root one more" depth="quick"}
A B-tree was built by inserts only. It has 23 nodes on 3 levels. How many splits have happened?


:::step{why="It began with one node."}
1
:::

:::step{why="Two new roots were made, because the tree got two levels higher."}
2
:::

:::step{why="All other nodes come from splits."}
$23 - 1 - 2$
:::

:::answer
**20 splits.** In short: nodes minus levels.
:::
::::

:::pyq{id="cse-2008-cs-41" view="row" title="Ten keys, order 4" tests="trick-two-new-keys" depth="quick"}
:::
:::pyq{id="it-2005-cs-23" view="row" title="New nodes in four levels" tests="rule-splits" depth="quick"}
:::
:::practice{id="nx-dbms-10-03-q01" view="row" title="Splits of nine keys" depth="quick"}
:::
:::practice{id="nx-dbms-10-03-q02" view="row" title="The most new nodes" depth="quick"}
:::

## Which nodes are in the tree afterwards?

**Picture it:** you do it by hand with paper and a rubber. Only the nodes on one path from the root to a leaf can change. Everything else stays as it is, so never draw it again.

:::machine{#fig-b-after spec="dbms-10-b-after" depth="quick"}
:::

:::note{#rule-after title="Rule: only one path changes" depth="quick"}
$$\underbrace{\text{left half}}_{\text{stays}} \;\big|\; \underbrace{\text{middle key}}_{\text{moves up}} \;\big|\; \underbrace{\text{right half}}_{\text{new node}}$$

With an odd number of keys the middle is clear. With an even number there are two middles: a question should say which one goes up.
:::

::::example{#ex-after level="medium" title="One insert, two splits" depth="quick"}
Order 3. The root is 60, its left child 30 has the leaves (10, 20) and (40, 50). Insert 45, then 25. What is in the left child afterwards?


:::step{why="45: the leaf 40, 45, 50 splits."}
45 goes up: 30, 45
:::

:::step{why="25: the leaf 10, 20, 25 splits."}
20 goes up: 20, 30, 45, too full
:::

:::step{why="The node splits too."}
30 goes up to the root
:::

:::answer
The root is **30, 60**. The old left child is now **20** and its new neighbour **45**.
:::
::::

**Spot it:** a drawn tree, “after the insertion”, “which of the following nodes will be present”.

:::trick{#trick-one-path title="Draw only the path" depth="quick"}
Write down the leaf with the new key, sorted. Too long? Circle the middle, move it up, repeat. Check the options against these few nodes.


- **Works when:** one or two keys are inserted.
- **Fails when:** the first insert changed the path. The second key must go down in the **new** tree.
- **Example:** after 20 has moved up, 25 belongs to the leaf behind 20.
:::

::::example{#ex-room view="row" level="easy" title="There is room" adds="no split means that one node changes" depth="quick"}
Order 4. The root is 30, 60 with the leaves (10, 20), (40, 50) and (70, 80). Insert 45.


:::step{why="Between 30 and 60: the middle leaf."}
40, 50
:::

:::step{why="Three keys fit."}
40, 45, 50
:::

:::answer
Only this leaf changes: **40, 45, 50**.
:::


:::machine{#fig-ex-room spec="dbms-10-ex-room" depth="quick"}
:::
::::

::::example{#ex-which-middle view="row" level="medium" title="Two middles" adds="an even number of keys gives two correct trees" depth="quick"}
Order 4. Insert 10, 20, 30, 40. Which key becomes the root?


:::step{why="Four keys: 20 and 30 are both in the middle."}
Two choices
:::

:::step{why="Longer half on the left."}
30 goes up: 10, 20 and 40
:::

:::step{why="Longer half on the right."}
20 goes up: 10 and 30, 40
:::

:::answer
**30 or 20.** Both trees are correct. Use the rule that the question gives.
:::


:::machine{#fig-ex-which-middle spec="dbms-10-ex-which-middle" depth="quick"}
:::
::::

::::example{#ex-sorted-test view="row" level="gate" title="Test the options" adds="a node that breaks the order cannot be in any tree" depth="quick"}
After some inserts, the root is 40, 70. Can (30, 50) be a node below it?


:::step{why="30 belongs left of 40."}
First child
:::

:::step{why="50 belongs between 40 and 70."}
Second child
:::

:::answer
**No.** Two keys can share a node only if no key above separates them.
:::
::::

:::pyq{id="it-2007-cs-84" view="row" title="Two inserts, four candidates" tests="trick-one-path" depth="quick"}
:::
:::practice{id="nx-dbms-10-03-q03" view="row" title="The root afterwards" depth="quick"}
:::

## The largest order that fits

**Picture it:** you pack a lunch box with rolls and napkins: a napkin, a roll, a napkin, a roll, a napkin. There is always one napkin more than rolls. The box has a fixed length. How many rolls fit?

:::machine{#fig-b-node spec="dbms-10-b-node" depth="quick"}
:::

:::note{#rule-order title="Rule: p pointers, p − 1 keys with their records" depth="quick"}
$$p \cdot P + (p - 1)(K + R) \le B \quad\Rightarrow\quad p = \left\lfloor \frac{B + K + R}{P + K + R} \right\rfloor$$

$P$ is a block pointer, $K$ a key, $R$ a record pointer. In a B-tree every key has its record pointer.
:::

::::example{#ex-order level="medium" title="Block, key, two pointers" depth="quick"}
Block 1024 bytes, key 12, record pointer 8, block pointer 6. What is the largest order?


:::step{why="One more pointer than keys."}
$6p + 20(p - 1) \le 1024$
:::

:::step{why="Bring it together."}
$26p \le 1044$, so $p \le 40.15$
:::

:::answer
**p = 40.** Check: $240 + 780 = 1020 \le 1024$.
:::
::::

**Spot it:** block size, key size, “data pointer”, “block pointer” or “tree pointer”, and “order p”.

:::trick{#trick-lend-one-key title="Lend the missing key" depth="quick"}
Add one key and one record pointer to the block. Then all parts have the same size, and one division is enough.


- **Works when:** the order is the most children, as in $p$ pointers and $p - 1$ keys.
- **Fails when:** the order $d$ means $d$ to $2d$ keys. Then $2d$ keys and $2d + 1$ pointers must fit.
- **Example:** $(1024 + 20)/26 = 40.15$, so 40.
:::

::::example{#ex-tiny view="row" level="easy" title="A tiny block" adds="the formula, and the node drawn piece by piece" depth="quick"}
Block 64 bytes, and key, record pointer and block pointer have 4 bytes each. Order?


:::step{why="$4p + 8(p - 1) \le 64$"}
$12p \le 72$
:::

:::answer
**p = 6**: 5 keys and 6 pointers fill the block exactly.
:::


:::machine{#fig-ex-tiny spec="dbms-10-ex-tiny" depth="quick"}
:::
::::

::::example{#ex-other-order view="row" level="medium" title="Another meaning of order" adds="here the order is the fewest keys" depth="quick"}
Block 1024, key 12, record pointer 8, block pointer 6. A node has $d$ to $2d$ keys. What is the largest $d$?


:::step{why="$2d$ keys and $2d + 1$ pointers."}
$20 \cdot 2d + 6(2d + 1) \le 1024$
:::

:::step{why="$52d \le 1018$."}
$d \le 19.57$
:::

:::answer
**d = 19.** The same block, but another number.
:::
::::

::::example{#ex-head view="row" level="gate" title="A head in each node" adds="subtract first, then lend" depth="quick"}
Block 512 bytes with a head of 32 bytes. Key 8, record pointer 8, block pointer 4. Order?


:::step{why="Room for the rest."}
$512 - 32 = 480$
:::

:::step{why="Lend one key and one record pointer."}
$(480 + 16)/20 = 24.8$
:::

:::answer
**p = 24.**
:::


:::machine{#fig-ex-head spec="dbms-10-ex-head" depth="quick"}
:::
::::

:::pyq{id="it-2004-it-79" view="row" title="512 bytes, keys of 10" tests="rule-order" depth="quick"}
:::
:::practice{id="nx-dbms-10-03-q04" view="row" title="The order of a node" depth="quick"}
:::

## Fewest and most keys

**Picture it:** two families, each with three generations. In the first one everybody has as few children as the rules allow, in the second as many as possible. The same height, but very different numbers of people.

:::machine{#fig-bounds spec="dbms-10-bounds" depth="quick"}
:::

:::note{#rule-bounds title="Rule: the thinnest and the fattest tree" depth="quick"}
$$2 \left\lceil \tfrac{p}{2} \right\rceil^{h-1} - 1 \;\le\; n \;\le\; p^h - 1$$

$h$ is the number of levels, $n$ the number of keys. Fewest: the root has 2 children, all others $\lceil p/2 \rceil$.
:::

::::example{#ex-bounds level="medium" title="Order 5, three levels" depth="quick"}
How many keys has a B-tree of order 5 with three levels at least and at most?


:::step{why="Least number of children: $\lceil 5/2 \rceil = 3$."}
$2 \cdot 3^2 - 1 = 17$
:::

:::step{why="Most: 5 children everywhere."}
$5^3 - 1 = 124$
:::

:::answer
**17 to 124 keys.**
:::
::::

**Spot it:** “minimum number of keys”, “maximum height for n keys”, “derive the bounds”.

:::trick{#trick-leaves-first title="Count the leaves, then minus one" depth="quick"}
The number of children one level **below** the leaves would be $2 \lceil p/2 \rceil^{h-1}$ or $p^h$. The number of keys is one less.


- **Works when:** the keys of the **whole** B-tree are asked for.
- **Fails when:** only the keys in the leaves are asked for. Then multiply leaves by keys in a leaf.
- **Example:** order 3, three levels: $2 \cdot 2^2 - 1 = 7$ and $3^3 - 1 = 26$.
:::

::::example{#ex-two-levels view="row" level="easy" title="Order 4, two levels" adds="the root alone may have one key" depth="quick"}
Between which numbers of keys does the tree have two levels?


:::step{why="Fewest: a root with 1 key and two leaves with 1 key each."}
3
:::

:::step{why="Most: $4^2 - 1$."}
15
:::

:::answer
**3 to 15 keys.**
:::


:::machine{#fig-ex-two-levels spec="dbms-10-ex-two-levels" depth="quick"}
:::
::::

::::example{#ex-hundred view="row" level="medium" title="Order 100, four levels" adds="even the thinnest tree holds very much" depth="quick"}
How many keys are there at least?


:::step{why="$\lceil 100/2 \rceil = 50$"}
$2 \cdot 50^3 - 1$
:::

:::answer
**249,999 keys.** With fewer keys the tree has at most 3 levels.
:::


:::machine{#fig-ex-hundred spec="dbms-10-ex-hundred" depth="quick"}
:::
::::

::::example{#ex-highest view="row" level="gate" title="The highest tree for a million keys" adds="the thinnest tree gives the worst height" depth="quick"}
A B-tree of order 100 holds $10^6$ keys. How many levels at most?


:::step{why="The thinnest tree must not need more keys than there are."}
$2 \cdot 50^{h-1} - 1 \le 10^6$
:::

:::step{why="$50^3 = 125{,}000$ is fine, $50^4$ is too much."}
$h - 1 = 3$
:::

:::answer
**4 levels.** A binary tree would need at least 20.
:::
::::

:::pyq{id="cse-1999-b-69" view="row" title="Bounds for degree m" tests="rule-bounds" depth="quick"}
:::
:::practice{id="nx-dbms-10-03-q05" view="row" title="The fewest keys" depth="quick"}
:::
:::practice{id="nx-dbms-10-03-q06" view="row" title="Which trees are possible?" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- Order $p$: at most $p$ children, at least $\lceil p/2 \rceil$, the root at least 2.
- Insert: down to a leaf. Too full: middle key up, two halves stay.
- One insert into $L$ levels: up to $L$ splits and $L + 1$ new nodes.
- Built by inserts only: splits = nodes − levels.
- Largest order: $\lfloor (B + K + R)/(P + K + R) \rfloor$.
- Keys: from $2 \lceil p/2 \rceil^{h-1} - 1$ to $p^h - 1$.
:::

Next: keys also go away. Then nodes get too empty, and they help each other or melt together.
