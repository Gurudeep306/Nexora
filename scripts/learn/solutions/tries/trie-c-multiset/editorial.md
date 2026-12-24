## Intuition
Store two numbers per node: `cnt`, how many copies of the word ending here are stored, and `pass`, how many stored words go through here. Adding walks the path adding 1 to every `pass`; deleting walks it subtracting 1. Then `has` reads `cnt` and `pre` reads `pass`.

## Approach
- `add w`: walk, creating nodes as needed; `pass += 1` on every node of the path; `cnt += 1` on the last.
- `del w`: walk without creating. If an edge is missing or `cnt` of the last node is 0, do nothing. Otherwise subtract 1 from `cnt` and from `pass` along the path.
- `has w`: walk; print `cnt` of the last node, or 0 if the walk falls off.
- `pre p`: walk; print `pass` of the last node, or 0.

## Why it works
After every operation, `pass` of a node equals the number of stored copies whose word has that node's prefix, because each copy adds 1 to exactly the nodes of its prefixes when added and removes the same 1s when deleted.

## Complexity
O(L) per operation. Nodes are never freed here; a node with `pass` 0 simply counts nothing. (Freeing them is the pruning shown in the lesson.)

## Pitfalls
- Check that a copy exists before deleting, or counts go negative.
- A deleted word's nodes may still exist, so `walk` succeeding does not mean the prefix is stored: read `pass`.
