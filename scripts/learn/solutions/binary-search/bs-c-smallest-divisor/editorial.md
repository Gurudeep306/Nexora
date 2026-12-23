## Intuition
A bigger divisor makes every rounded-up quotient smaller or equal, so the sum only falls as d grows. "Is the sum at most L?" is no, no, …, yes, yes: binary search the first yes.

## Approach
Search d in [1, max(a)]: with d = max(a) every quotient is 1, the sum is n, and n ≤ L. Use the first-true template with check(d) = Σ ⌈a / d⌉ ≤ L, computing the ceiling as (a + d − 1) / d.

For 1 2 5 9 and L = 6: d = 5 gives 1 + 1 + 1 + 2 = 5 ≤ 6; d = 4 gives 1 + 1 + 2 + 3 = 7. The answer is 5.

## Why it works
Each ⌈a / d⌉ is non-increasing in d, so the sum is too, and the set of good divisors is a suffix of [1, max(a)]. The template returns its first element.

## Complexity
O(n log(max a)): about 30 checks of O(n). O(n) memory.

## Pitfalls
- The sum at d = 1 reaches 2·10¹⁴: use 64-bit integers.
- Integer ceiling: (a + d − 1) / d, not floating point.
