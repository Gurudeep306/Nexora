## Intuition
Three nested loops are O(n³), 4.5·10⁹ at n = 3000. Fix the smallest value of the triple; then you need two later values summing to its negative, which is the sorted two-pointer pair search, O(n). Sorting also puts equal values together, which makes skipping repeats easy.

## Approach
Sort. For each i (skipping a value equal to the previous one): `lo = i+1`, `hi = n−1`. If the sum is too small, move `lo` right; too big, move `hi` left; zero: count one triple, then move `lo` past all copies of a[lo] and `hi` past all copies of a[hi].

Example: `-4 -1 -1 0 1 2`: i at −1 finds (−1, −1, 2) and (−1, 0, 1); the second −1 is skipped. Answer 2.

## Why it works
Each different triple {x ≤ y ≤ z} is found exactly once: from the first index holding x, at the first lo holding y. Skipping equal values at i and after each hit removes exactly the repeats. The two-pointer step is safe for the reason in the sorted pair problem: a pointer only moves past values that cannot be part of a zero sum with the other.

## Complexity
O(n²) time, O(1) extra memory beyond the sort.

## Pitfalls
- Counting positions instead of different value-triples: `0 0 0 0` is one triple, not four.
- Skipping duplicates of `lo` before counting misses (−1, −1, 2).
