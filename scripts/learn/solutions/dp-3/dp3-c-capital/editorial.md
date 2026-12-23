## Intuition
Fix city 1 as the capital: every road must point away from it, so the cost is the number of roads that point toward it. Now move the capital from p to a neighbour c. Only the road between them changes its needed direction: before, it had to point p → c; now it must point c → p. Every other road keeps its requirement. So the cost changes by exactly ±1.

## Approach
1. Store each road both ways: along its direction with cost 0, against it with cost 1.
2. BFS from city 1, recording for each city c its parent p and the cost `pc[c]` of the edge p → c (1 if the road points c → p).
3. `ans[1] = Σ pc`.
4. Parents first: `ans[c] = ans[p] + 1` if the road points p → c (it must now be turned), else `ans[p] − 1`.
5. Print the minimum and every city that reaches it.

In the first sample, roads 2 → 1 and 2 → 3: city 2 needs no turns, cities 1 and 3 need one each.

## Why it works
With the capital at r, a road must point away from r. For any road other than (p, c), "away from p" and "away from c" are the same direction, because both p and c lie on the same side of it. So only the road (p, c) changes, which is the ±1.

## Complexity
$O(n)$ time and memory.

## Pitfalls
- The input is a list of directed roads, not parents: build an undirected adjacency with a cost on each direction.
- Print all the best cities in increasing order, not just one.
- Use an explicit BFS; recursion on a 2 · 10⁵-city line overflows the stack.
