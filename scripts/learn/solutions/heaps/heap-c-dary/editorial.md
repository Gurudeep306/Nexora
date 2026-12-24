## Intuition
Nothing about sift-up depends on having two children: a new value only ever compares with its parent. With d children per node the parent of k is ⌊(k − 1) / d⌋, and the tree is only log_d n tall, so pushes get cheaper as d grows.

## Approach
For each value: append it at index i, then while i > 0 and a[(i − 1) / d] > a[i], swap with the parent and move up. Print the array.

For d = 3 the root's children are indices 1, 2, 3, index 4's parent is 1, and index 9's would be 2. Pushing `9 8 7 6 5 4 3 2 1` gives `1 4 2 7 9 6 5 8 3`; each value climbs at most two levels, because nine entries fill only three rows.

## Why it works
Node k's children d·k + 1 … d·k + d fill the next row in order, so each index j ≥ 1 has exactly one parent, ⌊(j − 1) / d⌋. The sift-up argument from the binary heap is unchanged: only the pair (parent, new value) can be broken, and each swap moves that pair one level up.

## Complexity
O(log_d n) per push. (A pop would cost O(d log_d n): the sift-down compares d children per level.)

## Pitfalls
- Use the d-ary parent formula, not (i − 1) / 2.
- Swap only while the parent is strictly larger.
