## Intuition
The order is given by a rank: a value in b ranks by its index in b, every other value ranks after all of them. Sorting by (rank, value) puts b's values in b's order and the rest in increasing order.

## Approach
Build a map from each value of b to its index. Rank(x) = that index, or m if x is not in b. Sort a by (rank(x), x).

For a = 2 3 1 3 2 4 6 7 9 2 19, b = 2 1 4 3 9 6: 2 2 2 1 4 3 3 9 6, then 7 19.

## Why it works
For values in b the rank alone orders them as b does (equal values have equal rank and stay together). Values outside b all have rank m, larger than any index in b, so they come last, ordered by value.

## Complexity
O((n + m) log n) time, O(n + m) memory.

## Pitfalls
- Values outside b must come after every value in b, so use rank m, not −1.
