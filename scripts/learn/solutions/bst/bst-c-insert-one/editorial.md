## Intuition
A new key goes exactly where a search for it falls off the tree. The node where the walk stops is its parent, and the side the walk wanted is its side.

## Approach
Keep the tree in growable arrays. For each new key x:
1. Walk from the root: left if x is smaller than the node's key, right otherwise.
2. When the wanted child is missing, attach x there and print `parent L` or `parent R`.
3. The new node stays: later keys may hang under it.

Sample: 50, 30, 70, then 40 goes 50 → 30 and hangs right of 30 (`30 R`); 45 goes 50 → 30 → 40 and hangs right of 40 (`40 R`).

## Why it works
At every node on the walk, x went to the side the BST rule requires, so the rule still holds after attaching it as a leaf; every later search for x will retrace this walk and find it.

## Complexity
O(h) per insertion, where h is the current height (at most 2000 here). Memory O(n + q).

## Pitfalls
- Arrays must have room for n + q nodes.
- The new key must be inserted, not only located: the next query can hang under it.
