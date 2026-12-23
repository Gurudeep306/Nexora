## Intuition
Postorder ends with the root, so read it **from the back**: the last value is the root, and just before it comes the whole right subtree, then the left. The inorder position of the root splits its slice into left and right, exactly as with preorder.

## Approach
1. Store each value's position in the inorder.
2. `build(lo, hi)` takes roots from the back of the postorder with a pointer `p` that moves left:
   - empty slice → no node;
   - `root = post[p−−]`, `m = position of root`;
   - build the **right** slice `m + 1..hi` first, then the left slice `lo..m − 1`;
   - record the children of the root (node ids can be inorder positions).
3. Print the preorder of the built tree.

On in `9 3 15 20 7`, post `9 15 7 20 3`: the preorder is `3 9 20 15 7`.

## Why it works
Reversed, a postorder reads root, right subtree, left subtree. So after taking the root, the next values from the back belong to the right subtree, which has `hi − m` values; building it first leaves the pointer at the left subtree's root.

## Complexity
O(n) time with a hash map, O(n) memory, O(h) stack.

## Pitfalls
- Building the left side first while reading from the back.
- Linear search for each root: O(n²).
