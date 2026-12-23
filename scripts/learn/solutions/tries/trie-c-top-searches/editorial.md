## Intuition
Every query asks for the best three words in one subtree. Instead of searching the subtree each time, let every node remember its own top three while the words are inserted: a word passes through exactly the nodes of its prefixes, so it is a candidate for exactly those nodes' lists.

## Approach
1. Define "a is better than b": a has the larger count, or equal counts and a is smaller in dictionary order.
2. Insert each word; at every node on its path, put the word into that node's list (kept sorted, at most 3 long, by insertion).
3. For a query, walk to the prefix's node and print its list, or `-` if the walk falls off.

With `car 5, card 9, care 5, cat 2, dog 7`, the `ca` node keeps card (9), car (5), care (5): car beats care on the tie because it is smaller.

## Why it works
The words starting with p are exactly the words inserted through p's node. Each node's list sees all of them and keeps the best three by the required order, so it is the answer for p.

## Complexity
O(S · 3) to build (each letter of each word updates a list of length 3, with string comparisons on ties), then O(p) per query. Memory: 3 ids per node.

## Pitfalls
- Ties go to the smaller word, so the comparison needs both keys.
- Searching the subtree per query can visit thousands of nodes for short prefixes; storing the lists makes queries cheap.
