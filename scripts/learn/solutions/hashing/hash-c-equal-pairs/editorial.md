## Intuition
Pairs of equal values only form inside one value's group. A value that appears c times gives c(c − 1)/2 pairs (choose 2 of its c positions).

## Approach
Count every value, then add c(c − 1)/2 for each count c. (Equivalently: when a value arrives, add how many copies were already seen.)

For 1 2 3 1 1 3: 1 appears 3 times (3 pairs), 3 appears twice (1 pair): 4.

## Why it works
Every pair of equal values belongs to exactly one value, and within that value every 2-element choice of positions is one pair.

## Complexity
O(n) expected time, O(d) memory.

## Pitfalls
- n = 10⁵ equal values give about 5·10⁹ pairs: use 64-bit arithmetic, and compute c(c − 1) in 64 bits too.
