## Intuition
First squeeze runs: "aaabbb" prints like "ab". Now look at the piece `u[i..j]`. One simple plan prints `u[i..j − 1]` and then `u[j]` in an extra turn. But if `u[j]` equals some earlier letter `u[k]`, the turn that printed `u[k]` could have been stretched all the way to j for free, and the part between them, `u[k + 1..j − 1]`, is printed on top of it afterwards.

## Approach
`D[i][i] = 1`. For a longer piece:
`D[i][j] = D[i][j − 1] + 1`, and for every k in [i, j) with `u[k] = u[j]`:
`D[i][j] = min(D[i][j], D[i][k] + D[k + 1][j − 1])` (the inner part is 0 when empty).
Fill i downward and j upward; print `D[0][n − 1]`.

"aba": print "aaa", then "b" in the middle: 2.

## Why it works
In an optimal plan, the letter at position j is either printed by a turn of its own (the first case), or by a turn that also prints an earlier position k with the same letter. In the second case that turn can be taken to cover exactly k…j first, everything between is printed later on top, and the left part i…k already includes the turn's cost through `D[i][k]`.

## Complexity
$O(n^3)$ time, $O(n^2)$ memory, with n ≤ 100.

## Pitfalls
- Without squeezing runs the answer is the same, but repeated letters make the reasoning harder to follow.
- The empty inner part (k = j − 1) costs 0, not 1.
