## Intuition
Give every word a *key* that is the same for all its anagrams and different otherwise: its letters sorted. `eat`, `tea`, `ate` all become `aet`. The number of groups is the number of different keys.

## Approach
For each word, sort its letters to get the key. Put the keys in a hash set (or sort the list of keys and count the distinct ones). Print the count.

## Why it works
Two words are anagrams exactly when they have the same letters with the same counts, which is exactly when their sorted forms are equal.

## Complexity
With n words of length at most L: time $O(n \cdot L \log L)$ for the keys plus $O(n)$ expected for the set, space $O(nL)$. A 26-count key avoids the sort: $O(nL)$.

## Pitfalls
- Comparing every pair of words is $O(n^2)$: 10⁸ comparisons for n = 10⁴.
