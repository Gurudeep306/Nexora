## Intuition
Every village starts as its own group, so there are n groups. A road either joins two different groups (one fewer group) or lands inside one group (no change). Union-find tells which case it is.

## Approach
Start a counter at n. For each road u–v, find both roots. If they differ, merge them and lower the counter. Print the counter after every road.

## Why it works
The groups are exactly the trees of the union-find. A successful union turns two trees into one, so the number of trees drops by exactly 1; a road inside a tree (including u = v) changes nothing.

## Complexity
$O((n + m)\,\alpha(n))$ time, $O(n)$ memory.

## Pitfalls
- Lowering the counter for a road whose ends are already joined.
- A road from a village to itself is allowed and changes nothing.
