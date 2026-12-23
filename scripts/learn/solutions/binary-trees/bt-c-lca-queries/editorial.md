## Intuition
Walking up one step at a time costs O(depth) per query, and a chain makes that 10⁵ steps. **Binary lifting** stores jumps of length 1, 2, 4, 8, … for every node, so any climb of d steps is a handful of jumps — one per set bit of d.

## Approach
1. BFS from the root for `parent` and `depth` (no recursion: the tree may be a chain).
2. `up[0][x] = parent[x]` (the root points to itself); `up[j][x] = up[j−1][ up[j−1][x] ]`.
3. Query (a, b): make a the deeper node and lift it by `depth[a] − depth[b]` using the bits of the difference. If now a = b, that is the answer.
4. Otherwise, for j from high to low, if `up[j][a] ≠ up[j][b]`, jump both. Finally the answer is `parent[a]`.

## Why it works
A jump of 2ʲ is two jumps of 2ʲ⁻¹, which builds the table. After levelling, the LCA is the first common node above a and b. Jumping only while the targets differ keeps both strictly below the LCA, and taking every jump that keeps them below lands them exactly one step under it (greedy on bits).

## Complexity
O(n log n) to build, O(log n) per query, O(n log n) memory. With n = 10⁵ that is 17 levels.

## Pitfalls
- Recursive DFS on a 10⁵-node chain overflows the stack.
- Forgetting `up[0][root] = root`: jumps past the root would land on node 0.
- Jumping both nodes in the final loop when their targets are equal overshoots the LCA.
