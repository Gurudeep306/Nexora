## Intuition
A chain is a set of pairs that do not overlap, read left to right. So this is "keep the most non-overlapping intervals", with closed ends: the next pair must start strictly after the last one ends.

## Approach
Sort the pairs by b. Keep last = the end of the last pair in the chain (start at −1). For each pair (a, b): if a > last, add it and set last = b. Print the length.

For (1, 2), (7, 8), (4, 5): sorted by end (1, 2), (4, 5), (7, 8); all three chain.

## Why it works
The pair that ends first can always start a longest chain: in any chain, replacing its first pair by this one keeps every later link valid, because the new first pair ends no later. After choosing it, the same argument applies to the pairs that start after it ends. This is the same exchange argument as for meetings.

## Complexity
O(n log n) for the sort, O(n) for the walk.

## Pitfalls
- The link needs b < c, strictly: (1, 2) and (2, 3) cannot follow each other.
- Pairs can be reordered freely, so sorting is allowed.
- Sorting by a fails on (1, 100), (2, 3), (4, 5).
