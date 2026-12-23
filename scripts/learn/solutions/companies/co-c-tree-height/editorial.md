## Intuition
Turn the parent list into child lists, then walk down from the root level by level (BFS). A child is one deeper than its parent; the deepest level reached is the height.

## Approach
For each node with parent p ≠ −1, add it to `children[p]`; remember the root. BFS from the root with `depth[root] = 0`, `depth[child] = depth[parent] + 1`. Print the largest depth.

Example: parents `-1 0 0 1 1 3` → path 0 → 1 → 3 → 5 → height 3.

## Why it works
BFS reaches every node exactly once, through its parent, so each depth is the number of edges from the root.

## Complexity
O(n) time and memory.

## Pitfalls
- Recursion on a chain of 2·10⁵ nodes overflows the stack in most languages: use a queue.
- Following parent links up from every node separately is O(n²) on a chain unless depths are cached.
- Height counts edges: a single node has height 0.
