## Intuition
Everything smaller than a node lies on its left, so the smallest key is wherever "keep going left" stops. The largest key is the mirror: keep going right. No other node needs to be looked at.

## Approach
1. Build the tree by inserting the keys in order (walk down, hang each key on the free side).
2. From the root, follow left links and print every key on the way until a node has no left child.
3. Do the same with right links.

For `50 30 70 20 40 60 80 10 25` the left walk is 50 → 30 → 20 → 10 and the right walk is 50 → 70 → 80.

## Why it works
If some key k were smaller than the last node m of the left walk, k would have to be in m's left subtree (every turn on the way to m was a left turn, so k agrees with all of them), but m has no left child. So m is the minimum; the same argument mirrored gives the maximum.

## Complexity
Building costs O(n·h); each walk is O(h), where h is the height (at most 2000 here). Memory O(n).

## Pitfalls
- The minimum need not be a leaf: it can still have a right child.
- The minimum is not the root's left child in general; keep walking.
