## Intuition
Each part must sum to t = total / 3 (so total must be divisible by 3). Cutting after the first part means P[i] = t; cutting after the second means P[j] = 2t, with i < j < n. Count pairs of such cut positions.

## Approach
1. If total mod 3 ≠ 0, print 0. Otherwise t = total / 3.
2. Walk the second cut j from 2 to n − 1 (parts [0, i), [i, j), [j, n) need i ≥ 1, j ≥ i + 1, j ≤ n − 1). Before checking j, if P[j − 1] = t, one more valid first cut i = j − 1 becomes available: `firsts += 1`.
3. If P[j] = 2t, add `firsts` to the answer.

For 1 2 3 0 3 (t = 3): P = 0 1 3 6 6 9. First cut i = 2; second cuts j = 3 and j = 4: 2 ways.

## Why it works
For a fixed second cut j with P[j] = 2t, the valid first cuts are exactly the i < j with P[i] = t (then the third part is total − 2t = t automatically). `firsts` counts precisely the i ∈ [1, j − 1] with P[i] = t at that moment.

## Complexity
O(n) time and memory.

## Pitfalls
- When t = 0 (e.g. all zeros), a position can satisfy both P = t and P = 2t; adding `firsts` before counting position j as a first cut keeps i < j.
- The count reaches about n²/2 = 2·10¹⁰: 64-bit.
- Negative totals: in C++/Java `total % 3` may be −1 or −2; test `!= 0`.
