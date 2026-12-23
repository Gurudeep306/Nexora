## Intuition
Trying every speed from 1 upward costs up to 10⁹ checks. But "can speed s finish in h hours?" is **false for small s and true from some point on**: if s works, any faster speed works too. A yes/no that flips once is exactly what binary search needs, even though nothing in the input is sorted.

## Approach
1. The answer lies in [1, max(p)]: at speed max(p) each chapter takes one hour, and h ≥ n.
2. Binary search for the first speed that works. At speed s, chapter i takes ⌈pᵢ / s⌉ hours; s works if the total is ≤ h.
3. If mid works, keep [lo, mid]; otherwise keep [mid + 1, hi].

Example: `3 6 7 11`, h = 8. Speed 6 takes 1+1+2+2 = 6 hours (works), speed 3 takes 1+2+3+4 = 10 (fails), speed 4 takes 1+2+2+3 = 8 (works): the answer is 4.

## Why it works
Hours needed never increase as s grows (each ⌈pᵢ/s⌉ is non-increasing in s), so the set of working speeds is an interval [answer, ∞). The search keeps the invariant "the answer is in [lo, hi]" and shrinks the range every step until it is one value.

## Complexity
O(n log(max p)) time: about 30 checks of O(n) each. O(1) extra memory.

## Pitfalls
- The total hours can exceed 2³¹ (10⁵ chapters × 10⁹ hours at speed 1): use 64-bit.
- ⌈p / s⌉ in integers is `(p + s − 1) / s`.
- `hi = mid` (not `mid − 1`) when mid works: mid itself may be the answer.
