## Intuition
A task can go first only if no rule asks for something before it. In arrow terms: nothing points into it. That is its **in-degree**, and we want the nodes where it is 0.

## Approach
Keep a counter per node. For every arrow `u v`, add one to `ind[v]`. Then list the nodes with `ind[x] = 0` in increasing order and print how many there are.

## Why it works
A task with an incoming arrow `u v` has to wait for u, so it can't be first. A task with no incoming arrow waits for nothing, so it can be first. These are exactly the starting set of Kahn's algorithm. If the rules contain a cycle, it is possible that every node has an incoming arrow, and the answer is 0.

## Complexity
$O(n + m)$ time, $O(n)$ memory.

## Pitfalls
- Counting out-degrees (arrows leaving the node) instead of arrows entering it.
- Printing an empty second line when the count is 0: print just `0`.
- Assuming a graph always has a source: a cycle can remove every one.
