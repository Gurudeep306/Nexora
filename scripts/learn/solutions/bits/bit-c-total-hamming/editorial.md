## Intuition
Summing over all pairs is the same as summing over bit positions: how many pairs differ at bit b? If c numbers have a 1 there and n − c have a 0, exactly c · (n − c) pairs differ at b.

## Approach
For each bit b from 0 to 30, count c = numbers with bit b set, and add c · (n − c). Print the total.

## Why it works
A pair contributes 1 to its Hamming distance for each bit where it differs, so the grand total counts (pair, bit) combinations that differ. Counting them bit by bit gives the same total.

## Complexity
Time $O(31 \cdot n)$ instead of $O(n^2)$.

## Pitfalls
- The total reaches about 31 · (n/2)², over 7 · 10¹⁰: use 64-bit integers.
