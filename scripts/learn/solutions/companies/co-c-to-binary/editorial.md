## Intuition
`n % 2` is the last binary digit and `n / 2` drops it, exactly like `% 10` and `/ 10` in decimal. The digits come out last first, so reverse them at the end.

## Approach
If n = 0, print 0. Otherwise collect `n % 2` while n > 0, halving n, and print the collected digits in reverse.

Example: 13 → remainders 1, 0, 1, 1 → reversed 1101.

## Why it works
n = 2·⌊n/2⌋ + (n mod 2), so the remainder is the lowest bit, and ⌊n/2⌋ holds the remaining bits shifted down by one.

## Complexity
O(log n), at most 60 digits.

## Pitfalls
- n = 0 prints nothing with the loop alone.
- Printing the remainders in the order produced gives the bits backwards.
