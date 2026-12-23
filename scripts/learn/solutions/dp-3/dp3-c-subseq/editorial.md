## Intuition
`dp[i]` = best sum of a selection whose last pick is i. The pick before i, if any, is within the k positions before it, and starting fresh at i is always allowed. So `dp[i] = a[i] + max(0, max(dp[i−k … i−1]))`. The window slides one step at a time, so its max comes from a monotonic deque.

## Approach
- The deque holds indices with decreasing `dp`.
- For each i: drop front indices older than `i − k`; `dp[i] = a[i] + max(0, dp[front])` (0 if the deque is empty); pop back indices with `dp ≤ dp[i]`; push i.
- Answer: the largest `dp[i]`. At least one pick is required, so with all negatives this is the largest single number.

In the first sample: picks 10, 2, 5, 20 (positions 1, 2, 4, 5; gaps ≤ 2) give 37.

## Why it works
A selection ending at i either has only i, or its previous pick j is within k; the best such selection is `a[i]` plus the best `dp[j]`, and `max(0, …)` chooses between them. The deque keeps every index that could still be a window's maximum, by the same "newer and at least as good" argument as in the lesson.

## Complexity
$O(n)$ time.

## Pitfalls
- Without `max(0, …)` the selection is forced to grow backwards through negative numbers.
- The answer is the best over every end, not `dp[n − 1]`.
- At least one number must be picked; don't answer 0 when every number is negative.
