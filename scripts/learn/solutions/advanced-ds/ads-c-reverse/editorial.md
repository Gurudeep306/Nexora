## Intuition
Reversing a piece of an array costs O(length), up to O(n) per operation. An implicit treap stores the sequence as a tree ordered by position, so any piece can be cut out as its own subtree in O(log n). Reversing that subtree is just swapping left and right everywhere inside it, and we can postpone that work with a lazy flag.

## Approach
1. Build a treap whose in-order walk is a₁ … aₙ. No keys are stored; a node's position is decided by subtree sizes.
2. `split(t, k)` cuts off the first k elements: go left if the left subtree has at least k elements, otherwise take this node and its left subtree and continue right with k − size(left) − 1.
3. For each (l, r): split off the first l − 1 elements (A), then the next r − l + 1 (B), leaving C. Flip B's `rev` flag. Merge A, B, C back.
4. `push(t)` hands a flag down before t's children are used: swap t's children and flip their flags.
5. At the end, walk the tree in order (pushing flags) and print the values.

Sample: 1 2 3 4 5 6 → reverse 2..5 → 1 5 4 3 2 6 → reverse 1..3 → 4 5 1 3 2 6 → reverse 4..6 → 4 5 1 6 2 3.

## Why it works
A flag on t means "the in-order sequence of t's subtree must be read backwards". Reading a subtree backwards is the reversed right subtree, then t, then the reversed left subtree, which is exactly what push does: swap the children and pass the flag to both. Every split and merge pushes before it looks at children, so it always sees the true order.

## Complexity
Expected O(log n) per operation (two splits, two merges), plus O(n) to print: O((n + m) log n).

## Pitfalls
- Push before reading or changing a node's children, in split, in merge and in the final walk.
- Flip (xor) the flag; do not set it to true, or reversing the same piece twice would not cancel.
- The final walk on a deep treap is fine with recursion in C++, but an explicit stack is safer in every language.
