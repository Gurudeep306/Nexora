## Intuition
Walk left to right. When a[j] arrives, the inversions it ends are the earlier values larger than it. Keep a Fenwick tree over values: cnt[v] = how many earlier values equal v. Then "earlier and ≤ a[j]" is prefix(a[j]), and "earlier and larger" is j − prefix(a[j]).

## Approach
1. Values go up to 10⁹, so compress: replace each value by its rank among the sorted distinct values (1 … m).
2. For j = 0 … n − 1: answer += j − prefix(rank[j]); then add(rank[j], 1).
3. Print the answer.

For `3 5 2 4 1`: the new inversions are 0, 0, 2, 1, 4, total 7.

## Why it works
Each inversion (i, j) is counted exactly once, when j is processed: at that moment a[i] is already in the tree and is larger than a[j]. Compression keeps every comparison, and equal values have equal ranks, so they are counted in prefix and never as inversions.

## Complexity
O(n log n) for sorting and n Fenwick operations; O(n) memory.

## Pitfalls
- Count before inserting, or a value is compared with itself.
- The answer can reach n(n − 1)/2 ≈ 2·10¹⁰: use 64 bits.
- Equal values are not inversions: use prefix(rank), which includes equal ones, not prefix(rank − 1).
