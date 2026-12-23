## Intuition
Every dictionary word is a node. Two words are joined if they differ in exactly one letter. The question asks for the shortest path from `begin` to `end`, counted in words, so it is BFS where the first distance is 1, not 0.

The trick is how you find neighbours. Comparing every pair of words costs n² · L. Instead, from a word w, try every one-letter change (L positions × 25 letters) and look each result up in a hash set. That is only 26 · L lookups per word.

## Approach
1. Put the dictionary in a set. If `end` is not in it, print 0.
2. BFS from `begin` with `dist[begin] = 1`.
3. Pop w. If w is `end`, print its distance. Otherwise, for each position i and letter ch, form x = w with letter i replaced by ch. If x is in the set and unseen, set `dist[x] = dist[w] + 1` and push it.
4. If the queue empties, print 0.

## Why it works
It is BFS on the implicit "one letter apart" graph, and every step costs one word, so the first time `end` is popped its distance is the fewest words. Generating all one-letter changes and keeping those in the set produces exactly the neighbours in that graph. `begin` does not have to be in the dictionary because it is only ever a start point; only the words after it must be.

## Complexity
$O(n \cdot L \cdot 26)$ lookups, each costing $O(L)$ to hash: about $O(26 \cdot n \cdot L^2)$. With n = 5000 and L = 10 that is around 13 million character steps.

## Pitfalls
- Counting edges instead of words: "hit → hot → dot → dog → cog" is 5 words, 4 changes.
- Comparing all pairs of words to build the graph: n² is 25 million pairs here, and each comparison costs L.
- Forgetting to check that `end` is in the dictionary: you can never step onto a word outside it, so the answer is 0 at once.
