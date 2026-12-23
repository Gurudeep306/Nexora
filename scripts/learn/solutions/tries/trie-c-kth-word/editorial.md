## Intuition
Store at every node `sub`, the number of words that end in its subtree (itself included). Then the words below a node, in dictionary order, are: the node's own word (if it has ★), then all words under child a, then under child b, and so on. To find the k-th, skip whole children whose `sub` is smaller than what is left of k.

## Approach
1. Insert all words; add 1 to `sub` of every node on the path (the last one too) and mark ends.
2. For a query (p, k): walk to p's node. If it is missing or `sub < k`, print −1.
3. Otherwise repeat: if the node has ★, then k = 1 means this word is the answer; else k −= 1. Then for c = a … z, if `sub[child] ≥ k`, append c and go into the child; otherwise k −= `sub[child]`.

With `ca car care cart cat dog` and query `ca 3`: at `ca` (★) k becomes 2; go into r (sub 3); at `car` (★) k becomes 1; children e, t: `care` has sub 1 ≥ 1, go in, and it has ★ with k = 1. Answer `care`.

## Why it works
This is the order-statistics idea from binary search trees, with 26 children: the counts say how many words each branch holds, and dictionary order visits a node's own word before its children's, branches from a to z.

## Complexity
O(S) to build; each query costs O(p + 26 · L) for words of length at most L. Sorting the words and binary searching the prefix range also works in O(log n) per query after sorting.

## Pitfalls
- A word that is the prefix itself comes first: handle the node's own ★ before its children.
- k can be larger than the number of matches: check `sub` first.
