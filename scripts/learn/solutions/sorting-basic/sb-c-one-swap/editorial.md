## Intuition
Compare the array with its sorted copy. A single swap changes exactly two positions, so the array can be fixed by one swap only if it differs from the sorted copy in exactly two positions (or none).

## Approach
Sort a copy b. Count the positions where a[i] ≠ b[i]. Print YES if the count is 0 or 2, otherwise NO.

For 1 5 3 4 2: sorted 1 2 3 4 5 differs at positions 1 and 4, so swapping them works: YES.

## Why it works
If a and b differ exactly at i and j, the values {a[i], a[j]} must equal {b[i], b[j]} (both arrays hold the same values and agree elsewhere), and since a[i] ≠ b[i] we get a[i] = b[j] and a[j] = b[i]: swapping i and j gives b. A swap changes at most two positions, so more than two differences cannot be fixed, and exactly one difference is impossible.

## Complexity
O(n log n) time, O(n) memory.

## Pitfalls
- An already sorted array is YES.
- Duplicates are fine: compare values, not identities.
