## Intuition
The comparator needs one number per value: how many 1 bits it has. Sort by (bit count, value).

## Approach
Compute popcount(x) (C++ `__builtin_popcount`, Java `Integer.bitCount`, Python `bin(x).count('1')`, or the loop `x &= x − 1` which clears one 1 bit per step). Sort by (popcount, value).

For 0…8: bit counts 0 for 0; 1 for 1 2 4 8; 2 for 3 5 6; 3 for 7. Result 0 1 2 4 8 3 5 6 7.

## Why it works
The key pair is compared field by field, a valid total order on the values, so any correct sort produces it.

## Complexity
O(n log n) comparisons; precomputing the counts keeps each comparison O(1).

## Pitfalls
- Compute each count once, not inside the comparator, if your popcount is a loop.
