## Intuition
Check each promise directly. The order rule is the inorder test. The colour rules are local (root black; a red node and its child are never both red). The black-count rule needs, for every node, the number of black nodes on its paths down: compute it bottom-up, and if a node's two children report different numbers, some two paths disagree.

## Approach
1. Read the table; if the root is red, answer `NO`.
2. Inorder must be strictly increasing, else `NO`.
3. Process nodes children first. A missing child has black height 1 (null leaves count as black).
   - If x is red and a child is red: `NO`.
   - If the two children's black heights differ: `NO`.
   - Otherwise `bh[x] = bh[child] + (1 if x is black else 0)`.
4. If nothing failed: `YES`.

Sample 2: root 20 black with a black child 10 and a red child 30. Below 10 there are two black steps (10 and the null), below 30 only one: the counts differ, `NO`.

## Why it works
If every node's two children have equal black heights, then by induction all paths from a node down to null have the same black count, and conversely any disagreement shows up at the lowest node where two such paths split. The other rules are checked exactly as stated.

## Complexity
O(n) time and memory.

## Pitfalls
- Null children count as black: a black node with no children has black height 2 in this convention (any fixed convention works, as long as it is the same everywhere).
- Black nodes may have black children; only red-red is forbidden.
- Do not forget the BST order: colours can be perfect on a tree whose keys are out of order.
