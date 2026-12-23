## Intuition
The game only ever removes stones from the front, so a position is just "the row from index i on". Let `best[i]` be how far ahead the player to move ends on that row. Taking 1, 2 or 3 stones gains their sum, and then the opponent moves on the rest and ends `best[i + k]` ahead.

## Approach
`best[n] = 0`. For i from n − 1 down to 0:
`best[i] = max over k in {1, 2, 3}, i + k ≤ n of (v[i] + … + v[i + k − 1]) − best[i + k]`.
Print First if `best[0] > 0`, Second if `< 0`, else Tie.

1 2 3 7: whatever the first player takes, the second can take the 7: Second.

## Why it works
Scores are zero-sum relative to each other, so each player maximises the difference. After taking k stones the opponent is the player to move on a shorter row and plays optimally there, which is `best[i + k]` from their side, hence the minus sign.

## Complexity
$O(n)$ time, $O(n)$ memory.

## Pitfalls
- Values can be negative: taking more stones is not always better, and the best can be below 0.
- "Ahead by 0" is a tie, not a win.
