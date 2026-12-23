## Intuition
A new land cell starts as its own island. Each land neighbour it touches that belongs to a **different** island merges with it, and every merge removes one island. Union-find answers "different island?" and does the merge.

## Approach
Number cell (r, c) as `r·C + c`. Keep a land flag per cell and an island count. For each step: if the cell is already land, just print the count. Otherwise mark it, add one island, and for each of its four neighbours that is land, union the two cells; each successful union subtracts one. Print the count.

## Why it works
The islands are exactly the groups of the union-find restricted to land cells: two land cells are in one group if and only if a chain of adjacent land cells joins them, because we union every adjacent land pair at the moment the second cell appears. A union succeeds only when it joins two islands that were separate, so the count stays exact.

## Complexity
$O(R \cdot C + k\,\alpha(RC))$ time, $O(R \cdot C)$ memory.

## Pitfalls
- A cell named twice must not add a second island.
- Two neighbours may already be in the same island; only count successful unions.
