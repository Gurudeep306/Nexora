## Intuition
Every substring s[i … j] is a prefix of the suffix s[i …]. So the distinct substrings are exactly the distinct prefixes of the suffixes, and a trie of all suffixes has one node per distinct substring.

## Approach
1. For i = 0 … n − 1, insert the suffix s[i …] into one trie, counting the nodes created.
2. Print the number of nodes below the root.

For `abab`: suffix abab makes 4 nodes, bab 3, ab 0 (already there), b 0. That is 7: a, ab, aba, abab, b, ba, bab.

## Why it works
A node of the trie stands for one string (the letters on its path), and it exists exactly when that string is a prefix of some inserted suffix, which is exactly when it is a substring of s. Each such string has one node, so counting nodes counts distinct substrings.

## Complexity
O(n²) time and up to n(n + 1)/2 nodes: at n = 1000 that is 500,500 nodes, fine with flat arrays. Suffix automata or suffix arrays do it in O(n log n) or O(n).

## Pitfalls
- Do not count the root (the empty string).
- Store children in a flat array; allocating half a million small objects is slow in some languages.
