## Intuition
A line at position x crosses every row **except** the rows that have a brick edge at x. So we want the position shared by the most inner edges.

## Approach
1. For each row, walk its bricks except the last, keeping the running width x; add 1 to `edges[x]`.
2. Answer = r − (largest value in `edges`), or r if there are no inner edges at all.

## Why it works
Positions with no edge in any row cross all r rows, so only edge positions can do better, and an edge position x crosses exactly r − edges[x] rows. The outer sides are excluded because we skip each row's last brick.

## Complexity
O(total bricks) expected time and memory.

## Pitfalls
- Widths up to 2³¹ − 1 per row: running sums need 64-bit (or at least unsigned 32-bit) integers.
- Do not count the right outer edge (the last brick's end).
- Positions are up to 2·10⁹: use a hash map, not an array.
