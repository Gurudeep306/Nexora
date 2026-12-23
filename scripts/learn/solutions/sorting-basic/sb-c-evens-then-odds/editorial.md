## Intuition
Every value gets a key: evens map to (0, x), odds to (1, −x). Sorting by the key puts all evens first in increasing order, then all odds in decreasing order.

## Approach
Either sort with a comparator on those keys, or split into two lists, sort the evens up and the odds down, and print them one after the other.

For 5 2 8 1 4 7: evens 2 4 8, odds 7 5 1.

## Why it works
The first key component separates the two groups; inside each group the second component orders evens by x and odds by −x, that is, decreasing.

## Complexity
O(n log n) time.

## Pitfalls
- In C, C++, Java and JavaScript, −3 % 2 is −1. Test oddness with `x % 2 != 0` (or `x & 1`), never `x % 2 == 1`.
