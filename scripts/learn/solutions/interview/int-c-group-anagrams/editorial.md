## Intuition
Two words belong together exactly when they have the same letters with the same counts, so give each word a **key** that ignores order: its letters sorted (`eat`, `tea`, `ate` → `aet`). Words with equal keys go in the same bucket of a hash map.

## Approach
1. For each word, key = its letters sorted; append the word to `groups[key]`.
2. Sort the words inside each group, then sort the groups by their first word.
3. Print the number of groups and each group on a line.

## Why it works
Sorting the letters of a word lists each letter as many times as it appears, in a fixed order, so two words get the same key exactly when they are rearrangements of each other. The final sorts only fix the output order the statement asks for.

## Complexity
With n words of length at most L: O(n · L log L) to build keys, plus O(n log n · L) to sort the output. Memory O(n · L).

## Pitfalls
- Keep repeated words: `ab ab ba` is one group of three.
- Groups must be ordered by their smallest word, so sort inside groups first.
