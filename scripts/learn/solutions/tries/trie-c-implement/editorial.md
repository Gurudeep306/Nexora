## Intuition
All three operations are the same walk from the root, one edge per letter. Insert creates missing edges and marks the last node as a word end (★). Search and prefix only follow edges; they differ in what they need at the end.

## Approach
- `insert w`: walk, creating nodes where edges are missing; set `end` on the last node.
- `search w`: walk; if an edge is missing answer NO; otherwise answer YES only if the last node has `end`.
- `prefix p`: walk; YES if every edge exists.

In the sample, after `insert apple`, `search app` ends on a node without ★ (NO) while `prefix app` succeeds (YES). After `insert app` the same node gets ★.

## Why it works
The node reached by spelling s exists exactly when some inserted word starts with s, and it carries ★ exactly when s itself was inserted. Those are the two questions asked.

## Complexity
O(L) per operation; O(S · 26) memory for total inserted length S.

## Pitfalls
- search must check ★: "app" is not a word just because "apple" is.
- Inserting the same word twice changes nothing.
