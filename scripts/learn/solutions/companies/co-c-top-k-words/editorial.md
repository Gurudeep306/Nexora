## Intuition
Count each word, then order the distinct words by (count descending, word ascending) and take the first k. In a round, the follow-up is a heap of size k, which avoids sorting every distinct word.

## Approach
Build a map word → count. Sort the entries with the comparator "higher count first, then alphabetical". Print the first k as `word count`.

## Why it works
The comparator is exactly the order the output asks for, so the first k entries are the answer.

## Complexity
O(n + d log d) time for d distinct words (O(n + d log k) with a size-k heap), O(d) memory.

## Pitfalls
- Ties: with a heap, the comparator for "worst on top" is reversed in both parts (lower count first, then later in the alphabet first).
- In C there is no map: sort the words, count runs of equal words, then sort the runs.
