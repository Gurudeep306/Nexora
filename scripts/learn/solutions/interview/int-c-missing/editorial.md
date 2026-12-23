## Intuition
Sorting and scanning works but costs O(n log n); a "seen" array costs O(n) memory. Use what we know about the full set: the numbers 0..n add up to n(n+1)/2. The booked numbers add up to that **minus the missing one**.

## Approach
Missing = n(n+1)/2 − (sum of the input). Equivalently, XOR all of 0..n with all the inputs: every present number cancels itself and the missing one is left.

Example: n = 3, input `3 0 1`. 0+1+2+3 = 6, input sum 4, missing 2.

## Why it works
The input is exactly {0, …, n} without one value m, so its sum is the full sum minus m. For XOR, x ⊕ x = 0 and XOR is order-free, so pairing equal numbers leaves m alone.

## Complexity
O(n) time, O(1) extra memory.

## Pitfalls
- n(n+1)/2 reaches 2·10¹⁰ for n = 2·10⁵: use a 64-bit integer for the sum (or XOR, which never overflows).
- The missing number can be 0 or n: both ends must work.
