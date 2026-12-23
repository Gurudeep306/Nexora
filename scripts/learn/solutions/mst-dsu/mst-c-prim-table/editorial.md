## Intuition
Prim's algorithm grows one tree from a single building. At each step it adds the building that is cheapest to attach to the tree so far. With a full table of n² cables, a heap only adds overhead: an array `best[v]` (the cheapest cable from v to the tree) and a linear scan for its minimum give a clean O(n²).

## Approach
Set `best[0] = 0` and every other `best` to ∞. Repeat n times: scan for the unfinished building u with the smallest `best[u]`, add `best[u]` to the total and mark u as in the tree, then for every v not in the tree lower `best[v]` to `a[u][v]` if that is cheaper.

## Why it works
The cut property again: the tree so far and the rest form a split, and `best[u]` is the cheapest cable crossing it, so it belongs to some minimum spanning tree. Each building joins once, and `best` always holds the cheapest cable from each outside building to the tree.

## Complexity
$O(n^2)$ time and $O(n^2)$ memory for the table, which is optimal here since the input itself has n² numbers.

## Pitfalls
- A heap-based Prim does $O(n^2 \log n)$ work on a full table.
- Using `best[v] = a[0][v]` only once at the start: every new tree building can lower `best`.
- The total can reach 10⁹: use 64 bits to be safe.
