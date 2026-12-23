## Intuition
Take digits off the end of n with `% 10` and push them onto the end of a new number with `rev * 10 + d`. The last digit of n becomes the first of rev.

## Approach
`rev = 0`; while n > 0: `rev = rev * 10 + n % 10`, `n /= 10`. Print rev.

Example: 4730 → digits taken 0, 3, 7, 4 → rev 0, 3, 37, 374.

## Why it works
After taking k digits, rev holds the last k digits of n in reverse order; multiplying by 10 shifts them left to make room for the next one. Leading zeros of the result vanish because 0·10 + 0 is still 0.

## Complexity
O(log n).

## Pitfalls
- n < 10¹⁸ has at most 18 digits, so rev < 10¹⁸ and fits in 64 bits.
- n = 0 prints 0 (the loop never runs, rev stays 0).
