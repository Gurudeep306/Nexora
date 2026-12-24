## Intuition
A word qualifies if it splits into list words in a way that uses at least two pieces, which simply means: a word break of it where the piece "the whole word" is not allowed. Put every word in one trie and run the trie version of word break on each word.

## Approach
1. Insert all words into a trie with ★ marks.
2. For each word w of length m: ok[0] = true; for each reachable i, walk the trie along w[i …]; at a ★ after letter j set ok[j + 1], except when i = 0 and j + 1 = m (that piece would be w itself).
3. If ok[m], w qualifies. Sort the qualifying words.

For `catsdogcats`: from 0 the walk finds `cat` and `cats`; from 4, `dog`; from 7, `cat` and `cats`, reaching 11 = m. So it qualifies.

## Why it works
ok[j] is true exactly when w[0 … j − 1] splits into list words, never using all of w as one piece. Any split of w into two or more pieces is found, and a single piece is excluded by the one rule.

## Complexity
O(Σ m · L) where L is the longest word (each walk is at most L steps), plus building the trie. With words up to 30 letters that is at most 30 times the total length.

## Pitfalls
- Without the exception, every word would match itself.
- Shorter pieces can repeat (`aaa` from `a`).
