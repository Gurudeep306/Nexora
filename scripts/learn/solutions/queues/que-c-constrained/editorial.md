## Intuition
Let `best[i]` be the best sum of a valid subsequence that ends by choosing index i. The previous chosen index is one of the k before it, or there is none. So `best[i] = a[i] + max(0, max(best[i−k … i−1]))`. The inner maximum slides with i: a monotonic deque gives it in $O(1)$.

## Approach
Keep a deque of indices with decreasing `best`. For each i: drop the front if it is < i − k; `best[i] = a[i] + max(0, best[front])` (or just a[i] if the deque is empty); pop from the back while `best[back] ≤ best[i]`; push i. The answer is the largest `best[i]`.

## Why it works
A valid subsequence ending at i is either just i, or a valid subsequence ending at some j in `[i − k, i − 1]` followed by i. Taking the best of those choices is the recurrence; `max(0, …)` is the "just i" option. The deque front is the window maximum, as in sliding window maximum.

## Complexity
$O(n)$ time and memory.

## Pitfalls
- The subsequence must be non-empty: if every number is negative, the answer is the largest single number, not 0.
- Unlike "Best score jumping at most k", you may start and stop anywhere: take the maximum over all `best[i]`, not `best[n − 1]`.
