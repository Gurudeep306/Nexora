## Intuition
Mark each letter as it appears, ignoring case. At the end, the line is a pangram exactly when all 26 marks are set.

## Approach
`seen[26]` = false. For each character that is a letter, set `seen[lower(c) − 'a']`. Print YES if all 26 are set.

## Why it works
A letter is marked if and only if it appears at least once, in either case.

## Complexity
O(length of the line), O(26) memory.

## Pitfalls
- Forgetting to lower the case: `A` and `a` are the same letter.
- Reading only the first word misses letters later in the line.
