## Intuition
A town is critical when removing it strands part of the map: an articulation point. The same low-link DFS as for bridges finds them, with ≥ in place of > and a special rule for the root.

## Approach
Run the low-link DFS iteratively. When a child v of u finishes: if u is not a DFS root and low[v] ≥ tin[u], u is a cut point. A root is a cut point when it has two or more DFS children. Print the count and the towns in order.

## Why it works
low[v] ≥ tin[u] means no back edge from v's subtree reaches above u, so every route from the subtree to the rest of the map passes through u. A root has nothing above it, so the low test would always pass; instead, two DFS children of the root can only be joined through the root.

## Complexity
$O(n + m)$ time and memory.

## Pitfalls
- Marking the root with the low rule: then every root looks critical.
- A town can be found critical from several children: count it once.
- Leaves are never critical.
