## Intuition
Starting from x, the running total after i steps is x + P[i]. It is lowest where P is lowest, so only the **minimum prefix sum** matters.

## Approach
Compute the smallest running total m = min(P[1], …, P[n]). We need x + m ≥ 1, so x = 1 − m; but x must also be positive, so the answer is max(1, 1 − m).

For −3 2 −3 4 2: prefixes −3, −1, −4, 0, 2; m = −4, answer 5.

## Why it works
x + P[i] ≥ 1 for every i is the same as x ≥ 1 − P[i] for every i, i.e. x ≥ 1 − m. The smallest positive integer satisfying that is max(1, 1 − m).

## Complexity
O(n) time, O(1) memory.

## Pitfalls
- If every prefix is positive, the answer is 1, not 1 − m (which could be 0 or negative).
- m can be −2·10¹⁴: 64-bit integers.
