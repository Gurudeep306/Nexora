## Intuition
Kahn's algorithm passes a course as soon as everything it needs is passed. Courses stuck on a cycle, or behind one, never get there. So simply run Kahn's algorithm and count how many nodes it removes.

## Approach
Compute in-degrees, queue the nodes with in-degree 0, and repeatedly remove a node and lower the in-degrees of the nodes it points to, queueing those that reach 0. Print the number of nodes removed.

## Why it works
A course can be passed exactly when all of its requirements can be passed, which is the rule Kahn's algorithm follows: a node is removed once all its predecessors are removed. A node on a cycle waits for itself through the cycle, so it is never removed. A node after a cycle waits for a node that is never removed, so it is not removed either. Every other node is removed eventually.

## Complexity
$O(n + m)$ time and memory.

## Pitfalls
- Counting only the nodes on cycles as stuck: the nodes that depend on them are stuck too.
- Assuming the stuck part is a single cycle: there can be many, anywhere.
