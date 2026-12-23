## Intuition
Two words are anagrams exactly when every letter appears the same number of times in both. Order does not matter, counts do.

## Approach
Count the letters of the first word up and of the second word down in one array of 26. They are anagrams if every entry ends at 0.

## Why it works
Entry c ends at count₁(c) − count₂(c), which is 0 for all c exactly when the two multisets of letters are equal.

## Complexity
O(n + m) time, O(26) memory. Sorting both words also works in O(n log n).

## Pitfalls
- Different lengths can never be anagrams (the counts check catches it anyway).
- Checking only that both words use the same set of letters is wrong: "aab" and "abb".
