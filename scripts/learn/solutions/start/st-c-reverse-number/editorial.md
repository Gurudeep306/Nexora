## Intuition
Peel digits off the end of n and push them onto the end of a new number: `r = r * 10 + n % 10`.

## Approach
`r = 0`; while $n > 0$: `r = r * 10 + n % 10`, `n /= 10`. For 1200: r goes 0, 0, 2, 21. Leading zeros vanish by themselves because $0 \cdot 10 + 0 = 0$.

## Why it works
After $k$ turns, `r` is the last $k$ digits of the original number written in reverse; when $n$ reaches 0 every digit has moved.

## Complexity
$O(d)$ for $d$ digits, $O(1)$ space.

## Pitfalls
- Reversing $10^9 - 1 = 999999999$ stays below $10^9$, but reversing a 10-digit number like 1000000009 gives 9000000001, past the 32-bit int limit. Use 64-bit.
- n = 0 prints 0.
