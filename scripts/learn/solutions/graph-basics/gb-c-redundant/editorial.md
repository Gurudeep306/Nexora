## Intuition
The network is a tree plus one cable, so it has exactly one cycle, with tree branches hanging off it. Find which nodes are on the cycle, then pick the last input cable whose two ends are both on it.

To find the cycle, **peel leaves**. A node with only one cable (a leaf) cannot be on a cycle, since a cycle enters and leaves every node it passes. Remove it. Its neighbour may now become a leaf; remove that too. Keep going until no leaves remain. What is left is exactly the cycle.

## Approach
1. Count degrees and push every degree-1 node into a queue.
2. Pop a leaf, mark it removed, and lower the degree of its one remaining neighbour. If that drops to 1, push it.
3. Scan the cables from last to first and print the first one with both ends not removed.

## Why it works
Peeling removes only nodes that are not on the cycle: a node of degree 1 has no way to be on a loop, and removing it cannot change which nodes are on the cycle. Nodes on the cycle always keep two cycle neighbours, so their degree never falls below 2 and they are never peeled. Every branch hanging off the cycle is a tree, and a tree always has a leaf, so peeling eats every branch completely. A cable lies on the cycle exactly when both its ends are cycle nodes, because the cycle is the only cycle and its nodes are joined only by cycle cables (an extra cable between two cycle nodes would make a second cycle).

## Complexity
$O(n)$: every node is pushed and removed at most once.

## Pitfalls
- Printing the last cable of the input regardless: it may be a tree branch, not on the cycle (second sample).
- Printing the cable reversed: write it exactly as in the input.
- The disjoint set union structure (MST chapter) gives another one-pass solution: the cable that joins two already-connected nodes is on the cycle. Peeling needs nothing but degrees.
