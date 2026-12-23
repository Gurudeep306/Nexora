## Intuition
Both lists are already sorted, so the smallest value left overall is always one of the two **fronts**. Taking the smaller front places one value per step and never needs a search.

## Approach
Keep a pointer i into a and j into b. While both have values, output the smaller of a[i] and b[j] (take from a on a tie) and move that pointer. Then copy whatever is left of the other list.

For a = 2 5 7 9 and b = 1 3 6 10 12: take 1, 2, 3, 5, 6, 7, 9, then copy 10 12.

## Why it works
Invariant: the output so far holds the smallest values of a and b, in order. a[i] is the smallest unused value of a and b[j] the smallest unused value of b, so the smaller of the two is the smallest unused value overall. When one list is empty, the rest of the other is sorted and at least as large as everything placed.

## Complexity
O(n + m) time: each step places one value. O(n + m) memory for the output.

## Pitfalls
- Do not concatenate and sort: that is O((n + m) log(n + m)) and misses the point.
- After the loop, copy the leftover of **both** lists (only one is non-empty).
