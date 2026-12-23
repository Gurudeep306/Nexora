## Intuition
Heavy-light numbering is a DFS order: it gives each whole subtree before moving on, so the subtree of v is the single range pos[v] … pos[v] + size[v] − 1. And paths are O(log n) ranges. So one array supports both kinds of operation: "add to a subtree" is one range add, "sum a path" is a few range sums.

## Approach
1. Root at 1; compute sizes, heavy children and positions (heavy child first, so every chain and every subtree is contiguous).
2. Keep an array over positions that supports range add and range sum. Two Fenwick trees do it: with B1 and B2, the prefix sum up to i is B1(i)·(i + 1) − B2(i), and adding x on [l, r] updates B1 at l (+x) and r + 1 (−x), and B2 at l (+x·l) and r + 1 (−x·(r + 1)).
3. Start by adding each s<sub>v</sub> at its own position.
4. `1 v x`: range add on [pos[v], pos[v] + size[v] − 1].
5. `2 u v`: walk the chains and sum the ranges.

Sample: the path 4–6 starts at 19. Adding 10 to the department of 2 raises 2, 4 and 5, two of which (4 and 2) are on the path: 39.

## Why it works
The numbering visits a node, then its heavy child's whole subtree, then each light child's whole subtree, so everything below v gets the size[v] positions right after pos[v]. The two-Fenwick formula is the standard range-add/range-sum identity: a value added on [l, r] contributes x·(min(i, r) − l + 1) to the prefix up to i, which B1 and B2 reproduce.

## Complexity
O(n log n) to build; O(log n) per subtree update; O(log² n) per path query.

## Pitfalls
- The numbering must put the heavy child first **and** finish each subtree before the next sibling: the stack-based walk does both.
- x can be negative, and totals need 64-bit integers.
