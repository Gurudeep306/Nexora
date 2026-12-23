## Intuition
Let ok[i] mean "the first i letters split into words". From each reachable i, the words that can come next are the dictionary words that start at s[i]. Walking the trie along s[i], s[i + 1], … finds all of them in one pass: every ★ passed after L letters makes ok[i + L] reachable. The walk stops as soon as an edge is missing.

## Approach
1. Insert the words into a trie.
2. ok[0] = true. For i = 0 … n − 1 with ok[i]: walk the trie from the root along s[i …]; at every node with ★ reached after letter j, set ok[j + 1] = true; stop at a missing edge.
3. Print YES if ok[n].

For `applepenapple` with `apple pen`: from 0 the walk passes ★ at `apple`, so ok[5]; from 5 it finds `pen`, so ok[8]; from 8 `apple` again, so ok[13] = ok[n].

## Why it works
A split of s[0 … j] ends with some word s[i … j] where s[0 … i − 1] splits too. The walk from every reachable i finds every such word, so ok[j + 1] is set exactly when a split exists.

## Complexity
O(n · L) for words of length at most L (each walk is at most L steps), plus O(total word length) to build. Checking every word at every position would be O(n · m · L).

## Pitfalls
- Words can be reused: ok[i] can lead to the same word many times.
- Do not walk from positions that are not reachable; that only wastes time.
