## Intuition
Running Dijkstra once from every hospital would be k times the work. Instead, imagine one extra "super town" joined to every hospital by a road of length 0. The distance from the super town to any town is exactly the distance to its nearest hospital, and one Dijkstra finds them all. In code, you never build the super town: you just start with every hospital in the heap at distance 0.

## Approach
Set `d[h] = 0` and push `(0, h)` for every hospital h. Run the usual Dijkstra. Print `d`, with -1 for ∞.

## Why it works
Dijkstra from the super town first pops the super town and pushes all hospitals at 0, which is exactly our starting state. From then on the two runs are identical. A shortest route from the super town to v uses one 0-road to some hospital and then a shortest route from that hospital, so its length is the minimum over hospitals.

## Complexity
$O((n + m) \log m)$, the same as one Dijkstra.

## Pitfalls
- Running k separate Dijkstras: too slow when k is large.
- Forgetting that a hospital town's answer is 0.
- Hospital towns listed more than once would be harmless here, but they are distinct anyway.
