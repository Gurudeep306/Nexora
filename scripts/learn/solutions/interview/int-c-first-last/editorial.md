## Intuition
A plain binary search finds *some* copy of x, then walking left and right to the ends of the run is O(n) on `2 2 2 … 2`. Instead run two boundary searches: **lower bound** (the first index with a[i] ≥ x) and **upper bound** (the first index with a[i] > x). The copies of x are exactly the indexes in between.

## Approach
lo = lower_bound(x), hi = upper_bound(x). If lo = hi, x is absent: print `-1 -1`. Otherwise print `lo hi−1`.

Both are the "first index where a yes/no turns true" template: lower bound asks "a[i] ≥ x?", upper bound asks "a[i] > x?", searching over [0, n].

Example: `5 7 7 8 8 10`, x = 8: lower bound 3, upper bound 5, so `3 4`.

## Why it works
The array is non-decreasing, so each question is false then true along the indexes, and binary search finds its first true. Every index from the first a[i] ≥ x up to just before the first a[i] > x holds exactly x.

## Complexity
O(log n) per query, O(1) memory.

## Pitfalls
- The search range is [0, n], not [0, n − 1]: x larger than everything has its bound at n.
- x below every value or above every value, and an array of one repeated value, are the edges that break hand-written searches.
