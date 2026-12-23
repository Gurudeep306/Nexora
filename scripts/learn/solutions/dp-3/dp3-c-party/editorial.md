## Intuition
For each employee, the best party inside their team depends on one fact about them: are they coming or not? If they come, none of their direct reports may come; if they don't, each report is free to come or not, whichever is better. So keep two numbers per employee and combine them from the bottom up.

## Approach
- `take[u]` = best fun in u's team when u comes; `skip[u]` = best when u stays home.
- Walk employees from the bottom of the tree up (children before parents):
  - `take[u] = f[u] + Σ skip[c]` over u's direct reports c.
  - `skip[u] = Σ max(take[c], skip[c])`.
- Answer: `max(take[1], skip[1])`.

To visit children before parents without recursion, list the nodes in BFS order from the root and walk that list backwards.

In the first sample the best guests are 1, 4, 5, 6, 7: 3 + 10 + 1 + 5 + 4 = 23.

## Why it works
The only rule links an employee and their direct boss, so once we know whether u comes, the teams of u's reports are independent of each other and of the rest of the company. Each team then picks its own best option given u's choice. This is maximum-weight independent set on a tree.

## Complexity
$O(n)$ time and memory.

## Pitfalls
- Recursion depth: a chain of 2 · 10⁵ employees overflows the stack in most languages; use the BFS order.
- Totals reach 2 · 10¹⁴, so use 64-bit integers.
- Node labels are arbitrary: a parent can have a bigger number than its child, so don't loop i = n … 2.
