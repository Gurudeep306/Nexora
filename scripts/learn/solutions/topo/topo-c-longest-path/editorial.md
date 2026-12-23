## Intuition
In a general graph the longest path is a hard problem. In a DAG it is easy: handle the nodes in topological order, and when you reach a node you already know the longest chain that ends at each node before it.

## Approach
Run Kahn's algorithm. Keep `d[v]`, the most arrows on a path ending at v (0 at first). When u is removed, for every arrow `u → v` set `d[v] = max(d[v], d[u] + 1)`. The answer is the largest `d`.

## Why it works
Every path into v arrives through some last arrow `u → v`, and u is removed before v. So when v is reached, `d[v]` has seen every possible last step with the best chain into u, which is already final. This is dynamic programming over the topological order, and it works only because there are no cycles: a cycle would let a path go around forever.

## Complexity
$O(n + m)$ time and memory.

## Pitfalls
- Running BFS and taking the deepest level: BFS finds shortest paths, not longest.
- Counting nodes instead of arrows (off by one).
- Trying DFS from every node without memo: exponential on dense DAGs.
