## Intuition
Anagrams have the same letters, so they become **equal** once their letters are sorted. Use that sorted word as the key of a map from key to group.

## Approach
1. For each word, key = its letters sorted ("tea" → "aet"); append the word to `groups[key]`.
2. Sort the words inside each group, then sort the groups by comparing them word by word.
3. Print the number of groups and each group.

eat tea tan ate nat bat → keys aet, aet, ant, aet, ant, abt → groups [ate eat tea], [nat tan], [bat]. Ordered: [ate eat tea], [bat], [nat tan].

## Why it works
Two words are anagrams exactly when their sorted forms are equal, so equal keys means same group and different keys means different groups.

## Complexity
O(n · L log L) for the keys (L ≤ 10), plus sorting the output. A 26-count key gives O(n · L) for the grouping step.

## Pitfalls
- Groups are compared as sequences of words: [ab] comes after [a b] because "a" < "ab" at the first word.
- Repeated words stay repeated in their group.
