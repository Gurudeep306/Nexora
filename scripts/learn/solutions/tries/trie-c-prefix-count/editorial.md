## Intuition
Every word that starts with p passes through the node for p. So if each node remembers how many words passed through it while inserting, a query only has to walk to the node for p and read its number.

## Approach
1. Insert each word; at every node on its path (not the root) add 1 to `pass`.
2. For a query p, walk down. If an edge is missing, no word starts with p: print 0. Otherwise print `pass` of the last node.

For `car cat cart care dog`, the node for "ca" is passed by four words, so the query `ca` prints 4.

## Why it works
A word passes through the node for p exactly when p is one of its prefixes, that is, when the word starts with p. Copies are inserted separately, so each counts.

## Complexity
O(S + P) for total word length S and total prefix length P. Memory O(S · 26).

## Pitfalls
- A word starts with itself: the last node of its path counts it too.
- Answering by scanning all words costs O(n · q) and is too slow.
