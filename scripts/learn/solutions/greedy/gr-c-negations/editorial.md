## Intuition
Flipping a negative number to positive is the biggest gain, and the most negative number gains the most. Once nothing negative is left, extra flips can be "wasted" in pairs on the same number. Only an odd flip left over costs something, and it should hit the smallest absolute value.

## Approach
1. Sort. Walk from the most negative: while `k > 0` and the value is negative, flip it and `k--`.
2. Sum the array.
3. If `k` is still odd, one number must stay flipped: subtract `2 · min(array)` (the array is now all ≥ 0 or k is 0; the smallest value is the cheapest to sacrifice).

Example `2 -3 -1 5 -4`, k = 2: flip −4 and −3 → `2 4 -1 5 3`, sum 13.

## Why it works
Two flips on the same index cancel, so only the parity of flips per index matters, with total flips ≤ k and of the same parity as k (spare flips pair up). The best set of indices to make negative is: none if possible, else exactly the smallest absolute value. Flipping the most negative values first maximises the gain from each flip used.

## Complexity
$O(n \log n)$.

## Pitfalls
- Zero absorbs any number of flips: `min(array) = 0` costs nothing.
- k can be 10⁹, far more than n: never loop k times.
- Sums reach 2·10¹⁴: use 64-bit.
