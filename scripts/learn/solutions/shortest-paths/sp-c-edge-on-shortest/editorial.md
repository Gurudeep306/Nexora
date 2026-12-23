## Intuition
A road u–v of length w is on some shortest route from 1 to n exactly when you can get from 1 to u as fast as possible, take the road, and then get from v to n as fast as possible, and the total equals the shortest distance D. Two Dijkstras, one from each end, give every piece of that sum.

## Approach
Run Dijkstra from 1 (`d1`) and from n (`dn`). Let `D = d1[n]`. For each road, print 1 if `d1[u] + w + dn[v] = D` or `d1[v] + w + dn[u] = D`, otherwise 0. If n is unreachable, every road gets 0.

## Why it works
If the sum equals D, gluing a shortest 1 → u route, the road, and a shortest v → n route gives a route of length D that uses the road. Conversely, if a shortest route uses the road from u to v, its part before u is at least `d1[u]` and its part after v is at least `dn[v]`, and the total is exactly D, so both parts are tight and the sum equals D.

## Complexity
$O((n + m) \log m)$.

## Pitfalls
- Checking only one direction of the road.
- Comparing with ∞ distances: unreachable ends must never count as "equal".
- Marking only the roads of one particular shortest route found by parent links.
