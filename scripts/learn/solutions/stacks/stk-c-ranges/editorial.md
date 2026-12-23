## Intuition
The sum of (max − min) over all subarrays is (sum of all maximums) − (sum of all minimums). Each part is the "contribution" trick from *Sum of subarray minimums*: count the subarrays in which `a[i]` is the minimum (or maximum).

## Approach
For minimums: `a[i]` is the minimum of `left × right` subarrays, where `left` reaches back to the previous strictly smaller value and `right` forward to the next smaller-or-equal value. Do the same for maximums with the comparisons flipped (or negate the array and reuse the minimum code). Subtract.

## Why it works
Every subarray has exactly one credited minimum and one credited maximum thanks to the strict/non-strict tie-break, so both sums are exact.

## Complexity
$O(n)$ time with four monotonic-stack passes, $O(n)$ memory.

## Pitfalls
- Using strict comparisons on both sides: equal values are counted twice.
- Overflow: the answer can reach about $10^{16}$; use 64-bit (BigInt in JavaScript).
