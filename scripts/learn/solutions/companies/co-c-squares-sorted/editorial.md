## Intuition
The largest square is at one of the two ends: the most negative value or the largest one. So compare the two ends, place the bigger square at the back of the answer, and move that end inwards.

## Approach
`lo = 0`, `hi = n − 1`, fill the answer from position n − 1 down to 0: if `|a[lo]| > |a[hi]|`, write a[lo]² and lo++; else write a[hi]² and hi−−.

Example: `-4 -1 0 3 10` → 100, 16, 9, 1, 0 written from the back.

## Why it works
Squares fall towards the middle on both sides (the array is sorted), so the largest unused square is always at lo or hi.

## Complexity
O(n) time, O(n) for the output. Squaring and sorting is O(n log n).

## Pitfalls
- Squares reach 10¹⁴: use 64-bit (and in JavaScript it is still exact, below 2⁵³).
