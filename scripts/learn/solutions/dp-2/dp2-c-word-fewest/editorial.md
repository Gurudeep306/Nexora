## Intuition
Again the last word decides: a cutting of the first j letters with the fewest words is a best cutting of the prefix before its last word, plus that one word. Try every word that can end at j.

## Approach
`best[0] = 0`, every other entry "impossible" (n + 1 works as infinity). For j = 1 … n and every word w ending at j: `best[j] = min(best[j], best[j − |w|] + 1)`. Print `best[n]`, or −1 if it is still impossible.

catsanddog: cat sand dog and cats and dog both use 3 words.

## Why it works
Removing the last word of an optimal cutting leaves a cutting of a shorter prefix, which must itself be optimal, otherwise swapping in a better one would improve the whole. So the minimum over all possible last words is the answer.

## Complexity
$O(n \cdot L)$ lookups, $O(n)$ memory.

## Pitfalls
- Greedy longest-word-first can use more words, or fail to finish at all.
- Keep "impossible" separate from 0: the empty prefix is the only one with 0 words.
