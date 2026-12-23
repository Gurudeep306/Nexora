## Intuition
For each index we need "sum before" and "sum after". The total is fixed, so once we know the sum before i, the sum after i is `total − before − a[i]`. One running sum does it.

## Approach
`total` = sum of all. `left` = 0. For i = 0..n−1: if `left == total − left − a[i]`, print i and stop; else `left += a[i]`. Print −1 if the loop ends.

Example: `-7 1 5 2 -4 3 0`, total 0 → at i = 3: left = −1, right = 0 − (−1) − 2 = −1 → print 3.

## Why it works
At step i, `left` holds the sum of a[0..i−1], and the right side is everything else minus a[i]. The first index that passes the test is printed.

## Complexity
O(n) time, O(1) memory.

## Pitfalls
- Sums reach 2·10¹⁴: use 64-bit integers.
- Index 0 has an empty left side (sum 0); a single element is always balanced.
