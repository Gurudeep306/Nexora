## Intuition
Run one DFS from the root and stamp each node twice with a running clock: `tin` when DFS enters it and `tout` when DFS leaves it. DFS finishes everything below a node before leaving it. So the subtree of a is exactly the set of nodes whose stamps lie inside a's interval `[tin[a], tout[a]]`. "Is a an ancestor of b?" becomes "is b inside a's subtree?", which is two comparisons.

## Approach
1. DFS from node 1 with an explicit stack (the tree can be a path of 10^5 nodes). Each stack entry remembers the node, its parent, and how far it has got through its neighbour list.
2. On first entering u: `tin[u] = ++timer`. When its list is exhausted: `tout[u] = ++timer`.
3. For a question `a b`: YES if `tin[a] ≤ tin[b]` and `tout[b] ≤ tout[a]`.

## Why it works
DFS is a stack discipline: if b is entered while a is on the stack (a is still open), then b is below a and must close before a closes, so b's interval nests inside a's. If b is entered when a is not open, either a has already closed (`tout[a] < tin[b]`) or a has not been entered yet (`tout[b] < tin[a]`), so the intervals are disjoint. Intervals either nest or are disjoint (they never partly overlap), and they nest exactly for ancestor pairs. a = b gives equal intervals, so every node is its own ancestor.

## Complexity
$O(n)$ for the DFS, then $O(1)$ per question: $O(n + q)$ total.

## Pitfalls
- Walking up parent pointers per question: $O(n)$ each on a long path, $O(nq)$ = 10^10 total.
- Recursive DFS on a path of 10^5 nodes: stack overflow. Keep an explicit stack with a "next neighbour" index.
- Forgetting the parent check in an undirected tree: DFS walks straight back to the parent and loops.
