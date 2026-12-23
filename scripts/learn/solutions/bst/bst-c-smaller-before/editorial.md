## Intuition
For each new value you need its rank among the values seen so far: how many are smaller. An order-statistic tree (a balanced BST where every node knows its subtree size) answers that in O(log n). A Fenwick tree over the values' sorted positions does the same job with ten lines of code: mark each value as seen, and count the marks below it.

## Approach
1. Coordinate-compress: sort the distinct values; value x gets its position r(x) in that list (1-based).
2. Go left to right. For a[i], the answer is the number of marks at positions < r(a[i]): a prefix sum `query(r − 1)`.
3. Then add a mark at r(a[i]).

Fenwick tree: `add(i)` climbs `i += i & −i`, `query(i)` descends `i −= i & −i`, both O(log n).

Sample `5 2 6 1 6 3`: 5 sees nothing (0); 2 sees 5 (0 smaller); 6 sees 5, 2 (2); 1 (0); the second 6 sees 5, 2, 1 below it (3; the first 6 is equal, not smaller); 3 sees 2 and 1 (2).

## Why it works
After processing i − 1 elements the tree holds exactly one mark per earlier element at its rank, and ranks preserve order, so the prefix sum below r(a[i]) counts exactly the earlier, strictly smaller values. Equal values share a rank and are excluded by querying r − 1.

## Complexity
O(n log n) time, O(n) memory. Comparing every pair is O(n²), too slow for n = 10⁵; a plain (unbalanced) BST with sizes degrades to O(n²) on sorted input.

## Pitfalls
- Equal values are not smaller: query up to r − 1, not r.
- Compress first: values up to 10⁹ cannot index an array directly.
