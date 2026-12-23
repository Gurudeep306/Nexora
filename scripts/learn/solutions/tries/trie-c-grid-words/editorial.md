## Intuition
Searching the grid once per word repeats the same walks for words that start alike, and keeps extending paths no word needs. Put all the words in one trie and run one depth-first search from every cell, moving the grid path and the trie node together: step to a neighbour only if the trie has an edge for its letter.

## Approach
1. Insert the words; store at each word's last node the word's index.
2. From every cell, `dfs(r, c, node)`: let ch = grid[r][c]; if the cell is used or node has no child ch, return. Move to the child; if it ends a word, record the word and clear the mark (so it is reported once). Mark the cell used, recurse into the 4 neighbours, unmark.
3. Prune: after returning from a child, if it has no children left and no word, delete the edge. Later searches then stop even earlier.
4. Sort the found words.

On the sample grid, the search from `o` follows o → a → t → h and finds `oath`; from `e` it finds `eat`. `pea` dies at once (no p in the grid) and `rain` dies after `r`.

## Why it works
A path is extended only while its letters spell a prefix of some remaining word, so every path that spells a word is explored, and nothing else. Clearing a found word's mark reports it once; pruning only deletes branches with no word left below.

## Complexity
Each start explores at most 4 · 3^(L − 1) paths for words of length at most L, but the trie cuts almost all of them early. Building costs the total length of the words.

## Pitfalls
- Report each word once even if it can be traced many ways.
- Restore the cell after the recursion (backtracking).
- Recursion depth is at most the longest word, so it is safe.
