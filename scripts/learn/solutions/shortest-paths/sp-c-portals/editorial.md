## Intuition
Every move costs 1, so BFS gives the fewest moves. A portal just adds more edges: from a letter cell to every other cell with that letter. The danger is the number of those edges: 40 cells with the same letter means 40 × 40 jumps, and a big grid with many repeats gets slow. The fix is one observation: once any cell of letter a has been taken out of the queue, all a-cells have been reached at distance at most one more. Nobody else needs to jump through a again.

## Approach
List the cells of each letter. Run BFS from S. When you take out a cell:
- try its four neighbours;
- if it is a portal and its letter's list is not used yet, try every cell in the list, then empty the list.

Stop when E comes out of the queue (or return -1).

## Why it works
The first a-cell taken out of the queue has the smallest distance among all a-cells, say k. Its jumps give every a-cell distance at most k + 1. Any later a-cell has distance at least k, so its jumps could only offer k + 1 or more: never better. Emptying the list loses nothing and makes each portal list cost work once.

## Complexity
$O(r \cdot c)$: every cell enters the queue once, and every cell is in at most one portal list, which is scanned once.

## Pitfalls
- Scanning the portal list from every cell with that letter: up to $O((rc)^2)$ work.
- Forgetting that the jump itself costs one move.
- Treating S and E as walls.
