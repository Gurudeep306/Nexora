## Intuition
A task with no rules pointing at it (in-degree 0) can go first. Remove it, which may free other tasks, and repeat (Kahn's algorithm). If every task gets removed, an order exists. If some are stuck, each of them still waits on another stuck task, and following those waits must loop: a cycle.

## Approach
Count in-degrees. Queue every task with in-degree 0. Pop a task, count it, and lower the in-degree of each task it points to; push those that reach 0. At the end, a cycle exists exactly when fewer than n tasks were popped.

## Why it works
A task on a cycle always keeps an incoming rule from another cycle task, so it is never popped. Conversely, if no cycle exists, some remaining task always has in-degree 0, so all get popped.

## Complexity
O(n + m) time and memory.

## Pitfalls
- Undirected-graph cycle tests (a visited neighbour that is not the parent) are wrong for directed graphs.
- Recursive DFS with three colours also works, but can overflow the stack on a chain of 10⁵ tasks.
