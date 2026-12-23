## Intuition
Pairs i < j with a[i] > 2·a[j] split, like inversions, into pairs inside the left half, inside the right half, and pairs that cross the middle. For crossing pairs only the **values** of each half matter, so both halves can be sorted first.

## Approach
Merge sort. Before merging two sorted halves L and R, count crossing pairs with one pointer: for each x in L in increasing order, advance j while x > 2·R[j]; then the first j values of R pair with x, so add j. Because L is increasing, j never moves back. Then merge as usual.

For 1 3 2 3 1: the pairs are (3, 1) and (3, 1) at the ends, answer 2.

## Why it works
For a fixed x the qualifying R values form a prefix of sorted R (all R[j] < x / 2). A larger x has a longer or equal prefix, so one forward pointer finds every prefix. Counting must be a separate pass from merging: the merge compares x with y, the count compares x with 2·y.

## Complexity
O(n log n) time, O(n) memory.

## Pitfalls
- 2·a[j] reaches 2 · 10⁹: compute it in 64 bits.
- With negative values the condition still works as written; do not rewrite it as a[i] / 2 > a[j], which rounds.
- Use a 64-bit answer.
