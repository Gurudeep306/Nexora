## Intuition
`dp[i]` = best score of a path that ends on square i. You reach i from one of the k squares before it, so `dp[i] = a[i] + max(dp[i−k … i−1])`. Computing that max by scanning is $O(nk)$ = 10¹⁰. But the window only slides right, one square at a time, so a **monotonic deque** gives each window's max in $O(1)$ amortised.

## Approach
- `dp[0] = a[0]`; the deque holds indices whose `dp` values decrease from front to back.
- For i = 1 … n − 1:
  - Pop the front while it is older than `i − k`: it can't reach i.
  - `dp[i] = a[i] + dp[front]`.
  - Pop the back while `dp[back] ≤ dp[i]`, then push i.
- Answer: `dp[n − 1]`.

In the first sample the best path is 1 → 2 → 4 → 6 with score 1 − 1 + 4 + 3 = 7.

## Why it works
An index j that is older than i and has `dp[j] ≤ dp[i]` can never be the best of any later window: i is in every window j is in (and more), and is at least as good. So popping it loses nothing. The deque stays decreasing, which puts the window's max at the front. Each index enters and leaves once.

## Complexity
$O(n)$ time and $O(k)$ extra memory.

## Pitfalls
- Drop stale indices from the front **before** reading the max.
- Scores can be negative; never start `dp` at 0 for squares that must be stood on.
- If k ≥ n the window is just "everything before i"; the code needs no special case.
