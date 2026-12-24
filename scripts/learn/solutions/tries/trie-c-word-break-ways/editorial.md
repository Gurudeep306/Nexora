## Intuition
This is word break with counting. ways[i] is the number of ways to split the first i letters. Every word that starts at position i and ends after letter j adds ways[i] to ways[j + 1]. Walking the trie along s[i …] finds all those words in one pass.

## Approach
1. Insert the words into a trie.
2. ways[0] = 1. For i = 0 … n − 1 with ways[i] ≠ 0: walk the trie along s[i …]; at each ★ reached after letter j, add ways[i] to ways[j + 1] (mod 10⁹ + 7); stop at a missing edge.
3. Print ways[n].

For `catsanddog`: from 0 the walk finds `cat` and `cats`; from 3, `sand`; from 4, `and`; both reach 7, and from 7 `dog` reaches 10. ways[10] = 2.

## Why it works
Every split ends with a last word s[i … j], and the splits with that last word are in one-to-one correspondence with the splits of s[0 … i − 1]. Summing over all words ending at j counts every split exactly once.

## Complexity
O(n · L) time for words of length at most L, O(n) extra memory.

## Pitfalls
- Take the modulus after every addition; the counts grow exponentially (`aaaa…` with `a, aa, aaa, aaaa`).
- Skipping i when ways[i] is 0 is safe even if the true count is a multiple of 10⁹ + 7: adding 0 changes nothing.
