## Intuition
Before position i, the numbers 1..a[i] contain i + 1 list values, so `a[i] − (i + 1)` numbers are missing up to a[i]. That count never decreases, so binary search finds the first position where at least k are missing. The answer sits just before that value.

## Approach
Find the smallest i with `a[i] − (i + 1) ≥ k` (i = n if none). Exactly i list values are below the answer, so the answer is `i + k`.

Example: `2 3 4 7 11`, k = 5 → missing counts 1 1 1 3 6 → first i with ≥ 5 is 4 → answer 4 + 5 = 9.

## Why it works
The answer x is the k-th missing number, so x = k + (list values below x). The list values below x are exactly a[0..i−1], since a[i−1] has fewer than k missing before it and a[i] has at least k.

## Complexity
O(log n) per query after reading, O(n) to read.

## Pitfalls
- Walking 1, 2, 3, … is O(answer), up to 2·10⁹ steps.
- Answers reach about 1.2·10⁹: fine in 64-bit, and still fine in 32-bit signed only just; use 64-bit.
