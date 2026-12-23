## Intuition
Leaves are the worst places for cameras: a camera on a leaf watches 2 nodes, one on its parent watches up to 4. So work bottom-up and put a camera on a node only when a child would otherwise stay unwatched. Each node reports one of three states to its parent.

## Approach
`state(x)`, computed in postorder:
- **0 = not watched yet** (needs its parent to have a camera),
- **1 = has a camera**,
- **2 = watched, no camera**. An empty child counts as 2 (it needs nothing).

At x with child states a and b:
1. If a or b is 0 → put a camera at x, count it, return 1.
2. Else if a or b is 1 → return 2 (a child's camera watches x).
3. Else → return 0 (leave x for its parent).

At the end, if the root is 0, add one camera at the root.

## Why it works
Exchange argument: take any optimal placement and a deepest node u that is unwatched by cameras below it. Some camera must watch u — on u, a child, or the parent. A camera on the parent watches everything the other choices would watch among nodes not yet covered, and more above. So moving it there never hurts, and that is exactly the greedy choice.

## Complexity
O(n) time, O(h) stack.

## Pitfalls
- Forgetting the root: it may end up in state 0 with no parent to save it.
- Treating an empty child as "unwatched": then every leaf would get a camera.
