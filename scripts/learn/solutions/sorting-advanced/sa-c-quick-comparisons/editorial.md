## Intuition
Each Lomuto partition of a range of length L makes exactly L − 1 comparisons, one for every value except the pivot. So the total is the sum of (length − 1) over every partition the sort performs, which depends on how the pivots split.

## Approach
Simulate quick sort exactly: Lomuto partition with the last value as pivot, then sort [lo, m − 1] and [m + 1, hi]. Add hi − lo for every range with lo < hi. With n ≤ 2000 even the O(n²) worst case is about 2 · 10⁶ steps. An explicit stack avoids deep recursion on sorted input.

For 1 2 3 4 5 6 7 8 every pivot is the maximum: 7 + 6 + … + 1 = 28 comparisons.

## Why it works
The simulation performs the same partitions in the same order as the described sort, and each partition of [lo, hi] runs its loop for j = lo … hi − 1, which is hi − lo comparisons.

## Complexity
O(n log n) on typical input and O(n²) on sorted or all-equal input, which is fine for n ≤ 2000. The answer is at most n(n − 1)/2 ≈ 2 · 10⁶.

## Pitfalls
- Recursion depth reaches n − 1 on sorted input; use a stack (or a large recursion limit in Python).
- You must really partition, because later ranges depend on the rearranged array.
