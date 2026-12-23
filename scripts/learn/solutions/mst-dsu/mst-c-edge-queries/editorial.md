## Intuition
Adding one road to a graph changes its minimum spanning tree by at most one swap. The new road u–v closes a loop with the tree path from u to v; it is worth using only if it is cheaper than the largest edge on that path, which it then replaces.

## Approach
Build the minimum spanning tree (cost W) with Kruskal. From every node, walk the tree and record `mx[s][v]`, the largest edge on the tree path s–v. For a question (a, b, w): if `w < mx[a][b]`, print `W − mx[a][b] + w`; otherwise print W.

## Why it works
Take the old tree plus the new edge e. Its minimum spanning tree is contained in it (any edge not in the old tree was already beaten by the tree path, and adding e doesn't change that). The old tree plus e has exactly one cycle: e plus the tree path. Removing the heaviest edge of that cycle gives the minimum spanning tree of the new graph (the cycle property). If e itself is the heaviest, nothing changes.

## Complexity
$O(m \log m + n^2 + q)$ time and $O(n^2)$ memory.

## Pitfalls
- a = b: the new road is a loop and never helps (`mx[a][a] = 0`).
- Using ≤ instead of <: equal weight gives the same cost either way, but don't subtract twice.
