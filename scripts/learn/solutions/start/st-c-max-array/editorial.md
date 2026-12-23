## Intuition
To be sure a card is the tallest you must look at every card, so one pass is the best possible. Hold the tallest so far and compare each new card with it.

## Approach
Set `best = a[0]`. For every later value, if it is larger, it becomes `best`. Print `best`.

`5 3 8 2 9 4 7`: best goes 5 → 8 → 9, and the answer is 9.

## Why it works
After looking at the first $k$ values, `best` is the largest of them. True for $k = 1$; each step keeps it true; at $k = n$ it is the largest of all.

## Complexity
$O(n)$ time, $O(1)$ extra space ($n - 1$ comparisons).

## Pitfalls
- Starting `best` at 0 prints 0 when every value is negative. Start at the first value.
- Values reach $\pm10^9$: they fit in an int, but read them as 64-bit if unsure.
