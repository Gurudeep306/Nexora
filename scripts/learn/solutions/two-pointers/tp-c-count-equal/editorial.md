## Intuition
The pair search finds sums equal to T, but with repeated values one meeting point can stand for many pairs. When the ends match, count the run of equal values at each end and multiply.

## Approach
lo = 0, hi = n − 1, count = 0. While lo < hi:
- sum < T: lo += 1; sum > T: hi −= 1.
- sum = T and a[lo] = a[hi]: every value between them is equal too, so add k(k − 1)/2 with k = hi − lo + 1, and stop.
- sum = T otherwise: let x be the length of the run of a[lo] going right and y the run of a[hi] going left. Add x · y, then jump both pointers past their runs.

For 1 1 2 3 3 3 4 with T = 4: the 1s and 3s give 2 · 3 = 6 pairs, then lo and hi meet at the single 2: total 6.

## Why it works
The moves on unequal sums are the usual pair-search proof. When a[lo] + a[hi] = T, every copy of a[lo] pairs with every copy of a[hi], and no copy pairs with anything else between them (the sum would differ), so both runs can be dropped after counting. If the two values are equal, the whole remaining block is one value and any two of its positions form a pair.

## Complexity
O(n) after the input is sorted (it already is), O(1) memory.

## Pitfalls
- n = 2·10⁵ equal values give about 2·10¹⁰ pairs: use 64-bit counts.
- a[lo] + a[hi] reaches 2·10⁹: use 64-bit sums in C++, Java and C.
