## Intuition
Bellman-Ford from node 1 only sees cycles that node 1 can reach. To look everywhere at once, imagine a new node that points to every node with weight 0. Every cycle is reachable from it. Running Bellman-Ford from that node starts with every distance equal to 0, so in code you never build the new node: you just start the whole `d` array at 0.

## Approach
Set `d[v] = 0` for every v. Do up to n rounds of relaxing every arrow. If some round changes nothing, print NO. If the n-th round still changes something, print YES.

## Why it works
With the new node there are n + 1 nodes, so without a negative cycle all shortest paths settle within n rounds; the first round (from the new node) is already done by starting at 0, so at most n − 1 more rounds change anything and the n-th round is quiet. With a negative cycle, its arrows can never all be satisfied (adding `d[v] ≤ d[u] + w` around the cycle would give 0 ≤ the cycle's negative sum), so every round changes something.

## Complexity
$O(n \cdot m)$.

## Pitfalls
- Running from node 1 only: misses cycles node 1 can't reach.
- Starting at ∞ and skipping ∞ nodes: then nothing ever relaxes.
- Calling a cycle of total exactly 0 negative.
