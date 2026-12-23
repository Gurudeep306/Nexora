## Intuition
Put the roots in a trie. For a word, walk the trie along its letters: the first node with ★ is its shortest root. If the walk falls off the trie (or the word ends) before any ★, no root fits.

## Approach
1. Insert all roots, marking ends.
2. For each word, walk letter by letter. At the first ★ after i letters, output the first i letters. On a missing edge or at the end of the word, output the word unchanged.
3. Join with spaces.

For `cattle`: c, a, t — the node for `cat` carries ★, so the word becomes `cat`. For `the`: there is no edge t at the root, so it stays.

## Why it works
The roots of a word are the ★ nodes on its path, met in order of length. Stopping at the first gives the shortest. A missing edge means no root continues this prefix, so none longer can match either.

## Complexity
O(total length of roots + total length of words): each word walks at most its own length, however many roots there are. Trying every root against every word would be O(n · m · L).

## Pitfalls
- Stop at the *first* ★; a longer root may also match.
- Words can be much longer than any root: the walk falls off early, so they cost little.
