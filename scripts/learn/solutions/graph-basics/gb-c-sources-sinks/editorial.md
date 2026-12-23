## Intuition
"No arrow coming in" is in-degree 0. "No arrow going out" is out-degree 0. Count both degrees in one pass over the arrows, then count the zeros.

## Approach
For each arrow `u v`: `out[u]++`, `in[v]++`. Then sources = number of x with `in[x] == 0`, sinks = number of x with `out[x] == 0`.

## Why it works
Each arrow is read once and adds one to exactly the out-count of its tail and the in-count of its head, so the counts are exact. A node with no arrows at all has both counts zero and is counted in both totals, as the statement asks.

## Complexity
$O(n + m)$ time, $O(n)$ memory.

## Pitfalls
- Mixing up the direction: in `u v` the arrow leaves u. A source is a node that is never the second number.
- Forgetting isolated nodes: they never appear in the input, but they are both a source and a sink.
- Sources and sinks matter later: a topological order must start at a source, and every finite DAG has at least one of each.
