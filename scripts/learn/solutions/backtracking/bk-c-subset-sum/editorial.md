## Intuition
Every subset is a path of n yes/no choices: skip element i, or take it. Walk all $2^n$ paths, carrying how much of T is still left, and count the paths that end with exactly 0 left.

## Approach
`go(i, left)`: if `i == n`, return 1 when `left == 0`, else 0. Otherwise return `go(i + 1, left) + go(i + 1, left − a[i])`.

## Why it works
The two branches at level i split the subsets into those without element i and those with it, so every subset is counted once, by position. `left` is T minus the sum of the taken elements, so a leaf with `left == 0` is exactly a subset with sum T.

## Complexity
$O(2^n)$ time ($2^{18} ≈ 2.6 \cdot 10^5$ leaves), $O(n)$ stack.

## Pitfalls
- Numbers can be negative or zero, so you may **not** stop early when `left` drops below 0. Pruning is only safe when all numbers are positive.
- The empty subset counts when T = 0.
