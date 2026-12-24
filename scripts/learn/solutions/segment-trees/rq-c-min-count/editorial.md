## Intuition
A node can store more than one number. Store the pair (minimum, how many times it occurs). Two children merge in O(1): if one minimum is smaller, take its pair; if both are equal, add the counts.

## Approach
1. Leaf: (a[i], 1). Merge (m1, c1) and (m2, c2): (m1, c1) if m1 < m2, (m2, c2) if m2 < m1, else (m1, c1 + c2).
2. Point set and range query exactly as in a minimum tree, merging pairs; the outside answer is (+∞, 0).

In the sample `3 1 4 1 5 1`, the query 1 6 gives (1, 3); after setting a[2] = 0 it gives (0, 1).

## Why it works
The merge is associative and has (+∞, 0) as its identity, which is all a segment tree needs. The pair for a range is correct because the minimum of the union is the smaller minimum, and it occurs in the union as often as it occurs in the parts that reach it.

## Complexity
O(n) build, O(log n) per operation.

## Pitfalls
- Equal minimums must add their counts; forgetting that case undercounts.
- Return the identity (+∞, 0) for nodes outside the query, never (0, 0).
