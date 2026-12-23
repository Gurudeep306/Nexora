## Intuition
Every query asks for a different slice, but all slices share one fact: the sum of a[l … r] is "everything up to r" minus "everything before l". Precompute the sums of every prefix once and each query becomes one subtraction.

## Approach
1. P[0] = 0 and P[i] = P[i − 1] + a[i] for i = 1 … n (1-based).
2. For a query l r, print P[r] − P[l − 1].

In the sample, P = 0 3 4 8 9 14 23 25 31, so the query 3 6 is P[6] − P[2] = 23 − 4 = 19.

## Why it works
P[r] = a[1] + … + a[r] and P[l − 1] = a[1] + … + a[l − 1]. The first l − 1 terms appear in both and cancel, leaving a[l] + … + a[r].

## Complexity
O(n + q) time, O(n) memory.

## Pitfalls
- Sums reach 2·10⁵ × 10⁹ = 2·10¹⁴: use 64-bit integers.
- Off by one: it is P[l − 1], not P[l].
- Reading 4·10⁵ numbers needs fast input in Java and Python.
