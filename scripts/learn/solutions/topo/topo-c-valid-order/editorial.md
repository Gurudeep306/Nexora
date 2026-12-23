## Intuition
An order obeys a rule `u v` when u comes earlier than v. So write down where each task sits, then look at every arrow once: it must point forward.

## Approach
Read the order and store `pos[x]`, the place of task x. For every arrow `u v`, check `pos[u] < pos[v]`. If any arrow fails, print NO; otherwise YES.

## Why it works
A topological order is exactly an order in which every arrow goes from an earlier node to a later one. The check tests that definition directly, arrow by arrow, so it can't miss a broken rule and can't reject a good order.

## Complexity
$O(n + m)$ time and $O(n)$ memory for the position table.

## Pitfalls
- Searching the order for u and v on every arrow: that is $O(nm)$. Build the position table once.
- Reading the order before the arrows: the arrows come first in the input.
- Comparing task numbers (`u < v`) instead of their positions.
