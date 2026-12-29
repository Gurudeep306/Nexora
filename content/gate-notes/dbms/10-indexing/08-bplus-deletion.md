---
id: bplus-deletion
subject: dbms
chapter: indexing
title: Deleting from a B+ tree
order: 8
prerequisites: [bplus-insertion]
pyq_topics: [db/indexing]
est_minutes: 32
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every number is worked out by _checks/dbms/ch10_lessons.py, ch10_tricks.py and ch10_practice.py."
  - "Deletion with redistribution and merging checked against Silberschatz, Korth and Sudarshan, Database System Concepts, and Ramakrishnan and Gehrke, Database Management Systems; what real systems do against the PostgreSQL manual."
updated: "2026-12-26"
---


A passenger cancels, and the booking is deleted. Its key must leave the index. That sounds like the B-tree again, but two things are different here: a signpost may stay although its record is gone, and leaves can lend a key directly.

:::why{#why}
- **The problem:** Leaves lose keys. Nearly empty leaves waste blocks and make ranges slow.
- **The obvious way:** Use the rules of the B-tree, and remove the key wherever it stands.
- **Where it hurts:** A key can stand twice, in a leaf and as a signpost. Changing the signpost costs a write, and it is not even necessary.
- **The idea:** Delete only in the leaf. Touch the upper levels only if a leaf gets too empty.
:::

:::terms{#terms}
- **Minimum:** A leaf keeps at least half of its places filled, rounded up. An inner node keeps at least half of its children.
- **Lend:** A neighbour leaf gives its nearest key. The signpost between the two is corrected.
- **Merge:** Two neighbours become one node. The signpost between them loses its job.
:::

## The signpost may stay

Delete 45. It stands in a leaf and in the root.

:::machine{#fig-bp-ghost spec="dbms-10-bp-ghost" depth="quick"}
:::

- Only the leaf changes. The signpost 45 in the root stays.
- It still says: smaller keys to the left, all others to the right. That is still true.
- A search for 45 goes down to the leaf and finds nothing there. So the answer is right.

## Leaves lend directly

Delete 40. Its leaf keeps only 30, but it needs 2 keys.

:::machine{#fig-bp-lend spec="dbms-10-bp-lend" depth="quick"}
:::

- The left neighbour has three keys. It gives its largest one, 25.
- 25 goes **straight** into the other leaf. In a B-tree it would have to go round through the parent.
- The right leaf begins with 25 now. So the signpost between the two becomes 25.

:::intuition{#picture title="Keep this picture" depth="quick"}
A label on a drawer says “from M”. If you throw away the file “M”, the label is still right for everything from M on. But if you move files between two drawers, you must write a new label.
:::

:::world{#world}
- **PostgreSQL:** A deleted row leaves its entry in the index at first. `VACUUM` removes it later, and a leaf is given back only when it is completely empty.
- **Reason:** Tables usually grow again. A merge today would be a split tomorrow.
- **Exams:** They use the rules of the textbook, with borrowing and merging at once.
:::

## What does the tree look like after the delete?

**Picture it:** two half empty shelves stand side by side. If one can spare a book, move it and correct the sign. If not, put all books on one shelf and take the sign away. Now the entrance plan has one sign less.

:::machine{#fig-remove spec="dbms-10-remove" depth="quick"}
:::

:::note{#rule-delete title="Rule: repair from the leaf up" depth="quick"}
1. Take the key out of its leaf. Enough keys left: finished.
2. A direct neighbour has more than the minimum: it **lends**, and the signpost is corrected.
3. Otherwise **merge**, and the signpost between the two disappears.
4. Has the parent too few children now? The same again for inner nodes, but their keys go **through** the parent.
:::

::::example{#ex-delete level="medium" title="The last leaf gets too empty" depth="quick"}
At most 3 keys in a leaf, so at least 2. The node with the signpost 60 has the leaves (45, 50, 55) and (60, 70). Delete 70.


:::step{why="60 is alone."}
Too few
:::

:::step{why="The left neighbour has 3 keys."}
55 moves over
:::

:::step{why="The right leaf begins with 55."}
Signpost 55
:::

:::answer
Leaves **(45, 50)** and **(55, 60)**, signpost **55**.
:::
::::

**Spot it:** “the key values are now deleted in that order”, “show the tree after each deletion”.

:::trick{#trick-down-or-gone title="Leaves drop the signpost, inner nodes pull it down" depth="quick"}
When two **leaves** merge, the signpost between them is thrown away: it was a copy. When two **inner nodes** merge, the key between them comes down: it is the only one that separates two children.


- **Works when:** the tree is a B⁺ tree.
- **Fails when:** it is a B-tree. There the key always comes down, in leaves as well.
- **Example:** leaves (10, 20) and (30) under signpost 30: the merged leaf is (10, 20, 30), with one 30.
:::

::::example{#ex-del-easy view="row" level="easy" title="Enough keys are left" adds="most deletes change one leaf" depth="quick"}
Delete 20 from the leaf (15, 20, 25).


:::step{why="2 keys are left, and 2 are enough."}
Finished
:::

:::answer
Only the leaf changes: **(15, 25)**.
:::


:::machine{#fig-ex-del-easy spec="dbms-10-ex-del-easy" depth="quick"}
:::
::::

::::example{#ex-del-merge view="row" level="medium" title="Nobody can lend" adds="a leaf merge removes one signpost" depth="quick"}
Root 30, 50 and the leaves (10, 20), (30, 40), (50, 60). Delete 40.


:::step{why="30 is alone. Both neighbours have only 2 keys."}
Merge with the left one
:::

:::step{why="The signpost 30 between them is not needed."}
Gone
:::

:::answer
Root **50**, leaves **(10, 20, 30)** and **(50, 60)**.
:::


:::machine{#fig-ex-del-merge spec="dbms-10-ex-del-merge" depth="quick"}
:::
::::

::::example{#ex-del-lower view="row" level="gate" title="One level less" adds="leaf merge and inner merge in one delete" depth="quick"}
At most 4 children and 3 keys in a leaf. Root 50, below it 30 and 70, and the leaves (10, 20), (30, 40), (50, 60), (70, 80). Delete 10.


:::step{why="20 is alone, and (30, 40) cannot lend."}
Leaf (20, 30, 40), signpost 30 gone
:::

:::step{why="The inner node has one child left. Its neighbour 70 cannot lend."}
Merge: 50 comes down
:::

:::step{why="The root is empty."}
It disappears
:::

:::answer
Root **(50, 70)**, leaves **(20, 30, 40)**, **(50, 60)**, **(70, 80)**.
:::


:::machine{#fig-ex-del-lower spec="dbms-10-ex-del-lower" depth="quick"}
:::
::::

:::pyq{id="cse-2001-b-70-b" view="row" title="Two deletes, fan-out 3" tests="trick-down-or-gone" depth="quick"}
:::
:::practice{id="nx-dbms-10-08-q01" view="row" title="The signpost that stays" depth="quick"}
:::
:::practice{id="nx-dbms-10-08-q02" view="row" title="The signpost after a loan" depth="quick"}
:::
:::practice{id="nx-dbms-10-08-q03" view="row" title="Nodes after one delete" depth="quick"}
:::
:::practice{id="nx-dbms-10-08-q04" view="row" title="When inner nodes merge" depth="quick"}
:::

## Your own tree: what does each operation cost?

**Picture it:** you are the disk. For every node somebody opens, you carry one box up from the cellar. For every node that changed, you carry one down again. You soon like operations that touch one leaf and hate merges.

`30` inserts, `-30` deletes, `?30` finds. The small tasks are ticked when your keys reach them.

:::machine{#fig-bplus-lab spec="dbms-10-bplus-lab" depth="quick"}
:::

:::note{#rule-cost title="Rule: reads down, writes for what changed" depth="quick"}
| | read | written |
|---|---|---|
| find | $h$ | 0 |
| insert, $s$ splits | $h$ | $2s + 1$ |
| delete, enough keys | $h$ | 1 |
| delete, a neighbour lends | $h + 1$ | 3 |
| delete, one merge | $h + 1$ | 2 |

$h$ is the number of levels. One more read when the second neighbour must be asked as well.
:::

::::example{#ex-cost level="medium" title="A delete with one merge" depth="quick"}
A tree has 3 levels, and nothing is in memory. The first leaf of its parent gets too empty and merges with its only direct neighbour. The parent still has enough children. How many blocks are read and written?


:::step{why="The way down, and the neighbour."}
$3 + 1 = 4$ reads
:::

:::step{why="The merged leaf, and the parent without one signpost."}
2 writes
:::

:::answer
**4 reads and 2 writes.**
:::
::::

**Spot it:** “number of disk accesses”, “how many nodes are modified”, “nothing is in memory”.

:::trick{#trick-count-changed title="Count what looks different" depth="quick"}
Do not remember the table. Compare the tree before and after: each new node, and each node with other keys or another link, is one write.


- **Works when:** every node is written once, at the end of the operation.
- **Fails when:** a node that disappears. It is given back, not written.
- **Example:** a neighbour lends: leaf, neighbour and parent look different. 3 writes.
:::

::::example{#ex-cost-insert view="row" level="easy" title="An insert with room" adds="the cheap case is the usual one" depth="quick"}
Order 4. After 10, 20, 30, 40 the key 50 is inserted. What does the last insert cost?


:::step{why="Root and leaf are read."}
2 reads
:::

:::step{why="The leaf (30, 40) has room."}
1 write
:::

:::answer
**2 reads, 1 write.**
:::


:::machine{#fig-ex-cost-insert spec="dbms-10-ex-cost-insert" depth="quick"}
:::
::::

::::example{#ex-cost-lend view="row" level="medium" title="A delete with a loan" adds="a loan writes three blocks, a merge only two" depth="quick"}
The same tree with 50. Now 10 is deleted.


:::step{why="Root, leaf (10, 20), and the neighbour (30, 40, 50)."}
3 reads
:::

:::step{why="30 moves over, and the signpost becomes 40."}
3 writes
:::

:::answer
**3 reads, 3 writes.**
:::


:::machine{#fig-ex-cost-lend spec="dbms-10-ex-cost-lend" depth="quick"}
:::
::::

::::example{#ex-cost-many view="row" level="gate" title="Is a split a problem?" adds="splits are rare when a leaf is large" depth="quick"}
A leaf has 100 places, and keys only grow. The longer half stays on the left. How many blocks does one insert write on average, if inner nodes never split?


:::step{why="Every split leaves 51 keys behind."}
One split in 51 inserts
:::

:::step{why="A split costs 2 writes more than a normal insert."}
$1 + 2/51$
:::

:::answer
About **1.04 writes.** Large leaves make splits almost free.
:::
::::

:::practice{id="nx-dbms-10-08-q05" view="row" title="Blocks of a loan" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- Delete only in the leaf. A signpost may stay when its record is gone.
- Too few keys: a neighbour lends directly, and the signpost is corrected.
- Nobody can lend: merge. A leaf merge drops the signpost, an inner merge pulls it down.
- The tree gets lower only when the root has a single child left.
- Reads: the way down, and each neighbour that is asked. Writes: each node that changed.
:::

Next: an index without any tree, which finds a key with one calculation.
