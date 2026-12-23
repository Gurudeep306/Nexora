## Intuition
Every cycle has a largest-numbered node, call it k. Remove k and the cycle becomes a path i … j between its two neighbours, using only nodes smaller than k. Floyd–Warshall happens to have exactly those distances at the moment just **before** it lets k be a middle node. So in that moment, try every pair of k's neighbours: `d[i][j] + w(j, k) + w(k, i)`.

## Approach
Keep `w` (the shortest direct road, ∞ if none) and `d` (Floyd's table). For each k from 1 to n:
1. For all i < j < k with roads to k: `best = min(best, d[i][j] + w[j][k] + w[k][i])`.
2. Then run the usual Floyd step for k.

Print `best`, or -1.

## Why it works
Just before step k, `d[i][j]` is the shortest path using only middle nodes below k, so it never passes through k and, with i ≠ j, the candidate is a real cycle of at least 3 nodes. The shortest cycle, with largest node k and neighbours i, j, is found at step k because its i … j part is such a path and can only be matched or beaten.

## Complexity
$O(n^3)$.

## Pitfalls
- Checking after the Floyd step for k: `d[i][j]` might go through k, giving a fake "cycle" that reuses k.
- Allowing i = j: that is going to a neighbour and back, not a cycle.
- Two parallel roads between the same nodes are not a cycle here: keep only the shortest.
