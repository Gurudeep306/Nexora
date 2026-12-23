## Intuition
If we had a counting tree over the values of a[l..r] (each node counting how many of them fall in its range of values), the k-th smallest would be a walk from the root: go left if the left half holds at least k values. Building that tree for every range is too slow, but trees for prefixes subtract: the tree of a[0..r] minus the tree of a[0..l−1] is the tree of a[l..r]. Persistence stores all n prefix trees in O(n log n) memory.

## Approach
1. Compress the values to positions 0 … m − 1.
2. Version 0 is the empty tree (node 0, pointing to itself). Version i + 1 = version i with value a[i] added: copy the O(log m) nodes on the path to its leaf, each with count + 1, and share everything else.
3. For (l, r, k), walk versions A = root[l − 1] and B = root[r] together. At each node, `left = cnt[lc[B]] − cnt[lc[A]]` is how many of a[l..r] lie in the left half of values. If k ≤ left go left; otherwise k −= left and go right.
4. The leaf reached is the compressed answer; print the original value.

Sample: a[3..7] = 3 8 2 7 6. Sorted: 2 3 6 7 8, so the 3rd smallest is 6.

## Why it works
All versions split the value range in the same way, so the nodes at the same place describe the same values. A count in version r minus the count at the same place in version l − 1 counts exactly the values of a[l..r] there. The walk is the usual k-th search in a counting tree.

## Complexity
Building: n inserts of O(log m) new nodes each, O(n log n) time and memory. Each question: O(log m).

## Pitfalls
- Allocate about n × (⌈log₂ m⌉ + 2) nodes, not 4n.
- Equal values count separately; they share one leaf whose count is above 1, and the walk still lands there correctly.
- The empty tree's children must be itself (node 0), so subtracting a missing subtree gives 0.
