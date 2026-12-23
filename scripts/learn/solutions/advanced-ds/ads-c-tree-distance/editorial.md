## Intuition
The route from u to v climbs from u to their lowest common ancestor and then goes down to v. If we know every town's distance from the capital, the climb from u to the ancestor costs `dist[u] − dist[lca]`, and the same for v. So one LCA per question is enough.

## Approach
1. Read each town's parent and road length. Since p<sub>v</sub> &lt; v, one pass fills `depth[v] = depth[p] + 1` and `dist[v] = dist[p] + w_v`.
2. Build the binary lifting table (the capital points to itself).
3. For each question print `dist[u] + dist[v] − 2·dist[lca(u, v)]`.

Sample: dist = [0, 3, 5, 5, 10] for towns 1 … 5. For (4, 3) the LCA is 1, so 5 + 5 − 0 = 10. For (4, 5) the LCA is 2: 5 + 10 − 2·3 = 9.

## Why it works
The path between two nodes of a tree is unique, and it is the path from u up to their LCA followed by the path down to v. The part of the root path above the LCA is counted in both dist[u] and dist[v], which is why it is subtracted twice.

## Complexity
O(n log n) to build the table, O(log n) per question.

## Pitfalls
- Lengths go up to 10⁹ and a route has up to 2·10⁴ roads: use 64-bit integers (`long long`, `long`). In JavaScript the totals stay below 2⁵³, so plain numbers are exact.
- Use the depth (number of roads) for levelling and the weighted dist only for the answer.
