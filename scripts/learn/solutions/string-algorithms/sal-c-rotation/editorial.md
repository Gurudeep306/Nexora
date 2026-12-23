## Intuition
Every rotation of `A` is a piece of length $n$ of `A + A`: rotating left by $k$ gives `(A + A)[k .. k + n − 1]`. So "is `B` a rotation of `A`" is the same question as "does `B` occur in `A + A`", and the smallest $k$ is the first occurrence.

Trying all $n$ rotations and comparing each costs $O(n^2)$, too slow for $n = 10^5$ on inputs like `aaaa…ab`.

## Approach
Search for `B` in `A + A` with KMP (or with the prefix function of `B + '#' + A + A`). The first occurrence that starts at a position $k < n$ is the answer; if there is none, print `-1`.

Example: `A = abcde`, `B = cdeab`. `A + A = abcdeabcde`, and `cdeab` first starts at 2.

## Why it works
Position $k$ of `A + A` followed by $n$ letters is `A[k..n−1] + A[0..k−1]`, which is exactly the left rotation by $k$. Positions $k$ and $k + n$ give the same rotation, so only starts $0 \le k < n$ matter, and the first occurrence gives the smallest $k$.

## Complexity
$O(n)$ time for KMP over a text of length $2n$, $O(n)$ memory.

## Pitfalls
- Equal strings: the answer is 0, not $n$.
- Searching in `A + A` without limiting the start to $k < n$ would also report $k = n$; we stop at the first match anyway.
