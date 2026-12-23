## Intuition
A neighbourhood is exactly a strongly connected component: a largest set where everyone reaches everyone. Tarjan's algorithm labels every junction with its component in one DFS, so the answer is the number of labels.

## Approach
Store the streets as a compressed adjacency list. Run Tarjan's algorithm with an explicit stack (a recursive DFS can be 10⁵ calls deep). Each time a node finishes with low = disc, pop its group and count one more.

## Why it works
Every node belongs to exactly one component. Tarjan closes a component at its first-entered node, the only node of the group whose low equals its own entry time, so every component is counted once.

## Complexity
$O(n + m)$ time and memory.

## Pitfalls
- A recursive DFS overflows the stack on a long chain of 10⁵ junctions.
- Self-loops and repeated streets are allowed; they change nothing.
- With m = 0 every junction is its own neighbourhood.
