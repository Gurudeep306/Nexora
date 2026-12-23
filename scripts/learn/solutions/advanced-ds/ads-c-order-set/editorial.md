## Intuition
A sorted array answers k-th and rank in O(1) or O(log n), but inserting in the middle costs O(n). A balanced search tree does all four operations in O(log n) if every node also knows its subtree size. A treap is the simplest balanced tree to write: keys in search-tree order, random priorities in heap order, and only two operations, split and merge.

## Approach
1. Each node stores its key, a random priority, its children and `size` (nodes in its subtree), refreshed by `pull` after any change below it.
2. `split(t, k)` gives a treap of keys &lt; k and one of keys ≥ k; `merge(a, b)` joins two treaps when all keys of a are smaller (the higher priority goes on top).
3. Insert x (if absent): split at x, then merge(merge(left, new node), right).
4. Delete x: split at x, split the right part at x + 1 (the middle holds x if present), merge the outer parts.
5. k-th: walk down; if k ≤ size(left) go left, if k = size(left) + 1 this node is the answer, else subtract and go right.
6. Count below x: walk down; whenever the node's key is &lt; x, add size(left) + 1 and go right, else go left.

Sample: after inserting 5, 2, 9 the 2nd smallest is 5 and two numbers are below 6. After deleting 5, the 2nd smallest is 9; the set has only 2 numbers, so the 3rd is −1.

## Why it works
split and merge keep both orders: keys stay in search-tree order because split only separates by key and merge only joins a smaller set with a larger one; priorities stay in heap order because each step puts the higher priority above. With random priorities the tree has the shape of a random search tree, whose expected depth is O(log n).

## Complexity
Expected O(log n) per operation, O(q log q) in total.

## Pitfalls
- Update `size` on every node whose children change (`pull` in split and merge).
- Check for duplicates before inserting, or the set would hold x twice.
- Use a fixed random seed only if you like reproducible runs; any priorities that are random enough work.
