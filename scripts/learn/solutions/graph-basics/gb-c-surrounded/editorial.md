## Intuition
Deciding "is this group surrounded?" group by group is awkward. Flip the question: which O cells **escape**? An O group escapes exactly when it touches the border. So start from every O on the border, flood inward through O cells, and mark everything you reach as safe. Every O you did not reach is captured.

## Approach
1. Push every border cell that is O, marking it safe.
2. Flood: pop a cell and push each in-bounds O neighbour not yet safe, marking it.
3. Print the board with every O that is not safe turned into X.

## Why it works
A group is not captured exactly when one of its cells is on the border, and then the flood from that border cell marks the whole group (it is connected through O cells). A captured group has no border cell, so no flood ever enters it: the floods only move through O cells, and the group is walled off by X. Running all the border floods together is a multi-source traversal, the idea behind the multi-source BFS lesson.

## Complexity
$O(RC)$: every cell is marked at most once.

## Pitfalls
- Flooding from every interior O and checking whether the flood reaches the border: correct, but easy to make $O((RC)^2)$ if groups are flooded again and again.
- Forgetting single-row or single-column boards: every cell is on the border, so nothing is captured.
- Recursive floods on a 500 × 500 board overflow the stack.
