## Intuition
Try every subset with take/skip choices, keeping the best |sum − T| seen. Because all numbers are positive, a partial sum that is already above T by at least the best answer can only get worse: cut that branch.

## Approach
Start with `best = T` (the empty subset). `go(i, sum)`: update `best` with |sum − T|; if `sum − T ≥ best` return (the sum only grows); if `i == n` return; then `go(i + 1, sum + a[i])` and `go(i + 1, sum)`.

## Why it works
Without the cut this visits every subset. The cut only drops branches whose sum already exceeds T by `best` or more; adding positive numbers increases the sum, so every subset below gives a difference of at least `best`, which cannot improve the answer.

## Complexity
$O(2^n)$ in the worst case, with $n ≤ 18$; $O(n)$ stack.

## Pitfalls
- Sums reach $18 \cdot 10^8$, beyond 32-bit integers.
- Start `best` at T, the empty subset's difference, so the answer is right even when every number is far larger than T.
