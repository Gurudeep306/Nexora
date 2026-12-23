## Intuition
Think breadth-first: squares reachable with exactly k jumps form a block (a window). The next window ends at the farthest landing from any square in this one. So count windows, not paths.

## Approach
`jumps = 0, end = 0, far = 0`. For i from 0 to n − 2:
- `far = max(far, i + a[i])`.
- When `i == end` the current window is used up. If `far ≤ i`, nothing goes further: print −1. Otherwise one more jump: `jumps++`, `end = far`.

Print `jumps` (0 when n = 1).

Example `2 3 1 1 4`: window 0 → far 2; window [1, 2] → far 4 ≥ 4. Answer 2.

## Why it works
By the prefix argument (see the jump game), the squares reachable in ≤ k jumps are 0 … endₖ, and endₖ₊₁ = max over i ≤ endₖ of i + a[i]. The loop computes these ends, so the first window containing n − 1 gives the fewest jumps. It is BFS where every level is an interval.

## Complexity
$O(n)$ time, $O(1)$ space.

## Pitfalls
- Loop to n − 2: once you stand on the last square, no jump is needed.
- Detect the stuck case only when a window ends without progress.
