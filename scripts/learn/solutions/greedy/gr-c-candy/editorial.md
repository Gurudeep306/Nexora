## Intuition
Each child has two rules, one with the left neighbour and one with the right. Solve them separately: a pass left to right satisfies every "higher than my left neighbour" rule with the fewest sweets, a pass right to left does the same for the right side. Each child then needs the larger of its two answers.

## Approach
`L[i] = 1`, and `L[i] = L[i−1] + 1` when r[i] > r[i−1]. `R[i] = 1`, and `R[i] = R[i+1] + 1` when r[i] > r[i+1]. The answer is the sum of max(L[i], R[i]). One array is enough: do the second pass in place with `c[i] = max(c[i], c[i+1] + 1)`.

Example `1 0 2`: L = 1 1 2, R = 2 1 1, max = 2 1 2, total 5.

## Why it works
L[i] is the length of the increasing run ending at i, and any valid assignment gives child i at least that many (each step up the run needs one more sweet). The same holds for R[i] with the run starting at i. So max(L[i], R[i]) is a lower bound for every child. It is also valid: if r[i] > r[i−1], then R[i−1] = 1 (child i − 1 is lower than its right neighbour) and L[i] = L[i−1] + 1, so child i gets at least L[i−1] + 1, more than max(L[i−1], 1). The right side is the mirror image. Lower bound reached everywhere means the total is minimal.

## Complexity
$O(n)$ time, $O(n)$ space.

## Pitfalls
- Equal ratings carry no rule: a child may get fewer sweets than an equal neighbour.
- The total reaches about n²/4 ≈ 10¹⁰ for long runs: use 64-bit.
