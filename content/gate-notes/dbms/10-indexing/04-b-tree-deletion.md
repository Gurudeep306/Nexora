---
id: b-tree-deletion
subject: dbms
chapter: indexing
title: Deleting from a B-tree
order: 4
prerequisites: [b-trees]
pyq_topics: [db/indexing]
est_minutes: 34
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every number is worked out by _checks/dbms/ch10_lessons.py, ch10_tricks.py and ch10_practice.py."
  - "Deletion with redistribution and merging checked against Cormen, Leiserson, Rivest and Stein, Introduction to Algorithms, and Elmasri and Navathe, Fundamentals of Database Systems."
updated: "2026-12-26"
---


A train is cancelled and its bookings disappear. Hundreds of keys leave the index. If nobody cleans up, the tree is soon full of nodes with one lonely key, and each of them still costs a whole disk access. So a B-tree also has rules for getting **smaller**.

:::why{#why}
- **The problem:** After many deletes the nodes are nearly empty. The tree is as high as before, for a fraction of the keys.
- **The obvious way:** Build the whole tree again from time to time.
- **Where it hurts:** Everybody waits during that time, and until then all searches are slower than needed.
- **The idea:** Watch only the node that loses a key. If it gets too empty, take a key from a neighbour. If the neighbours have nothing to spare, two nodes become one.
:::

:::terms{#terms}
- **Minimum:** The fewest keys a node may hold: $\lceil p/2 \rceil - 1$. The root may hold a single one.
- **Sibling:** The node directly beside it, with the same parent.
- **Borrow:** A sibling gives one key away. It goes round through the parent.
- **Merge:** Two siblings and the key between them become one node.
- **Successor:** The next larger key. For an inner key it stands in a leaf: go right once, then always left.
:::

## Why borrowing goes round through the parent

Order 4, so every node needs at least 1 key. We delete 10, and its leaf is empty. The neighbour has two keys.

:::machine{#fig-b-remove spec="dbms-10-b-remove" depth="quick"}
:::

- 30 cannot simply move over: 20 stands between the two leaves, and 30 is larger than 20.
- So **20 comes down** and **30 goes up**. Every key is still on its right side.
- A merge is the other case. The key in the parent comes down, and then the parent has one key less. It may be too empty now.

## Four rules in order

1. **The key stands in an inner node?** Put its successor in its place. Now a leaf has lost a key.
2. **The leaf still has enough keys?** Finished.
3. **A direct sibling has one to spare?** Borrow through the parent. Finished.
4. **Otherwise merge** with a sibling and the key between them. Then look at the parent with rule 3.

Here is rule 4 all the way up. The tree gets lower only when the **root** loses its last key.

:::machine{#fig-b-lower spec="dbms-10-b-lower" depth="quick"}
:::

:::intuition{#picture title="Keep this picture" depth="quick"}
Two half-empty buses on the same route. If one bus has people to spare, a few change over. If both are nearly empty, everybody gets into one bus, and the other one drives home.
:::

:::world{#world}
- **Real systems are lazier:** PostgreSQL removes a page of an index only when it is completely empty. Tables usually grow again, so merging early would be wasted work.
- **`REINDEX`:** This command of PostgreSQL builds an index again after very many deletes.
- **Exams:** Questions follow the textbook. A node below its minimum borrows or merges at once.
:::

## Borrow or merge?

**Picture it:** you need one egg and ring at the neighbour's door. If they have more than they need, they give you one. If they have only just enough, asking does not help, and you decide to cook together in one kitchen.

:::machine{#fig-b-delete spec="dbms-10-b-delete" depth="quick"}
:::

:::note{#rule-delete title="Rule: ask, then decide" depth="quick"}
$$\text{sibling} > \left\lceil \tfrac{p}{2} \right\rceil - 1 \text{ keys: borrow} \qquad \text{else: merge}$$

A borrow ends the work. A merge takes a key from the parent, so the parent must be checked as well.
:::

::::example{#ex-inner-key level="medium" title="The key stands in the root" depth="quick"}
Order 5, so 2 keys at least. The root is 40, the leaves are (10, 20, 30) and (50, 60, 70). Delete 40.


:::step{why="40 separates the two leaves, so its place must be filled."}
Successor: 50
:::

:::step{why="50 moves up."}
The right leaf keeps 60, 70
:::

:::step{why="Two keys are enough."}
Finished
:::

:::answer
Root **50**, leaves **(10, 20, 30)** and **(60, 70)**. With the predecessor it would be root 30: also correct.
:::
::::

**Spot it:** “is deleted from the B-tree”, “the height remains the same”, “underflow”, “the root remains unchanged”.

:::trick{#trick-count-before-draw title="Count before you draw" depth="quick"}
Look at the leaf that loses a key. More than the minimum: nothing else changes. Exactly the minimum: look at the direct siblings, and only then draw.


- **Works when:** the options show whole trees or single nodes.
- **Fails when:** the key is an inner one. Then first find the leaf of its successor, and count there.
- **Example:** order 5, leaf (60, 70, 80): one key may go, and no other node changes.
:::

::::example{#ex-lend view="row" level="easy" title="The sibling lends" adds="one key goes up and one comes down" depth="quick"}
Order 5. Root 30, leaves (10, 20) and (40, 50, 60). Delete 10.


:::step{why="Only 20 is left, but 2 keys are needed."}
Too few
:::

:::step{why="The sibling has 3."}
30 comes down, 40 goes up
:::

:::answer
Root **40**, leaves **(20, 30)** and **(50, 60)**.
:::


:::machine{#fig-ex-lend spec="dbms-10-ex-lend" depth="quick"}
:::
::::

::::example{#ex-melt view="row" level="medium" title="Nobody can lend" adds="a merge takes one key out of the parent" depth="quick"}
Order 5. Root 30, 60, leaves (10, 20), (40, 50), (70, 80). Delete 50.


:::step{why="40 is alone, and both siblings hold only 2 keys."}
Merge with the left one
:::

:::step{why="30 comes down between them."}
10, 20, 30, 40
:::

:::answer
Root **60**, leaves **(10, 20, 30, 40)** and **(70, 80)**.
:::


:::machine{#fig-ex-melt spec="dbms-10-ex-melt" depth="quick"}
:::
::::

::::example{#ex-lower view="row" level="gate" title="One key, one level less" adds="a merge can run up to the root" depth="quick"}
Order 3. Root 40, below it 20 and 60, and the leaves 10, 30, 50, 70. Delete 10. How many levels are left?


:::step{why="The leaf is empty, and its sibling 30 has nothing to spare."}
Merge: 20, 30
:::

:::step{why="Its parent is empty now, and 60 has nothing to spare."}
Merge: 40, 60
:::

:::step{why="The root has lost its only key."}
It disappears
:::

:::answer
**2 levels**: 40, 60 over (20, 30), (50) and (70).
:::


:::machine{#fig-ex-lower spec="dbms-10-ex-lower" depth="quick"}
:::
::::

:::pyq{id="it-2007-cs-85" view="row" title="Deleting the root key" tests="trick-count-before-draw" depth="quick"}
:::
:::practice{id="nx-dbms-10-04-q01" view="row" title="The root after a delete" depth="quick"}
:::
:::practice{id="nx-dbms-10-04-q02" view="row" title="The fewest keys in a node" depth="quick"}
:::
:::practice{id="nx-dbms-10-04-q03" view="row" title="What can happen in a merge?" depth="quick"}
:::

## What does one operation cost on the disk?

**Picture it:** each node is a sheet of paper in a cellar. To read it, you walk down the stairs. To change it, you walk again and put the new sheet in its place. So do not count keys, count walks.

Now it is your tree. Write `30` to insert, `-30` to delete and `?30` to find a key. Change the order and the kind of tree as you like.

:::machine{#fig-b-lab spec="dbms-10-b-lab" depth="quick"}
:::

**Try this:** find a list of keys where the last insert writes 5 blocks or more. Then delete keys until the tree gets one level lower.

:::note{#rule-cost title="Rule: count the nodes on the way" depth="quick"}
$$\text{find: } h \text{ reads} \qquad \text{insert: } h \text{ reads}, \; 1 \text{ to } 2h + 1 \text{ writes}$$

$h$ is the number of levels. Each split writes two nodes, and the last one goes to the parent. A borrow or a merge also reads the sibling.
:::

::::example{#ex-cost level="medium" title="An insert with one split" depth="quick"}
A B-tree has 3 levels, and nothing is in memory yet. A new key splits the leaf, and the parent has room. How many blocks are read and written?


:::step{why="The way down."}
3 reads
:::

:::step{why="The leaf becomes two nodes."}
2 writes
:::

:::step{why="The parent gets one key more."}
1 write
:::

:::answer
**3 reads and 3 writes.**
:::
::::

**Spot it:** “number of disk accesses”, “nodes that are written back”, “each node is one disk block”.

:::trick{#trick-two-per-split title="Two writes for each split, and one" depth="quick"}
With $s$ splits, $2s + 1$ nodes are written: two halves each time, and the node that takes the last key.


- **Works when:** a key is inserted and nodes are written once at the end.
- **Fails when:** a key is deleted. Then count the nodes that changed one by one.
- **Example:** no split: 1 write. Three splits up to a new root: 7 writes.
:::

::::example{#ex-cost-room view="row" level="easy" title="An insert without a split" adds="most inserts are cheap" depth="quick"}
Order 4. The tree has the root 30 and the leaves (10, 20) and (40, 50). Insert 60. Reads and writes?


:::step{why="Root and leaf are read."}
2 reads
:::

:::step{why="The leaf has room for a third key."}
1 write
:::

:::answer
**2 reads, 1 write.**
:::


:::machine{#fig-ex-cost-room spec="dbms-10-ex-cost-room" depth="quick"}
:::
::::

::::example{#ex-cost-borrow view="row" level="medium" title="A delete that borrows" adds="a borrow changes three nodes" depth="quick"}
Order 5. Root 30, leaves (10, 20) and (40, 50, 60). Delete 10.


:::step{why="Root, leaf, and the sibling that is asked."}
3 reads
:::

:::step{why="The leaf, the sibling and the key between them change."}
3 writes
:::

:::answer
**3 reads, 3 writes.**
:::


:::machine{#fig-ex-cost-borrow spec="dbms-10-ex-cost-borrow" depth="quick"}
:::
::::

::::example{#ex-cost-memory view="row" level="gate" title="The root is in memory" adds="the levels in memory are not read again" depth="quick"}
A B-tree with 4 levels keeps its two upper levels in memory. 1000 keys are searched, and all of them stand in leaves. How many blocks are read, if no other block stays in memory?


:::step{why="Two levels cost nothing."}
$4 - 2 = 2$ reads for each key
:::

:::answer
**2000 reads** in place of 4000.
:::
::::

:::practice{id="nx-dbms-10-04-q04" view="row" title="Writes of the worst insert" depth="quick"}
:::
:::practice{id="nx-dbms-10-04-q05" view="row" title="Reads and writes of a merge" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- Every node except the root keeps at least $\lceil p/2 \rceil - 1$ keys.
- Inner key: its successor from a leaf takes its place. Then repair the leaf.
- A direct sibling can spare a key: one down, one up, finished.
- Nobody can: merge with the key between. The parent loses a key.
- The tree gets lower only when the root loses its last key.
- Insert: $h$ reads, and $2s + 1$ writes for $s$ splits.
:::

Next: the B⁺ tree keeps all records in the leaves, and that makes ranges fast.
