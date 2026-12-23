## Intuition
`n % 10` is the last digit and `n / 10` drops it. Repeat until nothing is left, adding each last digit.

## Approach
`sum = 0`; while n > 0: `sum += n % 10`, `n /= 10`. Print sum (0 for n = 0).

Example: 40719 → 9 + 1 + 7 + 0 + 4 = 21.

## Why it works
Each round removes exactly the last decimal digit and adds it, so after as many rounds as n has digits, every digit has been added once.

## Complexity
O(number of digits) = O(log n), at most 19 rounds.

## Pitfalls
- 10¹⁸ does not fit in 32 bits: read it as a 64-bit integer (or as text and add the characters).
