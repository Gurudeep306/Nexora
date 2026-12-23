## Intuition
In a graph with no cycles, the tasks can be lined up so that every rule points forward (a topological order). Then a task's longest chain ending at it depends only on tasks earlier in the line, so one pass in that order fills a DP table.

## Approach
1. Topological order with Kahn's algorithm: start from tasks with no incoming rules; each time a task is taken, remove its rules, and take any task whose last incoming rule just went.
2. `best[u]` = longest chain of days ending at u (0: a chain can start anywhere).
3. In topological order, for each rule u → b with w: `best[b] = max(best[b], best[u] + w)`.
4. Answer: the largest `best[u]`.

In the first sample: 1 → 3 → 4 → 6 is 2 + 6 + 2 = 10, the longest.

## Why it works
When u is taken from the queue, every rule into u comes from a task already taken, so `best[u]` is final. Pushing it along u's outgoing rules then gives each later task every chain that ends with that rule. Longest path is hard in general graphs but easy on a DAG, because there is no cycle to go round.

## Complexity
$O(n + m)$ time and memory.

## Pitfalls
- Plain DFS recursion can be 10⁵ deep; Kahn's algorithm uses a queue instead.
- A chain has at most n − 1 rules of up to 10⁶ days, so sums reach 10¹¹: use 64-bit integers.
- Chains may start at any task, so start every `best` at 0, not just task 1.
