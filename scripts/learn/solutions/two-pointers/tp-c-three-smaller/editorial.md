## Intuition
Fix the smallest value a[i]; the other two must add to less than T − a[i]. That is "count pairs with a small sum", where one successful check counts a whole block of pairs.

## Approach
Sort. For each i: lo = i + 1, hi = n − 1. While lo < hi: if a[i] + a[lo] + a[hi] < T, add hi − lo and move lo right; otherwise move hi left.

For −2 0 1 3 with T = 2: i = −2: (0, 3) gives 1 < 2, +2 [(0, 1) and (0, 3)]; then (1, 3) gives 2, not < 2. i = 0: 0 + 1 + 3 = 4, no. Total 2.

## Why it works
Sorting does not change which index triples exist, only their names. With a[i] fixed, the inner walk counts each pair (lo, j), lo < j, exactly once by the same argument as the two-sum count: when the sum fits, every j in (lo, hi] fits too.

## Complexity
O(n²) time, O(1) extra memory.

## Pitfalls
- The answer can reach about 4.5·10⁹ for n = 3000: 64-bit counts.
- Sums reach 3·10⁸ and T up to 10⁹: 32-bit is fine here, but keep 64-bit habits.
