## Intuition
A Fenwick tree handles "change one number, sum a range" on an array in O(log n). Heavy-light decomposition lays the tree out as an array so that every path is a union of O(log n) ranges: each chain of heavy edges gets consecutive positions. Then a path sum is a few range sums.

## Approach
1. Root the tree at 1 with a BFS (no recursion), giving parents, depths and an order where parents come first.
2. Subtree sizes: go through that order backwards, adding each size to the parent's.
3. Heavy child of v: the child with the biggest subtree.
4. Number the nodes chain by chain: take a chain head, walk down its heavy children giving consecutive positions, and push every light child as the head of a new chain.
5. Put t<sub>v</sub> at position pos[v] in a Fenwick tree. An update changes one position.
6. Path u–v: while u and v are on different chains, take the one whose chain head is deeper, add the range pos[head]..pos[node], and jump to the head's parent. When they share a chain, add the range between them.

Sample: the path 4 → 2 → 1 → 3 → 6 has tolls 1 + 2 + 4 + 7 + 5 = 19.

## Why it works
Each chain is a run of consecutive positions from its head downwards, so the part of a path inside one chain is one range. Moving from the deeper head never skips the meeting point: the shallower head's chain still contains the part above. A light edge at least halves the subtree size, so a path crosses at most O(log n) chains.

## Complexity
O(n) to build; O(log² n) per path query (O(log n) chains, each a Fenwick query), O(log n) per update.

## Pitfalls
- Recursion is risky on a line of 2·10⁴ nodes in some languages: build with BFS and an explicit stack.
- Compare the depths of the chain **heads**, not of u and v.
- Totals can reach 2·10⁴ × 10⁹: use 64-bit integers.
