## Intuition
Walk from the right. When you reach a[i], the tree holds exactly the values to its right; the ones smaller than a[i] number prefix(rank(a[i]) − 1) in a Fenwick tree over compressed values.

## Approach
1. Compress the values to ranks 1 … m.
2. For i = n − 1 down to 0: ans[i] = prefix(rank[i] − 1); then add(rank[i], 1).
3. Print ans.

For `5 2 6 1`: from the right, 1 → 0, 6 → 1, 2 → 1, 5 → 2, so `2 1 1 0`.

## Why it works
At step i the tree counts each value of a[i + 1 … n − 1] once at its rank. prefix(rank − 1) counts the ranks strictly below a[i]'s, that is, the strictly smaller values to its right.

## Complexity
O(n log n) time, O(n) memory.

## Pitfalls
- "Smaller" is strict: use rank − 1, so equal values are not counted.
- Negative values are fine after compression; never index the tree by the raw value.
