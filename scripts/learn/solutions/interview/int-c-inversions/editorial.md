## Intuition
Merge sort already compares the two halves against each other. While merging, when a value from the **right** half goes out before the values still waiting in the left half, it is smaller than every one of them, and each of those is an inversion. Count them in bulk instead of one by one.

## Approach
Sort recursively. Inversions = those inside the left half + those inside the right half + those across. While merging sorted halves L and R: if `L[i] ≤ R[j]` take L[i]; otherwise take R[j] and add `len(L) − i` (all of L[i..] are bigger than R[j] and sit before it).

Example: `3 1 2 5 4`: across-pairs (3,1), (3,2), (5,4) → 3.

## Why it works
Every pair i < j is either inside one half or crosses the middle. Inside pairs are counted by the recursive calls. For a crossing pair (x in L, y in R) with x > y, y leaves the merge while x is still waiting, so it is counted exactly once at that moment; a pair with x ≤ y is never counted because x leaves first.

## Complexity
O(n log n) time, O(n) memory. A Fenwick tree over compressed values gives the same bound.

## Pitfalls
- Equal values are not inversions: take from the left on ties (`≤`, not `<`).
- The count reaches about 5·10⁹: 64-bit.
