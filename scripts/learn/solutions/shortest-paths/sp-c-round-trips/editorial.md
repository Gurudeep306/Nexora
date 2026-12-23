## Intuition
"From 1 to every node" is one Dijkstra. "From every node back to 1" looks like n Dijkstras, but flip it around: a route v → 1 in the real graph is a route 1 → v in the graph with every arrow reversed. So the second half is also one Dijkstra, on the reversed graph.

## Approach
Build the graph and its reverse. Run Dijkstra from 1 on both, getting `there[v]` and `back[v]`. If any node has ∞ in either, print -1. Otherwise print the sum of `there[v] + back[v]` over v = 2 … n.

## Why it works
Reversing every arrow turns each route v → … → 1 into a route 1 → … → v with the same arrows and the same total length, and back. So the shortest distance from 1 in the reversed graph equals the shortest distance to 1 in the real one.

## Complexity
$O((n + m) \log m)$: two Dijkstras.

## Pitfalls
- Running Dijkstra from every node: $O(n \cdot m \log m)$.
- Using the same graph for both halves: one-way streets make the two directions different.
- The total can exceed 32 bits.
