## Intuition
All products starting with the typed text sit under one trie node. A depth-first walk of that subtree, children from a to z, meets them in dictionary order, so the first three words it meets are the answer. As the customer types, the node moves one edge further down, so the walks never restart from the root.

## Approach
1. Insert the products into a trie, marking word ends.
2. Keep `cur`, the node for what has been typed. For each new letter, follow its edge (once it is missing, it stays missing).
3. If `cur` exists, DFS from it in alphabetical order, collecting words until three are found; print them, or `-`.

For `mouse` with the five products: after `m` the walk below `m` meets `mobile`, `moneypot`, `monitor` first; after `mou` it meets `mouse` and `mousepad`.

## Why it works
Pre-order with alphabetical children lists the words of a subtree in dictionary order (a word comes before its extensions, and branches in letter order). Stopping after three gives the three smallest.

## Complexity
Building is O(S). Each DFS stops after three words; since every branch of the trie ends in a word, it visits at most about 3 × (longest name) nodes. So each letter typed costs O(30) after the build.

## Pitfalls
- Once a letter has no edge, every longer prefix has no suggestions too.
- Sorting the products and binary searching each prefix also works: O(S log n).
