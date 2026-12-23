## Intuition
In a trie, a word can be built letter by letter exactly when every node on its path carries ★. So walk the trie from the root but step only into children that carry ★. The deepest node reached is the answer; visiting children from a to z and keeping only a strictly deeper node picks the smallest word among the longest.

## Approach
1. Insert all words, marking ends with ★.
2. Depth-first search from the root, entering a child only if it carries ★, children in alphabetical order.
3. Keep the word of the deepest node visited, replacing it only by a strictly deeper one.

For `a banana app appl ap apply apple`: from the root only `a` carries ★; then `ap`, `app`, `appl`, then both `apple` and `apply` (depth 5). `apple` is visited first and `apply` is not deeper, so the answer is `apple`.

## Why it works
A node is reachable in this search exactly when all its prefixes are words. A pre-order walk with alphabetical children visits nodes in dictionary order, so among equally deep nodes the first one visited is the smallest word.

## Complexity
O(S) to build and walk, for total length S.

## Pitfalls
- Ties: replacing on "≥ depth" would return the largest word, not the smallest.
- Sorting by length and checking each word's one-shorter prefix in a set also works, in O(S log n).
