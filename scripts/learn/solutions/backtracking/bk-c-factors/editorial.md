## Intuition
Write each product with its factors in non-decreasing order, so each way is built once. Choose the smallest factor f first; the rest is a product of m / f whose factors are all at least f. The rest may also be just m / f itself, as one final factor.

## Approach
`go(m, start)` counts the ways to write m as a product of **two or more** factors, each ≥ start. For f from start while f · f ≤ m: if f divides m, add 1 (the pair f · (m/f)) plus `go(m / f, f)` (split m/f further). The answer is `go(n, 2)`.

## Why it works
Every product with factors $f_1 ≤ f_2 ≤ \dots$ is counted once: by its first factor $f_1$, then either the rest is the single factor $m/f_1$ (the +1, valid because $f_1 ≤ m/f_1$ exactly when $f_1^2 ≤ m$), or the rest has two or more factors, all ≥ $f_1$, which is `go(m/f_1, f_1)`.

## Complexity
Each call tries factors up to $\sqrt{m}$; the calls follow the divisor chains of n, which stay small for n ≤ $10^7$ (at most about $6 \cdot 10^4$ answers).

## Pitfalls
- n itself alone (one factor) does not count, and neither does 1 · n.
- Stop the loop at $\sqrt{m}$; the factor m itself is covered by the +1 of the call above.
