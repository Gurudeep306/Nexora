---
id: bplus-search
subject: dbms
chapter: indexing
title: Searching a B+ tree
order: 6
prerequisites: [bplus-trees]
pyq_topics: [db/indexing]
est_minutes: 42
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every number is worked out by _checks/dbms/ch10_lessons.py, ch10_tricks.py and ch10_practice.py."
  - "Search, range scan and height bounds checked against Silberschatz, Korth and Sudarshan, Database System Concepts, and Elmasri and Navathe, Fundamentals of Database Systems."
updated: "2026-12-26"
---


You type a booking number, and the row is there in a few milliseconds. The table has millions of rows. How many blocks did the database read? You can work it out with a small multiplication, and the answer is nearly always 3 or 4.

:::why{#why}
- **The problem:** Reading a block is the slow part. We want to know the number of reads **before** we build an index.
- **The obvious way:** Build it and measure.
- **Where it hurts:** The table may grow a hundred times larger next year. A measurement of today says nothing about that.
- **The idea:** Every search takes one node on each level. So count the levels, and the levels follow from two numbers: how many children a node has, and how many pairs a leaf has.
:::

:::terms{#terms}
- **Level:** All nodes with the same distance from the root. The leaves are the last level.
- **Height:** Some books count levels. Others count the steps from the root to a leaf, which is one less.
- **Fan-out:** The number of children of an inner node.
- **Point query:** Asks for one key.
- **Range query:** Asks for all keys between two values.
:::

## One node on each level

Look for 35 in this tree. It is not there. When do we know it?

:::machine{#fig-bp-miss spec="dbms-10-bp-miss" depth="quick"}
:::

- In each node the keys show which pointer to take. The other children are never read.
- Only the **leaf** can say no. So a search without success costs as much as one with success.
- For the record itself, one more block is read: the block of the table.

## Each level multiplies the reach

Our index has leaves with 255 pairs and nodes with 256 children.

:::machine{#fig-grow spec="dbms-10-grow" depth="quick"}
:::

- One leaf reaches 255 keys. Two levels reach 65 280, three levels more than 16 million.
- A table that is 256 times larger costs **one** block more for each search.
- The root is used by every search, so it usually stays in memory. That saves one read.

:::intuition{#picture title="Keep this picture" depth="quick"}
A post code. The first digit chooses a region, the next one a town, the next one a street. Each digit is one small decision, and a few digits are enough for a whole country.
:::

:::world{#world}
- **`EXPLAIN` in PostgreSQL:** With `ANALYZE, BUFFERS` it shows how many blocks a query has touched.
- **Upper levels in memory:** They are few blocks. Databases keep them in the buffer, so often only the leaf and the record come from the disk.
- **Large tables:** With wide nodes, four levels are enough for billions of keys.
:::

## How many levels for so many records?

**Picture it:** you pack 40 lakh letters into boxes of 255. The boxes go onto pallets of 256, and the pallets into containers of 256. How often do you pack before there is only one thing left? Each round of packing is one level of the tree.

:::machine{#fig-pack spec="dbms-10-pack" depth="quick"}
:::

:::note{#rule-levels title="Rule: divide until one node is left" depth="quick"}
$$\left\lceil \frac{n}{q} \right\rceil \to \left\lceil \frac{\cdot}{p} \right\rceil \to \dots \to 1 \qquad \text{or: } p^{\,h-1} \cdot q \ge n$$

$n$ keys, $q$ pairs in a leaf, $p$ children, $h$ levels, all nodes full. Reading the record costs $h + 1$.
:::

::::example{#ex-levels level="medium" title="40,00,000 bookings" depth="quick"}
Leaves hold 255 pairs, inner nodes have 256 children, all nodes are as full as possible. How many blocks are read for one record?


:::step{why="Leaves."}
$\lceil 40{,}00{,}000 / 255 \rceil = 15{,}687$
:::

:::step{why="The level above."}
$\lceil 15{,}687 / 256 \rceil = 62$
:::

:::step{why="The root."}
$\lceil 62 / 256 \rceil = 1$
:::

:::step{why="Three levels, and the block of the record."}
$3 + 1$
:::

:::answer
**4 blocks.**
:::
::::

**Spot it:** “minimum number of disk accesses to retrieve any record”, “height of the tree”, “maximum number of internal nodes”.

:::trick{#trick-multiply-up title="Multiply until it is enough" depth="quick"}
Start with $q$, then multiply by $p$ again and again. The number of values you wrote down is the number of levels.


- **Works when:** the nodes are full, so “minimum number of accesses”.
- **Fails when:** the question wants the **maximum**. Then the nodes are half full and the root has 2 children.
- **Example:** 255, then 65 280, then 16 711 680. 40 lakh is reached with the third value: 3 levels.
:::

::::example{#ex-levels-two view="row" level="easy" title="Fifty thousand keys" adds="two levels go further than one expects" depth="quick"}
The same nodes. How many levels do 50 000 keys need?


:::step{why="One leaf."}
255, too few
:::

:::step{why="Two levels."}
$256 \cdot 255 = 65\,280$, enough
:::

:::answer
**2 levels**, with 197 leaves under one root.
:::


:::machine{#fig-ex-levels-two spec="dbms-10-ex-levels-two" depth="quick"}
:::
::::

::::example{#ex-levels-half view="row" level="medium" title="The same bookings, half full" adds="the worst case has often the same height" depth="quick"}
Now every node is as empty as allowed: 128 pairs in a leaf, 128 children. How many levels at most?


:::step{why="Fewest keys on 3 levels."}
$2 \cdot 128 \cdot 128 = 32\,768$, possible
:::

:::step{why="Fewest keys on 4 levels."}
$2 \cdot 128^3 = 4\,194\,304$, too many
:::

:::answer
**3 levels** again. Half full nodes double the index, but not the height.
:::


:::machine{#fig-ex-levels-half spec="dbms-10-ex-levels-half" depth="quick"}
:::
::::

::::example{#ex-levels-inner view="row" level="gate" title="The most inner nodes" adds="the most nodes means rounding down" depth="quick"}
Inner nodes have 3 to 6 children, and the root has at least 2. The tree has 30 leaves. How many inner nodes can it have at most?


:::step{why="Every node takes only 3 children."}
$\lfloor 30/3 \rfloor = 10$
:::

:::step{why="Next level."}
$\lfloor 10/3 \rfloor = 3$
:::

:::step{why="The root takes these 3."}
1
:::

:::answer
$10 + 3 + 1 =$ **14**. Round down, because a group with fewer than 3 is not allowed.
:::
::::

:::pyq{id="cse-2020-cs-54" view="row" title="One million records" tests="trick-multiply-up" depth="quick"}
:::
:::pyq{id="cse-1997-b-64-b" view="row" title="The most internal nodes" tests="rule-levels" depth="quick"}
:::
:::pyq{id="cse-1997-b-64-c" view="row" title="The fewest leaves" tests="rule-levels" depth="quick"}
:::
:::pyq{id="cse-1994-b-37-b" view="row" title="The nodes of a search" tests="rule-levels" depth="quick"}
:::
:::practice{id="nx-dbms-10-06-q01" view="row" title="Blocks for one record" depth="quick"}
:::
:::practice{id="nx-dbms-10-06-q02" view="row" title="One level more" depth="quick"}
:::

## How many keys stand above the leaves?

**Picture it:** a street of houses in a row, with a fence between each two neighbours. Ten houses need nine fences. It does not matter how the fences are painted or who built them. A signpost is such a fence: it separates two leaves.

:::machine{#fig-signs spec="dbms-10-signs" depth="quick"}
:::

:::note{#rule-signs title="Rule: one less than the leaves" depth="quick"}
$$\text{keys in the inner nodes} = \ell - 1$$

$\ell$ is the number of leaves. The order of the tree and the number of levels do not matter.
:::

::::example{#ex-signs level="easy" title="Our index" depth="quick"}
The index on 20,000 passengers has 79 full leaves. How many signposts stand above them?


:::step{why="Between two neighbours stands one signpost."}
$79 - 1$
:::

:::answer
**78 signposts.** They all fit in the root.
:::
::::

**Spot it:** “total number of key values in the internal nodes”.

:::trick{#trick-fences title="Leaves minus one, always" depth="quick"}
Do not draw a tree. Take the number of leaves and subtract 1.


- **Works when:** every inner node has one child more than keys, as in every B⁺ tree.
- **Fails when:** it is a B-tree. There the keys above the leaves are real records, but their number is still leaves minus one.
- **Example:** 40 leaves: 39 signposts, with 2, 3 or 4 levels.
:::

::::example{#ex-signs-six view="row" level="easy" title="Seven keys, step by step" adds="the picture shows the first signposts" depth="quick"}
Order 4, at most 3 keys in a leaf. The keys 1, 2, …, 7 are inserted. How many signposts are there?


:::step{why="Leaves in the end."}
(1, 2), (3, 4), (5, 6, 7)
:::

:::step{why="One less."}
2
:::

:::answer
**2 signposts:** 3 and 5.
:::


:::machine{#fig-ex-signs-six spec="dbms-10-ex-signs-six" depth="quick"}
:::
::::

::::example{#ex-signs-split view="row" level="medium" title="When an inner node splits" adds="an inner split makes no new signpost" depth="quick"}
Order 3, at most 2 keys in a leaf. The keys 1 to 8 are inserted. Does the split of the inner node change the count?


:::step{why="A leaf split copies a key up."}
One leaf more, one signpost more
:::

:::step{why="An inner split only moves a key up."}
Nothing more
:::

:::answer
**No.** In the end there are 4 leaves and 3 signposts on two levels.
:::


:::machine{#fig-ex-signs-split spec="dbms-10-ex-signs-split" depth="quick"}
:::
::::

::::example{#ex-signs-pointers view="row" level="gate" title="Count the child pointers" adds="nodes, keys and pointers belong together" depth="quick"}
A B⁺ tree has 40 leaves and 13 inner nodes. How many child pointers are there in all?


:::step{why="Every node except the root is the child of one node."}
$40 + 13 - 1$
:::

:::step{why="The other way: keys and one more for each inner node."}
$39 + 13$
:::

:::answer
**52 pointers**, both ways.
:::
::::

:::pyq{id="cse-1997-b-64-a" view="row" title="A formula for the keys" tests="trick-fences" depth="quick"}
:::
:::practice{id="nx-dbms-10-06-q03" view="row" title="From signposts to leaves" depth="quick"}
:::

## A range query

**Picture it:** you want all pages of the letter M in a dictionary. You open the book once at the beginning of M, and then you turn page after page until N appears. Nobody opens the book again for each word.

:::machine{#fig-range spec="dbms-10-range" depth="quick"}
:::

:::note{#rule-range title="Rule: down once, then along" depth="quick"}
$$\text{nodes} = h + (\text{leaves with hits or the end} - 1)$$

The first leaf is already part of the way down. The scan stops at the first key that is too large.
:::

::::example{#ex-range level="medium" title="A week of bookings" depth="quick"}
The tree has 3 levels. The range holds 1000 keys, and it begins with the first key of a full leaf of 255 pairs. How many nodes are read?


:::step{why="Leaves with hits."}
$\lceil 1000 / 255 \rceil = 4$
:::

:::step{why="The fourth leaf also holds larger keys."}
Stop there
:::

:::step{why="Way down, then three more leaves."}
$3 + 3$
:::

:::answer
**6 nodes.** The records come on top.
:::
::::

**Spot it:** “greater than or equal to … and less than …”, “minimum number of nodes that must be fetched”.

:::trick{#trick-levels-plus-links title="Levels plus links" depth="quick"}
Find the first leaf with your finger and count the levels. Then count only the **links** you follow.


- **Works when:** the leaves are linked.
- **Fails when:** the last hit stands at the end of a leaf. For a range of the form “up to 25” the next leaf must be read as well, unless the key 25 itself was found.
- **Example:** 3 levels, 2 links: 5 nodes.
:::

::::example{#ex-range-one view="row" level="easy" title="One leaf is enough" adds="a short range can cost the same as one key" depth="quick"}
All keys from 46 to 52.


:::step{why="Way down to the leaf 45, 50, 55."}
3 nodes
:::

:::step{why="55 is too large."}
No link is followed
:::

:::answer
**3 nodes.**
:::


:::machine{#fig-ex-range-one spec="dbms-10-ex-range-one" depth="quick"}
:::
::::

::::example{#ex-range-low view="row" level="medium" title="From 5 to 28" adds="the leaf that says stop is read as well" depth="quick"}
All keys from 5 to 28.


:::step{why="Way down to the leaf 5, 10."}
3 nodes
:::

:::step{why="Links to 15, 20, 25 and to 30, 40."}
2 nodes
:::

:::step{why="30 is too large."}
Stop
:::

:::answer
**5 nodes** for 5 keys.
:::


:::machine{#fig-ex-range-low spec="dbms-10-ex-range-low" depth="quick"}
:::
::::

::::example{#ex-range-rows view="row" level="gate" title="With the records" adds="the order of the table decides the price" depth="quick"}
500 keys are in the range. The table has 20 records in a block. How many blocks of the **table** are read at most: with a clustered index, and with a secondary one?


:::step{why="Clustered: the records are neighbours."}
$500/20 = 25$, and 1 more if they begin inside a block
:::

:::step{why="Secondary: each record may be in another block."}
500
:::

:::answer
**26 against 500.** For large ranges, a secondary index can be slower than reading the whole table.
:::
::::

:::pyq{id="cse-2015-2-cs-6" view="row" title="From 7 up to 15" tests="trick-levels-plus-links" depth="quick"}
:::
:::practice{id="nx-dbms-10-06-q04" view="row" title="Nodes of a range" depth="quick"}
:::

## Does it cost more when the key is missing?

**Picture it:** you look for a friend in a house with three floors. If guests sit on every floor, you may be lucky on the first one. If all sit on the top floor, you always climb all the stairs.

:::machine{#fig-early spec="dbms-10-early" depth="quick"}
:::

:::note{#rule-same title="Rule: only the B-tree can stop early" depth="quick"}
| | key is there | key is missing |
|---|---|---|
| B-tree | 1 to $h$ nodes | $h$ nodes |
| B⁺ tree | $h$ nodes | $h$ nodes |
:::

::::example{#ex-same level="easy" title="A signpost is no hit" depth="quick"}
In a B⁺ tree with 3 levels, the wanted key stands in the root. How many nodes are read?


:::step{why="The root only shows the way."}
Go on
:::

:::step{why="The pair with the record pointer is in a leaf."}
3 nodes
:::

:::answer
**3 nodes**, the same as for every other key.
:::
::::

**Spot it:** “successful and unsuccessful search”, “independent of the specific key value”.

:::trick{#trick-where-records title="Ask where the record pointers are" depth="quick"}
On all levels: the time varies for a key that is found. Only in the leaves: always the same.


- **Works when:** all leaves are on one level, as in both trees.
- **Fails when:** blocks are kept in memory. Then a search can be faster because its nodes were read before.
- **Example:** a missing key is only certain in a leaf, so its cost is constant in both trees.
:::

::::example{#ex-same-miss view="row" level="easy" title="A missing key in a B-tree" adds="no is only certain at the bottom" depth="quick"}
Look for 35 in the B-tree.


:::step{why="Each node says only: not here, go on."}
One node on each level
:::

:::step{why="The leaf has no 35 and no children."}
Now it is certain
:::

:::answer
All levels are read.
:::


:::machine{#fig-ex-same-miss spec="dbms-10-ex-same-miss" depth="quick"}
:::
::::

::::example{#ex-same-mean view="row" level="medium" title="The average in a B-tree" adds="an early stop helps only a few keys" depth="quick"}
A B-tree has 1 key in the root, 2 keys on the second level and 4 keys on the third. Each key is wanted equally often. How many nodes are read on average?


:::step{why="Add the nodes for all seven keys."}
$1 \cdot 1 + 2 \cdot 2 + 4 \cdot 3 = 17$
:::

:::step{why="Divide by the keys."}
$17/7 \approx 2.43$
:::

:::answer
**2.43 nodes** in place of 3. With wide nodes nearly all keys are at the bottom, and the gain disappears.
:::
::::

::::example{#ex-same-ghost view="row" level="gate" title="The signpost without a record" adds="a signpost may outlive its key" depth="quick"}
A B⁺ tree has the root 30 and the leaves (10, 20) and (35, 40). Is there a record with the key 30?


:::step{why="30 is a signpost: go right."}
Leaf 35, 40
:::

:::step{why="No 30 there."}
Not found
:::

:::answer
**No.** The record was deleted. The signpost still separates the two leaves correctly.
:::


:::machine{#fig-ex-same-ghost spec="dbms-10-ex-same-ghost" depth="quick"}
:::
::::

:::pyq{id="cse-2002-b-65-a" view="row" title="Constant or variable?" tests="trick-where-records" depth="quick"}
:::
:::practice{id="nx-dbms-10-06-q05" view="row" title="Which searches always cost the same?" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- A search reads one node on each level, and one more block for the record.
- $h$ levels reach $p^{h-1} \cdot q$ keys when all nodes are full.
- Fewest accesses: full nodes, round up. Most nodes: half full, round down.
- Signposts are always one less than the leaves.
- Range: levels plus links. Stop at the first key that is too large.
- A B⁺ tree costs the same for every key, found or not.
:::

Next: how the tree changes when a new key finds its leaf full.
