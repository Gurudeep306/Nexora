## Intuition
Same automaton as in "Which patterns appear?", but now every occurrence matters. Reading the text, each position lands in one node $v$: the longest suffix there that is a trie path. The patterns ending at that position are exactly the pattern nodes on $v$'s failure chain. Walking the chain at every position can cost $O(|text| \cdot \text{depth})$ (think of text `aaaa…` and patterns `a, aa, aaa, …`). So we count visits per node first and add them along the chains in one sweep.

## Approach
1. Build the trie of the patterns, the failure links (breadth-first) and the full move table.
2. Walk the text, `cnt[node]++` at each position.
3. Go through the nodes in reverse breadth-first order (deepest first) and do `cnt[fail[v]] += cnt[v]`.
4. The answer for a pattern is `cnt` at its end node.

Example `aaaa` with patterns `a, aa`: the walk visits nodes `a, aa, aa, aa`, so `cnt[aa] = 3`, `cnt[a] = 1`. Pushing `aa`'s count to its link `a` gives `cnt[a] = 4`. Answers 4 and 3.

## Why it works
The failure links form a tree rooted at the root, and each link goes to a strictly shallower node. After the reverse-BFS sweep, `cnt[u]` is the number of positions whose visited node has $u$ on its failure chain, which is exactly the number of positions where $u$'s string ends in the text. For a pattern's end node, that is its number of occurrences.

## Complexity
$O(26 \cdot L + |text|)$ time and $O(26 \cdot L)$ memory.

## Pitfalls
- Counts can reach $10^5$ per pattern, fine in 32 bits, but use 64 bits if you sum them.
- Duplicate patterns share an end node and both print the same count.
