## Intuition
Store, for every row of coins i…j, how far **ahead** the player to move finishes with best play: `diff[i][j]`. If they take the left coin, they gain a[i] and then the opponent becomes the player to move on i + 1…j, ending `diff[i + 1][j]` ahead. So taking left is worth `a[i] − diff[i + 1][j]`, and the same on the right.

## Approach
`diff[i][i] = a[i]`. By length:
`diff[i][j] = max(a[i] − diff[i + 1][j], a[j] − diff[i][j − 1])`.
The totals add up to S = Σa, so the first player collects `(S + diff[0][n − 1]) / 2`. One row per length is enough.

8 15 3 7: diff = 11, total 33, the first player gets 22.

## Why it works
The game is zero-sum: what one player gains the other loses, so maximising your own total is the same as maximising the difference. After your move, the opponent faces a shorter row and plays their best there, which is exactly the smaller table entry, with the sign flipped.

## Complexity
$O(n^2)$ time, $O(n)$ memory.

## Pitfalls
- Taking the bigger end greedily loses: on 8 15 3 7, taking 8 lets the opponent take 15.
- Totals reach $2 \cdot 10^{12}$: use 64-bit numbers.
