## Intuition
Every route to level b arrives by one last teleport from some level a. So the number of routes to b is the sum of the routes to each a, one term per teleport a → b. In a topological order, all the a's are finished before b, so one pass computes everything.

## Approach
1. Topological order with Kahn's algorithm.
2. `ways[1] = 1`, all others 0.
3. In topological order, for each teleport u → b: `ways[b] = (ways[b] + ways[u]) mod 10⁹ + 7`.
4. Answer: `ways[n]`.

In the first sample: ways = 1, 1, 1, 2, 3, 5 for levels 1 … 6, so 5 routes.

## Why it works
Routes to b are split by their last teleport, and those groups don't overlap; each group has exactly `ways[a]` routes. When b's value is used, every teleport into b has already added its share, because its source comes earlier in the topological order. Two copies of the same teleport are two different last steps, so they add twice.

## Complexity
$O(n + m)$ time and memory.

## Pitfalls
- Level 1 might not be first in the topological order (levels can point into it); start `ways` at level 1, not at the first level of the order.
- Parallel teleports each count.
- The counts grow like Fibonacci numbers (see the ladder test); reduce modulo every time.
