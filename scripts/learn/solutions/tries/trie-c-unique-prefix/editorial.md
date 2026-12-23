## Intuition
A prefix is unique to one word exactly when only that word passes through its node. With pass counts, walk each word from the root and stop at the first node whose count is 1.

## Approach
1. Insert every word, adding 1 to `pass` at each node of its path.
2. For each word, walk its letters; stop after the first letter that reaches a node with `pass` = 1 and print the letters so far.

For `zebra dog duck dove`: `z` has pass 1, so `z`. `d` has pass 3; `do` has pass 2 (dog, dove); `dog` has 1, so `dog`. `du` has 1: `du`. `dov` has 1: `dov`.

## Why it works
pass(node) is the number of words starting with that node's prefix. The first node on the path with count 1 is the shortest prefix that only this word has. Because no word is a prefix of another, the word's own last node always has count 1, so the walk always stops.

## Complexity
O(S) for total length S.

## Pitfalls
- Without the "no word is a prefix of another" promise, a word like `do` beside `dog` would have no unique prefix at all.
- Count every word, duplicates would break uniqueness (they are excluded here).
