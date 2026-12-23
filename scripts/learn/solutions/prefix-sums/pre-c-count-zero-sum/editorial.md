## Intuition
Every pair of equal prefix sums P[i] = P[j] (i < j) is one zero-sum stretch a[i..j − 1]. So count pairs of equal prefix sums.

## Approach
Keep a map `seen` from prefix value to how many times it has appeared, starting with {0: 1}. For each new prefix p: add `seen[p]` to the answer (each earlier equal prefix closes one stretch), then `seen[p] += 1`.

For 1 −1 1 −1: prefixes 0, 1, 0, 1, 0: value 0 appears 3 times (3 pairs), value 1 twice (1 pair): 4 stretches.

## Why it works
Zero-sum stretches and pairs i < j with P[i] = P[j] match one to one. Adding `seen[p]` before inserting p counts each pair exactly once, at its right end.

## Complexity
O(n) expected with a hash map, or O(n log n) by sorting the prefix sums and adding c·(c − 1)/2 for each group of c equal values. O(n) memory.

## Pitfalls
- n zeros give n(n + 1)/2 ≈ 2·10¹⁰ stretches: the count needs 64 bits.
- Start the map with {0: 1}, or stretches beginning at index 0 are lost.
