## Intuition
Running a BFS from every node is $O(n^2)$. Instead, compute the answer for the root once, then **move the root** across one edge at a time. When the root moves from p to its child c, the sz[c] nodes in c's subtree each get one step closer, and the other n − sz[c] nodes each get one step farther. So one subtraction and one addition give the next answer.

## Approach
1. Children first: `sz[u]` = nodes in u's subtree; `down[u]` = sum of distances from u to the nodes of its subtree: `down[p] += down[c] + sz[c]` (every node below c is one edge farther from p).
2. `ans[root] = down[root]`.
3. Parents first (BFS order): `ans[c] = ans[p] − sz[c] + (n − sz[c])`.

For the path 1–2–3: `down[1] = 3`, so ans = 3, then node 2: 3 − 2 + 1 = 2, node 3: 2 − 1 + 2 = 3.

## Why it works
Distances from c and from p differ by exactly one for every node: nodes in c's subtree are reached through c, so they are one closer to c; every other node is reached through p, so it is one farther from c. Summing that over all nodes gives the formula. This "compute once, then reroot along edges" pattern is rerooting DP.

## Complexity
$O(n)$ time and memory: two passes over the BFS order.

## Pitfalls
- On a path of 2 · 10⁵ nodes the sums reach about 2 · 10¹⁰: use 64-bit integers.
- The second pass must go parents first, because `ans[c]` needs `ans[p]`.
