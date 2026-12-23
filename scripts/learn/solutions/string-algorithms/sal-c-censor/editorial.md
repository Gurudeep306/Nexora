## Intuition
Every letter inside any occurrence of any banned word must be hidden. Aho–Corasick reads the text once and, at each position $i$, knows every word that ends there. We do not need all of them: the **longest** word ending at $i$ covers every shorter one that ends there too.

## Approach
1. Build the Aho–Corasick automaton (trie, failure links in BFS order, full transition table).
2. $longest[u]$ = the longest word ending at state $u$, including through its failure chain: set it for each word's end node, then in BFS order take $\max(longest[u], longest[fail(u)])$.
3. Walk the text. At position $i$ in state $u$ with $L = longest[u] > 0$, mark $[i - L + 1, i]$ with a difference array: `cover[i-L+1]++`, `cover[i+1]--`.
4. A running sum over `cover` tells which letters are hidden; print `*` for them.

Example `ushers` with `he` and `she`: at position 3 the state is `she` and its longest word has length 3, so letters 1..3 are hidden: `u***rs`.

## Why it works
The words that end at position $i$ are exactly the words on the current state's failure chain (the state is the longest suffix of the text read so far that is in the trie). They all end at $i$, so their spans are nested and the longest one covers the rest. BFS order guarantees $fail(u)$, which is shallower, already holds its final value.

## Complexity
$O(26 \cdot m + n)$ to build and scan, where $m$ is the total length of the words; $O(n)$ for the difference array.

## Pitfalls
- Marking every word on the failure chain separately can cost $O(n \cdot k)$ when words nest (`a`, `aa`, `aaa`, …). Keep only the longest.
- Occurrences overlap: a difference array (or "hide until position $x$") handles that; setting stars word by word would repeat work.
- A word may repeat in the list; take the maximum length at its node.
