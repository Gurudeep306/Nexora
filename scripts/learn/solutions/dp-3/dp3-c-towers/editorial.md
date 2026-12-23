## Intuition
Let `dp[i]` = cheapest set of towers whose last tower is at i and which covers every window that ends by i. The tower before i must be within k sections (else a window between them is empty); if i < k, i can be the first tower. So `dp[i] = c[i] + min(dp[i−k … i−1])`, or `c[i]` alone when i < k. A sliding-window minimum keeps that fast.

## Approach
- Deque of indices with increasing `dp`.
- For each i: drop front indices older than `i − k`; `dp[i] = c[i] + (0 if i < k else dp[front])`; pop back indices with `dp ≥ dp[i]`; push i.
- The last tower must lie in the final k sections: answer `min(dp[n−k … n−1])`.

In the first sample (k = 3): towers at sections 2 and 4 (costs 1 + 2), and one more within the last three, 6 (cost 3), make 6.

## Why it works
Consecutive towers at most k apart, with the first within the first k sections and the last within the last k, is exactly "every k consecutive sections hold a tower". The DP builds such chains tower by tower, and the deque returns each window's minimum by the same argument as for maximums.

## Complexity
$O(n)$ time.

## Pitfalls
- When i < k, i may be the first tower, so its cost is just `c[i]`; that is never worse than adding an earlier tower, because costs are positive.
- Costs reach 10⁹ and sums 10¹⁴: use 64-bit integers.
- The answer looks at the last k positions, not only `dp[n − 1]`.
