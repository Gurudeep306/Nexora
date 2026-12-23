## Intuition
A pile of 0 stones is lost for the player to move: there is no move. Every other pile size is decided by the sizes it can move to, which are smaller. A position is **winning** if some move leaves the opponent in a losing position, and **losing** if every move hands them a win.

## Approach
`W[0] = false`. For x = 1 … max query: `W[x] = true` if some move m ≤ x has `W[x − m] = false`. Then answer each query with First if `W[x]`, else Second.

Moves 1 3 4: losing sizes are 0, 2, 7, 9, 14, 16, …; 9 → Second.

## Why it works
With perfect play, the player to move wins exactly when a winning reply exists: one move to a position that is lost for the opponent. Positions are filled from small to large, and every move makes the pile smaller, so each decision only reads finished ones.

## Complexity
$O(N \cdot |S|)$ to build the table up to the largest query N, then $O(1)$ per query.

## Pitfalls
- Build the table once, not once per query.
- A move larger than the pile is not available.
