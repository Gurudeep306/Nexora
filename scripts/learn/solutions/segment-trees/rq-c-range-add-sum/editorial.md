## Intuition
Two Fenwick trees do it without lazy tags. With differences d, the prefix sum S(i) = Σ_{j ≤ i} a[j] = Σ_{j ≤ i} d[j] · (i − j + 1) = (i + 1) · Σ d[j] − Σ d[j] · j. So keep one tree of d[j] and one of d[j] · j.

## Approach
1. B1 holds d[j], B2 holds d[j] · j. Adding x on l … r is d[l] += x and d[r + 1] −= x, so B1 gets +x at l and −x at r + 1; B2 gets +x·l at l and −x·(r + 1) at r + 1.
2. S(i) = (i + 1) · B1.prefix(i) − B2.prefix(i).
3. A query l r prints S(r) − S(l − 1).
4. Load the initial array as n updates "add a[i] on i … i".

A lazy segment tree (see "Lazy propagation") gives the same costs and generalises to min and max; the two trees are shorter and faster.

## Why it works
a[j] = d[1] + … + d[j], so in a[1] + … + a[i] the difference d[j] appears once for every position from j to i: i − j + 1 times. Splitting (i − j + 1) · d[j] into (i + 1) · d[j] − j · d[j] gives the two prefix sums, each kept by its own tree.

## Complexity
O((n + q) log n) time, O(n) memory.

## Pitfalls
- B2 needs 64-bit values: x · (r + 1) reaches 2·10¹¹ and sums grow past that.
- Use (i + 1) with differences that start at index 1, as here; other write-ups use i with a shifted d.
