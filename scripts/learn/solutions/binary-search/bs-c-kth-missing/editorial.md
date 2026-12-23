## Intuition
If nothing were missing, a[i] would equal i + 1. So the number of missing values before a[i] is miss(i) = a[i] − (i + 1), and it never decreases along the list. Find the first index where at least k numbers are missing; the k-th missing number sits just before it.

## Approach
Binary search the first i in [0, n] with miss(i) ≥ k, treating i = n as always true. Then the answer is i + k: before index i there are i present numbers, and the k-th missing number is the (i + k)-th number overall.

For 2 3 4 7 11 and k = 5: miss = 1 1 1 3 6, the first i with miss ≥ 5 is 4, and the answer is 4 + 5 = 9 (missing: 1 5 6 8 9).

## Why it works
Below a[i] there are i present values and fewer than k missing ones for every earlier index, so the k-th missing number is beyond a[i − 1]; and since miss(i) ≥ k, it is before a[i]. Between them the numbers count up with no present values, so counting i present plus k missing values lands exactly on i + k.

## Complexity
O(log n) after reading the list, O(1) extra memory.

## Pitfalls
- a[i] reaches 2·10⁹: use 64-bit integers in C, C++ and Java.
- If fewer than k numbers are missing before the end, the answer is n + k: that is the i = n case.
