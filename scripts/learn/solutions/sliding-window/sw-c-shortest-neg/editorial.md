## Intuition
With negative values, shrinking a window can raise its sum, so the plain window fails. Work with prefix sums instead: a subarray (i, j] has sum P[j] − P[i]. For each j we want the latest i with P[i] ≤ P[j] − S. A deque of candidate indices i, with increasing P, finds it in amortised O(1).

## Approach
Build P[0..n]. For j = 0 … n:
1. While the deque is non-empty and P[j] − P[front] ≥ S: record j − front, pop the front.
2. While the deque is non-empty and P[back] ≥ P[j]: pop the back.
3. Push j.
Print the best length, or −1.

For 2 −1 2 with S = 3: P = 0 2 1 3. At j = 3, P[3] − P[0] = 3 ≥ 3 records length 3; no shorter subarray works.

## Why it works
Popping the front is safe: once front has given a valid length with j, any later j′ would give a longer one, so front is finished. Popping the back is safe: if P[back] ≥ P[j], then j is a later start with a smaller prefix, so it is better than back for every future end. The deque's P values therefore increase, and the valid fronts are exactly the candidates that matter.

## Complexity
O(n) time (each index is pushed and popped once), O(n) memory.

## Pitfalls
- The plain grow-and-shrink window gives wrong answers here: try 84 −37 32 40 95 with S = 167.
- Prefix sums reach 2·10¹⁰: 64-bit.
