## Intuition
Level order lists the tree row by row, and every node's two children appear, in order, after all the nodes before it have taken theirs. So a queue of "parents waiting for children" rebuilds the tree: each parent takes the next two entries.

## Approach
1. Create the root from the first entry and put it in a queue.
2. While entries remain: pop a parent; the next entry is its left child (create a node unless it is `null`, and queue it), the entry after is its right child.
3. Print the preorder of the rebuilt tree with an explicit stack: pop a node, print it, push its right child, then its left child.

For `1 2 3 4 null 5 6 null 7`: 1 takes 2 and 3; 2 takes 4 and null; 3 takes 5 and 6; 4 takes null and 7. Preorder: 1 2 4 7 3 5 6.

## Why it works
Level order visits nodes in BFS order and writes both child slots of each node in that same order, skipping only the slots of missing nodes (a null has no children, so it never enters the queue). The queue replays the BFS, so each entry lands in the slot it was written from.

## Complexity
O(m) time and memory for the rebuild and the traversal.

## Pitfalls
- A `null` still uses up an entry; forgetting to advance past it shifts every later child.
- Do not queue null entries: they have no children.
- The input may end before the last parents get both children (trailing nulls are dropped): check the index before reading.
- With up to 2·10⁵ entries the tree can be very deep, so print the preorder without recursion.
