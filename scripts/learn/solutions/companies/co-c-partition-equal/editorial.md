## Intuition
Two equal halves exist exactly when some subset sums to half the total. So: if the total is odd, NO; else ask the subset-sum question for total / 2. `can[s]` records which sums are reachable.

## Approach
`can[0] = true`. For each value x, for s from half down to x: `can[s] |= can[s − x]`. Answer `can[half]`. (In Python, a big integer used as a bitset does the whole inner loop with one shift: `bits |= bits << x`.)

Example: `1 5 11 5` → total 22, half 11 → {11} or {1, 5, 5} → YES.

## Why it works
After processing some values, `can[s]` is true exactly when a subset of them sums to s. Going downwards uses each value once.

## Complexity
O(n · total/2) = 200 · 10,000 = 2·10⁶ steps; O(total) memory.

## Pitfalls
- Forgetting the odd-total check.
- Going upwards reuses a value, which is a different question.
