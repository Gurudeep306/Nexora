## Intuition
Comparing all $n$ rotations costs $O(n^2)$. The classic linear method keeps two candidate starts $i < j$ and the number $k$ of letters on which their rotations agree. At the first difference, the candidate with the larger letter loses, and so do the $k$ starts right after it: each of them would meet the same comparison later, with the same loss.

## Approach
`i = 0, j = 1, k = 0`. While all three are below $n$:
- if `s[(i+k) % n] = s[(j+k) % n]`, increase $k$;
- otherwise the larger side jumps: `i += k + 1` (or `j += k + 1`); if $i = j$, move $j$ one further; reset $k = 0$.

The answer starts at $\min(i, j)$. (A suffix array of `s + s` also works: the first suffix that starts below $n$.)

Example `bca`: start 0 (`b`) against start 1 (`c`): `b < c`, so $j$ jumps to 2. Start 0 (`b`) against start 2 (`a`): `b > a`, so $i$ jumps to 1. Start 1 (`c`) against start 2: `c > a`, so $i$ jumps to 2; it meets $j$, so $j$ moves to 3 and the loop ends. The answer starts at 2: `abc`.

## Why it works
Suppose rotations at $i$ and $j$ agree on $k$ letters and `s[i+k] > s[j+k]`. For any $0 \le t \le k$, the rotation at $i + t$ is beaten by the rotation at $j + t$: they agree on $k - t$ letters and then differ the same way. So no start in $[i, i + k]$ can be the minimum, and skipping them is safe. Each skip moves $i$ or $j$ forward by $k + 1$ after $k + 1$ comparisons, so the total work is linear.

## Complexity
$O(n)$ time, $O(1)$ extra memory.

## Pitfalls
- If $i = j$ after a jump, advance $j$: they must stay different.
- A string like `aaaa` stops when $k = n$: every rotation is equal, answer start 0.
