## Intuition
Rotating right by k moves the last k values to the front. Three reversals do it in place: reverse everything, then put each of the two blocks back in order.

## Approach
1. k = k mod n (rotating by n changes nothing).
2. Reverse the whole array, then reverse a[0..k − 1], then reverse a[k..n − 1].

For 1 2 3 4 5 6 7 with k = 3: 7 6 5 4 3 2 1 → 5 6 7 4 3 2 1 → 5 6 7 1 2 3 4.

## Why it works
After the full reversal the last k values sit at the front, but backwards, and the first n − k sit at the back, also backwards. Reversing each block restores its order without moving it.

## Complexity
O(n) time (each value is swapped at most twice), O(1) extra memory.

## Pitfalls
- k can be up to 10⁹: reduce it mod n first, or the indices go out of range.
- k mod n = 0 leaves the array as it is; the three reversals handle it correctly.
