## Intuition
Same flood as "Number of islands", plus one counter per flood: how many cells it sank. The largest counter is the answer.

## Approach
Scan the grid. At each unvisited land cell, flood its island with an explicit stack, counting cells as they are popped. Keep the maximum count. If there is no land at all, the maximum stays 0.

## Why it works
Each flood visits every cell of exactly one island once, so its count is that island's area. Every island is flooded exactly once, so the maximum over floods is the largest area.

## Complexity
$O(RC)$.

## Pitfalls
- Counting on push and on pop: each cell must be counted once.
- Starting the maximum at 1: an all-water map must print 0.
- Diagonal neighbours do not join cells.
