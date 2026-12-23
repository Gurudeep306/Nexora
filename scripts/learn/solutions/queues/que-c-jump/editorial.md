## Intuition
Let `best[i]` be the largest score that ends standing on cell i. You reach i from one of the k cells before it, so `best[i] = a[i] + max(best[i−k … i−1])`. That maximum is a sliding window maximum over the `best` values, so a monotonic deque gives it in $O(1)$.

## Approach
`best[0] = a[0]`. Keep a deque of indices with decreasing `best` values. For each i ≥ 1: drop the front if it is < i − k; then `best[i] = a[i] + best[front]`; then pop from the back while `best[back] ≤ best[i]` and push i. The answer is `best[n − 1]`.

## Why it works
The recurrence is correct because the last jump into i comes from some j in `[i − k, i − 1]`, and the best path to j is independent of what follows. The deque front is the maximum of `best` over that window, by the same argument as sliding window maximum.

## Complexity
$O(n)$ time and $O(n)$ memory.

## Pitfalls
- Scanning all k previous cells is $O(nk)$, up to 4·10¹⁰ steps.
- Scores can reach 2·10⁹: use 64-bit integers in C, C++ and Java.
- Cells 0 and n − 1 are always counted, even when negative.
