## Intuition
Ten lines, each `n * i = product`. The only trap is size: $10 \cdot 10^9 = 10^{10}$ is past the 32-bit limit.

## Approach
For $i = 1..10$ print `n * i = n·i` using a 64-bit product.

## Why it works
$|n \cdot i| \le 10^{10}$ fits easily in 64 bits (and is exact in JavaScript numbers).

## Complexity
$O(1)$: ten lines.

## Pitfalls
- `int n; n * i` overflows for $n = 10^9$, $i \ge 3$.
- Match the format exactly: spaces around `*` and `=`.
