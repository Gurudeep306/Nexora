## Intuition
If we choose which balloon to burst **first**, its neighbours change and the two sides get tangled. Choose instead which balloon k is burst **last** among i…j. Until then it stands between the two sides, so they are separate problems, and when k finally goes, its neighbours are the fixed walls i − 1 and j + 1.

## Approach
Put a wall worth 1 at both ends: `a[0] = a[n + 1] = 1`. `B[i][j]` = most coins from bursting exactly balloons i…j while i − 1 and j + 1 still stand (0 for an empty range).
`B[i][j] = max over k in [i, j] of B[i][k − 1] + a[i − 1] · a[k] · a[j + 1] + B[k + 1][j]`.
Fill by length; print `B[1][n]`.

3 1 5 8: 167.

## Why it works
In any order, some balloon k of i…j goes last. Everything left of it is burst while k and the wall i − 1 stand, so the left part only sees its own range and those two walls, and likewise on the right. The parts are independent, so each should be optimal, and the last burst always earns a[i − 1] · a[k] · a[j + 1].

## Complexity
$O(n^3)$ time, $O(n^2)$ memory.

## Pitfalls
- Choosing the first balloon gives no clean subproblems.
- Balloons worth 0 are allowed; the walls are always 1.
