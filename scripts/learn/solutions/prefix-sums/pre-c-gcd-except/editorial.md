## Intuition
A GCD cannot be "subtracted" back out like a sum. But "all values except a[i]" is just "everything left of i" combined with "everything right of i", and both sides are prefix and suffix GCDs.

## Approach
pre[i] = gcd(a[0], …, a[i − 1]) with pre[0] = 0, and a running suffix gcd `suf` from the right. Walking i from n − 1 down to 0: answer[i] = gcd(pre[i], suf), then suf = gcd(suf, a[i]).

For 12 18 8 30: answers gcd(18, 8, 30) = 2, gcd(12, 8, 30) = 2, gcd(12, 18, 30) = 6, gcd(12, 18, 8) = 2.

## Why it works
gcd is associative and commutative, so gcd of all values except a[i] equals gcd(gcd of the left part, gcd of the right part). gcd(0, x) = x makes 0 the right value for an empty side; with n = 1 both sides are empty and the answer is 0.

## Complexity
O(n log V) time (each gcd is O(log V)), O(n) memory.

## Pitfalls
- Recomputing the gcd of the others for every i is O(n²).
- Start the empty prefix and suffix at 0, not 1: gcd(1, x) = 1 would ruin every answer.
