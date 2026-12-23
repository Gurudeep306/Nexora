## Intuition
Let `cur[i]` be the best total of a stretch that **ends exactly at day i**. Such a stretch is either day i alone or day i added to the best stretch ending at day i − 1. We extend only when that earlier stretch helps, that is, when it is positive.

## Approach
`cur = a[0]`, `best = a[0]`. For each next x: `cur = x + max(0, cur)`, `best = max(best, cur)`. Print `best`. (This is Kadane's algorithm.)

−2 1 −3 4 −1 2 1 −5 4: cur = −2, 1, −2, 4, 3, 5, 6, 1, 5; best = 6 (4 −1 2 1).

## Why it works
The best stretch ending at i takes day i and possibly a stretch ending at i − 1; if it takes one, it should take the best one, and only if that sum is positive. The answer is the best stretch overall, which ends somewhere, so it is the largest cur[i].

## Complexity
$O(n)$ time, $O(1)$ memory.

## Pitfalls
- If every number is negative, the answer is the largest one, not 0: the stretch may not be empty, so start from a[0], not from 0.
- Totals reach $2 \cdot 10^{14}$: use 64-bit integers.
