## Intuition
Count how many copies of each value are in the bag: cnt[v]. The k-th smallest is the first value where the running count cnt[1] + … + cnt[v] reaches k. A Fenwick tree over values keeps those counts, and it can find that point in one O(log M) walk, without binary search: try to jump by 2^j from the current position while the jump stays below k.

## Approach
1. Fenwick tree fw over values 1 … M (M = 10⁶) and a total counter.
2. `+ x`: add(x, 1). `- x`: add(x, −1).
3. `? k`: if total < k print −1. Else pos = 0; for step = 2^19, 2^18, …, 1: if pos + step ≤ M and fw[pos + step] < k, then pos += step and k −= fw[pos]. Print pos + 1.

For the bag {2, 2, 5, 8}, `? 3`: the counts up to 2 are 2 and up to 5 are 3, so the answer is 5.

## Why it works
fw[pos + step] is the count of values in (pos, pos + step] when pos is a multiple of 2·step, which holds because pos only collects larger powers of two first. The walk keeps the invariant "count of values ≤ pos is less than the original k" and builds the largest such pos bit by bit; the answer is the next value.

## Complexity
O(log M) per operation; O(M) memory. A count segment tree with the walk from the lessons works the same way.

## Pitfalls
- Counts, not flags: the bag may hold several copies.
- The jump condition is "< k", not "≤ k", or the walk lands on the answer instead of just before it.
