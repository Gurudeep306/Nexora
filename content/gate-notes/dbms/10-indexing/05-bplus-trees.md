---
id: bplus-trees
subject: dbms
chapter: indexing
title: B+ tree structure and order
order: 5
prerequisites: [b-trees]
pyq_topics: [db/indexing]
est_minutes: 48
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every number is worked out by _checks/dbms/ch10_lessons.py, ch10_tricks.py and ch10_practice.py."
  - "Structure, occupancy and node sizes of B+ trees checked against Elmasri and Navathe, Fundamentals of Database Systems, and Silberschatz, Korth and Sudarshan, Database System Concepts; the notes on real systems against the PostgreSQL and MySQL manuals."
updated: "2026-12-26"
---


Show all bookings between 1 and 7 May. A B-tree finds 1 May quickly. But where is 2 May? Perhaps in the parent, perhaps in another branch. The search climbs up and down for every single day. A small change in the tree repairs this, and it makes the tree lower as well.

:::why{#why}
- **The problem:** In a B-tree the records hang on all levels. Reading many keys in order means going up and down all the time.
- **The obvious way:** Search for each key of the range from the root again.
- **Where it hurts:** A range of 1000 keys costs thousands of accesses. And the record pointers fill the upper nodes, where room for children is needed.
- **The idea:** Put **all** keys with their record pointers into the leaves, and link the leaves into a list. The upper nodes keep only signposts.
:::

:::terms{#terms}
- **Leaf:** Holds pairs of a key and a record pointer, and one pointer to the next leaf.
- **Inner node:** Every node above the leaves. It holds keys and child pointers, no record pointers.
- **Signpost:** A key in an inner node. It only shows the way, and it stands in a leaf as well.
- **Order of an inner node:** Its most **children**, $p$.
- **Order of a leaf:** Its most **pairs**, $q$. The two orders are different numbers.
:::

## Every search ends in a leaf

The keys are the last two digits of a PNR. Look for 45. It stands in the root, but there it is only a signpost.

:::machine{#fig-bp-find spec="dbms-10-bp-find" depth="quick"}
:::

- Left of the signpost 45 are the smaller keys. Right of it are 45 **and** all larger keys.
- So the search for 45 goes on to the right, down to a leaf. Only there is the pointer to the record.
- Every search reads the same number of nodes: one on each level.

## The leaves are one sorted list

Now ask for all keys from 15 to 40.

:::machine{#fig-bp-chain spec="dbms-10-bp-chain" depth="quick"}
:::

- Go down **once**, to the leaf where 15 belongs.
- Then follow the links to the right until a key is larger than 40.
- The upper levels are not needed any more. And the keys arrive in sorted order.

:::intuition{#picture title="Keep this picture" depth="quick"}
A book has page numbers on every page, and chapter names at the edge. The names at the edge help you to open the right place. The text itself is only on the pages, and after one page you turn to the next.
:::

:::world{#world}
- **MySQL (InnoDB):** The table itself is a B⁺ tree on the primary key. The leaves hold the whole rows.
- **PostgreSQL:** `CREATE INDEX` builds this kind of tree when you name no other. Its leaves are linked in both directions.
- **File systems:** NTFS and XFS find files and free space with trees of this family.
:::

## How many keys fit in an inner node?

**Picture it:** a street with houses and trees: tree, house, tree, house, tree. At both ends stands a tree. The pointers are the trees and the keys are the houses. The street has a fixed length, so how many trees can stand there?

:::machine{#fig-inner spec="dbms-10-inner" depth="quick"}
:::

:::note{#rule-inner title="Rule: p child pointers and p − 1 keys" depth="quick"}
$$p \cdot P + (p - 1) K \le B \quad\Rightarrow\quad p = \left\lfloor \frac{B + K}{P + K} \right\rfloor$$

No record pointer appears. If one is given, it is for the leaves, or it is a trap.
:::

::::example{#ex-inner level="easy" title="A block of 4096 bytes" depth="quick"}
A key has 8 bytes and a child pointer 8 bytes. How many children can an inner node have?


:::step{why="Add one key to the block."}
$4096 + 8 = 4104$
:::

:::step{why="One pointer and one key together."}
$8 + 8 = 16$
:::

:::step{why="Divide and round down."}
$4104 / 16 = 256.5$
:::

:::answer
**256 children** and 255 keys.
:::
::::

**Spot it:** “order of the internal node”, “degree”, “non-leaf node”, “maximum number of keys in each non-leaf node”.

:::trick{#trick-strike-record title="Strike out what is not in the node" depth="quick"}
Before you calculate, strike out every size that does not belong to this kind of node. Inner node: the record pointer goes. Then add one key and divide.


- **Works when:** a B⁺ tree, and the order counts children.
- **Fails when:** it is a B-tree. There the record pointer stands in every node.
- **Example:** $B = 512$, $K = 9$, $P = 6$, record pointer 7. Strike the 7: $521 / 15$, so 34.
:::

::::example{#ex-inner-small view="row" level="easy" title="A block of 200 bytes" adds="filling the block by hand shows that the rule is right" depth="quick"}
Key 12 bytes, child pointer 8 bytes. How many children?


:::step{why="Add a key and divide."}
$212 / 20 = 10.6$
:::

:::step{why="Test 10 children."}
$80 + 108 = 188$ fits
:::

:::step{why="Test 11 children."}
$88 + 120 = 208$ is too much
:::

:::answer
**10 children.**
:::


:::machine{#fig-ex-inner-small spec="dbms-10-ex-inner-small" depth="quick"}
:::
::::

::::example{#ex-inner-head view="row" level="medium" title="A block with a header" adds="a header makes the block smaller, nothing else" depth="quick"}
Block 1024 bytes, header 24 bytes, key 16 bytes, child pointer 8 bytes. How many **keys** fit?


:::step{why="Room without the header."}
1000 bytes
:::

:::step{why="Add a key and divide."}
$1016 / 24 = 42.3$
:::

:::step{why="42 children have one key less."}
41
:::

:::answer
**41 keys.**
:::


:::machine{#fig-ex-inner-head spec="dbms-10-ex-inner-head" depth="quick"}
:::
::::

::::example{#ex-inner-d view="row" level="gate" title="Order d means d to 2d keys" adds="another definition of order counts keys" depth="quick"}
A node of order $d$ holds between $d$ and $2d$ keys. Block 1024 bytes, key 10 bytes, child pointer 6 bytes. What is the largest $d$?


:::step{why="$2d$ keys and $2d + 1$ pointers."}
$20d + 12d + 6 \le 1024$
:::

:::step{why="Solve it."}
$32d \le 1018$, so $d \le 31.8$
:::

:::answer
**d = 31.** Such a node has up to 63 children.
:::
::::

:::pyq{id="cse-2017-2-cs-49" view="row" title="A block that is filled exactly" tests="trick-strike-record" depth="quick"}
:::
:::pyq{id="cse-2015-3-cs-46" view="row" title="Keys, not children" tests="trick-strike-record" depth="quick"}
:::
:::pyq{id="it-2006-cs-61" view="row" title="With a record pointer as a trap" tests="trick-strike-record" depth="quick"}
:::
:::pyq{id="cse-2004-cs-52" view="row" title="The most children" tests="rule-inner" depth="quick"}
:::
:::pyq{id="cse-2002-a-48" view="row" title="An index on the name" tests="rule-inner" depth="quick"}
:::
:::practice{id="nx-dbms-10-05-q01" view="row" title="Children of an inner node" depth="quick"}
:::
:::practice{id="nx-dbms-10-05-q02" view="row" title="What does not matter?" depth="quick"}
:::

## How many pairs fit in a leaf?

**Picture it:** a train of equal wagons with one engine. The platform has a fixed length. First subtract the engine, then see how many wagons fit in the rest. The wagons are the pairs, and the engine is the link to the next leaf.

:::machine{#fig-leaf spec="dbms-10-leaf" depth="quick"}
:::

:::note{#rule-leaf title="Rule: one link, then only pairs" depth="quick"}
$$q (K + R) + P \le B \quad\Rightarrow\quad q = \left\lfloor \frac{B - P}{K + R} \right\rfloor$$

$R$ is the record pointer and $P$ the pointer to the next leaf, which is a block.
:::

::::example{#ex-leaf level="easy" title="The leaf of the same index" depth="quick"}
Block 4096 bytes, key 8, record pointer 8, block pointer 8 bytes. How many pairs?


:::step{why="Take the link away."}
$4096 - 8 = 4088$
:::

:::step{why="One pair."}
$8 + 8 = 16$
:::

:::step{why="Divide and round down."}
$4088 / 16 = 255.5$
:::

:::answer
**255 pairs.** The inner node of this index has 256 children.
:::
::::

**Spot it:** “order of a leaf node”, “(value, data record pointer) pairs”.

:::trick{#trick-add-or-take title="Inner adds a key, leaf takes the link away" depth="quick"}
Inner node: one key is missing, so $B + K$. Leaf: one link is too much, so $B - P$. Then divide by one pair.


- **Works when:** the leaf has one link and the inner node one more pointer than keys.
- **Fails when:** the leaves are linked in both directions. Then take two pointers away.
- **Example:** $B = 1024$, pair 16, link 6: $1018 / 16$, so 63. Without the link you would get 64.
:::

::::example{#ex-leaf-small view="row" level="easy" title="A leaf of 200 bytes" adds="the leaf has another order than the inner node" depth="quick"}
Key 12 bytes, record pointer 8 bytes, block pointer 8 bytes. How many pairs?


:::step{why="Take the link away."}
192 bytes
:::

:::step{why="One pair has 20 bytes."}
$192 / 20 = 9.6$
:::

:::answer
**9 pairs**, while the inner node of the same tree has 10 children.
:::


:::machine{#fig-ex-leaf-small spec="dbms-10-ex-leaf-small" depth="quick"}
:::
::::

::::example{#ex-leaf-long view="row" level="medium" title="The key is a name" adds="a longer key costs room in every leaf" depth="quick"}
Block 1024 bytes, record pointer 8, block pointer 6 bytes. The key was a number of 10 bytes. Now it is a name of 26 bytes. How many pairs are left?


:::step{why="Before."}
$1018 / 18 = 56.6$, so 56
:::

:::step{why="Now one pair has 34 bytes."}
$1018 / 34 = 29.9$
:::

:::answer
**29 pairs** in place of 56. So the index needs nearly twice as many leaves.
:::


:::machine{#fig-ex-leaf-long spec="dbms-10-ex-leaf-long" depth="quick"}
:::
::::

::::example{#ex-leaf-rows view="row" level="gate" title="The leaves hold the rows" adds="with whole rows in the leaves, the record size counts" depth="quick"}
The leaves of an index hold whole records of 200 bytes, key included. The block has 4096 bytes and the link 8 bytes. How many records fit in a leaf?


:::step{why="Take the link away."}
4088 bytes
:::

:::step{why="One record in place of a pair."}
$4088 / 200 = 20.4$
:::

:::answer
**20 records.** The inner nodes stay as they were, so the tree has more leaves but the same fan-out.
:::
::::

:::pyq{id="cse-2007-cs-63" view="row" title="The link takes one pair" tests="trick-add-or-take" depth="quick"}
:::
:::practice{id="nx-dbms-10-05-q03" view="row" title="Pairs in a leaf" depth="quick"}
:::

## Why a B⁺ tree and not something else?

**Picture it:** you ask people for the way in a strange city. In one city each person knows only two streets. In the other, each person knows 200 streets. Asking takes ten minutes each time. In which city do you arrive first?

:::machine{#fig-shapes spec="dbms-10-shapes" depth="quick"}
:::

:::note{#rule-why title="Rule: what each property is good for" depth="quick"}
- **Many children in one block:** few levels, so few slow accesses.
- **No records above the leaves:** more children than in a B-tree of the same block size.
- **All leaves on one level:** every search costs the same. This is what “balanced” means here.
- **Linked leaves:** ranges and sorted reading need no way back up.
:::

::::example{#ex-why level="medium" title="A million keys" depth="quick"}
How many nodes are read for one key: in a balanced binary tree, and in a full B⁺ tree with 256 children and 255 pairs in a leaf?


:::step{why="The binary tree doubles on each level."}
$2^{20} > 1\,000\,000$: 20 nodes
:::

:::step{why="Two levels of the B⁺ tree hold too little."}
$256 \cdot 255 = 65\,280$
:::

:::step{why="Three levels are enough."}
$256^2 \cdot 255 = 16\,711\,680$
:::

:::answer
**20 accesses against 3.**
:::
::::

**Spot it:** “preferred to binary trees”, “considered balanced because”, “which statement is not correct”.

:::trick{#trick-block-word title="Look for the word block" depth="quick"}
Three facts answer most of these questions: disks are slow and deliver blocks; records hang only on the leaves; the leaves are linked, on one level.


- **Works when:** the question asks for the reason why databases use B⁺ trees.
- **Fails when:** everything is in memory. Then other trees can be as good.
- **Example:** “Relations have many records” is true, but it is no reason against a binary tree. “Transfer is in blocks” is one.
:::

::::example{#ex-why-time view="row" level="easy" title="In milliseconds" adds="each level costs one slow access" depth="quick"}
One access takes 10 ms, and no node is in memory. How long do the two searches of the worked example take?


:::step{why="Binary tree: 20 accesses."}
200 ms
:::

:::step{why="B⁺ tree: 3 accesses."}
30 ms
:::

:::answer
**200 ms against 30 ms.** The comparisons inside a block take almost no time.
:::
::::

::::example{#ex-why-room view="row" level="medium" title="The same block in both trees" adds="without record pointers a node has more children" depth="quick"}
Block 4096 bytes, key, child pointer and record pointer 8 bytes each. How many children has a full inner node in a B-tree and in a B⁺ tree?


:::step{why="B-tree: a key brings its record pointer."}
$(4096 + 16) / 24 = 171.3$
:::

:::step{why="B⁺ tree: no record pointer."}
$4104 / 16 = 256.5$
:::

:::answer
**171 against 256.** On three levels: about 5 million keys against 16.7 million.
:::


:::machine{#fig-ex-why-room spec="dbms-10-ex-why-room" depth="quick"}
:::
::::

::::example{#ex-why-one view="row" level="gate" title="Is the B-tree ever faster?" adds="a B-tree may stop early, a B⁺ tree never does" depth="quick"}
Both trees have 3 levels, and only one key is wanted. For which keys does the B-tree read fewer nodes?


:::step{why="The B-tree stops where the key stands."}
1, 2 or 3 nodes
:::

:::step{why="The B⁺ tree always goes to a leaf."}
3 nodes
:::

:::answer
Only for the **few keys above its leaves**. With wide nodes, nearly all keys stand in the leaves.
:::


:::machine{#fig-ex-why-one spec="dbms-10-ex-why-one" depth="quick"}
:::
::::

:::pyq{id="cse-2019-cs-14" view="row" title="Which statement is wrong?" tests="rule-why" depth="quick"}
:::
:::pyq{id="cse-2016-2-cs-21" view="row" title="Why is it called balanced?" tests="rule-why" depth="quick"}
:::
:::pyq{id="cse-2005-cs-28" view="row" title="The key factor" tests="trick-block-word" depth="quick"}
:::
:::pyq{id="cse-2000-a-1-22" view="row" title="Slow disks" tests="trick-block-word" depth="quick"}
:::
:::pyq{id="cse-1999-a-25" view="row" title="Four claims" tests="rule-why" depth="quick"}
:::
:::practice{id="nx-dbms-10-05-q04" view="row" title="What is true of a B⁺ tree?" depth="quick"}
:::
:::practice{id="nx-dbms-10-05-q05" view="row" title="Why is it lower than a B-tree?" depth="quick"}
:::

## How full must a node be?

**Picture it:** a school puts 40 children into one class at most. A new class may only be opened if every class has at least 20. The first class of a new school is the exception: it may start with a handful.

:::machine{#fig-full spec="dbms-10-full" depth="quick"}
:::

:::note{#rule-full title="Rule: half of the places, rounded up" depth="quick"}
$$\text{inner: } \left\lceil \tfrac{p}{2} \right\rceil \text{ children} \qquad \text{leaf: } \left\lceil \tfrac{q}{2} \right\rceil \text{ pairs}$$

The root alone is free: 2 children are enough, or 1 key if it is a leaf.
:::

::::example{#ex-full level="medium" title="Our index" depth="quick"}
An inner node has at most 256 children, a leaf at most 255 pairs. What is the least for each, if it is not the root?


:::step{why="Inner node: half of the children."}
128 children, so 127 keys
:::

:::step{why="Leaf: half of the pairs, rounded up."}
$\lceil 127.5 \rceil = 128$ pairs
:::

:::answer
Inner node: **127 keys**. Leaf: **128 pairs**.
:::
::::

**Spot it:** “minimum number of keys in any non-root node”, “half-full”, “occupancy”.

:::trick{#trick-children-first title="Turn keys into children first" depth="quick"}
Is the maximum given in keys? Add 1, take the half, round up, subtract 1 again.


- **Works when:** the node is an inner node, or a node of a B-tree.
- **Fails when:** it is a leaf of a B⁺ tree. It has no children: take half of the pairs and round up.
- **Example:** at most 5 keys: 6 children, half is 3, so at least 2 keys.
:::

::::example{#ex-full-seven view="row" level="easy" title="At most seven keys" adds="with an even number of children nothing is rounded" depth="quick"}
An inner node has at most 7 keys. How many must it have at least?


:::step{why="7 keys mean 8 children."}
Half: 4
:::

:::step{why="4 children have 3 keys between them."}
$4 - 1$
:::

:::answer
**3 keys.**
:::
::::

::::example{#ex-full-root view="row" level="medium" title="The thinnest tree of three levels" adds="the root has 2 children, all others half" depth="quick"}
An inner node has at most 4 children, a leaf at most 3 pairs. What is the smallest number of records in a tree with three levels?


:::step{why="The root needs 2 children."}
2 inner nodes
:::

:::step{why="Each of them needs 2 children."}
4 leaves
:::

:::step{why="Each leaf needs 2 pairs."}
$4 \cdot 2$
:::

:::answer
**8 records.** The fullest tree of this height holds $4 \cdot 4 \cdot 3 = 48$.
:::


:::machine{#fig-ex-full-root spec="dbms-10-ex-full-root" depth="quick"}
:::
::::

::::example{#ex-full-find view="row" level="gate" title="Which node is wrong?" adds="leaf and inner node have different limits" depth="quick"}
The same limits: 4 children, 3 pairs. One node of the drawn tree breaks a rule. Which one?


:::step{why="Leaves need 2 pairs."}
The leaf with 50 has only one
:::

:::step{why="Inner nodes need 1 key, and the root 1."}
Correct
:::

:::answer
**The leaf with 50 alone.** As an inner node, one key would be enough.
:::


:::machine{#fig-ex-full-find spec="dbms-10-ex-full-find" depth="quick"}
:::
::::

:::pyq{id="cse-2024-1-cs-11" view="row" title="Who may be emptier?" tests="rule-full" depth="quick"}
:::
:::pyq{id="cse-2010-cs-18" view="row" title="At most five keys" tests="trick-children-first" depth="quick"}
:::
:::practice{id="nx-dbms-10-05-q06" view="row" title="The thinnest leaf" depth="quick"}
:::
:::practice{id="nx-dbms-10-05-q07" view="row" title="Which nodes are allowed?" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- All keys with their record pointers stand in the leaves. Above them are only signposts.
- Inner node: $p = \lfloor (B + K)/(P + K) \rfloor$ children, one key less.
- Leaf: $q = \lfloor (B - P)/(K + R) \rfloor$ pairs.
- Every node is at least half full, except the root.
- Few levels, because blocks are read slowly and hold many children.
- Linked leaves make ranges cheap.
:::

Next: how high does the tree get, and how many blocks does a search read?
