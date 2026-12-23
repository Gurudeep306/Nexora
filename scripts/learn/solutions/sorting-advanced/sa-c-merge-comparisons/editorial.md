## Intuition
The number of comparisons is not a formula of n alone: a merge stops comparing as soon as one part runs out. So run the merge sort exactly as described and count.

## Approach
Write the recursive merge sort with mid = ⌊(lo + hi) / 2⌋. In each merge, add 1 for every comparison of the two fronts; copying the leftover part adds nothing. Use a shared buffer so each merge costs O(length).

For 1 2 3 4: merging [1] with [2] and [3] with [4] makes 1 comparison each; merging [1 2] with [3 4] makes 2 (1 and 2 are taken, then the left part is empty). Total 4.

## Why it works
The program does exactly the comparisons the statement describes, in the same order, so the counter equals the answer.

## Complexity
O(n log n) time and O(n) memory. The count itself is at most about n log₂ n ≈ 3.6 · 10⁶, but a 64-bit counter is a safe habit.

## Pitfalls
- Split as [lo, mid] and [mid + 1, hi] with mid rounded down; a different split changes the count.
- Do not count the copying of leftovers.
- Take from the left part on ties (≤); with < the merges would still sort but could compare differently.
