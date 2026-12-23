## Intuition
Trying all paths is exponential. But the squares you can reach always form a block 0 … reach (a jump may be shorter than a[i], so if you can pass a square you can stop on it). One number, `reach`, is enough.

## Approach
`reach = 0`. For i = 0, 1, …: if i > reach, square i cannot be reached, so print NO. Otherwise `reach = max(reach, i + a[i])`. If the loop finishes, print YES.

## Why it works
Invariant: after looking at squares 0 … i, the reachable squares among those within reach are exactly 0 … reach. A square beyond reach can only be reached from a square before it, all of which were already counted.

## Complexity
$O(n)$ time, $O(1)$ space.

## Pitfalls
- `i + a[i]` can reach 2·10⁹ + 2·10⁵: use 64-bit (or clamp).
- n = 1: you are already on the last square (YES even if a[0] = 0).
