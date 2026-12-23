## Intuition
Maximum does not subtract like a sum, so prefix tricks fail, but a segment tree answers a range maximum with updates in O(log n). Heavy-light decomposition turns any path into O(log n) ranges of one array, so the path maximum is the maximum over those ranges.

## Approach
1. Root at 1, compute sizes and heavy children, and number nodes chain by chain (exactly as for path sums).
2. Store h<sub>v</sub> at position pos[v] of an iterative max segment tree.
3. Update: set the leaf and recompute its ancestors.
4. Path u–v: walk the chains as usual, taking the maximum of each range.

Sample: the path 4 → 2 → 1 → 3 → 6 has heights 1, 2, 4, 7, 5: the tallest is 7. After the tower in town 3 drops to 0, the tallest is 5.

## Why it works
The path is exactly the union of the chain pieces visited by the walk, and the maximum of a union is the maximum of the pieces' maximums. Each piece is a contiguous range because chains are numbered consecutively from their heads.

## Complexity
O(n) to build; O(log² n) per path query; O(log n) per update.

## Pitfalls
- Initialise empty segment-tree leaves with a value below every height (−1 here).
- When u and v end on one chain, include both ends: the range is pos[u]..pos[v] after ordering by depth.
