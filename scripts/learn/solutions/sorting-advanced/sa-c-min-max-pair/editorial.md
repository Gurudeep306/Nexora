## Intuition
The largest value must be paired with someone, and its pair sum is big. To keep it small, give it the smallest partner. Then the second largest gets the second smallest, and so on. Sorting makes these partners easy to find: pair from both ends.

## Approach
Sort. For i from 0 to n/2 − 1, form the pair (a[i], a[n − 1 − i]) and keep the largest of these sums.

For 3 5 2 3 7 1: sorted 1 2 3 3 5 7, pairs (1, 7), (2, 5), (3, 3) with sums 8, 7, 6. Answer 8.

## Why it works
Exchange argument: take a best pairing where the largest value M is not with the smallest value m, say pairs (M, x) and (m, y). Swap to (M, m) and (x, y). Then M + m ≤ M + x, and x + y ≤ M + x because y ≤ M. So the largest sum does not grow. Repeat on the remaining values: the sorted pairing is optimal.

## Complexity
O(n log n) time for the sort, O(1) extra.

## Pitfalls
- Sums reach 2 · 10⁹: use 64-bit.
- Negative values do not change the argument.
