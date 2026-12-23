## Intuition
Dijkstra works but needs a heap. When every road costs 0 or 1, a double-ended queue is enough: a town reached by a free road is exactly as far as the current one, so it goes to the **front**; a town reached by a paid road is one further, so it goes to the **back**. The deque then always holds towns of distance k at the front and k + 1 at the back, just like Dijkstra's heap would order them.

## Approach
Set `d[1] = 0` and put 1 in the deque. Pop from the front. For each road u → v of cost w, if `d[u] + w < d[v]`, update `d[v]` and push v to the front if w = 0, else to the back. Print `d`, with -1 for unreachable towns.

## Why it works
The deque keeps two invariants: its distances are non-decreasing from front to back, and they differ by at most 1. Pushing a cost-0 neighbour (same distance) to the front and a cost-1 neighbour (one more) to the back keeps both. So the front is always a closest unfinished town, which is Dijkstra's rule. A town may enter twice; the second copy is harmless because its update check fails.

## Complexity
$O(n + m)$: no log factor.

## Pitfalls
- Pushing every neighbour to the back: that is plain BFS and ignores the free roads.
- Marking towns "visited" when they are first pushed, as in BFS: a later free road can still improve them.
- Using the trick with costs other than 0 and 1.
