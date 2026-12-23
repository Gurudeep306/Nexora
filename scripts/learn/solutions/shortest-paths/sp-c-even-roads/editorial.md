## Intuition
To know whether a walk has used an even number of roads, you only need one bit: the parity so far. Make the state (town, parity). Every road flips the parity, so a road u–v becomes arrows (u, 0) → (v, 1) and (u, 1) → (v, 0). The answer is the Dijkstra distance from (1, 0) to (n, 0).

## Approach
`d[v][p]` for p ∈ {0, 1}. Start at `d[1][0] = 0`. Run Dijkstra over states; from (u, p), each road u–v of length w relaxes (v, 1 − p) with `d + w`. Print `d[n][0]`, or -1.

## Why it works
A walk in the town graph and its parity bit together form a walk in the state graph with the same length, and every state walk projects back to a town walk with matching parity. Walks may repeat roads, which the state graph allows freely. Lengths are positive, so Dijkstra is exact.

## Complexity
$O((n + m) \log m)$ on 2n states.

## Pitfalls
- Taking the shortest path and hoping it is even: an odd shortest path does not mean no even walk exists (go back and forth on one road).
- Forbidding repeated roads: the problem allows walks.
- A graph that is bipartite with 1 and n on opposite sides has no even walk at all: print -1.
