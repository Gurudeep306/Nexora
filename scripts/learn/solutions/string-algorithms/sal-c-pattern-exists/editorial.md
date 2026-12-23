## Intuition
Running KMP once per pattern costs $O(k \cdot |text|)$: $10^9$ steps with ten thousand patterns. Aho–Corasick reads the text **once** for all patterns. Put the patterns in a trie, and give every node a failure link: the longest proper suffix of that node's string that is also a node of the trie. Reading the text, the current node is always the longest suffix of what we have read that is a prefix of some pattern.

## Approach
1. Insert every pattern into a trie; remember the node where each pattern ends.
2. Breadth-first from the root, set each node's failure link, and complete the moves: a missing edge `c` from $u$ goes where $\text{fail}(u)$ goes on `c`.
3. Walk the text through the automaton and count a visit at each node reached.
4. A visit to node $v$ also means that every node on $v$'s failure chain occurs there (they are suffixes of $v$'s string). Process nodes from deepest to shallowest and add each node's count to its link target.
5. A pattern occurs iff the count at its end node is positive.

Example: patterns `he, she, his, hers` and text `ushers`. Reading `ushe` reaches the node `she`, whose link is `he`, so both are found; reading `rs` then reaches `hers`.

## Why it works
Invariant: after reading a text prefix, the current node is the longest suffix of it that is a trie path. The move rule keeps it: if the node $u$ has an edge `c`, that is the longest extension; otherwise the next candidate is the longest shorter suffix, $\text{fail}(u)$. Every occurrence of a pattern $w$ ending at position $i$ means $w$ is a suffix of the text up to $i$, hence a suffix of the current node's string, hence on its failure chain. Pushing counts up the chain (which points to strictly shallower nodes) counts it.

## Complexity
$O(26 \cdot L + |text|)$ time with a full move table, where $L$ is the total pattern length; $O(26 \cdot L)$ memory.

## Pitfalls
- Following only the current node misses patterns that are suffixes of other patterns (`he` inside `she`): you need the failure chain, done here by pushing counts.
- Walking the whole chain at every text position is $O(|text| \cdot \text{depth})$; push the counts once at the end instead.
- Equal patterns share one end node; that is fine.
