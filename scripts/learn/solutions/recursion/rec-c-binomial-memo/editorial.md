## Intuition
C(n, k) = C(n − 1, k − 1) + C(n − 1, k): take the last item or leave it. The plain recursion makes C(n, k) calls, which is astronomically many for n = 1000. But there are only about 500,000 different pairs (n, k) with n ≤ 1000, and every question can share them, so remember each value.

## Approach
A memo table `M[n][k]`, initially empty. `C(n, k)`: 1 when k = 0 or k = n, the stored value when present, else the sum of the two smaller calls mod 10⁹ + 7, stored. Answer every question through the same memo. (Filling the same table row by row, as Pascal’s triangle, is the iterative version; the Python solution does that to avoid deep recursion overhead.)

## Why it works
The recurrence is correct for 0 < k < n, and the memo returns only values computed by it.

## Complexity
At most about 5·10⁵ table entries in total, each computed once; then each question is $O(1)$ once its entries exist. Recursion depth is at most n = 1000.

## Pitfalls
- Share one memo across all questions; clearing it per question repeats the work.
