## Intuition
For a value x at index i, the answer counts values to its right that are smaller: exactly the inversions that start at i. A merge sort sees every such pair when it merges, so it can credit each one to its left end, if it sorts **indices** instead of values (so it knows whose count to raise).

## Approach
Merge sort an array of indices by their values. In a merge, keep `taken` = how many right-half indices have been placed so far. When a left-half index p is placed, every right index already placed has a smaller value and came from the right of p, so add `taken` to count[p]. On equal values place the left index first, so equal values are not counted.

For 5 2 6 1: 5 gets 2 (the 2 and the 1), 2 gets 1, 6 gets 1, 1 gets 0.

## Why it works
Each pair i < j with a[j] < a[i] crosses the middle in exactly one merge, the one where i and j are first in different halves. In that merge j is placed before i (it is smaller), so j is already counted in `taken` when i is placed. Pairs with a[j] ≥ a[i] are placed after i and never counted.

## Complexity
O(n log n) time and O(n) memory. A Fenwick tree over compressed values gives the same bound.

## Pitfalls
- Keep the indices with the values: sorting values alone loses who gets the count.
- Use ≤ so that equal values are not counted as smaller.
