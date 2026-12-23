## Intuition
Counting is the hashing part; choosing the top k is a sorting problem on the (count, value) pairs.

## Approach
1. Count with a map.
2. Put the d distinct (value, count) pairs in a list and sort by count descending, then value ascending.
3. Print the first k values.

Faster option: **bucket by count**. Counts are between 1 and n, so put each value into bucket[count] and read buckets from n down, sorting each bucket's values. That is O(n + d log d) worst case but usually near O(n).

## Why it works
The sort order is exactly the order the statement asks for, so its first k entries are the answer.

## Complexity
O(n + d log d) time, O(d) memory.

## Pitfalls
- Ties must be ordered by value, so a plain heap of counts is not enough without the tie-break.
- k counts distinct values, not positions.
