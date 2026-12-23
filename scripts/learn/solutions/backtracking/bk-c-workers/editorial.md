## Intuition
This is an optimisation, so use **branch and bound**: keep the best answer found so far, and cut any branch that already has a worker at or above it, since loads only grow. Assign jobs biggest first so a good answer appears early and the bound bites sooner, and never try two workers with equal loads for the same job.

## Approach
Sort jobs in decreasing order; `best = sum of all jobs`. `go(i)`: if `i == n`, set `best = max(load)` (it is below best, or we would have cut). For each worker j: skip if `load[j] + t[i] >= best`, or if an earlier worker in this loop had the same load; else add, recurse, remove.

## Why it works
Every assignment is either explored or cut. A cut branch has a worker whose load is already at least `best`, so every completion has a maximum at least `best` and cannot improve it. Workers with equal loads are interchangeable, so skipping copies loses nothing. Hence the final `best` is the true minimum.

## Complexity
Worst case $k^n$, but with n ≤ 12, biggest-first and the bound the search is tiny in practice. $O(n + k)$ space.

## Pitfalls
- Use `>=` in the cut: an assignment equal to `best` cannot improve it.
- A greedy "give each job to the least loaded worker" is not always optimal: jobs 3 3 2 2 2 with 2 workers give greedy 7, best 6.
