## Intuition
The array from index i on is sorted when its first pair is in order, a[i] ≤ a[i+1], and the array from i + 1 on is sorted. One element (or none) is always sorted.

## Approach
`sorted(i) = i ≥ n − 1 || (a[i] ≤ a[i+1] && sorted(i + 1))`.

## Why it works
“Every neighbouring pair is in order” is the same as non-decreasing, and the recursion checks the pairs one at a time from the left.

## Complexity
Time $O(n)$, stack depth $n$ (at most 1000). It stops at the first pair out of order.

## Pitfalls
- Equal neighbours are allowed: use ≤, not <.
