## Intuition
Greedy fails: with coins 1, 3, 4 it pays 6 as 4 + 1 + 1, but 3 + 3 uses two coins. Think instead about the **last coin** used. If it is c, the rest is the best way to pay x − c. So the best for x depends only on the best for smaller amounts: dynamic programming.

## Approach
`dp[0] = 0`; `dp[x] = 1 + min(dp[x − c])` over coins c ≤ x (infinity if none is reachable). Fill x = 1, 2, …, A and print `dp[A]`, or `-1` if it stayed infinite.

Example: coins 1, 3, 4. dp = 0, 1, 2, 1, 1, 2, **2** for amounts 0..6.

## Why it works
Any way to pay x > 0 ends with some coin c, and what comes before pays x − c; using the fewest coins for that part can only help. So the optimum for x is 1 + min over c of the optimum for x − c, which is exactly the recurrence. Amounts are filled in increasing order, so each dp[x − c] is final when it is read.

## Complexity
O(A · m) time (10⁴ × 50 = 5·10⁵), O(A) memory.

## Pitfalls
- Amount 0 needs 0 coins, not −1.
- Use a large sentinel for "unreachable" and never add 1 to it in a way that overflows.
