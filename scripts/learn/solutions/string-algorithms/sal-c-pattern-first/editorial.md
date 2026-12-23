## Intuition
The automaton tells us, at every text position $i$, the node $v$ we are in, and every node on $v$'s failure chain ends at $i$ too. We want, for each node, the **smallest** $i$ at which it ends. As with counting, we record the first visit of each node and then pass the minimum along the failure tree from deep nodes to shallow ones.

## Approach
1. Trie, failure links, full move table.
2. Walk the text; `first[v] = i` at the first visit of $v$.
3. Deepest first: `first[fail[v]] = min(first[fail[v]], first[v])`.
4. A pattern $w$ ending at node $u$ first occurs at `first[u] − |w| + 1`, or never if `first[u]` is unset.

Example `ushers`: the node `he` is first visited at index 3 (as part of `she`, through the link), so `he` starts at 2.

## Why it works
Node $u$'s string ends at position $i$ exactly when $u$ lies on the failure chain of the node visited at $i$ (the visited node is the longest such suffix, and the chain lists all shorter ones that are trie paths). The chain of $v$ is $v$ itself plus the chain of $\text{fail}(v)$, so the minimum over "positions whose chain contains $u$" is the minimum of $u$'s own first visit and its subtree's in the failure tree, which the sweep computes.

## Complexity
$O(26 \cdot L + |text|)$ time and $O(26 \cdot L)$ memory.

## Pitfalls
- The answer is the start position: subtract the pattern length and add 1.
- Patterns longer than the text never occur: their node is never visited, print -1.
