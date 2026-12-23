## Intuition
"At least k distinct" is monotone in the wrong direction for a shrinking window, but its complement is not: a subarray has at least k distinct values exactly when it does not have at most k − 1. Count those with the usual window and subtract from the total.

## Approach
total = n(n + 1) / 2. atMost(k − 1) = the counting window with a count per value (atMost(0) = 0). Print total − atMost(k − 1).

For 1 2 1 3 with k = 2: total 10, atMost(1) = 4 (the single values), so 6.

## Why it works
Every subarray is counted by exactly one of "at most k − 1 distinct" and "at least k distinct", and the window counts the first group exactly.

## Complexity
O(n) expected time with a hash map (or after compressing values), O(n) memory.

## Pitfalls
- total reaches 2·10¹⁰: 64-bit.
- k = 1: every subarray qualifies, and atMost(0) must return 0.
