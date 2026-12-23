## Intuition
**Meet in the middle.** A + B + C + D = 0 means (A + B) = −(C + D). Split the four arrays into two halves of two: each half has only n² sums.

## Approach
1. Count every sum A[i] + B[j] in a map: n² = 250 000 entries.
2. For every C[k] + D[l], add `count[−(C[k] + D[l])]`.

For A = [1, 2], B = [−2, −1], C = [−1, 2], D = [0, 2]: the AB sums are −1, 0, 0, 1. The CD sums are −1, 1, 2, 4, which need −(sum) = 1, −1, −2, −4 from AB: found 1 + 1 + 0 + 0 = 2 times.

## Why it works
Each tuple (i, j, k, l) with sum 0 is counted exactly once: when the pair (k, l) is processed, `count` includes the pair (i, j), because A[i] + B[j] = −(C[k] + D[l]).

## Complexity
O(n²) expected time and memory, instead of O(n⁴) = 6·10¹⁰ for n = 500.

## Pitfalls
- The count can reach n⁴ = 6.25·10¹⁰: 64-bit integers.
- Sorting the AB sums and binary searching also works (O(n² log n)) and avoids hashing.
