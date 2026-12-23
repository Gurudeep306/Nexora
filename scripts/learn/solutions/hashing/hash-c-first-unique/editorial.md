## Intuition
Whether a letter is unique depends on the whole string, so one pass cannot decide it. Two passes can: first count, then look.

## Approach
1. Count each letter (an array of 26 counts is a perfect hash table).
2. Walk the string again and print the first index whose letter has count 1; print −1 if none.

For "loveleetcode": l, o, e repeat; v (index 2) has count 1.

## Why it works
After the first pass the counts are final, so "count is 1" is exactly "appears once", and the second pass checks positions in order.

## Complexity
O(n) time, O(26) memory.

## Pitfalls
- Stopping the first pass early: a letter that looks unique may appear again later.
- Print the index, not the letter.
