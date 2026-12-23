## Intuition
Insert every word into a trie. The common prefix is the stretch from the root along which nothing branches: each node there has exactly one child and no word ends at it. It stops at the first node with two children or a ★.

## Approach
1. Insert the words; count each node's children and mark word ends.
2. From the root, while the node has exactly one child and is not a word end, step into that child and append its letter.
3. Print the letters collected, or `-` if none.

For `flower flow flight`: f and l are single edges; after `fl` the node has children o and i, so the answer is `fl`.

## Why it works
A letter belongs to the common prefix exactly when every word continues with it. Below a node with one child and no ★, every word goes on through that child; a second child means two words differ there, and a ★ means a word stops there.

## Complexity
O(S) for total length S. (Comparing every word with the first one is also O(S) and needs no trie.)

## Pitfalls
- A word that ends early (`ab` with `abc`) stops the prefix: check ★, not just the child count.
- Print `-` for an empty prefix.
