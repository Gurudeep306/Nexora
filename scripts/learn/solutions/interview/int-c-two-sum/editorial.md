## Intuition
Brute force tries every pair (i, j): about n²/2 checks, far too many for n = 2·10⁵. Look at what the inner loop asks: *"is the partner T − a[j] somewhere before j?"* A hash map of the values already passed answers that in one step.

## Approach
1. Walk j from left to right.
2. Look up `need = T − a[j]` in the map. If it is there, print its stored index and j, and stop.
3. Otherwise store a[j] with index j, **only if a[j] is not stored yet** (so the map keeps the first, smallest index of each value).
4. If the loop ends, print `-1`.

Example: `9 4 12 6 1 15 8`, T = 14. At j = 6, a[j] = 8 needs 6, which was stored at index 3: answer `3 6`.

## Why it works
When the loop reaches j, the map holds every value at an index below j. So if any i < j pairs with j, it is found at step j, and no earlier step finds a pair (otherwise the loop would have stopped). The first hit therefore has the smallest j. For that j, the stored index of the partner value is its first occurrence, the smallest i.

## Complexity
One look-up and at most one insert per index: O(n) expected time, O(n) memory.

## Pitfalls
- Look up **before** storing, or a value pairs with itself (`3 3` with T = 6 must give `0 1`, but `3` alone with T = 6 must not).
- T − a[j] reaches 3·10⁹ in size: use 64-bit integers.
- Overwriting the stored index with later copies gives a larger i than asked.
