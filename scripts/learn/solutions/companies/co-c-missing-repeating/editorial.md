## Intuition
Each number 1..n should appear once. Count how many times each one appears: the number with count 2 is the repeat, the number with count 0 is the missing one.

## Approach
`cnt[1..n]` = 0; add one for every value. Then scan 1..n: count 2 → repeated, count 0 → missing.

Example: n = 6, `4 3 6 2 1 1` → 1 appears twice and 5 never → print `1 5`.

## Why it works
Exactly one value is doubled and exactly one is absent, so the scan finds exactly one count of 2 and one count of 0.

## Complexity
O(n) time, O(n) memory. A math version uses the sum and the sum of squares to get O(1) memory, but needs 128-bit care for the squares at large n.

## Pitfalls
- Printing in the wrong order: repeated first, then missing.
- Sorting and looking for a gap misses a missing n at the very end unless you check it separately.
