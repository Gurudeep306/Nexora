## Intuition
Same shape as the diameter: a path bends at its highest node x and uses one arm into each subtree. But now an arm can be worth less than nothing, and then you simply don't take it. So each node reports its best **downward arm** (it can extend only one side to its parent), and the best path through x is `val[x] + max(0, left arm) + max(0, right arm)`.

## Approach
`arm(x)` returns the largest sum of a downward path that starts at x:
1. `a = max(0, arm(L[x]))`, `b = max(0, arm(R[x]))` (an empty child gives 0).
2. `best = max(best, val[x] + a + b)`.
3. Return `val[x] + max(a, b)`.

Start `best` at −∞. On `-10 9 20 null null 15 7`: at 20, arms 15 and 7 give 42, which is the answer.

## Why it works
A path's highest node x splits it into x plus at most one downward path into each subtree. The best downward path into a subtree from x's child is `arm(child)`, or nothing if that is negative. Every path is counted at its highest node, so the maximum over x is the answer.

## Complexity
O(n) time, O(h) stack. Sums reach 10⁵ · 10⁹: use 64-bit integers.

## Pitfalls
- Returning `val[x] + a + b` upward: a parent cannot use a bent path.
- Starting `best` at 0: when every value is negative the answer is the largest single value.
