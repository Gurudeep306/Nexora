## Intuition
Breadth-first search meets nodes in order of distance from the root. If you process the tree one whole level at a time, each round of the loop is exactly one output line.

## Approach
Keep the list `cur` of nodes on the current level, starting with the root. Each round:
1. Print the values of `cur`, left to right.
2. Build `nxt`: for each node in `cur`, append its left child, then its right child, if they exist.
3. `cur = nxt`. Stop when it is empty.

On the sample `3 9 20 null null 15 7` the rounds print `3`, then `9 20`, then `15 7`.

## Why it works
Invariant: `cur` holds exactly the nodes of level k from left to right. The children of a left-to-right list of level-k nodes, taken left child first, are exactly level k + 1 from left to right, because a node's subtree lies entirely to the left of its right neighbour's.

## Complexity
O(n) time and O(width) memory for the two lists.

## Pitfalls
- A single FIFO queue works too, but then record the queue size at the start of each level, or you cannot tell where a line ends.
- Using recursion with a depth parameter is fine, but appending to `rows[depth]` must still visit the left child first.
