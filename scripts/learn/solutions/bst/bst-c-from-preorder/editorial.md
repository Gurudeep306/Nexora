## Intuition
The first value of a preorder is the root. Everything after it that is smaller belongs to the left subtree, and the rest to the right. Instead of searching for that split each time, read the values in order and give each subtree a window (low, high) of allowed keys: a subtree takes values while they fit in its window.

## Approach
`build(low, high)` with a shared index i:
1. If no values are left, or a[i] is outside (low, high), this subtree is empty.
2. Otherwise k = a[i] is its root; move i on.
3. Build the left subtree with window (low, k), then the right with (k, high).
4. Output k after both (postorder).

Sample `8 5 1 7 10 12`: 8 is the root; 5, 1, 7 fit (−∞, 8) and form the left side; 10, 12 form the right side. Postorder `1 7 5 12 10 8`.

## Why it works
In a preorder, a node's left subtree comes right after it and consists exactly of the following values smaller than it (within the parent's window); the first value that does not fit starts some ancestor's right subtree. The windows encode precisely that, so every value is placed where the BST rule puts it.

## Complexity
O(n): each value is read once, and each empty child costs one check. Recursion depth is the height (≤ 2000 here).

## Pitfalls
- Splitting by scanning for the first larger value at every node is O(n²) on a chain.
- Use 64-bit (or ±∞) windows: keys reach ±10⁹.
