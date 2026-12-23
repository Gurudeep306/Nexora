## Intuition
In a DAG there is no "closest first" problem at all: process nodes in topological order and every arrow into v is relaxed before v is used. Negative weights don't matter, because no cycle can bring you back. Counting cheapest paths is then the same merge trick as with Dijkstra: an equal price adds counts, a better price replaces them.

## Approach
Find a topological order with Kahn's algorithm. Set `d[1] = 0`, `cnt[1] = 1`, others ∞ and 0. Go through the order; skip nodes with `d = ∞`. For each arrow u → v of weight w:
- `d[u] + w < d[v]`: set `d[v] = d[u] + w`, `cnt[v] = cnt[u]`;
- `d[u] + w = d[v]`: add `cnt[u]` to `cnt[v]` modulo 10⁹ + 7.

Print `d[n] cnt[n]`, or -1.

## Why it works
Every arrow into v comes from a node earlier in the topological order, so by the time v is processed, all of its incoming arrows have been relaxed, and `d[v]` and `cnt[v]` are final. Each cheapest path to v is counted once, by its last arrow.

## Complexity
$O(n + m)$: faster than Dijkstra, and it allows negative weights.

## Pitfalls
- Running Dijkstra: wrong with negative weights.
- Relaxing from nodes that 1 cannot reach (`d = ∞`): "∞ + (−3)" must not count.
- Nodes before 1 in the order are simply unreachable; don't start the scan at 1's position by mistake.
